import React from 'react';

export interface FilterTabOption<T extends string> {
  value: T;
  label: string;
  count?: number;
}

export interface FilterTabsProps<T extends string> {
  options: readonly FilterTabOption<T>[];
  value: T;
  onChange: (value: T) => void;
  ariaLabel?: string;
  size?: 'sm' | 'md';
  className?: string;
}

export function FilterTabs<T extends string>({
  options,
  value,
  onChange,
  ariaLabel = 'Filter options',
  size = 'md',
  className = '',
}: FilterTabsProps<T>) {
  const sizeClass = size === 'sm' ? '!px-2.5 !py-1 text-xs' : '';

  return (
    <div
      role="group"
      aria-label={ariaLabel}
      className={`flex flex-wrap items-center gap-2 ${className}`}
    >
      {options.map((opt) => {
        const isActive = opt.value === value;
        return (
          <button
            key={opt.value}
            type="button"
            aria-pressed={isActive}
            onClick={() => onChange(opt.value)}
            className={`${
              isActive ? 'btn-primary' : 'btn-secondary'
            } ${sizeClass}`}
          >
            <span>{opt.label}</span>
            {typeof opt.count === 'number' && (
              <span className="font-mono text-xs opacity-85">
                ({opt.count})
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}
