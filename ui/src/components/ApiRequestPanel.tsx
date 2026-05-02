import { useMemo } from "react";
import { useAppStore } from "../store/useAppStore";
import { useI18n } from "../i18n";

export function ApiRequestPanel() {
  const { t } = useI18n();
  const snapshot = useAppStore((s) => s.lastApiRequest);
  const open = useAppStore((s) => s.apiRequestPanelOpen);
  const openPanel = useAppStore((s) => s.openApiRequestPanel);
  const closePanel = useAppStore((s) => s.closeApiRequestPanel);
  const showToast = useAppStore((s) => s.showToast);

  const requestJson = useMemo(() => {
    if (!snapshot) return "";
    return JSON.stringify({
      method: snapshot.method,
      url: snapshot.url,
      headers: snapshot.headers,
      body: snapshot.body,
    }, null, 2);
  }, [snapshot]);

  if (!snapshot) return null;

  const copy = () => {
    void navigator.clipboard.writeText(requestJson);
    showToast(t("apiRequest.copied"));
  };

  const download = () => {
    const model = typeof snapshot.body?.model === "string" ? snapshot.body.model : "request";
    const stamp = new Date().toISOString().replace(/[.:]/g, "-");
    const blob = new Blob([requestJson], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `ima2-api-request-${model}-${stamp}.json`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
    showToast(t("apiRequest.downloaded"));
  };

  if (!open) {
    return (
      <button type="button" className="api-request-peek" onClick={openPanel}>
        {t("apiRequest.show")}
      </button>
    );
  }

  return (
    <aside className="api-request-panel" aria-label={t("apiRequest.title")}>
      <header className="api-request-panel__header">
        <div>
          <h2>{t("apiRequest.title")}</h2>
          <p>{t("apiRequest.sentTo", { provider: snapshot.provider, url: snapshot.url })}</p>
        </div>
        <div className="api-request-panel__actions">
          <button type="button" className="btn btn--ghost" onClick={copy}>{t("apiRequest.copy")}</button>
          <button type="button" className="btn btn--ghost" onClick={download}>{t("apiRequest.download")}</button>
          <button type="button" className="btn btn--ghost" onClick={closePanel}>{t("common.close")}</button>
        </div>
      </header>
      {snapshot.redactions?.length ? (
        <div className="api-request-panel__note">
          {t("apiRequest.redacted", { fields: snapshot.redactions.join(", ") })}
        </div>
      ) : null}
      <pre className="api-request-panel__body">{requestJson}</pre>
    </aside>
  );
}
