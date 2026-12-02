import { LogOut } from "lucide-react";
import React from "react";
import type { NavItem } from "./navigationConfig";

export interface SidebarProps {
  navItems: NavItem[];
  activeSection: string;
  collapsed: boolean;
  identityTitle: string;
  identityCode: string;
  onSelectSection: (sectionId: string) => void;
  onLogout: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  navItems,
  activeSection,
  collapsed,
  identityTitle,
  identityCode,
  onSelectSection,
  onLogout,
}) => {
  return (
    <aside
      aria-label="Section navigation"
      className={`${
        collapsed ? "w-16" : "w-60"
      } shrink-0 sticky top-14 self-start h-[calc(100vh-3.5rem)] h-[calc(100dvh-3.5rem)] bg-paper border-r border-line flex flex-col justify-between z-30`}
    >
      <nav
        aria-label="Primary sections"
        className="p-2.5 space-y-1 flex-1 overflow-y-auto overscroll-contain"
      >
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeSection === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onSelectSection(item.id)}
              title={collapsed ? item.label : undefined}
              aria-label={collapsed ? item.label : undefined}
              aria-current={isActive ? "page" : undefined}
              className={`w-full flex items-center ${
                collapsed
                  ? "justify-center px-2 py-2.5"
                  : "justify-between px-3 py-2"
              } rounded-md text-base transition-colors duration-150 ${
                isActive
                  ? "bg-brand-700 text-white font-semibold shadow-sm ring-1 ring-brand-900/15"
                  : "text-ink-2 font-medium hover:bg-paper-2 hover:text-ink"
              }`}
            >
              <span className="flex items-center gap-2.5 min-w-0">
                <Icon
                  className={`w-4 h-4 shrink-0 ${
                    isActive ? "text-white" : "text-mut"
                  }`}
                />
                {!collapsed && <span className="truncate">{item.label}</span>}
              </span>
              {!collapsed &&
                typeof item.badge === "number" &&
                item.badge > 0 && (
                  <span
                    className={`rounded-full px-1.5 py-0.5 text-xs font-mono font-semibold ${
                      isActive
                        ? "bg-white text-brand-800"
                        : "bg-accent-50 text-accent-600 border border-accent-100"
                    }`}
                  >
                    {item.badge}
                  </span>
                )}
            </button>
          );
        })}
      </nav>

      {/* Sticky Sidebar Footer: Signed-in Identity Summary + Logout */}
      <div className="p-3 border-t border-line bg-paper-2 shrink-0 space-y-2.5">
        {!collapsed && (
          <div>
            <div className="text-sm font-semibold text-ink truncate">
              {identityTitle}
            </div>
            <div className="text-xs font-mono text-mut truncate mt-0.5">
              {identityCode}
            </div>
          </div>
        )}
        <button
          type="button"
          onClick={onLogout}
          title={collapsed ? "Log Out" : undefined}
          aria-label="Log Out"
          className={`btn-danger w-full justify-center ${
            collapsed ? "!p-2" : "!py-2"
          }`}
        >
          <LogOut className="w-4 h-4 shrink-0" aria-hidden="true" />
          {!collapsed && <span>Log Out</span>}
        </button>
      </div>
    </aside>
  );
};
