import React from 'react';
import { AlertBanner } from './AlertBanner';
import { ModalDialog } from './ModalDialog';

export interface SelectedBookingChamberInfo {
  name: string;
  area: string;
  fee: number;
  schedule: string;
  sessionWindow: string;
  roomNumber: string | null;
}

export interface RequestAppointmentModalProps {
  doctor: any | null;
  workspaceId: string;
  selectedChamber: SelectedBookingChamberInfo | null;
  date: string;
  reason: string;
  error: string | null;
  submitting: boolean;
  onClose: () => void;
  onWorkspaceChange: (workspaceId: string) => void;
  onDateChange: (date: string) => void;
  onReasonChange: (reason: string) => void;
  onSubmit: (e: React.FormEvent) => void;
}

export const RequestAppointmentModal: React.FC<
  RequestAppointmentModalProps
> = ({
  doctor,
  workspaceId,
  selectedChamber,
  date,
  reason,
  error,
  submitting,
  onClose,
  onWorkspaceChange,
  onDateChange,
  onReasonChange,
  onSubmit,
}) => {
  return (
    <ModalDialog
      open={Boolean(doctor)}
      onClose={onClose}
      title="Request Appointment"
      subtitle={doctor ? `${doctor.name} (${doctor.specialty})` : undefined}
    >
      {doctor && (
        <form onSubmit={onSubmit} className="space-y-4">
          {error && (
            <AlertBanner tone="danger" liveRole="alert">
              {error}
            </AlertBanner>
          )}

          <div>
            <label
              htmlFor="booking-workspace"
              className="block text-sm font-medium text-ink-2 mb-1"
            >
              Select Hospital / Chamber
            </label>
            <select
              id="booking-workspace"
              required
              value={workspaceId}
              onChange={(e) => onWorkspaceChange(e.target.value)}
              className="w-full rounded-md border border-line bg-paper px-3 py-2 text-base text-ink"
            >
              {(doctor.affiliations || []).map((aff: any) => (
                <option key={aff.workspaceId} value={aff.workspaceId}>
                  {aff.workspaceName} ({aff.area || 'Facility'}) —{' '}
                  {Number(aff.consultationFee || 0).toLocaleString()} Tk ·{' '}
                  {aff.schedule || 'Standard Hours'}
                </option>
              ))}
              <option value="INDEPENDENT_CHAMBER">
                Independent Personal Chamber (
                {doctor.area || 'Direct Consultation'}) —{' '}
                {Number(doctor.defaultConsultationFee || 1000).toLocaleString()}{' '}
                Tk
              </option>
            </select>
          </div>

          {selectedChamber && (
            <div className="rounded-md border border-line bg-paper-2 p-3.5 space-y-2 text-xs">
              <div className="flex items-center justify-between gap-3">
                <div>
                  <div className="font-semibold text-ink text-sm">
                    {selectedChamber.name} ({selectedChamber.area})
                  </div>
                  <div className="text-mut mt-0.5">
                    Visiting Schedule: {selectedChamber.schedule}
                    {selectedChamber.roomNumber
                      ? ` · ${selectedChamber.roomNumber}`
                      : ''}
                  </div>
                </div>
                <div className="text-right shrink-0">
                  <div className="text-mut">Consultation Fee</div>
                  <div className="font-mono text-sm font-semibold text-brand-700">
                    {selectedChamber.fee.toLocaleString()} Tk
                  </div>
                </div>
              </div>
              <div className="pt-2 border-t border-line flex flex-wrap items-center justify-between gap-2">
                <span className="text-mut font-medium">
                  Total Chamber Session Window:
                </span>
                <span className="inline-flex items-center rounded border border-brand-200 bg-brand-50 px-2 py-0.5 font-mono text-xs font-semibold text-brand-800">
                  {selectedChamber.sessionWindow}
                </span>
              </div>
              <p className="text-[11px] text-mut leading-relaxed">
                You do not need to pick an exact sub-slot. Once Hospital Front
                Desk staff accepts your request, you will be notified with your
                assigned <strong>Serial Number</strong> and exact{' '}
                <strong>Arrival Time Window</strong> (e.g., 4:00 PM - 5:00 PM,
                Serial #4).
              </p>
            </div>
          )}

          <div>
            <label
              htmlFor="booking-date"
              className="block text-sm font-medium text-ink-2 mb-1"
            >
              Preferred Consultation Date
            </label>
            <input
              id="booking-date"
              type="date"
              required
              value={date}
              onChange={(e) => onDateChange(e.target.value)}
              className="w-full rounded-md border border-line bg-paper px-3 py-2 text-base font-mono text-ink"
            />
          </div>

          <div>
            <label
              htmlFor="booking-reason"
              className="block text-sm font-medium text-ink-2 mb-1"
            >
              Reason for Consultation
            </label>
            <input
              id="booking-reason"
              type="text"
              value={reason}
              onChange={(e) => onReasonChange(e.target.value)}
              placeholder="Routine checkup or symptoms..."
              className="w-full rounded-md border border-line bg-paper px-3 py-2 text-base text-ink"
            />
          </div>

          <div className="pt-2 flex justify-end gap-2">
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
              {submitting ? 'Submitting...' : 'Submit Request'}
            </button>
          </div>
        </form>
      )}
    </ModalDialog>
  );
};
