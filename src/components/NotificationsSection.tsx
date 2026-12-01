import React from 'react';
import { CheckCheck } from 'lucide-react';
import { PageHeader } from './PageHeader';
import { FilterTabs, FilterTabOption } from './FilterTabs';
import { DataList } from './DataList';
import { StatusBadge, BadgeTone } from './StatusBadge';

export interface NotificationRowBase {
  rowId: string;
  category: string;
  title: string;
  message: string;
  createdAt: string;
  isUnread?: boolean;
  isInvitation?: boolean;
  isPendingAction?: boolean;
  [key: string]: any;
}

export interface NotificationsSectionProps<
  TFilter extends string,
  TRow extends NotificationRowBase = NotificationRowBase,
> {
  pageTitle?: string;
  pageSubtitle: string;
  listTitle: string;
  emptyMessage?: string;
  rows: TRow[];
  filterValue: TFilter;
  filterOptions: readonly FilterTabOption<TFilter>[];
  onFilterChange: (value: TFilter) => void;
  onMarkAllRead: () => void;
  categoryHeader?: string;
  detailsHeader?: string;
  renderCategoryBadge?: (row: TRow) => { label: string; tone?: BadgeTone };
  renderDetails?: (row: TRow) => React.ReactNode;
  renderActions?: (row: TRow) => React.ReactNode;
}

export function NotificationsSection<
  TFilter extends string,
  TRow extends NotificationRowBase = NotificationRowBase,
>({
  pageTitle = 'Notifications',
  pageSubtitle,
  listTitle,
  emptyMessage = 'No notifications in this view.',
  rows,
  filterValue,
  filterOptions,
  onFilterChange,
  onMarkAllRead,
  categoryHeader = 'Category',
  detailsHeader = 'Details',
  renderCategoryBadge,
  renderDetails,
  renderActions,
}: NotificationsSectionProps<TFilter, TRow>) {
  return (
    <div className="space-y-5">
      <PageHeader
        title={pageTitle}
        subtitle={pageSubtitle}
        actions={
          <button
            type="button"
            onClick={onMarkAllRead}
            className="btn-secondary"
          >
            <CheckCheck className="w-4 h-4" aria-hidden="true" />
            <span>Mark All Read</span>
          </button>
        }
      />

      <DataList
        title={listTitle}
        data={rows}
        getRowId={(r) => r.rowId}
        emptyMessage={emptyMessage}
        toolbar={
          <FilterTabs
            options={filterOptions}
            value={filterValue}
            onChange={onFilterChange}
            ariaLabel="Filter notifications"
          />
        }
        columns={[
          {
            key: 'category',
            header: categoryHeader,
            render: (row) => {
              if (renderCategoryBadge) {
                const badge = renderCategoryBadge(row);
                return <StatusBadge label={badge.label} tone={badge.tone} />;
              }
              return (
                <StatusBadge
                  label={row.isInvitation ? 'Invitation' : row.category}
                  tone={
                    row.isInvitation || row.isPendingAction
                      ? 'warning'
                      : row.isUnread
                        ? 'brand'
                        : 'neutral'
                  }
                />
              );
            },
          },
          {
            key: 'details',
            header: detailsHeader,
            render: (row) =>
              renderDetails ? (
                renderDetails(row)
              ) : (
                <div>
                  <div
                    className={`${
                      row.isUnread ? 'font-semibold' : 'font-medium'
                    } text-ink`}
                  >
                    {row.title}
                  </div>
                  <div className="text-sm text-mut mt-0.5">{row.message}</div>
                </div>
              ),
          },
          {
            key: 'time',
            header: 'Received',
            render: (row) => (
              <span className="font-mono text-xs text-mut tabular-nums">
                {new Date(row.createdAt).toLocaleString()}
              </span>
            ),
          },
          {
            key: 'actions',
            header: 'Actions',
            align: 'right',
            render: (row) =>
              renderActions ? (
                renderActions(row)
              ) : (
                <span className="text-xs text-mut">
                  {row.isUnread ? 'Unread' : 'Read'}
                </span>
              ),
          },
        ]}
      />
    </div>
  );
}
