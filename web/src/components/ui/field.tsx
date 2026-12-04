"use client";

import { CircleAlert } from "lucide-react";
import { useId, type InputHTMLAttributes, type ReactNode, type TextareaHTMLAttributes } from "react";
import { cn } from "@/lib/cn";

const control =
  "w-full rounded-[var(--radius-control)] border bg-surface px-3 text-ink-900 placeholder:text-ink-500 " +
  "transition-colors duration-[var(--dur-micro)] focus-visible:outline-2 focus-visible:outline-offset-1 " +
  "disabled:cursor-not-allowed disabled:bg-paper-sunken";

type FieldShellProps = {
  label: string;
  help?: ReactNode;
  error?: string;
  /** Right-aligned note under the control, e.g. a character count. */
  counter?: string;
  children: (ids: { id: string; describedBy?: string; invalid: boolean }) => ReactNode;
};

/** Label above, helper below; an error replaces the helper and is wired via aria-describedby. */
export function Field({ label, help, error, counter, children }: FieldShellProps) {
  const id = useId();
  const helpId = `${id}-help`;
  const describedBy = error || help ? helpId : undefined;
  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={id} className="text-sm font-medium text-ink-900">
        {label}
      </label>
      {children({ id, describedBy, invalid: Boolean(error) })}
      {(error || help || counter) && (
        <div className="flex items-start justify-between gap-3 text-sm">
          {error ? (
            <p id={helpId} className="inline-flex items-start gap-1.5 text-risk-critical">
              <CircleAlert aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
              {error}
            </p>
          ) : help ? (
            <p id={helpId} className="text-ink-500">
              {help}
            </p>
          ) : (
            <span />
          )}
          {counter && <span className="shrink-0 text-ink-500 tabular-nums">{counter}</span>}
        </div>
      )}
    </div>
  );
}

type InputProps = Omit<InputHTMLAttributes<HTMLInputElement>, "id"> & {
  label: string;
  help?: ReactNode;
  error?: string;
};

export function TextInput({ label, help, error, className, ...rest }: InputProps) {
  return (
    <Field label={label} help={help} error={error}>
      {({ id, describedBy, invalid }) => (
        <input
          id={id}
          aria-describedby={describedBy}
          aria-invalid={invalid || undefined}
          className={cn(
            control,
            "h-11",
            invalid ? "border-risk-critical" : "border-line-strong",
            className,
          )}
          {...rest}
        />
      )}
    </Field>
  );
}

type TextareaProps = Omit<TextareaHTMLAttributes<HTMLTextAreaElement>, "id"> & {
  label: string;
  help?: ReactNode;
  error?: string;
  /** Shows "n / max" when maxLength is set. */
  showCount?: boolean;
};

export function TextArea({
  label,
  help,
  error,
  showCount,
  maxLength,
  value,
  className,
  ...rest
}: TextareaProps) {
  const length = typeof value === "string" ? value.length : 0;
  return (
    <Field
      label={label}
      help={help}
      error={error}
      counter={showCount && maxLength ? `${length.toLocaleString()} / ${maxLength.toLocaleString()}` : undefined}
    >
      {({ id, describedBy, invalid }) => (
        <textarea
          id={id}
          aria-describedby={describedBy}
          aria-invalid={invalid || undefined}
          maxLength={maxLength}
          value={value}
          className={cn(
            control,
            "min-h-32 resize-y py-2.5 leading-relaxed",
            invalid ? "border-risk-critical" : "border-line-strong",
            className,
          )}
          {...rest}
        />
      )}
    </Field>
  );
}
