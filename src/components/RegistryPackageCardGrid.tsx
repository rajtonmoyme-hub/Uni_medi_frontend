import React from 'react';
import { Building2 } from 'lucide-react';
import { StatusBadge } from './StatusBadge';

export interface RegistryPackageCardGridProps {
  packages: any[];
  onOpenWorkspace?: (workspaceId: string) => void;
  emptyMessage?: string;
}

export const RegistryPackageCardGrid: React.FC<
  RegistryPackageCardGridProps
> = ({
  packages,
  onOpenWorkspace,
  emptyMessage = 'No health packages offered by this workspace yet.',
}) => {
  if (!packages || packages.length === 0) {
    return (
      <div className="rounded-md border border-line bg-paper px-4 py-6 text-center text-sm text-mut">
        {emptyMessage}
      </div>
    );
  }

  return (
    <div className="package-card-grid">
      {packages.map((pkg: any) => {
        const price = Number(pkg.price || 0);
        const origPrice = pkg.originalPrice ? Number(pkg.originalPrice) : null;
        return (
          <article key={pkg.id} className="package-card">
            <div className="space-y-1.5">
              <div className="flex items-start justify-between gap-2">
                <h3 className="text-base font-semibold text-ink leading-snug">
                  {pkg.title}
                </h3>
                <StatusBadge label={pkg.isActive ? 'ACTIVE' : 'PAUSED'} />
              </div>
              <div className="flex flex-wrap items-center gap-1.5 text-xs text-mut">
                {pkg.packageCode && (
                  <span className="font-mono text-ink-2">
                    {pkg.packageCode}
                  </span>
                )}
                {pkg.workspace && (
                  <>
                    <span>·</span>
                    {onOpenWorkspace && pkg.workspace.id ? (
                      <button
                        type="button"
                        onClick={() => onOpenWorkspace(pkg.workspace.id)}
                        className="inline-flex items-center gap-1 font-semibold text-brand-800 hover:text-brand-900 underline underline-offset-2 text-left"
                      >
                        <Building2
                          className="w-3 h-3 shrink-0"
                          aria-hidden="true"
                        />
                        <span>{pkg.workspace.name}</span>
                      </button>
                    ) : (
                      <span className="font-medium text-ink-2">
                        {pkg.workspace.name}
                      </span>
                    )}
                    {pkg.workspace.area && (
                      <span>({pkg.workspace.area})</span>
                    )}
                  </>
                )}
              </div>
            </div>

            <div className="space-y-2.5">
              {(pkg.tagline || pkg.description) && (
                <p className="text-xs text-mut leading-relaxed">
                  {pkg.tagline || pkg.description}
                </p>
              )}
              {Array.isArray(pkg.includedTests) &&
                pkg.includedTests.length > 0 && (
                  <div className="flex flex-wrap gap-1">
                    {pkg.includedTests.map((testName: string, i: number) => (
                      <span
                        key={i}
                        className="inline-flex items-center rounded bg-paper-2 border border-line px-2 py-0.5 text-xs text-ink-2"
                      >
                        {testName}
                      </span>
                    ))}
                  </div>
                )}
            </div>

            <div className="pt-2.5 border-t border-line flex items-end justify-between gap-2">
              <div className="text-xs text-mut">
                {pkg.durationLabel || 'Comprehensive Package'}
              </div>
              <div className="text-right">
                {origPrice && origPrice > price && (
                  <div className="text-xs font-mono text-mut line-through">
                    {origPrice.toLocaleString()} Tk
                  </div>
                )}
                <div className="text-base font-semibold font-mono text-brand-700">
                  {price.toLocaleString()} Tk
                </div>
              </div>
            </div>
          </article>
        );
      })}
    </div>
  );
};
