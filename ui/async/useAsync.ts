/**
 * @file useAsync.ts
 * @description Hook for async data loading with stale-response cancellation, dependency reset, and retry support.
 */

import { useCallback, useEffect, useRef, useState } from "react";

/** Outcome of an async load managed by `useAsync`. */
export type AsyncState<T> =
  | { state: "loading"; data: undefined; error: undefined; retry: () => void }
  | { state: "done"; data: T; error: undefined; retry: () => void }
  | { state: "failed"; data: undefined; error: unknown; retry: () => void };

/** Last resolved or rejected snapshot paired with the deps and retry attempt that started it. */
type Settled<T> =
  | { deps: readonly unknown[]; attempt: number; status: "done"; data: T }
  | { deps: readonly unknown[]; attempt: number; status: "failed"; error: unknown };

/** Elementwise `Object.is` comparison for React dependency arrays. */
function depsEqual(a: readonly unknown[], b: readonly unknown[]): boolean {
  return a.length === b.length && a.every((value, index) => Object.is(value, b[index]));
}

/**
 * Loads `load()` whenever `deps` change or `retry()` is called. Resets immediately to `"loading"` on dependency
 * changes and ignores responses from superseded runs.
 */
export function useAsync<T>(load: () => Promise<T>, deps: readonly unknown[]): AsyncState<T> {
  const [attempt, setAttempt] = useState(0);
  const [settled, setSettled] = useState<Settled<T> | null>(null);
  const seqRef = useRef(0);
  const loadRef = useRef(load);
  const activeDepsRef = useRef<readonly unknown[] | null>(null);
  const activeAttemptRef = useRef(-1);

  useEffect(() => {
    loadRef.current = load;
  });

  useEffect(() => {
    return () => {
      activeDepsRef.current = null;
      activeAttemptRef.current = -1;
      seqRef.current += 1;
    };
  }, []);

  useEffect(() => {
    if (
      activeDepsRef.current !== null &&
      depsEqual(activeDepsRef.current, deps) &&
      activeAttemptRef.current === attempt
    ) {
      return;
    }
    activeDepsRef.current = deps;
    activeAttemptRef.current = attempt;
    const id = ++seqRef.current;
    const runDeps = deps;
    const runAttempt = attempt;
    Promise.resolve()
      .then(() => loadRef.current())
      .then(
        (data) => {
          if (seqRef.current !== id) return;
          setSettled({ deps: runDeps, attempt: runAttempt, status: "done", data });
        },
        (error: unknown) => {
          if (seqRef.current !== id) return;
          setSettled({ deps: runDeps, attempt: runAttempt, status: "failed", error });
        },
      );
  });

  const retry = useCallback(() => {
    setAttempt((prev) => prev + 1);
  }, []);

  if (settled?.attempt === attempt && depsEqual(settled.deps, deps)) {
    if (settled.status === "done") {
      return { state: "done", data: settled.data, error: undefined, retry };
    }
    return { state: "failed", data: undefined, error: settled.error, retry };
  }
  return { state: "loading", data: undefined, error: undefined, retry };
}
