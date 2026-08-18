import React, { useState } from 'react';
import { motion } from 'motion/react';
import { 
  BarChart3, 
  Users, 
  CalendarDays, 
  Wallet, 
  Palmtree, 
  UserCheck, 
  UserPlus,
  FileText,
  Settings, 
  Sparkles,
  LogOut,
  Building2,
  ChevronLeft,
  ChevronRight,
  TrendingUp,
  Inbox,
  FolderArchive,
  Network,
  Briefcase,
  MapPin,
  ShieldCheck,
  Workflow,
  History,
  Table,
  Coins,
  PieChart,
  Calculator
} from 'lucide-react';
import { TabType, CompanyInfo } from '../types';

interface SidebarProps {
  currentTab: TabType;
  setTab: (tab: TabType) => void;
  activeCount: number;
  company: CompanyInfo;
  onLogout?: () => void;
  isCollapsed?: boolean;
  onToggleCollapse?: () => void;
}

interface NavItem {
  id: TabType;
  label: string;
  icon: React.ReactNode;
  badge?: string;
  isSubItem?: boolean;
}

export const Sidebar: React.FC<SidebarProps> = ({
  currentTab,
  setTab,
  activeCount,
  company,
  onLogout,
  isCollapsed: externalCollapsed,
  onToggleCollapse: externalToggleCollapse,
}) => {
  const [internalCollapsed, setInternalCollapsed] = useState(false);

  // Controlled or uncontrolled collapse state
  const isCollapsed = externalCollapsed !== undefined ? externalCollapsed : internalCollapsed;

  const toggleCollapse = () => {
    if (externalToggleCollapse) {
      externalToggleCollapse();
    } else {
      setInternalCollapsed((prev) => !prev);
    }
  };

  const coreHrNavItems: NavItem[] = [
    { id: 'dashboard', label: 'Dashboard', icon: <BarChart3 className="w-4 h-4 shrink-0" /> },
    { id: 'hiring', label: 'Hiring & Onboarding', icon: <UserCheck className="w-4 h-4 shrink-0" /> },
    { id: 'employees', label: 'Employees', icon: <Users className="w-4 h-4 shrink-0" /> },
    { id: 'create-profile', label: 'Create Profile', icon: <UserPlus className="w-3.5 h-3.5 shrink-0" />, isSubItem: true },
    { id: 'attendance', label: 'Attendance', icon: <CalendarDays className="w-4 h-4 shrink-0" /> },
    { id: 'leaves', label: 'Leave Management', icon: <Palmtree className="w-4 h-4 shrink-0" /> },
    { id: 'salary', label: 'Payroll', icon: <Wallet className="w-4 h-4 shrink-0" /> },
    { id: 'fnf', label: 'F&F Settlement', icon: <Calculator className="w-4 h-4 shrink-0" /> },
    { id: 'performance', label: 'Performance', icon: <TrendingUp className="w-4 h-4 shrink-0" /> },
  ];

  const operationsNavItems: NavItem[] = [
    { id: 'requests', label: 'Requests', icon: <Inbox className="w-4 h-4 shrink-0" /> },
    { id: 'documents', label: 'Documents', icon: <FolderArchive className="w-4 h-4 shrink-0" /> },
    { id: 'reports', label: 'Reports', icon: <FileText className="w-4 h-4 shrink-0" /> },
  ];

  const organizationNavItems: NavItem[] = [
    { id: 'settings', label: 'Organization & Settings', icon: <Building2 className="w-4 h-4 shrink-0" /> },
    { id: 'org-chart', label: 'Organization Charts', icon: <Network className="w-4 h-4 shrink-0" /> },
  ];

  const financeIntelligenceNavItems: NavItem[] = [
    { id: 'pnl', label: 'Profit & Loss', icon: <Coins className="w-4 h-4 shrink-0" /> },
    { id: 'cfo-pnl', label: 'CFO Intelligence & P&L', icon: <PieChart className="w-4 h-4 shrink-0" /> },
  ];

  const systemNavItems: NavItem[] = [
    { id: 'roles', label: 'System Admin', icon: <ShieldCheck className="w-4 h-4 shrink-0" /> },
    { id: 'ai-tools', label: 'Gemini AI Studio', icon: <Sparkles className="w-4 h-4 shrink-0" /> },
  ];

  const renderNavGroup = (items: NavItem[], title?: string) => (
    <div className="space-y-1">
      {title && !isCollapsed && (
        <div className="px-3 pt-3.5 pb-1 text-[10px] font-extrabold uppercase tracking-wider text-emerald-300/80 flex items-center justify-between">
          <span>{title}</span>
        </div>
      )}
      {title && isCollapsed && <div className="my-2 border-t border-emerald-800/80" />}
      {items.map((item) => {
        const isActive = currentTab === item.id;
        return (
          <button
            key={item.id}
            id={`nav-btn-${item.id}`}
            onClick={() => setTab(item.id)}
            title={isCollapsed ? item.label : undefined}
            className={`w-full flex items-center ${
              isCollapsed 
                ? 'justify-center px-2 py-2.5' 
                : item.isSubItem 
                  ? 'justify-start pl-7 pr-3 py-1.5' 
                  : 'justify-start px-3 py-2'
            } rounded-xl text-xs transition-all duration-150 relative group cursor-pointer ${
              isActive
                ? 'text-white font-extrabold'
                : 'text-emerald-100/70 font-medium hover:text-white hover:bg-emerald-800/50'
            }`}
          >
            {/* Active Animated Background Pill */}
            {isActive && (
              <motion.div
                layoutId="activeSidebarItem"
                className="absolute inset-0 rounded-xl bg-emerald-800/90 border border-emerald-600/80 shadow-xs flex items-center overflow-hidden"
                transition={{
                  type: 'spring',
                  stiffness: 450,
                  damping: 35,
                }}
              >
                <div className="absolute left-0 top-1.5 bottom-1.5 w-1.5 bg-emerald-300 rounded-r-full shadow-xs" />
              </motion.div>
            )}

            {/* Content Label & Icon */}
            <div className="flex items-center gap-2.5 z-10 relative">
              {item.isSubItem && !isCollapsed && (
                <span className="text-emerald-400/60 font-mono text-[11px] select-none -ml-1">└─</span>
              )}
              <span className={isActive ? 'text-emerald-300 font-bold' : 'text-emerald-300/70 group-hover:text-emerald-100 transition-colors'}>
                {item.icon}
              </span>
              {!isCollapsed && <span className={item.isSubItem ? 'text-[11px]' : ''}>{item.label}</span>}
            </div>

            {/* Tooltip for collapsed mode */}
            {isCollapsed && (
              <div className="absolute left-full ml-2 px-2.5 py-1 bg-emerald-950 text-white text-[11px] font-bold rounded-lg shadow-xl border border-emerald-800 opacity-0 group-hover:opacity-100 pointer-events-none whitespace-nowrap z-50 transition-opacity">
                {item.label}
              </div>
            )}
          </button>
        );
      })}
    </div>
  );

  return (
    <aside
      className={`bg-emerald-950 border-r border-emerald-800/90 shadow-md flex flex-col flex-shrink-0 select-none z-30 text-emerald-100 transition-all duration-300 ease-in-out relative ${
        isCollapsed ? 'w-16' : 'w-60'
      }`}
    >
      {/* Brand Header */}
      <div className="p-3.5 border-b border-emerald-800 bg-emerald-900/90 flex items-center justify-between gap-2 overflow-hidden">
        <div className="flex items-center gap-3 min-w-0">
          {company.logoUrl ? (
            <img
              src={company.logoUrl}
              alt="ASAP Logo"
              className="w-9 h-9 rounded-xl object-contain border border-emerald-700 bg-emerald-950 p-0.5 shadow-xs shrink-0"
              onError={(e) => {
                (e.target as HTMLElement).style.display = 'none';
              }}
            />
          ) : (
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-emerald-600 to-emerald-700 flex items-center justify-center text-white font-bold border border-emerald-500 shadow-xs shrink-0">
              <Building2 className="w-5 h-5 text-white" />
            </div>
          )}
          {!isCollapsed && (
            <div className="overflow-hidden min-w-0">
              <h2 className="font-extrabold text-xs text-white uppercase tracking-wider truncate">
                {company.name || 'ASAP HRMS'}
              </h2>
              <p className="text-[11px] text-emerald-300 font-extrabold truncate flex items-center gap-1">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse inline-block" />
                HR Admin Portal
              </p>
            </div>
          )}
        </div>

        {/* Toggle Collapse / Unhide Button */}
        <button
          onClick={toggleCollapse}
          title={isCollapsed ? 'Unhide / Expand Sidebar' : 'Hide / Collapse Sidebar'}
          className="p-1.5 rounded-lg bg-emerald-900/80 hover:bg-emerald-800 text-emerald-200 hover:text-white transition shrink-0 cursor-pointer border border-emerald-700/60"
        >
          {isCollapsed ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
        </button>
      </div>

      {/* Navigation Menu */}
      <nav className="flex-1 overflow-y-auto p-2.5 space-y-3 relative">
        {renderNavGroup(coreHrNavItems, 'CORE HR')}
        {renderNavGroup(operationsNavItems, 'OPERATIONS')}
        {renderNavGroup(organizationNavItems, 'ORGANIZATION')}
        {renderNavGroup(financeIntelligenceNavItems, 'FINANCE & INTELLIGENCE')}
        {renderNavGroup(systemNavItems, 'SYSTEM')}
      </nav>

      {/* Footer Info & Unhide Trigger */}
      <div className="p-3 border-t border-emerald-800 bg-emerald-900/80 space-y-2">
        {isCollapsed ? (
          <button
            onClick={toggleCollapse}
            title="Unhide / Expand Sidebar"
            className="w-full flex items-center justify-center p-2 rounded-xl bg-emerald-900 hover:bg-emerald-800 text-emerald-300 transition cursor-pointer border border-emerald-700/60"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        ) : (
          <>
            <div className="text-[11px] text-emerald-200/80 font-medium flex items-center justify-between">
              <span>Active Team:</span>
              <span className="px-2 py-0.5 bg-emerald-400/20 text-emerald-300 font-extrabold rounded-full border border-emerald-400/30">
                {activeCount} Members
              </span>
            </div>
            {onLogout && (
              <button
                onClick={onLogout}
                className="w-full flex items-center justify-center gap-2 px-3 py-2 rounded-xl text-xs font-bold text-rose-200 bg-rose-950/60 hover:bg-rose-900/80 border border-rose-800/60 transition cursor-pointer"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span>Sign Out</span>
              </button>
            )}
          </>
        )}
      </div>
    </aside>
  );
};


