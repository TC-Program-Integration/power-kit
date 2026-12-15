/**
 * @file PickerResults.tsx
 * @description Result list rows for RecordPicker in single-select or multi-select mode.
 */

/** Props for PickerResults. */
export interface PickerResultsProps {
  rows: readonly Xrm.LookupValue[];
  multiple: boolean;
  picked: readonly Xrm.LookupValue[];
  onToggle: (row: Xrm.LookupValue) => void;
  onChoose: (row: Xrm.LookupValue) => void;
}

/** Renders the selectable rows of RecordPicker. */
export function PickerResults({ rows, multiple, picked, onToggle, onChoose }: PickerResultsProps) {
  return (
    <div className="pp-record-picker-results">
      {rows.map((row) =>
        multiple ? (
          <label key={row.id}>
            <input
              type="checkbox"
              checked={picked.some((r) => r.id === row.id)}
              onChange={() => {
                onToggle(row);
              }}
            />
            {row.name}
          </label>
        ) : (
          <button
            key={row.id}
            type="button"
            onClick={() => {
              onChoose(row);
            }}
          >
            {row.name}
          </button>
        ),
      )}
    </div>
  );
}
