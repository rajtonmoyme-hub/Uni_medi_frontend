import React from 'react';
import type {
  ActivePersona,
  UserContextPayload,
} from '../context/AuthContext';

export interface PersonaSwitcherProps {
  user: UserContextPayload;
  activePersona: ActivePersona;
  activeWorkspaceId: string | null;
  actingPatientId: string | null;
  activeDependents: any[];
  onSelectPersona: (persona: ActivePersona) => void;
  onSelectWorkspace: (workspaceId: string) => void;
  onSelectActingPatient: (patientId: string | null) => void;
}

export const PersonaSwitcher: React.FC<PersonaSwitcherProps> = ({
  user,
  activePersona,
  activeWorkspaceId,
  actingPatientId,
  activeDependents,
  onSelectPersona,
  onSelectWorkspace,
  onSelectActingPatient,
}) => {
  return (
    <>
      {/* Account Mode Switcher */}
      <div
        role="group"
        aria-label="Switch account mode"
        className="inline-flex items-center rounded-md border border-line bg-paper-2 p-0.5"
      >
        <button
          type="button"
          aria-pressed={activePersona === 'PATIENT'}
          onClick={() => onSelectPersona('PATIENT')}
          className={`px-2.5 py-1 rounded text-xs font-medium ${
            activePersona === 'PATIENT'
              ? 'bg-brand-700 text-white font-semibold'
              : 'text-ink-2 hover:bg-paper-3'
          }`}
        >
          Patient
        </button>
        {user.doctorProfile && (
          <button
            type="button"
            aria-pressed={activePersona === 'DOCTOR'}
            onClick={() => onSelectPersona('DOCTOR')}
            className={`px-2.5 py-1 rounded text-xs font-medium ${
              activePersona === 'DOCTOR'
                ? 'bg-brand-700 text-white font-semibold'
                : 'text-ink-2 hover:bg-paper-3'
            }`}
          >
            Doctor
          </button>
        )}
        {user.workspaces && user.workspaces.length > 0 && (
          <button
            type="button"
            aria-pressed={activePersona === 'WORKSPACE'}
            onClick={() => onSelectPersona('WORKSPACE')}
            className={`px-2.5 py-1 rounded text-xs font-medium ${
              activePersona === 'WORKSPACE'
                ? 'bg-brand-700 text-white font-semibold'
                : 'text-ink-2 hover:bg-paper-3'
            }`}
          >
            Workspace
          </button>
        )}
      </div>

      {/* Active Workspace Selector (when in WORKSPACE mode with multiple memberships) */}
      {activePersona === 'WORKSPACE' &&
        user.workspaces &&
        user.workspaces.length > 1 && (
          <select
            aria-label="Select active workspace"
            value={activeWorkspaceId || user.workspaces[0].workspaceId}
            onChange={(e) => onSelectWorkspace(e.target.value)}
            className="rounded-md border border-line bg-paper px-2.5 py-1 text-xs font-medium text-ink max-w-[200px]"
          >
            {user.workspaces.map((ws) => (
              <option key={ws.workspaceId} value={ws.workspaceId}>
                {ws.workspaceName}
              </option>
            ))}
          </select>
        )}

      {/* Family Proxy Selector (when in PATIENT mode with active dependents) */}
      {activePersona === 'PATIENT' && activeDependents.length > 0 && (
        <select
          aria-label="Select managed family account"
          value={actingPatientId || ''}
          onChange={(e) =>
            onSelectActingPatient(e.target.value ? e.target.value : null)
          }
          className="hidden lg:block rounded-md border border-brand-200 bg-brand-50 px-2.5 py-1 text-xs font-medium text-brand-800 max-w-[220px]"
        >
          <option value="">Myself ({user.patient?.name})</option>
          {activeDependents.map((rel: any) => (
            <option key={rel.id} value={rel.dependent.id}>
              Managing: {rel.dependent.name} ({rel.dependent.accountType})
            </option>
          ))}
        </select>
      )}
    </>
  );
};
