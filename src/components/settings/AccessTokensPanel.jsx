import { useCallback, useEffect, useId, useRef, useState } from "react";
import { CircleAlert, Copy, KeyRound } from "lucide-react";
import describeAuthError from "../../auth/authErrors";
import useAuth from "../../auth/useAuth";
import {
  ACCESS_TOKEN_EXPIRY_DAYS,
  ACCESS_TOKEN_SCOPES,
  DEFAULT_ACCESS_TOKEN_EXPIRY_DAYS,
  MAX_ACTIVE_ACCESS_TOKENS,
} from "../../constants/accessTokens";
import Icon from "../Icon";
import { useToast } from "../toast/useToast";
import Alert from "../ui/Alert";
import Button from "../ui/Button";
import TextField from "../ui/TextField";

const NEVER = "never";

function formatDate(value, language) {
  return new Intl.DateTimeFormat(language, { dateStyle: "medium" }).format(
    new Date(value),
  );
}

function describeCreateError(error, t) {
  if (error?.code === "TOKEN_LIMIT_REACHED") {
    return {
      tone: "danger",
      message: t.tokensLimitReached(MAX_ACTIVE_ACCESS_TOKENS),
    };
  }

  return describeAuthError(error, t).alert;
}

function CreatedToken({ t, created, onDone }) {
  const toast = useToast();
  const headingRef = useRef(null);
  const inputRef = useRef(null);
  const headingId = useId();

  useEffect(() => {
    headingRef.current?.focus();
  }, []);

  async function copy() {
    try {
      await navigator.clipboard.writeText(created.token);
      toast.success(t.tokensCopied);
    } catch {
      inputRef.current?.select();
      toast.error(t.tokensCopyFailed);
    }
  }

  return (
    <div
      className="settings-row tokens-created"
      role="region"
      aria-labelledby={headingId}
    >
      <h4
        id={headingId}
        ref={headingRef}
        tabIndex={-1}
        className="tokens-subtitle"
      >
        {t.tokensCreatedTitle}
      </h4>
      <Alert tone="warning">{t.tokensCreatedWarning}</Alert>
      <div className="tokens-value-row">
        <input
          ref={inputRef}
          className="text-field-input tokens-value"
          readOnly
          value={created.token}
          aria-label={t.tokensValueLabel(created.name)}
          spellCheck={false}
          autoComplete="off"
          onFocus={(event) => event.target.select()}
        />
        <Button variant="secondary" onClick={copy}>
          <Icon icon={Copy} />
          {t.tokensCopy}
        </Button>
      </div>
      <div className="account-actions">
        <Button variant="secondary" onClick={onDone}>
          {t.tokensDone}
        </Button>
      </div>
    </div>
  );
}

function TokenList({ t, language, tokens, busyId, onRevoke }) {
  if (tokens.length === 0) {
    return <p className="account-muted">{t.tokensEmpty}</p>;
  }

  return (
    <ul className="tokens-list" aria-label={t.tokensListLabel}>
      {tokens.map((token) => (
        <li key={token.id} className="tokens-item">
          <Icon icon={KeyRound} size="lg" className="account-session-icon" />
          <div className="account-session-text">
            <span className="account-session-name">
              {token.name}
              <code className="tokens-prefix">{token.prefix}…</code>
            </span>
            <span className="account-muted">
              {t.tokensScopesSummary(
                token.scopes
                  .map((scope) => t.tokensScopeNames[scope] ?? scope)
                  .join(", "),
              )}
            </span>
            <span className="account-muted">
              {token.lastUsedAt
                ? t.tokensLastUsed(formatDate(token.lastUsedAt, language))
                : t.tokensNeverUsed}
              {" · "}
              {token.expiresAt
                ? t.tokensExpires(formatDate(token.expiresAt, language))
                : t.tokensExpiryNever}
            </span>
          </div>
          <Button
            variant="secondary"
            className="settings-signout"
            loading={busyId === token.id}
            disabled={busyId !== null}
            aria-label={t.tokensRevokeLabel(token.name)}
            onClick={() => onRevoke(token)}
          >
            {t.tokensRevoke}
          </Button>
        </li>
      ))}
    </ul>
  );
}

function CreateTokenForm({ t, onCreated }) {
  const { api } = useAuth();
  const [name, setName] = useState("");
  const [scopes, setScopes] = useState(ACCESS_TOKEN_SCOPES);
  const [expiry, setExpiry] = useState(
    String(DEFAULT_ACCESS_TOKEN_EXPIRY_DAYS),
  );
  const [errors, setErrors] = useState({});
  const [alert, setAlert] = useState(null);
  const [saving, setSaving] = useState(false);
  const nameRef = useRef(null);
  const firstScopeRef = useRef(null);
  const headingId = useId();
  const scopesErrorId = useId();
  const expiryId = useId();

  function toggleScope(scope) {
    setScopes((current) =>
      current.includes(scope)
        ? current.filter((item) => item !== scope)
        : ACCESS_TOKEN_SCOPES.filter(
            (item) => item === scope || current.includes(item),
          ),
    );
    setErrors((existing) => ({ ...existing, scopes: undefined }));
  }

  async function handleSubmit(event) {
    event.preventDefault();

    if (saving) {
      return;
    }

    const found = {};

    if (!name.trim()) {
      found.name = t.tokensNameRequired;
    }

    if (scopes.length === 0) {
      found.scopes = t.tokensScopesRequired;
    }

    setErrors(found);
    setAlert(null);

    if (found.name) {
      nameRef.current.focus();
      return;
    }

    if (found.scopes) {
      firstScopeRef.current.focus();
      return;
    }

    setSaving(true);

    try {
      const created = await api.createAccessToken({
        name: name.trim(),
        scopes,
        expiresInDays: expiry === NEVER ? null : Number(expiry),
      });

      setName("");
      setScopes(ACCESS_TOKEN_SCOPES);
      setExpiry(String(DEFAULT_ACCESS_TOKEN_EXPIRY_DAYS));
      onCreated(created);
    } catch (error) {
      setAlert(describeCreateError(error, t));
    } finally {
      setSaving(false);
    }
  }

  return (
    <form
      className="settings-row tokens-form"
      noValidate
      aria-labelledby={headingId}
      onSubmit={handleSubmit}
    >
      <h4 id={headingId} className="tokens-subtitle">
        {t.tokensCreateTitle}
      </h4>
      {alert ? <Alert tone={alert.tone}>{alert.message}</Alert> : null}
      <TextField
        ref={nameRef}
        label={t.tokensNameLabel}
        name="tokenName"
        autoComplete="off"
        maxLength={100}
        value={name}
        onChange={(event) => {
          setName(event.target.value);
          setErrors((existing) => ({ ...existing, name: undefined }));
        }}
        error={errors.name}
        hint={t.tokensNameHint}
      />
      <fieldset
        className="tokens-scopes"
        aria-describedby={errors.scopes ? scopesErrorId : undefined}
      >
        <legend className="text-field-label">{t.tokensScopesLabel}</legend>
        {ACCESS_TOKEN_SCOPES.map((scope, index) => (
          <label key={scope} className="tokens-scope">
            <input
              ref={index === 0 ? firstScopeRef : undefined}
              type="checkbox"
              className="themed-checkbox"
              checked={scopes.includes(scope)}
              onChange={() => toggleScope(scope)}
            />
            <span>{t.tokensScopeNames[scope]}</span>
            <code className="tokens-prefix">{scope}</code>
          </label>
        ))}
        {errors.scopes ? (
          <p id={scopesErrorId} className="text-field-message text-field-error">
            <Icon icon={CircleAlert} size="sm" />
            {errors.scopes}
          </p>
        ) : null}
      </fieldset>
      <div className="text-field">
        <label htmlFor={expiryId} className="text-field-label">
          {t.tokensExpiryLabel}
        </label>
        <select
          id={expiryId}
          className="text-field-input tokens-expiry"
          value={expiry}
          onChange={(event) => setExpiry(event.target.value)}
        >
          {ACCESS_TOKEN_EXPIRY_DAYS.map((days) => (
            <option key={days} value={String(days)}>
              {t.tokensExpiryDays(days)}
            </option>
          ))}
          <option value={NEVER}>{t.tokensExpiryNever}</option>
        </select>
      </div>
      <div className="account-actions">
        <Button type="submit" loading={saving}>
          {t.tokensCreate}
        </Button>
      </div>
    </form>
  );
}

export default function AccessTokensPanel({ t, language }) {
  const { api } = useAuth();
  const toast = useToast();
  const [state, setState] = useState({ kind: "loading" });
  const [attempt, setAttempt] = useState(0);
  const [busyId, setBusyId] = useState(null);
  const [created, setCreated] = useState(null);

  useEffect(() => {
    let cancelled = false;

    api.listAccessTokens().then(
      (tokens) => {
        if (!cancelled) {
          setState({ kind: "ready", tokens });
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

  const reload = useCallback(() => {
    setState({ kind: "loading" });
    setAttempt((current) => current + 1);
  }, []);

  function handleCreated(token) {
    const { token: secret, ...listed } = token;

    setCreated({ name: token.name, token: secret });
    setState((current) =>
      current.kind === "ready"
        ? { ...current, tokens: [listed, ...current.tokens] }
        : current,
    );
    toast.success(t.tokensCreated);
  }

  async function revoke(token) {
    setBusyId(token.id);

    try {
      await api.revokeAccessToken(token.id);
      setState((current) => ({
        ...current,
        tokens: current.tokens.filter((item) => item.id !== token.id),
      }));
      toast.success(t.tokensRevoked);
    } catch (error) {
      toast.error(describeAuthError(error, t).alert.message);
    } finally {
      setBusyId(null);
    }
  }

  let list;

  if (state.kind === "loading") {
    list = (
      <p className="account-muted" role="status" aria-busy="true">
        {t.tokensLoading}
      </p>
    );
  } else if (state.kind === "error") {
    list = (
      <div className="account-form">
        <Alert tone="danger">{t.tokensLoadError}</Alert>
        <div className="account-actions">
          <Button variant="secondary" onClick={reload}>
            {t.accountRetry}
          </Button>
        </div>
      </div>
    );
  } else {
    list = (
      <TokenList
        t={t}
        language={language}
        tokens={state.tokens}
        busyId={busyId}
        onRevoke={revoke}
      />
    );
  }

  return (
    <>
      <div className="settings-row">
        <p className="settings-row-description">{t.tokensDescription}</p>
      </div>
      {created ? (
        <CreatedToken t={t} created={created} onDone={() => setCreated(null)} />
      ) : null}
      <div className="settings-row tokens-list-row">{list}</div>
      <CreateTokenForm t={t} onCreated={handleCreated} />
    </>
  );
}
