import type { SubjectAuthConfig } from "../api/types";
import { CodeSelect, Req } from "./FormControls";

// The subject ID types a request may use. With the national-ID login on, the
// subject is the person who logs in, so only the types the login accepts (the
// national ID) remain: the subject cannot log in with any other ID. Other IDs
// the install requires (e.g. the Farmer ID) are asked for separately.
export function subjectIdTypes(options: string[], auth?: SubjectAuthConfig | null): string[] {
  if (!auth?.enabled || !auth.id_types?.length) return options;
  return options.filter((t) => auth.id_types.includes(t));
}

// The IDs the install requires besides the subject ID (all of them, except
// the subject's own type).
export function otherRequiredIds(required: string[] | undefined, idType: string): string[] {
  return (required ?? []).filter((t) => t !== idType);
}

// The subject: its ID (a fixed type when only one is possible, else a choice)
// and every other ID the install requires, each in its own field.
export function SubjectFields({
  idType,
  onIdType,
  idTypeOptions,
  idTypeLabels,
  idValue,
  onIdValue,
  requiredIds,
  extraIds,
  onExtraIds,
}: {
  idType: string;
  onIdType: (next: string) => void;
  idTypeOptions: string[];
  idTypeLabels: Record<string, string>;
  idValue: string;
  onIdValue: (next: string) => void;
  requiredIds: string[];
  extraIds: Record<string, string>;
  onExtraIds: (next: Record<string, string>) => void;
}) {
  const label = (t: string) => idTypeLabels[t] ?? t;
  const fixed = idTypeOptions.length === 1;
  return (
    <>
      <div className="grid-2">
        {!fixed && (
          <div className="field">
            <label htmlFor="id-type">
              ID type
              <Req />
            </label>
            <CodeSelect
              id="id-type"
              value={idType}
              onChange={onIdType}
              options={idTypeOptions}
              labels={idTypeLabels}
              required
            />
          </div>
        )}
        <div className="field">
          <label htmlFor="id-value">
            {fixed ? label(idType) : "ID number"}
            <Req />
          </label>
          <input
            id="id-value"
            type="text"
            aria-required="true"
            autoComplete="off"
            value={idValue}
            onChange={(e) => onIdValue(e.target.value)}
            placeholder="As on the subject's ID"
          />
          {fixed && <div className="hint">The subject logs in with this ID.</div>}
        </div>
      </div>
      {requiredIds.map((t) => (
        <div className="grid-2" key={t}>
          <div className="field">
            <label htmlFor={`id-${t}`}>
              {label(t)}
              <Req />
            </label>
            <input
              id={`id-${t}`}
              type="text"
              aria-required="true"
              autoComplete="off"
              value={extraIds[t] ?? ""}
              onChange={(e) => onExtraIds({ ...extraIds, [t]: e.target.value })}
              placeholder={`The subject's ${label(t)}`}
            />
            <div className="hint">Consent Manager staff check it in the registry before approving.</div>
          </div>
        </div>
      ))}
    </>
  );
}
