import React from 'react';

export type AlertBannerTone = 'info' | 'warning' | 'danger' | 'success';

export interface AlertBannerProps {
  tone?: AlertBannerTone;
  title?: string;
  icon?: React.ReactNode;
  children: React.ReactNode;
  actions?: React.ReactNode;
  liveRole?: 'alert' | 'status';
  className?: string;
}

const BANNER_CLASSES: Record<AlertBannerTone, string> = {
  info: 'border-brand-200 bg-brand-50 text-brand-800',
  success: 'border-brand-200 bg-brand-50 text-brand-800',
  warning: 'border-gold-100 bg-gold-50 text-gold-700',
  danger: 'border-accent-100 bg-accent-50 text-accent-600',
};

export const AlertBanner: React.FC<AlertBannerProps> = ({
  tone = 'info',
  title,
  icon,
  children,
  actions,
  liveRole,
  className = '',
}) => {
  return (
    <div
      role={liveRole}
      className={`rounded-md border px-4 py-3 text-sm flex flex-wrap items-start justify-between gap-3 ${BANNER_CLASSES[tone]} ${className}`}
    >
      <div className="flex items-start gap-3 min-w-0 flex-1">
        {icon && <div className="shrink-0 mt-0.5">{icon}</div>}
        <div className="space-y-0.5 min-w-0 flex-1">
          {title && <div className="font-semibold">{title}</div>}
          <div>{children}</div>
        </div>
      </div>
      {actions && (
        <div className="flex flex-wrap items-center gap-2 shrink-0">
          {actions}
        </div>
      )}
    </div>
  );
};
