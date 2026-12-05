import { useEffect, useState } from "react";
import { Navigate, useSearchParams } from "react-router";
import { Link2, Loader, TriangleAlert } from "lucide-react";
import AuthLayout from "../components/auth/AuthLayout";
import AuthStatus from "../components/auth/AuthStatus";
import Alert from "../components/ui/Alert";
import Button from "../components/ui/Button";
import Icon from "../components/Icon";
import describeAuthError from "../auth/authErrors";
import { AUTH_STATUS } from "../auth/authStatus";
import { withNextPath } from "../auth/safeNextPath";
import useAuth from "../auth/useAuth";
import { oauthConsentRoute } from "../routes";

// Lets the browser leave for the app that asked (for example claude.ai).
function leaveTo(url) {
  window.location.assign(url);
}

function InvalidRequest({ t }) {
  return (
    <AuthStatus icon={TriangleAlert} tone="warning" title={t.oauthInvalidTitle}>
      {t.oauthInvalidBody}
    </AuthStatus>
  );
}

function OAuthConsentPage({ t, onLeave = leaveTo }) {
  const { api, status, user, enabled } = useAuth();
  const [searchParams] = useSearchParams();
  const request = searchParams.get("request");
  const requestError = searchParams.get("error");
  const signedIn = status === AUTH_STATUS.signedIn;
  const [state, setState] = useState({ kind: "loading" });
  const [deciding, setDeciding] = useState(null);
  const [alert, setAlert] = useState(null);

  useEffect(() => {
    if (!signedIn || !request) {
      return undefined;
    }

    let cancelled = false;

    api.getOAuthRequest(request).then(
      (details) => {
        if (!cancelled) {
          setState({ kind: "ready", details });
        }
      },
      (error) => {
        if (!cancelled) {
          setState(
            error?.code === "INVALID_OAUTH_REQUEST"
              ? { kind: "invalid" }
              : {
                  kind: "failed",
                  message: describeAuthError(error, t).alert.message,
                },
          );
        }
      },
    );

    return () => {
      cancelled = true;
    };
  }, [api, request, signedIn, t]);

  if (!enabled || requestError || !request) {
    return (
      <AuthLayout t={t}>
        <InvalidRequest t={t} />
      </AuthLayout>
    );
  }

  if (status === AUTH_STATUS.loading) {
    return (
      <AuthLayout t={t}>
        <AuthStatus icon={Loader} spinning title={t.oauthLoadingTitle}>
          {t.oauthLoadingBody}
        </AuthStatus>
      </AuthLayout>
    );
  }

  if (!signedIn) {
    const back = `${oauthConsentRoute.path}?request=${encodeURIComponent(request)}`;

    return <Navigate to={withNextPath("/login", back)} replace />;
  }

  async function decide(approve) {
    if (deciding) {
      return;
    }

    setDeciding(approve ? "approve" : "deny");
    setAlert(null);

    try {
      const { redirectTo } = await api.decideOAuthRequest({ request, approve });

      setState((current) => ({ ...current, kind: "leaving" }));
      onLeave(redirectTo);
    } catch (error) {
      if (error?.code === "INVALID_OAUTH_REQUEST") {
        setState({ kind: "invalid" });
      } else {
        setAlert(describeAuthError(error, t).alert);
      }

      setDeciding(null);
    }
  }

  if (state.kind === "invalid") {
    return (
      <AuthLayout t={t}>
        <InvalidRequest t={t} />
      </AuthLayout>
    );
  }

  if (state.kind === "failed") {
    return (
      <AuthLayout t={t}>
        <AuthStatus
          icon={TriangleAlert}
          tone="warning"
          title={t.oauthFailedTitle}
        >
          {state.message}
        </AuthStatus>
      </AuthLayout>
    );
  }

  if (state.kind === "loading") {
    return (
      <AuthLayout t={t}>
        <AuthStatus icon={Loader} spinning title={t.oauthLoadingTitle}>
          {t.oauthLoadingBody}
        </AuthStatus>
      </AuthLayout>
    );
  }

  const { details } = state;

  if (state.kind === "leaving") {
    return (
      <AuthLayout t={t}>
        <AuthStatus icon={Loader} spinning title={t.oauthLeavingTitle}>
          {t.oauthLeavingBody(details.redirectHost)}
        </AuthStatus>
      </AuthLayout>
    );
  }

  return (
    <AuthLayout
      t={t}
      title={t.oauthTitle(details.clientName)}
      subtitle={t.oauthSubtitle(details.redirectHost)}
    >
      <div className="oauth-consent">
        {alert ? <Alert tone={alert.tone}>{alert.message}</Alert> : null}
        <p className="oauth-account">
          <Icon icon={Link2} size="sm" />
          {t.oauthSignedInAs(user?.email ?? "")}
        </p>
        <div>
          <h2 className="oauth-scopes-title">{t.oauthScopesTitle}</h2>
          <ul className="oauth-scopes">
            {details.scopes.map((scope) => (
              <li key={scope}>{t.tokensScopeNames[scope] ?? scope}</li>
            ))}
          </ul>
        </div>
        <p className="auth-subtitle">{t.oauthRevokeHint}</p>
        <div className="oauth-actions">
          <Button
            size="lg"
            loading={deciding === "approve"}
            disabled={deciding !== null}
            onClick={() => decide(true)}
          >
            {t.oauthAllow}
          </Button>
          <Button
            size="lg"
            variant="secondary"
            loading={deciding === "deny"}
            disabled={deciding !== null}
            onClick={() => decide(false)}
          >
            {t.oauthDeny}
          </Button>
        </div>
      </div>
    </AuthLayout>
  );
}

export default OAuthConsentPage;
