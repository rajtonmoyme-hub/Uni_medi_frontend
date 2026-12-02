import React from 'react';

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
