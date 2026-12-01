import React from 'react';
import { DataList } from './DataList';

export interface HealthPackagesTableProps {
  title: string;
  subtitle?: string;
  packages: any[];
  paginate?: boolean;
  pageSize?: number;
  emptyMessage?: string;
  headerActions?: React.ReactNode;
  onInspectPackage: (pkg: any) => void;
  onViewHospitalDoctors?: (hospitalName: string) => void;
}

export const HealthPackagesTable: React.FC<HealthPackagesTableProps> = ({
  title,
  subtitle,
  packages,
  paginate = true,
  pageSize = 10,
  emptyMessage = 'No active health packages match your current filters.',
  headerActions,
  onInspectPackage,
  onViewHospitalDoctors,
}) => {
  return (
    <DataList
      title={title}
      subtitle={subtitle}
      data={packages}
      paginate={paginate}
      pageSize={pageSize}
      getRowId={(pkg: any) => pkg.id}
      emptyMessage={emptyMessage}
      headerActions={headerActions}
      columns={[
        {
          key: 'package',
          header: 'Package Name',
          render: (pkg: any) => (
            <div>
              <div className="font-semibold text-ink">{pkg.title}</div>
              <div className="font-mono text-xs text-mut">
                {pkg.packageCode || 'CHECKUP'} ·{' '}
                {pkg.durationLabel || 'Same Day'}
              </div>
            </div>
          ),
        },
        {
          key: 'hospital',
          header: 'Hospital / Facility',
          render: (pkg: any) => (
            <div>
              <div className="text-sm font-medium text-ink">
                {pkg.workspace?.name || 'Registered Facility'}
              </div>
              <div className="text-xs text-mut">
                {pkg.workspace?.area || 'Standard Care'}
              </div>
            </div>
          ),
        },
        {
          key: 'tests',
          header: 'Included Investigations',
          render: (pkg: any) => {
            const tests: string[] = Array.isArray(pkg.includedTests)
              ? pkg.includedTests
              : [];
            return (
              <div className="max-w-md">
                <span className="inline-block rounded bg-paper-2 border border-line px-1.5 py-0.5 font-mono text-[11px] font-medium text-ink-2 mr-1.5">
                  {tests.length || 1} Tests
                </span>
                <span className="text-xs text-mut">
                  {tests.slice(0, 3).join(', ')}
                  {tests.length > 3 ? ` +${tests.length - 3} more` : ''}
                </span>
              </div>
            );
          },
        },
        {
          key: 'price',
          header: 'Package Fee',
          align: 'right',
          render: (pkg: any) => {
            const price = Number(pkg.price || 0);
            const originalPrice = Number(pkg.originalPrice || 0);
            return (
              <div className="font-mono tabular-nums">
                <div className="text-sm font-semibold text-brand-700">
                  {price.toLocaleString()} Tk
                </div>
                {originalPrice > price && (
                  <div className="text-[11px] text-mut line-through">
                    {originalPrice.toLocaleString()} Tk
                  </div>
                )}
              </div>
            );
          },
        },
        {
          key: 'actions',
          header: 'Actions',
          align: 'right',
          render: (pkg: any) => (
            <div className="flex items-center justify-end gap-1.5">
              <button
                type="button"
                onClick={() => onInspectPackage(pkg)}
                className="btn-secondary !px-2.5 !py-1 text-xs"
              >
                Details
              </button>
              {onViewHospitalDoctors && pkg.workspace?.name && (
                <button
                  type="button"
                  onClick={() => onViewHospitalDoctors(pkg.workspace.name)}
                  className="btn-primary !px-2.5 !py-1 text-xs"
                >
                  Doctors
                </button>
              )}
            </div>
          ),
        },
      ]}
    />
  );
};
