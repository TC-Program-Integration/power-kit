/**
 * @file useFormState.ts
 * @description Manages form values, validation errors, dirty tracking, and automatic async option
 * loading for a set of FieldSpecs, returning a ready-to-provide FormContextValue.
 */

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useLanguage, useUiStrings } from "../i18n/language";
import type { Localized } from "../i18n/strings";
import type { FormContextValue } from "./FormContext";
import { checkRequired, focusField } from "./required";
import { emptyValue, type FieldSpec, type FieldValue, type Option } from "./types";

/** Configuration for useFormState. */
export interface UseFormStateOptions<Name extends string> {
  /** Initial values for any subset of fields; omitted fields use emptyValue(spec). */
  initial?: Partial<Record<Name, FieldValue>>;
  /** Locked (read-only) fields. */
  locked?: Partial<Record<Name, boolean>>;
  /** Visibility predicate for conditional fields; defaults to always visible. */
  isVisible?: (name: Name, values: Record<Name, FieldValue>) => boolean;
  /** Optional callback fired when async option loading fails. */
  onLoadError?: (error: unknown) => void;
}

/** State and helpers returned by useFormState. */
export interface FormState<Name extends string> {
  /** Ready to pass to `<FormContext.Provider value={form.context}>`. */
  context: FormContextValue;
  values: Record<Name, FieldValue>;
  errors: Partial<Record<Name, Localized>>;
  setErrors: (errors: Partial<Record<Name, Localized>>) => void;
  /** True when any field differs from its initial/reset value. */
  isDirty: boolean;
  /** True once every field with a `load` function has resolved its options. */
  optionsLoaded: boolean;
  /** Updates a single field and clears its error. */
  change: (name: Name, value: FieldValue) => void;
  /** Resets values to `next` (or the original initial values) and clears errors & dirty state. */
  reset: (next?: Partial<Record<Name, FieldValue>>) => void;
  /** Runs checkRequired, sets errors, focuses the first missing field, and returns whether valid. */
  validate: () => boolean;
}

/** Builds a complete value map from specs and optional overrides. */
function buildValues<Name extends string>(
  specs: Record<Name, FieldSpec>,
  initial?: Partial<Record<Name, FieldValue>>,
): Record<Name, FieldValue> {
  const result = {} as Record<Name, FieldValue>;
  for (const name of Object.keys(specs) as Name[]) {
    result[name] = initial?.[name] ?? emptyValue(specs[name]);
  }
  return result;
}

/** Compares two FieldValues for equality. */
function sameValue(a: FieldValue, b: FieldValue): boolean {
  if (Array.isArray(a) && Array.isArray(b)) return a.length === b.length && a.every((v, i) => v === b[i]);
  return a === b;
}

/** Manages values, errors, dirty tracking, and Dataverse option loading for a form. */
export function useFormState<S extends Record<string, FieldSpec>>(
  specs: S,
  opts: UseFormStateOptions<Extract<keyof S, string>> = {},
): FormState<Extract<keyof S, string>> {
  /** String keys of the provided specs record. */
  type Name = Extract<keyof S, string>;
  const { language } = useLanguage();
  const strings = useUiStrings();
  const [baseline, setBaseline] = useState<Record<Name, FieldValue>>(() => buildValues(specs, opts.initial));
  const [values, setValues] = useState<Record<Name, FieldValue>>(() => buildValues(specs, opts.initial));
  const [errors, setErrors] = useState<Partial<Record<Name, Localized>>>({});
  const [loadedState, setLoadedState] = useState<{
    lang: string;
    options: Partial<Record<Name, Option[]>>;
  }>({ lang: "", options: {} });

  const onLoadErrorRef = useRef(opts.onLoadError);
  useEffect(() => {
    onLoadErrorRef.current = opts.onLoadError;
  });

  const loaders = useMemo(
    () =>
      (Object.keys(specs) as Name[]).filter((name) => {
        const s = specs[name];
        return s.kind === "select" || s.kind === "checkboxes" || s.kind === "multiChoice";
      }),
    [specs],
  );

  useEffect(() => {
    if (loaders.length === 0) return;
    let cancelled = false;
    void Promise.all(
      loaders.map(async (name) => {
        const spec = specs[name] as { load: (lang?: "en" | "fr") => Promise<Option[]> };
        return [name, await spec.load(language)] as const;
      }),
    )
      .then((entries) => {
        if (cancelled) return;
        setLoadedState({ lang: language, options: Object.fromEntries(entries) as Partial<Record<Name, Option[]>> });
      })
      .catch((error: unknown) => {
        if (!cancelled) onLoadErrorRef.current?.(error);
      });
    return () => {
      cancelled = true;
    };
  }, [loaders, specs, language]);

  const optionsLoaded = loaders.length === 0 || loadedState.lang === language;
  const options = loadedState.options;

  const isVisibleFn = useCallback(
    (name: string) => (opts.isVisible ? opts.isVisible(name as Name, values) : true),
    [opts, values],
  );

  const change = useCallback((name: Name, value: FieldValue) => {
    setValues((prev) => ({ ...prev, [name]: value }));
    setErrors((prev) => ({ ...prev, [name]: undefined }));
  }, []);

  const reset = useCallback(
    (next?: Partial<Record<Name, FieldValue>>) => {
      const fresh = buildValues(specs, next ?? baseline);
      setBaseline(fresh);
      setValues(fresh);
      setErrors({});
    },
    [specs, baseline],
  );

  const validate = useCallback(() => {
    const check = checkRequired(specs, values, isVisibleFn, strings);
    if (check.first) {
      setErrors(check.errors);
      focusField(specs[check.first]);
      return false;
    }
    return true;
  }, [specs, values, isVisibleFn, strings]);

  const isDirty = useMemo(
    () => (Object.keys(specs) as Name[]).some((name) => !sameValue(values[name], baseline[name])),
    [specs, values, baseline],
  );

  const context: FormContextValue = useMemo(
    () => ({
      specs,
      values,
      errors,
      options,
      locked: opts.locked ?? {},
      isVisible: isVisibleFn,
      change: (name, value) => {
        change(name as Name, value);
      },
    }),
    [specs, values, errors, options, opts.locked, isVisibleFn, change],
  );

  return { context, values, errors, setErrors, isDirty, optionsLoaded, change, reset, validate };
}
