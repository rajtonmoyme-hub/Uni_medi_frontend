import React from 'react';
import { ModalDialog } from './ModalDialog';

export interface ApproveAppointmentModalProps {
  appointment: any | null;
  serial: string;
  date: string;
  timeWindow: string;
  customTime: string;
  notes: string;
  submitting: boolean;
  usedSerials: number[];
  onClose: () => void;
  onSerialChange: (val: string) => void;
  onDateChange: (val: string) => void;
  onTimeWindowChange: (val: string) => void;
  onCustomTimeChange: (val: string) => void;
  onNotesChange: (val: string) => void;
  onSubmit: (e: React.FormEvent) => void;
}

export const ApproveAppointmentModal: React.FC<
  ApproveAppointmentModalProps
> = ({
  appointment,
  serial,
  date,
  timeWindow,
  customTime,
  notes,
  submitting,
  usedSerials,
  onClose,
  onSerialChange,
  onDateChange,
  onTimeWindowChange,
  onCustomTimeChange,
  onNotesChange,
  onSubmit,
}) => {
  const intervals: string[] =
    Array.isArray(appointment?.chamberArrivalIntervals) &&
    appointment.chamberArrivalIntervals.length > 0
      ? appointment.chamberArrivalIntervals
      : [
          '3:00 PM - 4:00 PM',
          '4:00 PM - 5:00 PM',
          '5:00 PM - 6:00 PM',
          '6:00 PM - 7:00 PM',
        ];

  return (
    <ModalDialog
      open={Boolean(appointment)}
      onClose={onClose}
      title={
        appointment?.status === 'APPROVED'
          ? 'Update Assigned Arrival Time & Serial'
          : 'Approve Appointment & Assign Serial'
      }
      subtitle={
        appointment
          ? `${appointment.patient?.name} (${appointment.patient?.uniqueId}) · ${appointment.doctor?.patientUser?.name}`
          : undefined
      }
    >
      {appointment && (
        <form onSubmit={onSubmit} className="space-y-4">
          <div className="rounded-md border border-line bg-paper-2 p-3 text-xs space-y-1.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-mut">Doctor Chamber Window:</span>
              <span className="inline-flex items-center rounded border border-brand-200 bg-brand-50 px-2 py-0.5 font-mono font-semibold text-brand-800">
                {appointment.chamberSessionWindow || appointment.timeSlot}
              </span>
            </div>
            <div className="text-mut">
              Schedule:{' '}
              <span className="text-ink-2">
                {appointment.chamberScheduleLabel || 'Configured Hours'}
                {appointment.chamberRoomNumber
                  ? ` · ${appointment.chamberRoomNumber}`
                  : ''}
              </span>
            </div>
            {appointment.reason && (
              <div className="text-mut">
                Patient Reason:{' '}
                <span className="text-ink-2">{appointment.reason}</span>
              </div>
            )}
            <div className="text-mut pt-1 border-t border-line">
              Assigned serials on{' '}
              <span className="font-mono text-ink-2">
                {date || appointment.appointmentDate}
              </span>
              :{' '}
              <span className="font-mono text-ink">
                {usedSerials.length > 0
                  ? usedSerials.map((s) => `#${s}`).join(', ')
                  : 'None yet'}
              </span>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label
                htmlFor="ws-approve-serial"
                className="block text-sm font-medium text-ink-2 mb-1"
              >
                Patient Serial Number
              </label>
              <input
                id="ws-approve-serial"
                type="number"
                min={1}
                step={1}
                required
                value={serial}
                onChange={(e) => onSerialChange(e.target.value)}
                placeholder="e.g. 4"
                className="w-full rounded-md border border-line bg-paper px-3 py-2 text-base font-mono text-ink"
              />
            </div>
            <div>
              <label
                htmlFor="ws-approve-date"
                className="block text-sm font-medium text-ink-2 mb-1"
              >
                Consultation Date
              </label>
              <input
                id="ws-approve-date"
                type="date"
                required
                value={date}
                onChange={(e) => onDateChange(e.target.value)}
                className="w-full rounded-md border border-line bg-paper px-3 py-2 text-base font-mono text-ink"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="ws-approve-interval"
              className="block text-sm font-medium text-ink-2 mb-1"
            >
              Assigned Arrival Time Window (Inside Session)
            </label>
            <select
              id="ws-approve-interval"
              required
              value={timeWindow}
              onChange={(e) => onTimeWindowChange(e.target.value)}
              className="w-full rounded-md border border-line bg-paper px-3 py-2 text-base font-mono text-ink"
            >
              {intervals.map((interval) => (
                <option key={interval} value={interval}>
                  {interval}
                </option>
              ))}
              <option value="__CUSTOM__">Custom arrival interval...</option>
            </select>
            {timeWindow === '__CUSTOM__' && (
              <input
                type="text"
                required
                value={customTime}
                onChange={(e) => onCustomTimeChange(e.target.value)}
                placeholder="e.g. 4:00 PM - 5:00 PM"
                className="mt-2 w-full rounded-md border border-line bg-paper px-3 py-2 text-base font-mono text-ink"
              />
            )}
            <p className="text-xs text-mut mt-1">
              The patient will be notified immediately with this arrival window
              and their serial number.
            </p>
          </div>

          <div>
            <label
              htmlFor="ws-approve-notes"
              className="block text-sm font-medium text-ink-2 mb-1"
            >
              Arrival Instructions / Room Note (Optional)
            </label>
            <input
              id="ws-approve-notes"
              type="text"
              value={notes}
              onChange={(e) => onNotesChange(e.target.value)}
              placeholder="e.g. Please report to Room 302 15 minutes early"
              className="w-full rounded-md border border-line bg-paper px-3 py-2 text-sm text-ink"
            />
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="btn-secondary"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="btn-primary"
            >
              {submitting
                ? 'Confirming...'
                : `Confirm Serial #${serial || '?'} & Notify Patient`}
            </button>
          </div>
        </form>
      )}
    </ModalDialog>
  );
};
