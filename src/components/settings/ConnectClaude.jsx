import { useEffect, useId, useRef, useState } from "react";
import { Sparkles } from "lucide-react";
import useAuth from "../../auth/useAuth";
import {
  CLAUDE_TOKEN_EXPIRY_DAYS,
  CLAUDE_TOKEN_NAME,
  CLAUDE_TOKEN_SCOPES,
  MAX_ACTIVE_ACCESS_TOKENS,
  buildClaudeCodeCommand,
  buildClaudeDesktopConfig,
} from "../../constants/accessTokens";
import Icon from "../Icon";
import { useToast } from "../toast/useToast";
import Alert from "../ui/Alert";
import Button from "../ui/Button";
import CopyField from "./CopyField";
import describeCreateError from "./describeCreateError";

const CLIENTS = ["code", "desktop"];

function ClientTabs({ t, token }) {
  const [selected, setSelected] = useState("code");
  const tabRefs = useRef({});
  const baseId = useId();

  const content = {
    code: {
      label: t.claudeTabCode,
      hint: t.claudeCodeHint,
      value: buildClaudeCodeCommand(token),
      fieldLabel: t.claudeCodeFieldLabel,
      multiline: false,
    },
    desktop: {
      label: t.claudeTabDesktop,
      hint: t.claudeDesktopHint,
      value: buildClaudeDesktopConfig(token),
      fieldLabel: t.claudeDesktopFieldLabel,
      multiline: true,
    },
  };

  function handleKeyDown(event) {
    const index = CLIENTS.indexOf(selected);
    let next = null;

    if (event.key === "ArrowRight") {
      next = CLIENTS[(index + 1) % CLIENTS.length];
    } else if (event.key === "ArrowLeft") {
      next = CLIENTS[(index - 1 + CLIENTS.length) % CLIENTS.length];
    } else if (event.key === "Home") {
      next = CLIENTS[0];
    } else if (event.key === "End") {
      next = CLIENTS[CLIENTS.length - 1];
    }

    if (next) {
      event.preventDefault();
      setSelected(next);
      tabRefs.current[next]?.focus();
    }
  }

  return (
    <div className="claude-tabs">
      <div
        role="tablist"
        aria-label={t.claudeTabsLabel}
        className="segmented settings-segmented claude-tablist"
        onKeyDown={handleKeyDown}
      >
        {CLIENTS.map((client) => (
          <button
            key={client}
            ref={(node) => {
              tabRefs.current[client] = node;
            }}
            type="button"
            role="tab"
            id={`${baseId}-tab-${client}`}
            aria-selected={selected === client}
            aria-controls={`${baseId}-panel-${client}`}
            tabIndex={selected === client ? 0 : -1}
            onClick={() => setSelected(client)}
          >
            {content[client].label}
          </button>
        ))}
      </div>
      {CLIENTS.map((client) => (
        <div
          key={client}
          role="tabpanel"
          id={`${baseId}-panel-${client}`}
          aria-labelledby={`${baseId}-tab-${client}`}
          hidden={selected !== client}
          className="claude-tabpanel"
        >
          <p className="settings-row-description">{content[client].hint}</p>
          <CopyField
            value={content[client].value}
            label={content[client].fieldLabel}
            copyLabel={t.tokensCopy}
            copiedMessage={t.claudeCopied}
            failedMessage={t.tokensCopyFailed}
            multiline={content[client].multiline}
          />
        </div>
      ))}
    </div>
  );
}

function RemoteConnector({ t, url }) {
  return (
    <div className="claude-remote">
      <h5 className="claude-remote-title">{t.claudeRemoteTitle}</h5>
      <p className="settings-row-description">{t.claudeRemoteHint}</p>
      <CopyField
        value={url}
        label={t.claudeRemoteFieldLabel}
        copyLabel={t.tokensCopy}
        copiedMessage={t.claudeCopied}
        failedMessage={t.tokensCopyFailed}
      />
    </div>
  );
}

// The connector address comes from the API, so it is shown only when the
// API offers the remote MCP endpoint.
function useRemoteMcpUrl(api) {
  const [url, setUrl] = useState(null);

  useEffect(() => {
    let cancelled = false;

    api.getMcpResourceUrl().then(
      (resource) => {
        if (!cancelled && typeof resource === "string") {
          setUrl(resource);
        }
      },
      () => {},
    );

    return () => {
      cancelled = true;
    };
  }, [api]);

  return url;
}

export default function ConnectClaude({ t, tokens, onCreated, onRevoked }) {
  const { api } = useAuth();
  const remoteMcpUrl = useRemoteMcpUrl(api);
  const toast = useToast();
  const [busy, setBusy] = useState(false);
  const [alert, setAlert] = useState(null);
  const [secret, setSecret] = useState(null);
  const headingId = useId();
  const resultHeadingRef = useRef(null);
  const existing = (tokens ?? []).filter(
    (token) => token.name === CLAUDE_TOKEN_NAME,
  );

  useEffect(() => {
    if (secret) {
      resultHeadingRef.current?.focus();
    }
  }, [secret]);

  async function revokeAll(list) {
    for (const token of list) {
      await api.revokeAccessToken(token.id);
    }

    if (list.length > 0) {
      onRevoked(list.map((token) => token.id));
    }
  }

  async function connect() {
    if (busy || tokens === null) {
      return;
    }

    setBusy(true);
    setAlert(null);

    const old = existing;
    // At the limit, the old Claude token has to go first to make room.
    const revokeFirst =
      old.length > 0 && tokens.length >= MAX_ACTIVE_ACCESS_TOKENS;

    try {
      if (revokeFirst) {
        await revokeAll(old);
      }

      const created = await api.createAccessToken({
        name: CLAUDE_TOKEN_NAME,
        scopes: CLAUDE_TOKEN_SCOPES,
        expiresInDays: CLAUDE_TOKEN_EXPIRY_DAYS,
      });
      const { token, ...listed } = created;

      onCreated(listed);

      if (!revokeFirst) {
        await revokeAll(old);
      }

      setSecret(token);
      toast.success(t.claudeConnected);
    } catch (error) {
      setAlert(describeCreateError(error, t));
    } finally {
      setBusy(false);
    }
  }

  if (secret) {
    return (
      <div
        className="settings-row tokens-created"
        role="region"
        aria-labelledby={headingId}
      >
        <h4
          id={headingId}
          ref={resultHeadingRef}
          tabIndex={-1}
          className="tokens-subtitle"
        >
          {t.claudeResultTitle}
        </h4>
        <Alert tone="warning">{t.claudeSecretWarning}</Alert>
        <ClientTabs t={t} token={secret} />
        <div className="account-actions">
          <Button variant="secondary" onClick={() => setSecret(null)}>
            {t.tokensDone}
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div
      className="settings-row tokens-created claude-connect"
      role="region"
      aria-labelledby={headingId}
    >
      <h4 id={headingId} className="tokens-subtitle claude-title">
        <Icon icon={Sparkles} />
        {t.claudeTitle}
      </h4>
      <p className="settings-row-description">
        {t.claudeDescription(CLAUDE_TOKEN_EXPIRY_DAYS)}
      </p>
      {alert ? <Alert tone={alert.tone}>{alert.message}</Alert> : null}
      {existing.length > 0 ? (
        <p className="account-muted">{t.claudeExisting}</p>
      ) : null}
      <div className="account-actions">
        <Button loading={busy} disabled={tokens === null} onClick={connect}>
          {existing.length > 0 ? t.claudeRegenerate : t.claudeConnect}
        </Button>
      </div>
      {remoteMcpUrl ? <RemoteConnector t={t} url={remoteMcpUrl} /> : null}
    </div>
  );
}
