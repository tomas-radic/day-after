"use client";
// Form fields used by all sheets. Each one shows a value and reports a new one (a "controlled" field).
import { useId } from "react";
import { HALF_HOURS } from "@/lib/time";
import { usePreferences } from "./preferences";

type TextFieldProps = {
  label: string;
  value: string;
  onChange: (value: string) => void;
} & Omit<React.ComponentProps<"input">, "value" | "onChange">;

export function TextField({ label, value, onChange, ...input }: TextFieldProps) {
  return (
    <label className="f">
      <span>{label}</span>
      <input {...input} value={value} onChange={(event) => onChange(event.target.value)} />
    </label>
  );
}

type ChoiceProps<Value extends string | number> = {
  label: string;
  value: Value | null;
  options: readonly (readonly [value: Value, label: string])[];
  onChange: (value: Value) => void;
};

/** Radio buttons drawn as pills. "Value" is a type parameter, so onChange gets back exactly the option's type. */
export function Choice<Value extends string | number>({ label, value, options, onChange }: ChoiceProps<Value>) {
  const name = useId();
  return (
    <fieldset>
      <legend>{label}</legend>
      <div className="pills">
        {options.map(([option, text]) => (
          <label key={option} className="pill">
            <input type="radio" name={name} checked={option === value} onChange={() => onChange(option)} />
            {text}
          </label>
        ))}
      </div>
    </fieldset>
  );
}

export type LocalMoment = { date: string; time: string };

/** A date plus a list of half hours. */
export function MomentField({ label, value, onChange }: { label: string; value: LocalMoment; onChange: (value: LocalMoment) => void }) {
  const { t } = usePreferences();
  return (
    <fieldset className="f">
      <legend>{label}</legend>
      <div className="moment">
        <input type="date" aria-label={`${label}, ${t("session.date")}`} value={value.date} onChange={(event) => onChange({ ...value, date: event.target.value })} />
        <select aria-label={`${label}, ${t("session.time")}`} value={value.time} onChange={(event) => onChange({ ...value, time: event.target.value })}>
          {HALF_HOURS.map((time) => <option key={time}>{time}</option>)}
        </select>
      </div>
    </fieldset>
  );
}

type StepperProps = { value: number; less: string; more: string; onLess: () => void; onMore: () => void; disabled?: boolean };

export function Stepper({ value, less, more, onLess, onMore, disabled }: StepperProps) {
  return (
    <span className="step">
      <button type="button" aria-label={less} onClick={onLess} disabled={disabled}>−</button>
      <output>{value}</output>
      <button type="button" aria-label={more} onClick={onMore} disabled={disabled}>+</button>
    </span>
  );
}
