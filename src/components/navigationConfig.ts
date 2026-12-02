import React from 'react';
import {
  Bell,
  Building2,
  Calendar,
  ClipboardList,
  FileText,
  FlaskConical,
  LayoutDashboard,
  Package,
  QrCode,
  Receipt,
  Shield,
  Stethoscope,
  User,
  Users,
} from 'lucide-react';
import type { ActivePersona, UserContextPayload } from '../context/AuthContext';

export interface NavItem {
  id: string;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  badge?: number;
}

export function getPortalNavItems(params: {
  user: UserContextPayload | null;
  activePersona: ActivePersona;
  effectiveWorkspacePermissions: string[];
  unreadNotificationCount: number;
}): NavItem[] {
  const {
    user,
    activePersona,
    effectiveWorkspacePermissions,
    unreadNotificationCount,
  } = params;

  if (!user) return [];

  if (user.isCentralRegistry || activePersona === 'CENTRAL_REGISTRY') {
    return [
      { id: 'overview', label: 'Overview', icon: LayoutDashboard },
      { id: 'patients', label: 'Patients', icon: Users },
      { id: 'doctors', label: 'Doctors', icon: Stethoscope },
      { id: 'hospitals', label: 'Hospitals', icon: Building2 },
      {
        id: 'notifications',
        label: 'Notifications',
        icon: Bell,
        badge: unreadNotificationCount,
      },
      { id: 'profile', label: 'Profile', icon: User },
    ];
  }

  if (activePersona === 'DOCTOR' && user.doctorProfile) {
    return [
      { id: 'overview', label: 'Overview', icon: LayoutDashboard },
      { id: 'consultations', label: 'Consultations', icon: QrCode },
      { id: 'history', label: 'Patient History', icon: FileText },
      { id: 'affiliations', label: 'Affiliations', icon: Building2 },
      {
        id: 'notifications',
        label: 'Notifications',
        icon: Bell,
        badge: unreadNotificationCount,
      },
      { id: 'profile', label: 'Profile', icon: User },
    ];
  }

  if (
    activePersona === 'WORKSPACE' &&
    user.workspaces &&
    user.workspaces.length > 0
  ) {
    const hasPerm = (perm: string) =>
      effectiveWorkspacePermissions.includes(perm);
    const items: NavItem[] = [
      { id: 'overview', label: 'Overview', icon: LayoutDashboard },
    ];
    if (hasPerm('appointments.view')) {
      items.push({
        id: 'appointments',
        label: 'Appointments',
        icon: Calendar,
      });
    }
    if (hasPerm('reports.view')) {
      items.push({
        id: 'laboratory',
        label: 'Laboratory',
        icon: FlaskConical,
      });
    }
    if (hasPerm('billing.view')) {
      items.push({ id: 'billing', label: 'Billing', icon: Receipt });
    }
    if (hasPerm('doctors.view')) {
      items.push({ id: 'doctors', label: 'Doctors', icon: Stethoscope });
    }
    if (hasPerm('packages.view')) {
      items.push({ id: 'packages', label: 'Packages', icon: Package });
    }
    if (hasPerm('staff.view')) {
      items.push({ id: 'staff', label: 'Staff', icon: Users });
    }
    if (hasPerm('roles.manage')) {
      items.push({
        id: 'roles',
        label: 'Roles & Permissions',
        icon: Shield,
      });
    }
    if (hasPerm('staff.logs.view')) {
      items.push({
        id: 'audit_logs',
        label: 'Audit Logs',
        icon: ClipboardList,
      });
    }
    items.push({
      id: 'notifications',
      label: 'Notifications',
      icon: Bell,
      badge: unreadNotificationCount,
    });
    items.push({ id: 'profile', label: 'Profile', icon: User });
    return items;
  }

  // Default: Patient Portal
  return [
    { id: 'overview', label: 'Overview', icon: LayoutDashboard },
    { id: 'records', label: 'Medical Records', icon: FileText },
    { id: 'doctors', label: 'Doctors', icon: Stethoscope },
    { id: 'appointments', label: 'Appointments', icon: Calendar },
    { id: 'hospitals', label: 'Hospitals & Packages', icon: Building2 },
    { id: 'family', label: 'Family', icon: Users },
    {
      id: 'notifications',
      label: 'Notifications',
      icon: Bell,
      badge: unreadNotificationCount,
    },
    { id: 'profile', label: 'Profile', icon: User },
  ];
}
