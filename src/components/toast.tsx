"use client";
import { useEffect } from "react";
import { useDiary } from "./diary-context";
import { usePreferences } from "./preferences";

export function ToastMessage() {
  const { toast, hideToast } = useDiary();
  const { t } = usePreferences();

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(hideToast, 6000);
    return () => clearTimeout(timer);
  }, [toast, hideToast]);

  return (
    <div role="status">
      {toast && (
        <div className="toast">
          <span>{toast.text}</span>
          {toast.undo && <button type="button" onClick={() => { toast.undo?.(); hideToast(); }}>{t("common.undo")}</button>}
        </div>
      )}
    </div>
  );
}
