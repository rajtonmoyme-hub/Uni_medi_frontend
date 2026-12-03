import React, { useState } from 'react';
import { KeyRound } from 'lucide-react';
import { apiRequest } from '../services/api';
import { AlertBanner } from './AlertBanner';
import { PasswordInput } from './PasswordInput';
import { SectionCard } from './SectionCard';

export interface ChangePasswordCardProps {
  /** Optional callback invoked when the password is changed successfully */
  onSuccess?: (message: string) => void;
  /** Optional callback invoked when the change password request fails */
  onError?: (message: string) => void;
  /** Optional notice shown instead of the form (e.g., when managing a proxy dependent) */
  disabledNotice?: string;
  /** Optional maximum width matching surrounding profile card */
  maxWidth?: 'none' | 'xl' | '2xl' | '3xl' | '4xl';
  className?: string;
}

export const ChangePasswordCard: React.FC<ChangePasswordCardProps> = ({
  onSuccess,
  onError,
  disabledNotice,
  maxWidth = 'none',
  className = '',
}) => {
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [localError, setLocalError] = useState<string | null>(null);
  const [localSuccess, setLocalSuccess] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLocalError(null);
    setLocalSuccess(null);

    if (!currentPassword) {
      setLocalError('Please enter your current password.');
      return;
    }

    if (newPassword.length < 6) {
      setLocalError('New password must be at least 6 characters long.');
      return;
    }

    if (newPassword === currentPassword) {
      setLocalError('New password must be different from your current password.');
      return;
    }

    setSubmitting(true);
    try {
      const res = await apiRequest<{ message: string }>(
        '/auth/change-password',
        {
          method: 'POST',
          body: { currentPassword, newPassword },
        }
      );
      const msg = res.message || 'Password changed successfully.';
      setCurrentPassword('');
      setNewPassword('');
      setLocalSuccess(msg);
      onSuccess?.(msg);
    } catch (err: any) {
      const msg = err?.message || 'Failed to change password.';
      setLocalError(msg);
      onError?.(msg);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <SectionCard
      title="Change Password"
      subtitle="Update your account password. Changes apply across your Patient, Doctor, and Workspace sessions."
      maxWidth={maxWidth}
      bodyClassName="p-6"
      className={className}
    >
      {disabledNotice ? (
        <AlertBanner tone="info">{disabledNotice}</AlertBanner>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-5">
          {localError && (
            <AlertBanner
              tone="danger"
              liveRole="alert"
              actions={
                <button
                  type="button"
                  onClick={() => setLocalError(null)}
                  className="text-xs font-medium underline"
                >
                  Dismiss
                </button>
              }
            >
              {localError}
            </AlertBanner>
          )}
          {localSuccess && (
            <AlertBanner
              tone="success"
              liveRole="status"
              actions={
                <button
                  type="button"
                  onClick={() => setLocalSuccess(null)}
                  className="text-xs font-medium underline"
                >
                  Dismiss
                </button>
              }
            >
              {localSuccess}
            </AlertBanner>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-stretch">
            <PasswordInput
              name="currentPassword"
              label="Current Password"
              hint="Required to verify your identity"
              autoComplete="current-password"
              enterKeyHint="next"
              placeholder="Enter current password"
              value={currentPassword}
              onChange={(val) => {
                setCurrentPassword(val);
                if (localError) setLocalError(null);
              }}
              className="h-full"
            />
            <PasswordInput
              name="newPassword"
              label="New Password"
              hint="Minimum 6 characters"
              autoComplete="new-password"
              enterKeyHint="done"
              minLength={6}
              placeholder="Choose a new password"
              value={newPassword}
              onChange={(val) => {
                setNewPassword(val);
                if (localError) setLocalError(null);
              }}
              className="h-full"
            />
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-line">
            <p className="text-xs text-mut">
              For security, we verify your current password before updating credentials.
            </p>
            <button
              type="submit"
              disabled={submitting}
              className="btn-primary inline-flex items-center gap-1.5"
            >
              <KeyRound className="w-4 h-4" aria-hidden="true" />
              {submitting ? 'Updating Password...' : 'Update Password'}
            </button>
          </div>
        </form>
      )}
    </SectionCard>
  );
};
