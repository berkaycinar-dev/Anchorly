import { useEffect, useId, useState } from "react";
import { Link2 } from "lucide-react";
import describeAuthError from "../../auth/authErrors";
import useAuth from "../../auth/useAuth";
import Icon from "../Icon";
import { useToast } from "../toast/useToast";
import Alert from "../ui/Alert";
import Button from "../ui/Button";

function formatDate(value, language) {
  return new Intl.DateTimeFormat(language, { dateStyle: "medium" }).format(
    new Date(value),
  );
}

// Apps connected through Anchorly's OAuth approval page, such as Claude's
// custom connector. Disconnecting ends their access at once.
export default function ConnectedApps({ t, language }) {
  const { api } = useAuth();
  const toast = useToast();
  const headingId = useId();
  const [state, setState] = useState({ kind: "loading" });
  const [attempt, setAttempt] = useState(0);
  const [busyId, setBusyId] = useState(null);

  useEffect(() => {
    let cancelled = false;

    api.listConnections().then(
      (connections) => {
        if (!cancelled) {
          setState({ kind: "ready", connections });
        }
      },
      () => {
        if (!cancelled) {
          setState({ kind: "error" });
        }
      },
    );

    return () => {
      cancelled = true;
    };
  }, [api, attempt]);

  async function disconnect(connection) {
    setBusyId(connection.id);

    try {
      await api.revokeConnection(connection.id);
      setState((current) => ({
        ...current,
        connections: current.connections.filter(
          (item) => item.id !== connection.id,
        ),
      }));
      toast.success(t.connectionsDisconnected);
    } catch (error) {
      toast.error(describeAuthError(error, t).alert.message);
    } finally {
      setBusyId(null);
    }
  }

  let content;

  if (state.kind === "loading") {
    content = (
      <p className="account-muted" role="status" aria-busy="true">
        {t.connectionsLoading}
      </p>
    );
  } else if (state.kind === "error") {
    content = (
      <div className="account-form">
        <Alert tone="danger">{t.connectionsLoadError}</Alert>
        <div className="account-actions">
          <Button
            variant="secondary"
            onClick={() => {
              setState({ kind: "loading" });
              setAttempt((current) => current + 1);
            }}
          >
            {t.accountRetry}
          </Button>
        </div>
      </div>
    );
  } else if (state.connections.length === 0) {
    content = <p className="account-muted">{t.connectionsEmpty}</p>;
  } else {
    content = (
      <ul className="tokens-list" aria-label={t.connectionsListLabel}>
        {state.connections.map((connection) => (
          <li key={connection.id} className="tokens-item">
            <Icon icon={Link2} size="lg" className="account-session-icon" />
            <div className="account-session-text">
              <span className="account-session-name">
                {connection.clientName}
              </span>
              <span className="account-muted">
                {t.connectionsVia(connection.redirectHost)}
                {" · "}
                {t.connectionsConnected(
                  formatDate(connection.createdAt, language),
                )}
              </span>
              <span className="account-muted">
                {t.tokensScopesSummary(
                  connection.scopes
                    .map((scope) => t.tokensScopeNames[scope] ?? scope)
                    .join(", "),
                )}
              </span>
            </div>
            <Button
              variant="secondary"
              className="settings-signout"
              loading={busyId === connection.id}
              disabled={busyId !== null}
              aria-label={t.connectionsDisconnectLabel(connection.clientName)}
              onClick={() => disconnect(connection)}
            >
              {t.connectionsDisconnect}
            </Button>
          </li>
        ))}
      </ul>
    );
  }

  return (
    <div
      className="settings-row tokens-list-row"
      role="region"
      aria-labelledby={headingId}
    >
      <h4 id={headingId} className="tokens-subtitle">
        {t.connectionsTitle}
      </h4>
      <p className="settings-row-description">{t.connectionsDescription}</p>
      {content}
    </div>
  );
}
