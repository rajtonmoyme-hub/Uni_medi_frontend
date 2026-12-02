import React from 'react';

export interface TimeSlotBadgesProps {
  slots?: string[] | null;
  emptyLabel?: string;
  maxVisible?: number;
}

export const TimeSlotBadges: React.FC<TimeSlotBadgesProps> = ({
  slots,
  emptyLabel = 'No slots configured',
  maxVisible,
}) => {
  const list = Array.isArray(slots) ? slots : [];
  if (list.length === 0) {
    return <span className="text-xs text-mut">{emptyLabel}</span>;
  }

  const visible =
    typeof maxVisible === 'number' ? list.slice(0, maxVisible) : list;
  const hiddenCount = list.length - visible.length;

  return (
    <div className="flex flex-wrap gap-1">
      {visible.map((slot) => (
        <span
          key={slot}
          className="rounded border border-brand-200 bg-brand-50 px-1.5 py-0.5 font-mono text-[11px] text-brand-800"
        >
          {slot}
        </span>
      ))}
      {hiddenCount > 0 && (
        <span className="rounded border border-line bg-paper-2 px-1.5 py-0.5 font-mono text-[11px] text-mut">
          +{hiddenCount} more
        </span>
      )}
    </div>
  );
};
