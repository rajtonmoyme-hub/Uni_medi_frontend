import React from 'react';

export interface InfoDetailItem {
  label: string;
  value: React.ReactNode;
  mono?: boolean;
  fullWidth?: boolean;
}

export interface InfoDetailGridProps {
  items: InfoDetailItem[];
  columns?: 2 | 3 | 4;
  className?: string;
}

const COL_CLASSES: Record<2 | 3 | 4, string> = {
  2: 'grid-cols-1 sm:grid-cols-2',
  3: 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3',
  4: 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-4',
};

export const InfoDetailGrid: React.FC<InfoDetailGridProps> = ({
  items,
  columns = 2,
  className = '',
}) => {
  return (
    <dl className={`grid ${COL_CLASSES[columns]} gap-3 ${className}`}>
      {items.map((item) => (
        <div
          key={item.label}
          className={`rounded-md border border-line bg-paper-2 px-3.5 py-2.5 ${
            item.fullWidth ? 'sm:col-span-full' : ''
          }`}
        >
          <dt className="text-xs font-medium text-mut">{item.label}</dt>
          <dd
            className={`text-sm font-medium text-ink mt-0.5 break-words ${
              item.mono ? 'font-mono' : ''
            }`}
          >
            {item.value || '—'}
          </dd>
        </div>
      ))}
    </dl>
  );
};
