import React from 'react';

export const PRESET_TIME_SLOTS: readonly string[] = [
  '09:00 AM',
  '10:00 AM',
  '11:00 AM',
  '12:00 PM',
  '02:00 PM',
  '03:00 PM',
  '04:00 PM',
  '05:00 PM',
  '06:00 PM',
  '07:00 PM',
  '08:00 PM',
  '09:00 PM',
];

export interface TimeSlotSelectorProps {
  label?: string;
  selectedSlots: string[];
  onChange: (nextSlots: string[]) => void;
  presets?: readonly string[];
  helperText?: string;
  compactLabel?: boolean;
}

export const TimeSlotSelector: React.FC<TimeSlotSelectorProps> = ({
  label = 'Available Consultation Time Slots',
  selectedSlots,
  onChange,
  presets = PRESET_TIME_SLOTS,
  helperText,
  compactLabel = false,
}) => {
  const toggleSlot = (slot: string) => {
    if (selectedSlots.includes(slot)) {
      onChange(selectedSlots.filter((s) => s !== slot));
    } else {
      onChange([...selectedSlots, slot]);
    }
  };

  return (
    <div>
      <div
        className={`block font-medium text-ink-2 mb-1.5 ${
          compactLabel ? 'text-xs' : 'text-sm'
        }`}
      >
        {label} ({selectedSlots.length} selected)
      </div>
      {helperText && (
        <p className="text-xs text-mut mb-2">{helperText}</p>
      )}
      <div
        role="group"
        aria-label={label}
        className="flex flex-wrap gap-1.5"
      >
        {presets.map((slot) => {
          const active = selectedSlots.includes(slot);
          return (
            <button
              key={slot}
              type="button"
              aria-pressed={active}
              onClick={() => toggleSlot(slot)}
              className={`rounded border px-2 py-1 text-xs font-mono transition-colors ${
                active
                  ? 'border-brand-700 bg-brand-700 text-white'
                  : 'border-line bg-paper text-ink-2 hover:bg-paper-3'
              }`}
            >
              {slot}
            </button>
          );
        })}
      </div>
    </div>
  );
};

export { TimeSlotBadges } from './TimeSlotBadges';
export type { TimeSlotBadgesProps } from './TimeSlotBadges';
