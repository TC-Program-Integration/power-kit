/**
 * @file Number columns: whole numbers, big numbers, decimals, currency and floating point.
 */
import { columnBase, type ColumnBase, type ColumnOptions } from "./base";

/** Options of a whole number. */
export interface WholeNumberOptions extends ColumnOptions {
  readonly min?: number;
  readonly max?: number;
}

/** Options of a decimal, floating point or currency number. */
export interface DecimalOptions extends ColumnOptions {
  /** Digits after the decimal point. */
  readonly precision?: number;
  readonly min?: number;
  readonly max?: number;
}

/** A number column. */
export interface NumberColumn extends ColumnBase {
  readonly kind: "wholeNumber" | "bigNumber" | "decimal" | "money" | "float";
  readonly min: number | undefined;
  readonly max: number | undefined;
  readonly precision: number | undefined;
}

/** A whole number, from -2,147,483,648 to 2,147,483,647. */
export function wholeNumber(schemaName: string, options: WholeNumberOptions): NumberColumn {
  return {
    ...columnBase(schemaName, options),
    kind: "wholeNumber",
    min: options.min,
    max: options.max,
    precision: undefined,
  };
}

/** A whole number stored on 64 bits. */
export function bigNumber(schemaName: string, options: ColumnOptions): NumberColumn {
  return {
    ...columnBase(schemaName, options),
    kind: "bigNumber",
    min: undefined,
    max: undefined,
    precision: undefined,
  };
}

/** A decimal number. Precision 0 to 10, default 2. */
export function decimal(schemaName: string, options: DecimalOptions): NumberColumn {
  return numberColumn("decimal", schemaName, options, 2);
}

/** An amount of money. Precision 0 to 4, default 2. Dataverse adds the currency and exchange rate columns. */
export function money(schemaName: string, options: DecimalOptions): NumberColumn {
  return numberColumn("money", schemaName, options, 2);
}

/** A floating point number. Precision 0 to 5, default 2. */
export function float(schemaName: string, options: DecimalOptions): NumberColumn {
  return numberColumn("float", schemaName, options, 2);
}

/** A number with a precision. */
function numberColumn(
  kind: "decimal" | "money" | "float",
  schemaName: string,
  options: DecimalOptions,
  precision: number,
): NumberColumn {
  return {
    ...columnBase(schemaName, options),
    kind,
    min: options.min,
    max: options.max,
    precision: options.precision ?? precision,
  };
}
