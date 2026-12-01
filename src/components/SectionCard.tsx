import React from 'react';

export interface SectionCardProps {
  title?: string;
  subtitle?: React.ReactNode;
  headerActions?: React.ReactNode;
  children: React.ReactNode;
  maxWidth?: 'none' | 'xl' | '2xl' | '3xl' | '4xl';
  centered?: boolean;
  bodyClassName?: string;
  className?: string;
}

const MAX_WIDTH_CLASSES: Record<
  NonNullable<SectionCardProps['maxWidth']>,
  string
> = {
  none: '',
  xl: 'max-w-xl',
  '2xl': 'max-w-2xl',
  '3xl': 'max-w-3xl',
  '4xl': 'max-w-4xl',
};

export const SectionCard: React.FC<SectionCardProps> = ({
  title,
  subtitle,
  headerActions,
  children,
  maxWidth = 'none',
  centered = false,
  bodyClassName = 'p-5',
  className = '',
}) => {
  return (
    <section
      className={`bg-paper border border-line rounded-md overflow-hidden ${
        MAX_WIDTH_CLASSES[maxWidth]
      } ${centered ? 'mx-auto' : ''} ${className}`}
    >
      {(title || subtitle || headerActions) && (
        <div className="px-5 py-3.5 border-b border-line flex flex-wrap items-center justify-between gap-3">
          <div>
            {title && (
              <h2 className="text-lg font-semibold text-ink">{title}</h2>
            )}
            {subtitle && (
              <div className="text-sm text-mut mt-0.5">{subtitle}</div>
            )}
          </div>
          {headerActions && (
            <div className="flex flex-wrap items-center gap-2">
              {headerActions}
            </div>
          )}
        </div>
      )}
      <div className={bodyClassName}>{children}</div>
    </section>
  );
};
