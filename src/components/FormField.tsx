import { useId, type ReactNode } from "react";

type FormFieldProps = {
  label: string;
  optional?: boolean;
  error?: string;
  children: (field: {
    id: string;
    "aria-invalid": boolean;
    "aria-describedby": string | undefined;
  }) => ReactNode;
};

export const inputStyle =
  "mt-2 min-h-12 w-full rounded-md border border-ink/20 bg-surface px-4 py-3 aria-invalid:border-error";

// A label, its input, and the message under it when something is wrong
export default function FormField({
  label,
  optional,
  error,
  children,
}: FormFieldProps) {
  const id = useId();

  return (
    <div>
      <label htmlFor={id} className="font-medium">
        {label}
        {optional && <span className="font-normal text-muted"> (اختياري)</span>}
      </label>
      {children({
        id,
        "aria-invalid": Boolean(error),
        "aria-describedby": error ? `${id}-error` : undefined,
      })}
      {error && (
        <p id={`${id}-error`} className="mt-1 text-sm font-medium text-error">
          {error}
        </p>
      )}
    </div>
  );
}
