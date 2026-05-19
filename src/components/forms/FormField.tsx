import type { ReactNode } from "react";

type FormFieldProps = {
  label: string;
  htmlFor: string;
  helper?: string;
  error?: string;
  required?: boolean;
  children: ReactNode;
};

export function FormField({
  label,
  htmlFor,
  helper,
  error,
  required,
  children,
}: FormFieldProps) {
  return (
    <div className="grid grid-cols-1 gap-1 sm:grid-cols-[10rem_1fr] sm:items-start sm:gap-4">
      <label htmlFor={htmlFor} className="text-sm font-medium sm:pt-2.5">
        {label}
        {required && <span className="text-error"> *</span>}
      </label>
      <div className="min-w-0">
        {children}
        {error && (
          <p className="mt-1 text-xs text-error" role="alert">
            {error}
          </p>
        )}
        {helper && !error && (
          <p className="mt-1 text-xs text-base-content/60">{helper}</p>
        )}
      </div>
    </div>
  );
}
