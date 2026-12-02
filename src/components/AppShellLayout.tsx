import React, { useEffect, useMemo } from 'react';
import { useAuth } from '../context/AuthContext';
import { getPortalNavItems } from './navigationConfig';
import { Sidebar } from './Sidebar';
import { TopHeader } from './TopHeader';

export const AppShellLayout: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const {
    user,
    activePersona,
    activeWorkspaceId,
    actingPatientId,
    activeSection,
    sectionNavTick,
    sidebarCollapsed,
    effectiveWorkspacePermissions,
    unreadNotificationCount,
    setActivePersona,
    setActiveWorkspaceId,
    setActingPatientId,
    setActiveSection,
    toggleSidebar,
    logout,
  } = useAuth();

  const isElectron = Boolean((window as any).electronAPI?.isElectron);

  const navItems = useMemo(
    () =>
      getPortalNavItems({
        user,
        activePersona,
        effectiveWorkspacePermissions,
        unreadNotificationCount,
      }),
    [
      user,
      activePersona,
      effectiveWorkspacePermissions,
      unreadNotificationCount,
    ]
  );

  useEffect(() => {
    if (navItems.length > 0 && !navItems.some((n) => n.id === activeSection)) {
      setActiveSection('overview');
    }
  }, [navItems, activeSection, setActiveSection]);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
  }, [activeSection, sectionNavTick, activePersona, activeWorkspaceId]);

  if (!user) return null;

  const isChildOrSeniorSelf =
    user.patient?.accountType === 'CHILD' ||
    user.patient?.accountType === 'OLD';

  const activeDependents = isChildOrSeniorSelf
    ? []
    : (user.maintainedDependents || []).filter(
        (d: any) => d.status === 'ACTIVE'
      );

  const identityTitle = user.isCentralRegistry
    ? user.centralRegistry?.name || 'Central Registry'
    : user.patient?.name || 'User';

  const identityCode = user.isCentralRegistry
    ? user.centralRegistry?.code || 'DGHS'
    : activePersona === 'DOCTOR' && user.doctorProfile
      ? user.doctorProfile.doctorIdCode
      : activePersona === 'WORKSPACE' && user.workspaces?.length
        ? user.workspaces.find((w) => w.workspaceId === activeWorkspaceId)
            ?.workspaceCode || user.workspaces[0].workspaceCode
        : user.patient?.uniqueId || '';

  return (
    <div className="min-h-screen min-h-dvh flex flex-col bg-paper-2 text-ink">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-50 focus:rounded-md focus:bg-brand-700 focus:px-3 focus:py-1.5 focus:text-xs focus:font-semibold focus:text-white"
      >
        Skip to main content
      </a>

      <TopHeader
        user={user}
        activePersona={activePersona}
        activeWorkspaceId={activeWorkspaceId}
        actingPatientId={actingPatientId}
        activeDependents={activeDependents}
        activeSection={activeSection}
        sidebarCollapsed={sidebarCollapsed}
        unreadNotificationCount={unreadNotificationCount}
        identityTitle={identityTitle}
        isElectron={isElectron}
        onToggleSidebar={toggleSidebar}
        onSelectPersona={setActivePersona}
        onSelectWorkspace={setActiveWorkspaceId}
        onSelectActingPatient={setActingPatientId}
        onSelectSection={setActiveSection}
      />

      <div className="flex flex-1 min-h-0">
        <Sidebar
          navItems={navItems}
          activeSection={activeSection}
          collapsed={sidebarCollapsed}
          identityTitle={identityTitle}
          identityCode={identityCode}
          onSelectSection={setActiveSection}
          onLogout={logout}
        />

        <main
          id="main-content"
          tabIndex={-1}
          className="flex-1 min-w-0 p-5 sm:p-6 main-scroll-surface focus:outline-none"
        >
          <div className="mx-auto max-w-[1360px] space-y-6">{children}</div>
        </main>
      </div>
    </div>
  );
};
