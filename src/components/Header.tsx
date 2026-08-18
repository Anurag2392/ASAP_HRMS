import React, { useState, useRef, useEffect } from 'react';
import { MONTHS } from '../data/seedData';
import { TabType, CompanyInfo } from '../types';
import { 
  Calendar, 
  Bell, 
  FileText, 
  Users, 
  DollarSign, 
  Briefcase, 
  Bot, 
  ShieldCheck, 
  ChevronRight, 
  CheckCircle2, 
  X,
  Sparkles
} from 'lucide-react';

interface HeaderProps {
  currentTab: TabType;
  selMonth: number;
  setSelMonth: (m: number) => void;
  selYear: number;
  setSelYear: (y: number) => void;
  workingDaysCount: number;
  company: CompanyInfo;
  onOpenAI: () => void;
  onToggleSidebar?: () => void;
  onSelectTab?: (tab: TabType) => void;
}

export const Header: React.FC<HeaderProps> = ({
  currentTab,
  selMonth,
  setSelMonth,
  selYear,
  setSelYear,
  workingDaysCount,
  company,
  onOpenAI,
  onToggleSidebar,
  onSelectTab,
}) => {
  const [showNotifications, setShowNotifications] = useState(false);
  const [unreadCount, setUnreadCount] = useState(4);
  const dropdownRef = useRef<HTMLDivElement>(null);

  // Close dropdown on outside click
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setShowNotifications(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleNavigateSection = (targetTab: TabType) => {
    if (onSelectTab) {
      onSelectTab(targetTab);
    } else if (targetTab === 'ai-tools') {
      onOpenAI();
    }
    setShowNotifications(false);
  };

  const notificationList = [
    {
      id: 'notif-1',
      title: 'Pending Request for Salary Slip',
      subtitle: `July 2026 Salary Slip verification for home loan`,
      sectionName: 'Requests & Approvals',
      targetTab: 'requests' as TabType,
      time: '10 mins ago',
      badge: 'Action Required',
      badgeClass: 'bg-amber-500/10 text-amber-400 border-amber-500/30',
      icon: <FileText className="w-4 h-4 text-amber-400" />
    },
    {
      id: 'notif-2',
      title: `Attendance Period Active`,
      subtitle: `Register open for ${MONTHS[selMonth]} ${selYear} (${workingDaysCount} Days)`,
      sectionName: 'Attendance Tracker',
      targetTab: 'attendance' as TabType,
      time: 'Today',
      badge: 'Active Cycle',
      badgeClass: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30',
      icon: <Calendar className="w-4 h-4 text-emerald-400" />
    },
    {
      id: 'notif-3',
      title: `Payroll Processing Ready`,
      subtitle: `Calculations & payslips configured for ${MONTHS[selMonth]} ${selYear}`,
      sectionName: 'Payroll & Payslips',
      targetTab: 'salary' as TabType,
      time: 'Ready',
      badge: 'Payroll',
      badgeClass: 'bg-sky-500/10 text-sky-400 border-sky-500/30',
      icon: <DollarSign className="w-4 h-4 text-sky-400" />
    },
    {
      id: 'notif-4',
      title: 'Personnel Master Verified',
      subtitle: 'Employee Directory & profile status updated',
      sectionName: 'Employee Directory',
      targetTab: 'employees' as TabType,
      time: '1 hr ago',
      badge: 'Staff Directory',
      badgeClass: 'bg-purple-500/10 text-purple-400 border-purple-500/30',
      icon: <Users className="w-4 h-4 text-purple-400" />
    },
    {
      id: 'notif-5',
      title: 'Gemini AI Copilot Active',
      subtitle: 'Resume screening & smart document assistant ready',
      sectionName: 'AI HR Studio',
      targetTab: 'ai-tools' as TabType,
      time: 'Online',
      badge: 'AI Assistant',
      badgeClass: 'bg-indigo-500/10 text-indigo-400 border-indigo-500/30',
      icon: <Bot className="w-4 h-4 text-indigo-400" />
    },
    {
      id: 'notif-6',
      title: 'Financial P&L Real-time Analytics',
      subtitle: 'CFO intelligence dashboard & profit margins',
      sectionName: 'CFO Intelligence',
      targetTab: 'cfo-pnl' as TabType,
      time: 'Realtime',
      badge: 'Finance',
      badgeClass: 'bg-blue-500/10 text-blue-400 border-blue-500/30',
      icon: <ShieldCheck className="w-4 h-4 text-blue-400" />
    },
    {
      id: 'notif-7',
      title: 'Onboarding & Recruitment Pipeline',
      subtitle: 'Candidate lifecycle & offer generation hub',
      sectionName: 'Recruitment',
      targetTab: 'hiring' as TabType,
      time: '2 hrs ago',
      badge: 'Hiring Pipeline',
      badgeClass: 'bg-teal-500/10 text-teal-400 border-teal-500/30',
      icon: <Briefcase className="w-4 h-4 text-teal-400" />
    }
  ];
  const titles: Record<TabType, { title: string; subtitle: string }> = {
    dashboard: {
      title: 'Executive Overview',
      subtitle: `${MONTHS[selMonth]} ${selYear}`,
    },
    employees: {
      title: 'Employee Directory',
      subtitle: 'Personnel records & roles',
    },
    'create-profile': {
      title: 'Create New Employee Profile',
      subtitle: 'Onboard & register new staff record',
    },
    attendance: {
      title: 'Attendance Tracker',
      subtitle: `Monthly register for ${MONTHS[selMonth]} ${selYear}`,
    },
    salary: {
      title: 'Payroll & Payslips',
      subtitle: `Calculations & slips for ${MONTHS[selMonth]} ${selYear}`,
    },
    fnf: {
      title: 'Full & Final (F&F) Settlement Hub',
      subtitle: 'Exit policy calculations, notice shortfalls, EL encashment & final balances',
    },
    leaves: {
      title: 'Leave Ledger',
      subtitle: 'SL, CL, & EL eligibility tracker',
    },
    hiring: {
      title: 'Onboarding & Recruitment',
      subtitle: 'Candidate tracking & onboarding lifecycle',
    },
    performance: {
      title: 'Employee Performance Hub',
      subtitle: 'Dashboard Analytics, Department Targets & User Monthly Production Feed',
    },
    pnl: {
      title: 'Profit & Loss Statement',
      subtitle: 'Department-wise P&L breakdown, project billing rates & financial margins',
    },
    timesheet: {
      title: 'Timesheet, Performance & P&L Hub',
      subtitle: 'Interconnected month-wise user logs, project rates & department P&L',
    },
    requests: {
      title: 'Requests & Approvals',
      subtitle: 'Leave, expense claims, shift & document requests',
    },
    documents: {
      title: 'Document Hub',
      subtitle: 'Company policies, NDAs & employee compliance docs',
    },
    reports: {
      title: 'Reports Hub & Analytics',
      subtitle: 'Master data exports & compliance audit',
    },
    'ai-tools': {
      title: 'Gemini AI HR Studio',
      subtitle: 'AI resume screening & copilot',
    },
    settings: {
      title: 'Organization & Settings',
      subtitle: 'Company profile & global rules',
    },
    'org-chart': {
      title: 'Organization Charts',
      subtitle: 'Visual reporting structure, department hierarchies & team trees',
    },
    departments: {
      title: 'Organization Departments',
      subtitle: 'Manage department heads, budgets & structure',
    },
    designations: {
      title: 'Job Designations & Pay Bands',
      subtitle: 'Role levels, salary ranges & job descriptions',
    },
    branches: {
      title: 'Office Branches & Locations',
      subtitle: 'Manage branches, addresses & work shifts',
    },
    roles: {
      title: 'Roles & Access Permissions',
      subtitle: 'Admin, HR & employee permission management',
    },
    integrations: {
      title: 'HR System Integrations',
      subtitle: 'Connect Slack, Biometric devices & Accounting',
    },
    'audit-logs': {
      title: 'System Audit Logs',
      subtitle: 'Traceable activity history & security logs',
    },
    'cfo-pnl': {
      title: 'CFO Intelligence & Financial Dashboard',
      subtitle: 'Real-time P&L statement, client margins, SaaS metrics & runway engine',
    },
  };

  const currentInfo = titles[currentTab] || { title: 'HR Studio', subtitle: '' };

  return (
    <header className="bg-emerald-900 text-white border-b border-emerald-800 shadow-xs sticky top-0 z-20">
      {/* Upper Bar with Company Badge */}
      <div className="px-6 py-3.5 flex items-center justify-between border-b border-emerald-800 bg-emerald-950 text-white gap-4">
        <div className="flex items-center gap-3">
          <span className="font-extrabold text-[11px] tracking-wider uppercase text-emerald-300 bg-emerald-900/90 px-3 py-1 rounded-lg border border-emerald-700/80 shadow-xs flex items-center gap-1.5">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
            {company.name}
          </span>
        </div>

        <div className="flex items-center gap-3 relative" ref={dropdownRef}>
          <button
            onClick={() => setShowNotifications((prev) => !prev)}
            title="System Activity & Direct Section Navigation"
            className={`p-1.5 rounded-lg transition relative cursor-pointer border ${
              showNotifications
                ? 'bg-emerald-800 text-white border-emerald-400 shadow-xs'
                : 'text-emerald-200 hover:text-white hover:bg-emerald-800/80 border-transparent hover:border-emerald-700/50'
            }`}
          >
            <Bell className="w-4 h-4" />
            {unreadCount > 0 && (
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 absolute -top-0.5 -right-0.5 ring-2 ring-emerald-950 animate-pulse" />
            )}
          </button>

          {/* System Notifications & Section Direct-Link Popover */}
          {showNotifications && (
            <div className="absolute right-0 top-full mt-2 w-80 md:w-96 bg-emerald-950 border border-emerald-700/80 rounded-2xl shadow-2xl z-50 text-emerald-100 overflow-hidden animate-in fade-in slide-in-from-top-2 duration-150">
              {/* Header */}
              <div className="p-3.5 bg-emerald-900 border-b border-emerald-800 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Bell className="w-4 h-4 text-emerald-300" />
                  <span className="font-extrabold text-xs text-white uppercase tracking-wider">
                    System Alerts & Nav
                  </span>
                  {unreadCount > 0 && (
                    <span className="px-1.5 py-0.5 text-[10px] font-extrabold bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 rounded-md">
                      {unreadCount} New
                    </span>
                  )}
                </div>
                <div className="flex items-center gap-2">
                  {unreadCount > 0 && (
                    <button
                      onClick={() => setUnreadCount(0)}
                      className="text-[10px] text-emerald-300/80 hover:text-emerald-200 font-semibold transition cursor-pointer"
                    >
                      Mark read
                    </button>
                  )}
                  <button
                    onClick={() => setShowNotifications(false)}
                    className="p-1 text-emerald-300 hover:text-white rounded-md hover:bg-emerald-800 transition cursor-pointer"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              {/* Notification List with Links to All Sections */}
              <div className="max-h-80 overflow-y-auto divide-y divide-emerald-800/60">
                {notificationList.map((item) => (
                  <div
                    key={item.id}
                    onClick={() => handleNavigateSection(item.targetTab)}
                    className="p-3 hover:bg-emerald-800/80 transition cursor-pointer group flex items-start gap-3"
                  >
                    <div className="p-2 rounded-xl bg-emerald-900 border border-emerald-700/60 shrink-0 group-hover:border-emerald-400 transition">
                      {item.icon}
                    </div>
                    <div className="flex-1 min-w-0 space-y-0.5">
                      <div className="flex items-center justify-between gap-1">
                        <span className="text-xs font-bold text-white group-hover:text-emerald-200 transition truncate">
                          {item.title}
                        </span>
                        <span className={`px-1.5 py-0.2 text-[9px] font-extrabold rounded-md border shrink-0 ${item.badgeClass}`}>
                          {item.badge}
                        </span>
                      </div>
                      <p className="text-[11px] text-emerald-200/80 leading-tight line-clamp-1">
                        {item.subtitle}
                      </p>
                      <div className="flex items-center justify-between pt-1 text-[10px] text-emerald-300/70">
                        <span className="font-medium text-emerald-300 flex items-center gap-1">
                          Open {item.sectionName}
                          <ChevronRight className="w-3 h-3 group-hover:translate-x-0.5 transition-transform" />
                        </span>
                        <span>{item.time}</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              {/* Footer */}
              <div className="p-2.5 bg-emerald-900 border-t border-emerald-800 text-center">
                <button
                  onClick={() => handleNavigateSection('requests')}
                  className="w-full py-1.5 px-3 text-xs font-bold text-emerald-200 hover:text-white bg-emerald-950 hover:bg-emerald-800 rounded-xl border border-emerald-700 transition flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <Sparkles className="w-3.5 h-3.5 text-emerald-300" />
                  <span>View All System Requests & Approvals</span>
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Sub Header - Tab Info & Controls */}
      <div className="px-6 py-3 flex flex-wrap items-center justify-between gap-4 bg-emerald-900">
        <div>
          <h1 className="text-base font-extrabold text-white flex items-center gap-2 tracking-tight">
            {currentInfo.title}
          </h1>
          <p className="text-[11px] text-emerald-200/90 font-medium">{currentInfo.subtitle}</p>
        </div>

        <div className="flex items-center gap-3 flex-wrap">
          {/* Month / Year Selector */}
          {['dashboard', 'attendance', 'salary', 'leaves'].includes(currentTab) && (
            <div className="flex items-center gap-2 bg-emerald-950/80 p-1 rounded-xl border border-emerald-700/80 shadow-2xs">
              <div className="flex items-center gap-1 text-emerald-200 px-2 text-xs font-semibold">
                <Calendar className="w-3.5 h-3.5 text-emerald-400" />
                <span>Period:</span>
              </div>
              <select
                id="header-month-select"
                value={selMonth}
                onChange={(e) => setSelMonth(Number(e.target.value))}
                className="bg-emerald-900 text-white text-xs font-semibold rounded-lg px-2.5 py-1 border border-emerald-700 focus:outline-none focus:ring-1 focus:ring-emerald-400 shadow-2xs cursor-pointer"
              >
                {MONTHS.map((m, idx) => (
                  <option key={m} value={idx}>
                    {m}
                  </option>
                ))}
              </select>
              <select
                id="header-year-select"
                value={selYear}
                onChange={(e) => setSelYear(Number(e.target.value))}
                className="bg-emerald-900 text-white text-xs font-semibold rounded-lg px-2.5 py-1 border border-emerald-700 focus:outline-none focus:ring-1 focus:ring-emerald-400 shadow-2xs cursor-pointer"
              >
                {[2023, 2024, 2025, 2026, 2027].map((y) => (
                  <option key={y} value={y}>
                    {y}
                  </option>
                ))}
              </select>
              <span className="text-[11px] font-bold text-emerald-200 bg-emerald-800 px-2.5 py-1 rounded-lg border border-emerald-600/80">
                {workingDaysCount} Working Days
              </span>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};
