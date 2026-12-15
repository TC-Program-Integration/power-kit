/**
 * @file useToast.ts
 * @description State hook for transient bilingual toast notifications with auto-dismiss timers.
 */

import { useCallback, useEffect, useRef, useState } from "react";
import type { Localized } from "../i18n/strings";

/** Visual and semantic severity of a toast notification. */
export type ToastKind = "info" | "success" | "warning" | "error";

/** One active toast notification. */
export interface ToastItem {
  id: string;
  kind: ToastKind;
  message: Localized;
}

/** Controller returned by useToast. */
export interface ToastController {
  toasts: readonly ToastItem[];
  /** Adds a toast and returns its id. Pass `durationMs: 0` to disable auto-dismiss. */
  show: (message: Localized, kind?: ToastKind, durationMs?: number) => string;
  /** Removes one toast by id. */
  dismiss: (id: string) => void;
  /** Clears all active toasts. */
  clear: () => void;
}

/** Manages a list of transient toast notifications with automatic cleanup. */
export function useToast(defaultDurationMs = 4000): ToastController {
  const [toasts, setToasts] = useState<ToastItem[]>([]);
  const timers = useRef(new Map<string, ReturnType<typeof setTimeout>>());
  const counter = useRef(0);

  const dismiss = useCallback((id: string) => {
    const timer = timers.current.get(id);
    if (timer) {
      clearTimeout(timer);
      timers.current.delete(id);
    }
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const show = useCallback(
    (message: Localized, kind: ToastKind = "info", durationMs = defaultDurationMs) => {
      const id = `toast-${++counter.current}`;
      setToasts((prev) => [...prev, { id, kind, message }]);
      if (durationMs > 0) {
        timers.current.set(
          id,
          setTimeout(() => {
            dismiss(id);
          }, durationMs),
        );
      }
      return id;
    },
    [defaultDurationMs, dismiss],
  );

  const clear = useCallback(() => {
    for (const timer of timers.current.values()) clearTimeout(timer);
    timers.current.clear();
    setToasts([]);
  }, []);

  useEffect(() => {
    const current = timers.current;
    return () => {
      for (const timer of current.values()) clearTimeout(timer);
      current.clear();
    };
  }, []);

  return { toasts, show, dismiss, clear };
}
