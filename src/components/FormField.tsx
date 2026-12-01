import React, { useId } from 'react';

export interface FormFieldProps {
  label: string;
  htmlFor?: string;
  hint?: string;
  error?: string;
  required?: boolean;
  children:
    | React.ReactNode
    | ((ids: { inputId: string; describedBy?: string }) => React.ReactNode);
  className?: string;
}

export const FormField: React.FC<FormFieldProps> = ({
  label,
  htmlFor,
  hint,
  error,
  required = false,
  children,
  className = '',
}) => {
  const autoId = useId();
  const inputId = htmlFor || `field-${autoId}`;
  const hintId = hint ? `${inputId}-hint` : undefined;
  const errorId = error ? `${inputId}-error` : undefined;
  const describedBy =
    [hintId, errorId].filter(Boolean).join(' ') || undefined;

  return (
    <div className={`space-y-1 ${className}`}>
      <label
        htmlFor={inputId}
        className="block text-sm font-medium text-ink-2"
      >
        {label}
        {required && (
          <span className="text-accent-600 ml-0.5" aria-hidden="true">
            *
          </span>
        )}
      </label>
      {hint && (
        <p id={hintId} className="text-xs text-mut">
          {hint}
        </p>
      )}
      {typeof children === 'function'
        ? children({ inputId, describedBy })
        : children}
      {error && (
        <p id={errorId} role="alert" className="text-xs text-accent-600">
          {error}
        </p>
      )}
    </div>
  );
};
