import React from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';

export interface PaginationBarProps {
  currentPage: number;
  totalPages: number;
  totalItems: number;
  startIndex: number;
  endIndex: number;
  itemsPerPage: number;
  onPageChange: (page: number) => void;
}

export const PaginationBar: React.FC<PaginationBarProps> = ({
  currentPage,
  totalPages,
  totalItems,
  startIndex,
  endIndex,
  itemsPerPage,
  onPageChange,
}) => {
  const pageNumbers: number[] = [];
  if (totalPages <= 7) {
    for (let i = 1; i <= totalPages; i += 1) pageNumbers.push(i);
  } else {
    const start = Math.max(1, currentPage - 2);
    const end = Math.min(totalPages, currentPage + 2);
    if (start > 1) pageNumbers.push(1);
    for (let i = start; i <= end; i += 1) pageNumbers.push(i);
    if (end < totalPages) pageNumbers.push(totalPages);
  }

  return (
    <div className="px-4 py-2.5 sm:px-5 border-t border-line bg-paper-2 flex flex-wrap items-center justify-between gap-3 text-xs text-mut">
      <div className="flex flex-wrap items-center gap-2">
        <span>
          Showing{' '}
          <strong className="font-mono font-semibold text-ink">
            {startIndex + 1}–{endIndex}
          </strong>{' '}
          of{' '}
          <strong className="font-mono font-semibold text-ink">
            {totalItems}
          </strong>
        </span>
        <span aria-hidden="true">·</span>
        <span className="font-mono">{itemsPerPage} per page</span>
      </div>

      <nav
        aria-label="Table pagination"
        className="inline-flex items-center gap-1"
      >
        <button
          type="button"
          disabled={currentPage <= 1}
          onClick={() => onPageChange(Math.max(1, currentPage - 1))}
          aria-label="Previous page"
          className="inline-flex items-center gap-1 rounded border border-line bg-paper px-2 py-1 text-xs font-medium text-ink-2 hover:bg-paper-3 disabled:opacity-45 disabled:pointer-events-none"
        >
          <ChevronLeft className="w-3.5 h-3.5" aria-hidden="true" />
          <span>Prev</span>
        </button>

        {pageNumbers.map((pageNum, idx) => {
          const prevPage = pageNumbers[idx - 1];
          const showEllipsis = prevPage && pageNum - prevPage > 1;
          return (
            <React.Fragment key={pageNum}>
              {showEllipsis && <span className="px-1 text-mut">…</span>}
              <button
                type="button"
                onClick={() => onPageChange(pageNum)}
                aria-current={currentPage === pageNum ? 'page' : undefined}
                className={`min-w-[1.75rem] rounded border px-2 py-1 text-xs font-mono font-medium transition-colors ${
                  currentPage === pageNum
                    ? 'border-brand-700 bg-brand-700 text-white'
                    : 'border-line bg-paper text-ink-2 hover:bg-paper-3'
                }`}
              >
                {pageNum}
              </button>
            </React.Fragment>
          );
        })}

        <button
          type="button"
          disabled={currentPage >= totalPages}
          onClick={() => onPageChange(Math.min(totalPages, currentPage + 1))}
          aria-label="Next page"
          className="inline-flex items-center gap-1 rounded border border-line bg-paper px-2 py-1 text-xs font-medium text-ink-2 hover:bg-paper-3 disabled:opacity-45 disabled:pointer-events-none"
        >
          <span>Next</span>
          <ChevronRight className="w-3.5 h-3.5" aria-hidden="true" />
        </button>
      </nav>
    </div>
  );
};
