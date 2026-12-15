/**
 * @file Toast.tsx
 * @description Accessible live-region toast container rendering transient bilingual notifications.
 */

import { useLanguage, useUiStrings } from "../i18n/language";
import { localize } from "../i18n/strings";
import "../tokens.css";
import "./toast.css";
import type { ToastItem } from "./useToast";

/** Props for ToastRegion. */
export interface ToastRegionProps {
  toasts: readonly ToastItem[];
  onDismiss: (id: string) => void;
}

/** Renders active toasts inside an accessible live region (`role="status"` / `role="alert"`). */
export function ToastRegion({ toasts, onDismiss }: ToastRegionProps) {
  const { language } = useLanguage();
  const strings = useUiStrings();
  if (toasts.length === 0) return null;

  return (
    <div className="pp-toast-region" aria-label={language === "fr" ? "Notifications" : "Notifications"}>
      {toasts.map((toast) => (
        <div
          key={toast.id}
          role={toast.kind === "error" ? "alert" : "status"}
          className={`pp-toast pp-toast-${toast.kind}`}
        >
          <span>{localize(toast.message, language)}</span>
          <button
            type="button"
            className="pp-toast-dismiss"
            aria-label={strings.close}
            onClick={() => {
              onDismiss(toast.id);
            }}
          >
            ×
          </button>
        </div>
      ))}
    </div>
  );
}
