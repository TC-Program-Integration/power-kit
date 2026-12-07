/**
 * @file The problems the checks report.
 */
import type { Label } from "../core/label";

/** One problem: an error stops the build, a warning is only shown. */
export interface Problem {
  readonly severity: "error" | "warning";
  /** Where it is, for example "tables.contoso_request.columns.contoso_duedate". */
  readonly path: string;
  readonly message: string;
}

/** Collects problems for one area of the schema. */
export class Problems {
  readonly list: Problem[] = [];

  /** Records an error. */
  error(path: string, message: string): void {
    this.list.push({ severity: "error", path, message });
  }

  /** Records a warning. */
  warning(path: string, message: string): void {
    this.list.push({ severity: "warning", path, message });
  }

  /** Errors unless both texts of a label are filled in; warns when the French is the English. */
  label(path: string, label: Label | undefined, what: string): void {
    if (!label) return;
    if (!label.en.trim() || !label.fr.trim()) {
      this.error(path, `${what} needs an English and a French text.`);
      return;
    }
    if (label.en !== label.en.trim() || label.fr !== label.fr.trim())
      this.error(path, `${what} has spaces at the start or end.`);
    // Single words are often the same in both languages (Notes, Contact); several identical words rarely are
    else if (label.en === label.fr && /[a-z]{2,}\s+[a-z]{2,}/i.test(label.en))
      this.warning(
        path,
        `${what}: the French text is the English one ("${label.en}"). Translate it, or keep it if it's the same word.`,
      );
  }

  /** Errors when a number is not a whole number between min and max. */
  range(path: string, value: number | undefined, min: number, max: number, what: string): void {
    if (value === undefined) return;
    if (!Number.isInteger(value) || value < min || value > max)
      this.error(path, `${what} must be a whole number from ${min} to ${max} (it is ${value}).`);
  }
}

/** Reports the first of each group of equal names after the first, as duplicates. */
export function duplicates(problems: Problems, names: readonly { path: string; name: string }[], what: string): void {
  const seen = new Map<string, string>();
  for (const { path, name } of names) {
    const key = name.toLowerCase();
    const first = seen.get(key);
    if (first) problems.error(path, `${what} "${name}" is used twice (also at ${first}).`);
    else seen.set(key, path);
  }
}
