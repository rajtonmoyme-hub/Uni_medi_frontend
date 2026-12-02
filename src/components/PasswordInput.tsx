import React, { useId, useState } from 'react';
import { Eye, EyeOff } from 'lucide-react';

export interface PasswordInputProps {
  id?: string;
  name?: string;
  label: string;
  hint?: string;
  value: string;
  onChange: (value: string) => void;
  autoComplete?: 'current-password' | 'new-password';
  enterKeyHint?: React.InputHTMLAttributes<HTMLInputElement>['enterKeyHint'];
  placeholder?: string;
  required?: boolean;
  minLength?: number;
  className?: string;
}

export const PasswordInput: React.FC<PasswordInputProps> = ({
  id,
  name = 'password',
  label,
  hint,
  value,
  onChange,
  autoComplete = 'current-password',
  enterKeyHint,
  placeholder,
  required = true,
  minLength,
  className = '',
}) => {
  const autoId = useId();
  const inputId = id || `password-${autoId}`;
  const hintId = hint ? `${inputId}-hint` : undefined;
  const [visible, setVisible] = useState(false);

  return (
    <div className={className}>
      <label
        htmlFor={inputId}
        className="block text-sm font-medium text-ink-2 mb-1"
      >
        {label}
      </label>
      {hint && (
        <span id={hintId} className="field-hint">
          {hint}
        </span>
      )}
      <div className="flex gap-1.5">
        <input
          id={inputId}
          name={name}
          type={visible ? 'text' : 'password'}
          required={required}
          minLength={
            minLength ?? (autoComplete === 'new-password' ? 6 : undefined)
          }
          autoComplete={autoComplete}
          enterKeyHint={enterKeyHint}
          aria-describedby={hintId}
          placeholder={placeholder}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className="flex-1 rounded-md border border-line bg-paper px-3 py-2 text-base text-ink"
        />
        <button
          type="button"
          aria-pressed={visible}
          aria-label={visible ? 'Hide password' : 'Show password'}
          onClick={() => setVisible((prev) => !prev)}
          className="btn-secondary !px-2.5"
        >
          {visible ? (
            <EyeOff className="w-4 h-4 text-mut" aria-hidden="true" />
          ) : (
            <Eye className="w-4 h-4 text-mut" aria-hidden="true" />
          )}
        </button>
      </div>
    </div>
  );
};
