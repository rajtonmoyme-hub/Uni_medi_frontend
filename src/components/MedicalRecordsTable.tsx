import React from 'react';
import { Eye, Download } from 'lucide-react';
import { DataList } from './DataList';
import { StatusBadge } from './StatusBadge';

export interface MedicalRecordsTableProps {
  title: string;
  subtitle?: string;
  documents: any[];
  paginate?: boolean;
  pageSize?: number;
  emptyMessage?: string;
  headerActions?: React.ReactNode;
  toolbar?: React.ReactNode;
  selectable?: boolean;
  selectedIds?: string[];
  onToggleRow?: (id: string) => void;
  onToggleAll?: (checked: boolean) => void;
  onInspectDocument: (doc: any) => void;
  onDownloadPdf?: (doc: any) => void;
  extraRowActions?: (doc: any) => React.ReactNode;
}

export const MedicalRecordsTable: React.FC<MedicalRecordsTableProps> = ({
  title,
  subtitle,
  documents,
  paginate = true,
  pageSize = 10,
  emptyMessage = 'No medical records found.',
  headerActions,
  toolbar,
  selectable = false,
  selectedIds,
  onToggleRow,
  onToggleAll,
  onInspectDocument,
  onDownloadPdf,
  extraRowActions,
}) => {
  return (
    <DataList
      title={title}
      subtitle={subtitle}
      data={documents}
      paginate={paginate}
      pageSize={pageSize}
      selectable={selectable}
      selectedIds={selectedIds}
      onToggleRow={onToggleRow}
      onToggleAll={onToggleAll}
      getRowId={(r: any) => r.id}
      emptyMessage={emptyMessage}
      headerActions={headerActions}
      toolbar={toolbar}
      columns={[
        {
          key: 'code',
          header: 'Record Code',
          render: (doc: any) => (
            <div className="space-y-0.5">
              <div className="font-mono text-xs text-ink-2">
                {doc.documentCode}
              </div>
              <StatusBadge label={doc.type} />
            </div>
          ),
        },
        {
          key: 'title',
          header: 'Title',
          render: (doc: any) => (
            <div>
              <div className="font-medium text-ink">{doc.title}</div>
              {doc.summary && (
                <div className="text-xs text-mut">{doc.summary}</div>
              )}
            </div>
          ),
        },
        {
          key: 'source',
          header: 'Clinician / Facility',
          render: (doc: any) => (
            <div className="text-sm">
              <div>
                {doc.doctor?.patientUser?.name ||
                  doc.doctorNameSnapshot ||
                  'Clinical Staff'}
              </div>
              <div className="text-xs text-mut">
                {doc.workspace?.name ||
                  doc.workspaceNameSnapshot ||
                  'Independent Chamber'}
              </div>
            </div>
          ),
        },
        {
          key: 'date',
          header: 'Date',
          render: (doc: any) => (
            <span className="font-mono text-sm text-mut tabular-nums">
              {new Date(doc.createdAt).toLocaleDateString()}
            </span>
          ),
        },
        {
          key: 'actions',
          header: 'Actions',
          align: 'right',
          render: (doc: any) => (
            <div className="inline-flex items-center justify-end gap-1.5">
              <button
                type="button"
                onClick={() => onInspectDocument(doc)}
                className="btn-secondary !px-2.5 !py-1"
              >
                <Eye className="w-3.5 h-3.5" aria-hidden="true" />
                <span>View</span>
              </button>
              {onDownloadPdf && (
                <button
                  type="button"
                  onClick={() => onDownloadPdf(doc)}
                  className="btn-secondary !px-2.5 !py-1"
                >
                  <Download className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>PDF</span>
                </button>
              )}
              {extraRowActions?.(doc)}
            </div>
          ),
        },
      ]}
    />
  );
};
