import React from 'react';
import {
  Bell,
  Monitor,
  PanelLeftClose,
  PanelLeftOpen,
  ShieldCheck,
  User,
} from 'lucide-react';
import type {
  ActivePersona,
  UserContextPayload,
} from '../context/AuthContext';
import { PersonaSwitcher } from './PersonaSwitcher';

export interface TopHeaderProps {
  user: UserContextPayload;
  activePersona: ActivePersona;
  activeWorkspaceId: string | null;
  actingPatientId: string | null;
  activeDependents: any[];
  activeSection: string;
  sidebarCollapsed: boolean;
  unreadNotificationCount: number;
  identityTitle: string;
  isElectron: boolean;
  onToggleSidebar: () => void;
  onSelectPersona: (persona: ActivePersona) => void;
  onSelectWorkspace: (workspaceId: string) => void;
  onSelectActingPatient: (patientId: string | null) => void;
  onSelectSection: (sectionId: string) => void;
}

export const TopHeader: React.FC<TopHeaderProps> = ({
  user,
  activePersona,
  activeWorkspaceId,
  actingPatientId,
  activeDependents,
  activeSection,
  sidebarCollapsed,
  unreadNotificationCount,
  identityTitle,
  isElectron,
  onToggleSidebar,
  onSelectPersona,
  onSelectWorkspace,
  onSelectActingPatient,
  onSelectSection,
}) => {
  return (
    <header className="sticky top-0 z-40 h-14 bg-paper border-b border-line px-4 flex items-center justify-between gap-3">
      <div className="flex items-center gap-3 min-w-0">
        <button
          type="button"
          onClick={onToggleSidebar}
          aria-label={
            sidebarCollapsed ? 'Expand sidebar' : 'Collapse sidebar'
          }
          aria-expanded={!sidebarCollapsed}
          className="btn-secondary !p-1.5"
          title={sidebarCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
        >
          {sidebarCollapsed ? (
            <PanelLeftOpen className="w-4 h-4 text-ink-2" aria-hidden="true" />
          ) : (
            <PanelLeftClose className="w-4 h-4 text-ink-2" aria-hidden="true" />
          )}
        </button>

        <div className="flex items-center gap-2.5 min-w-0">
          <div className="h-8 w-8 rounded bg-brand-700 text-white flex items-center justify-center font-semibold text-base shrink-0">
            C
          </div>
          <span className="font-semibold text-base text-ink truncate">
            Centralized Health Platform
          </span>
          {isElectron && (
            <span className="hidden sm:inline-flex items-center gap-1 rounded bg-paper-2 border border-line px-2 py-0.5 text-xs font-medium text-ink-2">
              <Monitor className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Desktop</span>
            </span>
          )}
        </div>
      </div>

      {/* Right Controls: Mode Switcher, Proxy Selector, Notifications Route, Profile Icon */}
      <div className="flex items-center gap-2.5">
        {user.isCentralRegistry ? (
          <span className="hidden md:inline-flex items-center gap-1.5 rounded bg-brand-50 border border-brand-200 px-2.5 py-1 text-xs font-medium text-brand-800">
            <ShieldCheck className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Central Registry (DGHS)</span>
          </span>
        ) : (
          <PersonaSwitcher
            user={user}
            activePersona={activePersona}
            activeWorkspaceId={activeWorkspaceId}
            actingPatientId={actingPatientId}
            activeDependents={activeDependents}
            onSelectPersona={onSelectPersona}
            onSelectWorkspace={onSelectWorkspace}
            onSelectActingPatient={onSelectActingPatient}
          />
        )}

        {/* Direct Route to Notifications Page */}
        <button
          type="button"
          onClick={() => onSelectSection('notifications')}
          aria-label={
            user.isCentralRegistry
              ? 'Open Central Registry notifications'
              : 'Open notifications page'
          }
          aria-current={activeSection === 'notifications' ? 'page' : undefined}
          title="Notifications"
          className={`btn-secondary !px-2.5 !py-1.5 ${
            activeSection === 'notifications'
              ? '!border-brand-700 !bg-brand-50 !text-brand-800 ring-1 ring-brand-700/20'
              : ''
          }`}
        >
          <Bell className="w-4 h-4 text-brand-700" aria-hidden="true" />
          {unreadNotificationCount > 0 && (
            <span className="inline-flex items-center justify-center rounded-full bg-accent-500 text-white text-xs font-semibold min-w-[1.25rem] h-5 px-1">
              {unreadNotificationCount}
            </span>
          )}
        </button>

        {/* Profile Icon Button */}
        <button
          type="button"
          onClick={() => onSelectSection('profile')}
          aria-label="Open profile"
          aria-current={activeSection === 'profile' ? 'page' : undefined}
          title={`Profile (${identityTitle})`}
          className={`btn-secondary !px-2.5 !py-1.5 ${
            activeSection === 'profile'
              ? '!border-brand-700 !bg-brand-50 !text-brand-800 ring-1 ring-brand-700/20'
              : ''
          }`}
        >
          <User className="w-4 h-4 text-brand-700" aria-hidden="true" />
        </button>
      </div>
    </header>
  );
};
