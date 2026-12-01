// Checkbox group for a closed multi-choice list (copied from the CM console,
// ui/src/components/FormControls.tsx). Values selected but not offered (e.g. a
// scope the partner may not ask for) stay visible, flagged.
import { useId } from "react";

// The mark of a required field (the usual red star). Screen readers get
// aria-required on the control instead.
export function Req() {
  return (
    <span className="req" aria-hidden="true">
      {" "}*
    </span>
  );
}

// The note that explains the star, at the top of a form.
export function ReqLegend() {
  return (
    <p className="muted req-legend">
      <span className="req" aria-hidden="true">*</span> Required
    </p>
  );
}

export function CheckboxGroup({
  label,
  options,
  value,
  onChange,
  hint,
  error,
  flag = "not allowed — untick",
  required = false,
}: {
  label: string;
  options: string[];
  value: string[];
  onChange: (next: string[]) => void;
  hint?: React.ReactNode;
  error?: string | null;
  flag?: string;
  required?: boolean;
}) {
  const hintId = useId();
  const unknown = value.filter((v) => !options.includes(v));
  const toggle = (opt: string) =>
    onChange(value.includes(opt) ? value.filter((v) => v !== opt) : [...value, opt]);

  return (
    <fieldset className="field checks-field" aria-describedby={hintId}>
      <legend>
        {label}
        {required && <Req />}
      </legend>
      <div className="checks">
        {[...options, ...unknown].map((opt) => {
          const bad = unknown.includes(opt);
          return (
            <label key={opt} className={bad ? "check invalid" : "check"}>
              <input type="checkbox" checked={value.includes(opt)} onChange={() => toggle(opt)} />
              <code className="mono">{opt}</code>
              {bad && <span className="flag">{flag}</span>}
            </label>
          );
        })}
      </div>
      <div id={hintId}>
        {error && <div className="field-error">{error}</div>}
        {hint && <div className="hint">{hint}</div>}
      </div>
    </fieldset>
  );
}

// A choice from a code list (e.g. Master Data purposes): a select, labelled
// "Label (CODE)"; free text when there is no list (options null).
export function CodeSelect({
  id,
  value,
  onChange,
  options,
  labels = {},
  placeholder,
  choose = false,
  required = false,
}: {
  id: string;
  value: string;
  onChange: (next: string) => void;
  options: string[] | null;
  labels?: Record<string, string>;
  placeholder?: string;
  choose?: boolean;
  required?: boolean;
}) {
  if (options === null)
    return (
      <input
        id={id}
        type="text"
        autoComplete="off"
        aria-required={required || undefined}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
      />
    );
  const all = value && !options.includes(value) ? [...options, value] : options;
  return (
    <select id={id} aria-required={required || undefined} value={value} onChange={(e) => onChange(e.target.value)}>
      {choose && <option value="">Choose…</option>}
      {all.map((c) => (
        <option key={c} value={c}>
          {labels[c] && labels[c] !== c ? `${labels[c]} (${c})` : c}
        </option>
      ))}
    </select>
  );
}

// {code: label} of a code list.
export function codeLabels(list?: { values: { code: string; label: string }[] } | null) {
  return Object.fromEntries((list?.values ?? []).map((v) => [v.code, v.label]));
}
