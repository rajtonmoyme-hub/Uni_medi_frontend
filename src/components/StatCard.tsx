import React from 'react';

export type StatCardTone = 'default' | 'brand' | 'warning' | 'danger';

export interface StatCardProps {
  label: string;
  value: React.ReactNode;
  helper?: React.ReactNode;
  helperMono?: boolean;
  tone?: StatCardTone;
  onClick?: () => void;
  linkStyleLabel?: boolean;
  className?: string;
}

const VALUE_TONE_CLASSES: Record<StatCardTone, string> = {
  default: 'text-ink',
  brand: 'text-brand-700',
  warning: 'text-gold-700',
  danger: 'text-accent-600',
};

export const StatCard: React.FC<StatCardProps> = ({
  label,
  value,
  helper,
  helperMono = false,
  tone = 'default',
  onClick,
  linkStyleLabel = false,
  className = '',
}) => {
  const content = (
    <>
      <div
        className={
          linkStyleLabel
            ? 'text-sm font-medium text-brand-800 underline underline-offset-2'
            : 'text-sm text-mut'
        }
      >
        {label}
      </div>
      <div
        className={`text-2xl font-semibold font-mono tabular-nums mt-1 ${VALUE_TONE_CLASSES[tone]}`}
      >
        {value}
      </div>
      {helper && (
        <div
          className={`text-xs text-mut mt-1 ${
            helperMono ? 'font-mono' : ''
          }`}
        >
          {helper}
        </div>
      )}
    </>
  );

  if (onClick) {
    return (
      <button
        type="button"
        onClick={onClick}
        className={`text-left bg-paper border border-line hover:border-brand-400 rounded-md p-4 transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-brand-700 focus-visible:outline-offset-2 ${className}`}
      >
        {content}
      </button>
    );
  }

  return (
    <div
      className={`bg-paper border border-line rounded-md p-4 ${className}`}
    >
      {content}
    </div>
  );
};

export interface StatCardGridProps {
  columns?: 2 | 3 | 4;
  children: React.ReactNode;
  className?: string;
}

const GRID_COL_CLASSES: Record<2 | 3 | 4, string> = {
  2: 'grid-cols-1 sm:grid-cols-2',
  3: 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3',
  4: 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-4',
};

export const StatCardGrid: React.FC<StatCardGridProps> = ({
  columns = 4,
  children,
  className = '',
}) => {
  return (
    <div className={`grid ${GRID_COL_CLASSES[columns]} gap-4 ${className}`}>
      {children}
    </div>
  );
};
