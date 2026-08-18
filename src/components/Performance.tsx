import React, { useState, useMemo, useEffect } from 'react';
import { Employee, MonthlyAttendanceMap, CustomHoliday, SalaryRules } from '../types';
import { daysInMonth, getAutoAttendanceForEmp } from '../utils/salary';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  LineChart,
  Line,
  Cell
} from 'recharts';
import {
  BarChart3,
  Building2,
  Table,
  Trophy,
  Award,
  TrendingUp,
  Search,
  PlusCircle,
  Download,
  Edit3,
  Filter,
  CheckCircle2,
  Clock,
  AlertTriangle,
  User,
  Sparkles,
  Layers,
  Zap,
  Printer,
  X,
  Trash2,
  ArrowUpRight,
  ShieldAlert,
  ChevronRight,
  Calendar,
  CalendarCheck
} from 'lucide-react';

interface PerformanceProps {
  employees: Employee[];
  attendanceMap?: MonthlyAttendanceMap;
  manualHolidaysMap?: Record<string, number[]>;
  customHolidays?: CustomHoliday[];
  rules?: SalaryRules;
}

const MONTH_NAMES = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December'
];

// Helper to calculate auto working days and present days directly from Attendance Sheet
const getAttendanceForEmpAndMonth = (
  empId: string,
  monthStr: string,
  attMap?: MonthlyAttendanceMap,
  manualHols?: Record<string, number[]>,
  customHols?: CustomHoliday[],
  salRules?: SalaryRules
) => {
  const [mName, yStr] = (monthStr || 'August 2026').split(' ');
  const mIdx = MONTH_NAMES.indexOf(mName);
  const year = parseInt(yStr, 10);

  if (mIdx === -1 || isNaN(year)) {
    return { workingDays: 26, daysPresent: 26 };
  }

  const numDays = daysInMonth(year, mIdx);
  const mk = `${year}-${mIdx}`;
  const empAtt = attMap?.[mk]?.[empId] || getAutoAttendanceForEmp(year, mIdx, empId, undefined, manualHols, customHols, salRules);

  const off = empAtt.off || 0;
  const hol = empAtt.hol || 0;
  const workingDays = Math.max(1, numDays - off - hol);
  const daysPresent = empAtt.present !== undefined ? empAtt.present : workingDays;

  return { workingDays, daysPresent };
};

// User-Wise Monthly Feed Record Interface
export interface UserMonthlyFeedItem {
  id: string;
  empId: string;
  name: string;
  designation: string;
  department: string;
  month: string; // e.g., 'August 2026', 'July 2026', 'June 2026'
  totalWorkingDays: number; // Auto-synced from attendance sheet
  totalDaysPresent: number; // Auto-synced from attendance sheet
  totalRequiredTarget: number; // Base monthly target for 100% attendance
  completedTargetCount: number;
  errorsCount: number;
  idle: string; // e.g., '15 mins', '20 mins'
}

// Department Target Item Interface
export interface DepartmentTargetItem {
  department: string;
  targetPages: number;
  description: string;
}

// Initial Seed Department Targets
const INITIAL_DEPT_TARGETS: Record<string, number> = {
  'Production': 4500,
  'Editorial': 2800,
  'Technical / IT': 3200,
  'Quality Assurance': 2200,
  'Creative & Design': 1500,
};

// Seed Initial Monthly Feed Records for Employees
const GENERATE_SEED_FEED = (
  employees: Employee[],
  attMap?: MonthlyAttendanceMap,
  manualHols?: Record<string, number[]>,
  customHols?: CustomHoliday[],
  salRules?: SalaryRules
): UserMonthlyFeedItem[] => {
  const months = ['August 2026', 'July 2026', 'June 2026'];
  const feed: UserMonthlyFeedItem[] = [];

  employees.forEach((emp, empIdx) => {
    const dept = emp.department || (empIdx % 2 === 0 ? 'Production' : 'Technical / IT');

    months.forEach((m, mIdx) => {
      const { workingDays: autoWd, daysPresent: autoDp } = getAttendanceForEmpAndMonth(
        emp.id,
        m,
        attMap,
        manualHols,
        customHols,
        salRules
      );
      const seed = (empIdx + 1) * 23 + (mIdx + 1) * 13;
      const workingDays = autoWd;
      const daysPresent = autoDp;
      const baseTarget = 180 + ((seed * 7) % 40); // Base monthly target
      const proratedTarget = Math.round((baseTarget / workingDays) * daysPresent);
      const completed = proratedTarget + ((seed * 11) % 25) - 3;
      const errors = seed % 5 === 0 ? 2 : seed % 9 === 0 ? 3 : 0;

      feed.push({
        id: `FEED-${emp.id}-${m.replace(/\s+/g, '-')}`,
        empId: emp.id,
        name: emp.name,
        designation: emp.designation || 'Specialist',
        department: dept,
        month: m,
        totalWorkingDays: workingDays,
        totalDaysPresent: daysPresent,
        totalRequiredTarget: baseTarget,
        completedTargetCount: Math.max(0, completed),
        errorsCount: errors,
        idle: '0 mins (0%)'
      });
    });
  });

  return feed;
};

export const Performance: React.FC<PerformanceProps> = ({
  employees,
  attendanceMap,
  manualHolidaysMap,
  customHolidays,
  rules
}) => {
  // Navigation State: strictly 3 sub-sections
  const [activeTab, setActiveTab] = useState<'dashboard' | 'department-wise' | 'user-monthly-feed'>('dashboard');

  // Dashboard Sub-View Mode: 'trended' | 'report-card' | 'ranking'
  const [dashboardSubMode, setDashboardSubMode] = useState<'trended' | 'report-card' | 'ranking'>('trended');

  // Department Target Master State
  const [deptTargets, setDeptTargets] = useState<Record<string, number>>(INITIAL_DEPT_TARGETS);

  // User Monthly Feed Records Master State
  const [feedItems, setFeedItems] = useState<UserMonthlyFeedItem[]>(() =>
    GENERATE_SEED_FEED(employees, attendanceMap, manualHolidaysMap, customHolidays, rules)
  );

  // Filters State
  const [selectedMonthFilter, setSelectedMonthFilter] = useState<string>('August 2026');
  const [selectedDeptFilter, setSelectedDeptFilter] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');

  // Report Card Selected Employee State
  const [selectedReportEmpId, setSelectedReportEmpId] = useState<string>(employees[0]?.id || 'W2C-001');

  // Selected Department in Department-Wise Section
  const [activeDeptKey, setActiveDeptKey] = useState<string>('Production');

  // Modal State for Add / Edit Monthly Feed Record
  const [showFeedModal, setShowFeedModal] = useState<boolean>(false);
  const [editingFeedId, setEditingFeedId] = useState<string | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3800);
  };

  const [feedForm, setFeedForm] = useState<{
    empId: string;
    month: string;
    totalWorkingDays: number;
    totalDaysPresent: number;
    totalRequiredTarget: number;
    completedTargetCount: number;
    errorsCount: number;
    idle: string;
  }>({
    empId: employees[0]?.id || 'W2C-001',
    month: 'August 2026',
    totalWorkingDays: 26,
    totalDaysPresent: 24,
    totalRequiredTarget: 200,
    completedTargetCount: 215,
    errorsCount: 1,
    idle: '15 mins'
  });

  // Auto-sync modal working days and present days whenever employee or month changes in feedForm
  useEffect(() => {
    if (showFeedModal && feedForm.empId && feedForm.month) {
      const { workingDays, daysPresent } = getAttendanceForEmpAndMonth(
        feedForm.empId,
        feedForm.month,
        attendanceMap,
        manualHolidaysMap,
        customHolidays,
        rules
      );
      setFeedForm(prev => ({
        ...prev,
        totalWorkingDays: workingDays,
        totalDaysPresent: daysPresent
      }));
    }
  }, [showFeedModal, feedForm.empId, feedForm.month, attendanceMap, manualHolidaysMap, customHolidays, rules]);

  // Modal State for Editing Department Target
  const [showDeptTargetModal, setShowDeptTargetModal] = useState<boolean>(false);
  const [editingDeptName, setEditingDeptName] = useState<string>('Production');
  const [deptTargetInputValue, setDeptTargetInputValue] = useState<number>(4500);

  // ==================== CALCULATED FORMULAS & COMPUTED DATA ====================

  // Filtered Feed Items for Selected Month
  const currentMonthFeed = useMemo(() => {
    return feedItems.filter(item => item.month === selectedMonthFilter);
  }, [feedItems, selectedMonthFilter]);

  // Fully Calculated User Monthly Feed Data with Attendance Sheet Integration
  const processedFeedData = useMemo(() => {
    return currentMonthFeed.map(item => {
      // Auto fetch working days & days present directly from attendance sheet
      const { workingDays: autoWd, daysPresent: autoDp } = getAttendanceForEmpAndMonth(
        item.empId,
        item.month,
        attendanceMap,
        manualHolidaysMap,
        customHolidays,
        rules
      );

      const workingDays = autoWd || item.totalWorkingDays || 26;
      const daysPresent = autoDp !== undefined ? autoDp : (item.totalDaysPresent !== undefined ? item.totalDaysPresent : workingDays);
      const baseTarget = item.totalRequiredTarget || 1;

      // FORMULA: Pro-rated Required Target based on Present Days from Attendance Sheet
      // Pro-rated Target = (Base Required Target / Total Working Days) * Total Days Present
      const proratedTarget = daysPresent > 0 && workingDays > 0
        ? (baseTarget / workingDays) * daysPresent
        : baseTarget;

      const targetToUse = proratedTarget > 0 ? proratedTarget : 1;
      const completed = item.completedTargetCount || 0;
      const errors = item.errorsCount || 0;

      // FORMULA 1: Over all Productivity (%) = (completed target count / Pro-rated Required Target) * 100
      const overallProductivity = Number(((completed / targetToUse) * 100).toFixed(1));

      // FORMULA 2: Quality Percentage (%) = ((completed target count - errors) / completed target count) * 100
      const qualityPercentage = completed > 0
        ? Number((((completed - errors) / completed) * 100).toFixed(1))
        : 100;

      // FORMULA 3: Automatic Idle Formula
      // Rule: If Overall Productivity score >= 100%, Idle = 0 mins (0%)
      // If Overall Productivity score < 100%, Idle Shortfall % = (100 - overallProductivity)%
      let computedIdle = '0 mins (0%)';
      if (overallProductivity < 100) {
        const idlePct = Number((100 - overallProductivity).toFixed(1));
        const idleMins = Math.round((idlePct / 100) * daysPresent * 8 * 60);
        computedIdle = `${idleMins} mins (${idlePct}%)`;
      }

      return {
        ...item,
        totalWorkingDays: workingDays,
        totalDaysPresent: daysPresent,
        proratedTarget: Math.round(proratedTarget),
        overallProductivity,
        qualityPercentage,
        idle: computedIdle
      };
    });
  }, [currentMonthFeed, attendanceMap, manualHolidaysMap, customHolidays, rules]);

  // Filtered User Feed based on Search & Department
  const filteredUserFeed = useMemo(() => {
    return processedFeedData.filter(item => {
      if (selectedDeptFilter !== 'all' && !item.department.toLowerCase().includes(selectedDeptFilter.toLowerCase())) {
        return false;
      }
      if (searchQuery.trim() !== '') {
        const q = searchQuery.toLowerCase();
        return (
          item.name.toLowerCase().includes(q) ||
          item.designation.toLowerCase().includes(q) ||
          item.empId.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [processedFeedData, selectedDeptFilter, searchQuery]);

  // Overall Company Summary Metrics for Selected Month
  const companySummary = useMemo(() => {
    const totalReq = processedFeedData.reduce((sum, i) => sum + i.totalRequiredTarget, 0);
    const totalProratedReq = processedFeedData.reduce((sum, i) => sum + i.proratedTarget, 0);
    const totalComp = processedFeedData.reduce((sum, i) => sum + i.completedTargetCount, 0);
    const avgDaysPresent = processedFeedData.length > 0
      ? Number((processedFeedData.reduce((sum, i) => sum + i.totalDaysPresent, 0) / processedFeedData.length).toFixed(1))
      : 24;
    const avgProd = processedFeedData.length > 0
      ? Number((processedFeedData.reduce((sum, i) => sum + i.overallProductivity, 0) / processedFeedData.length).toFixed(1))
      : 100;
    const avgQual = processedFeedData.length > 0
      ? Number((processedFeedData.reduce((sum, i) => sum + i.qualityPercentage, 0) / processedFeedData.length).toFixed(1))
      : 98.5;

    return {
      totalReq,
      totalProratedReq,
      totalComp,
      avgDaysPresent,
      avgProd,
      avgQual,
      totalCount: processedFeedData.length
    };
  }, [processedFeedData]);

  // Department-Wise Aggregated Summary (Department Target vs Actual Completed)
  const departmentAggregates = useMemo(() => {
    const departments = ['Production', 'Editorial', 'Technical / IT', 'Quality Assurance', 'Creative & Design'];

    return departments.map(dept => {
      const deptItems = processedFeedData.filter(i => 
        i.department.toLowerCase().includes(dept.toLowerCase()) ||
        (dept === 'Production' && (!i.department || i.department === 'Production'))
      );

      const targetFromPolicy = deptTargets[dept] || 3000;
      const totalUserRequired = deptItems.reduce((s, i) => s + i.totalRequiredTarget, 0);
      const totalUserProrated = deptItems.reduce((s, i) => s + i.proratedTarget, 0);
      const totalUserCompleted = deptItems.reduce((s, i) => s + i.completedTargetCount, 0);

      const completionPct = targetFromPolicy > 0 
        ? Number(((totalUserCompleted / targetFromPolicy) * 100).toFixed(1))
        : 0;

      const avgDeptQuality = deptItems.length > 0
        ? Number((deptItems.reduce((s, i) => s + i.qualityPercentage, 0) / deptItems.length).toFixed(1))
        : 98.5;

      const avgDeptProductivity = deptItems.length > 0
        ? Number((deptItems.reduce((s, i) => s + i.overallProductivity, 0) / deptItems.length).toFixed(1))
        : 100;

      return {
        department: dept,
        targetPages: targetFromPolicy,
        totalUserRequired,
        totalUserProrated,
        totalUserCompleted,
        completionPct,
        avgDeptQuality,
        avgDeptProductivity,
        staffCount: deptItems.length,
        deptItems
      };
    });
  }, [processedFeedData, deptTargets]);

  // Selected Department Details for Sub-Section 2
  const activeDeptData = useMemo(() => {
    return departmentAggregates.find(d => d.department === activeDeptKey) || departmentAggregates[0];
  }, [departmentAggregates, activeDeptKey]);

  // Employee Leaderboard / Ranking List (Sorted by Overall Productivity & Quality)
  const leaderboardData = useMemo(() => {
    return [...processedFeedData]
      .sort((a, b) => (b.overallProductivity * 0.6 + b.qualityPercentage * 0.4) - (a.overallProductivity * 0.6 + a.qualityPercentage * 0.4))
      .map((item, idx) => ({
        ...item,
        rank: idx + 1
      }));
  }, [processedFeedData]);

  // Selected Report Card Employee Details
  const reportCardEmpData = useMemo(() => {
    const empFeed = processedFeedData.find(i => i.empId === selectedReportEmpId) || processedFeedData[0];
    const empMaster = employees.find(e => e.id === selectedReportEmpId) || employees[0];

    if (!empFeed) return null;

    let grade = 'A+ Outstanding';
    let gradeBg = 'bg-emerald-100 text-emerald-900 border-emerald-300';
    if (empFeed.overallProductivity >= 105) {
      grade = 'A+ Outstanding';
      gradeBg = 'bg-emerald-100 text-emerald-900 border-emerald-300';
    } else if (empFeed.overallProductivity >= 95) {
      grade = 'A Target Achieved';
      gradeBg = 'bg-blue-100 text-blue-900 border-blue-300';
    } else if (empFeed.overallProductivity >= 85) {
      grade = 'B Satisfactory';
      gradeBg = 'bg-amber-100 text-amber-900 border-amber-300';
    } else {
      grade = 'C Coaching Required';
      gradeBg = 'bg-rose-100 text-rose-900 border-rose-300';
    }

    return {
      ...empFeed,
      photoUrl: empMaster?.photoUrl,
      empCode: empMaster?.empCode || empFeed.empId,
      joiningDate: empMaster?.joiningDate || '2024-01-15',
      grade,
      gradeBg
    };
  }, [processedFeedData, employees, selectedReportEmpId]);

  // Trended Line Chart Data Across Months
  const monthTrendChartData = useMemo(() => {
    const monthsList = ['August 2026', 'July 2026', 'June 2026'];
    return monthsList.reverse().map(m => {
      const mItems = feedItems.filter(i => i.month === m);
      const totalReq = mItems.reduce((s, i) => s + i.totalRequiredTarget, 0);
      const totalComp = mItems.reduce((s, i) => s + i.completedTargetCount, 0);
      const prodPct = totalReq > 0 ? Number(((totalComp / totalReq) * 100).toFixed(1)) : 100;
      const qualPct = mItems.length > 0 
        ? Number((mItems.reduce((s, i) => {
            const c = i.completedTargetCount || 1;
            const e = i.errorsCount || 0;
            return s + (((c - e) / c) * 100);
          }, 0) / mItems.length).toFixed(1))
        : 98.5;

      return {
        month: m.split(' ')[0],
        fullMonth: m,
        requiredTarget: totalReq,
        completedTarget: totalComp,
        productivityPct: prodPct,
        qualityPct: qualPct
      };
    });
  }, [feedItems]);

  // ==================== EVENT HANDLERS ====================

  // Save / Update User Monthly Feed Record
  const handleSaveFeedItem = (e: React.FormEvent) => {
    e.preventDefault();
    const selectedEmp = employees.find(emp => emp.id === feedForm.empId);
    if (!selectedEmp) {
      showToast('⚠️ Please select a valid employee.');
      return;
    }

    const wDays = Number(feedForm.totalWorkingDays) || 26;
    const pDays = Number(feedForm.totalDaysPresent) !== undefined ? Number(feedForm.totalDaysPresent) : wDays;
    const baseTarget = Number(feedForm.totalRequiredTarget) || 1;
    const proratedTarget = Math.max(1, Math.round((baseTarget / wDays) * pDays));
    const completed = Number(feedForm.completedTargetCount) || 0;
    const prodPct = (completed / proratedTarget) * 100;

    let calcIdle = '0 mins (0%)';
    if (prodPct < 100) {
      const idlePct = Number((100 - prodPct).toFixed(1));
      const idleMins = Math.round((idlePct / 100) * pDays * 8 * 60);
      calcIdle = `${idleMins} mins (${idlePct}%)`;
    }

    const newItem: UserMonthlyFeedItem = {
      id: editingFeedId || `FEED-${feedForm.empId}-${feedForm.month.replace(/\s+/g, '-')}-${Date.now().toString().slice(-4)}`,
      empId: feedForm.empId,
      name: selectedEmp.name,
      designation: selectedEmp.designation || 'Specialist',
      department: selectedEmp.department || 'Production',
      month: feedForm.month,
      totalWorkingDays: wDays,
      totalDaysPresent: pDays,
      totalRequiredTarget: baseTarget,
      completedTargetCount: completed,
      errorsCount: Number(feedForm.errorsCount),
      idle: calcIdle
    };

    setFeedItems(prev => {
      const idx = prev.findIndex(item => item.id === newItem.id);
      if (idx >= 0) {
        const updated = [...prev];
        updated[idx] = newItem;
        return updated;
      }
      return [newItem, ...prev];
    });

    showToast(`✅ Performance log saved for ${selectedEmp.name} (${feedForm.month})!`);
    setShowFeedModal(false);
    setEditingFeedId(null);
  };

  // Open Edit Modal for User Feed Record
  const handleEditFeedClick = (item: UserMonthlyFeedItem) => {
    setEditingFeedId(item.id);
    setFeedForm({
      empId: item.empId,
      month: item.month,
      totalWorkingDays: item.totalWorkingDays || 26,
      totalDaysPresent: item.totalDaysPresent !== undefined ? item.totalDaysPresent : 26,
      totalRequiredTarget: item.totalRequiredTarget,
      completedTargetCount: item.completedTargetCount,
      errorsCount: item.errorsCount,
      idle: item.idle
    });
    setShowFeedModal(true);
  };

  // Delete User Feed Record
  const handleDeleteFeedClick = (id: string, name: string) => {
    setFeedItems(prev => prev.filter(i => i.id !== id));
    showToast(`🗑️ Performance log deleted.`);
  };

  // Save Department Target Adjustment
  const handleSaveDeptTarget = (e: React.FormEvent) => {
    e.preventDefault();
    setDeptTargets(prev => ({
      ...prev,
      [editingDeptName]: Number(deptTargetInputValue)
    }));
    setShowDeptTargetModal(false);
    showToast(`✅ Department target for ${editingDeptName} updated to ${deptTargetInputValue} pages/tasks!`);
  };

  // Export User Monthly Feed to CSV
  const handleExportCsv = () => {
    if (filteredUserFeed.length === 0) {
      showToast('⚠️ No performance data to export.');
      return;
    }

    const headers = [
      'Employee Name',
      'Designation',
      'Department',
      'Month',
      'Working Days',
      'Total Days Present',
      'Base Monthly Target',
      'Pro-rated Target for Present Days',
      'Completed Target Count',
      'Overall Productivity (%)',
      'Idle',
      'Quality Percentage (%)'
    ];
    const rows = filteredUserFeed.map(item => [
      `"${item.name}"`,
      `"${item.designation}"`,
      `"${item.department}"`,
      `"${item.month}"`,
      item.totalWorkingDays,
      item.totalDaysPresent,
      item.totalRequiredTarget,
      item.proratedTarget,
      item.completedTargetCount,
      `"${item.overallProductivity}%"`,
      `"${item.idle}"`,
      `"${item.qualityPercentage}%"`
    ]);

    const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows.map(e => e.join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `User_Monthly_Performance_Feed_${selectedMonthFilter.replace(/\s+/g, '_')}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="space-y-6">
      {/* Dynamic In-App Toast Banner */}
      {toastMessage && (
        <div className="bg-slate-900 text-white p-4 rounded-2xl shadow-xl border border-slate-700 flex items-center justify-between animate-in fade-in">
          <span className="text-xs font-bold">{toastMessage}</span>
          <button
            onClick={() => setToastMessage(null)}
            className="text-slate-400 hover:text-white text-xs font-bold ml-2 cursor-pointer"
          >
            ✕
          </button>
        </div>
      )}

      {/* HEADER BAR WITH TOP-LEVEL SUB-SECTION NAVIGATION */}
      <div className="bg-white rounded-3xl border border-slate-200/90 shadow-2xs p-5 md:p-6 space-y-5">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-100 pb-4">
          <div className="space-y-1">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-50 text-emerald-800 text-xs font-black border border-emerald-200">
              <TrendingUp className="w-3.5 h-3.5 text-emerald-600" />
              <span>EMPLOYEE PERFORMANCE & PRODUCTION HUB</span>
            </div>
            <h1 className="text-xl md:text-2xl font-black text-slate-900 tracking-tight">
              Performance Management & Production Feed
            </h1>
            <p className="text-xs text-slate-500 max-w-2xl leading-relaxed">
              Track department & employee performance trends, manage department targets, generate individual report cards, and log user monthly production data with automated attendance pro-rated target formulas.
            </p>
          </div>

          {/* Month Selector Dropdown */}
          <div className="flex items-center gap-3 shrink-0">
            <div className="flex items-center gap-2 bg-slate-50 px-3.5 py-2 rounded-xl border border-slate-200">
              <Calendar className="w-4 h-4 text-emerald-600" />
              <span className="text-xs font-bold text-slate-700">Month:</span>
              <select
                value={selectedMonthFilter}
                onChange={(e) => setSelectedMonthFilter(e.target.value)}
                className="bg-transparent font-black text-xs text-slate-900 outline-none cursor-pointer"
              >
                <option value="August 2026">August 2026</option>
                <option value="July 2026">July 2026</option>
                <option value="June 2026">June 2026</option>
              </select>
            </div>
          </div>
        </div>

        {/* STRICT 3 SUB-SECTIONS NAVIGATION TABS */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3 pt-1">
          {/* Sub-section 1: Dashboard */}
          <button
            onClick={() => setActiveTab('dashboard')}
            className={`p-3.5 rounded-2xl font-extrabold text-xs transition flex items-center justify-between border cursor-pointer ${
              activeTab === 'dashboard'
                ? 'bg-slate-900 text-white border-slate-900 shadow-md ring-2 ring-slate-900/10'
                : 'bg-white text-slate-700 hover:bg-slate-50 border-slate-200'
            }`}
          >
            <div className="flex items-center gap-2.5">
              <div className={`p-2 rounded-xl ${activeTab === 'dashboard' ? 'bg-emerald-500/20 text-emerald-400' : 'bg-emerald-50 text-emerald-700'}`}>
                <BarChart3 className="w-4 h-4" />
              </div>
              <div className="text-left">
                <div className="font-black text-xs">1. Dashboard</div>
                <div className={`text-[10px] font-normal ${activeTab === 'dashboard' ? 'text-slate-300' : 'text-slate-500'}`}>
                  Trends, Report Cards & Ranking
                </div>
              </div>
            </div>
            <ChevronRight className={`w-4 h-4 ${activeTab === 'dashboard' ? 'text-emerald-400' : 'text-slate-400'}`} />
          </button>

          {/* Sub-section 2: Department-wise Section */}
          <button
            onClick={() => setActiveTab('department-wise')}
            className={`p-3.5 rounded-2xl font-extrabold text-xs transition flex items-center justify-between border cursor-pointer ${
              activeTab === 'department-wise'
                ? 'bg-slate-900 text-white border-slate-900 shadow-md ring-2 ring-slate-900/10'
                : 'bg-white text-slate-700 hover:bg-slate-50 border-slate-200'
            }`}
          >
            <div className="flex items-center gap-2.5">
              <div className={`p-2 rounded-xl ${activeTab === 'department-wise' ? 'bg-emerald-500/20 text-emerald-400' : 'bg-emerald-50 text-emerald-700'}`}>
                <Building2 className="w-4 h-4" />
              </div>
              <div className="text-left">
                <div className="font-black text-xs">2. Department-Wise Section</div>
                <div className={`text-[10px] font-normal ${activeTab === 'department-wise' ? 'text-slate-300' : 'text-slate-500'}`}>
                  Department Targets & Output
                </div>
              </div>
            </div>
            <ChevronRight className={`w-4 h-4 ${activeTab === 'department-wise' ? 'text-emerald-400' : 'text-slate-400'}`} />
          </button>

          {/* Sub-section 3: User-wise Monthly Feed */}
          <button
            onClick={() => setActiveTab('user-monthly-feed')}
            className={`p-3.5 rounded-2xl font-extrabold text-xs transition flex items-center justify-between border cursor-pointer ${
              activeTab === 'user-monthly-feed'
                ? 'bg-slate-900 text-white border-slate-900 shadow-md ring-2 ring-slate-900/10'
                : 'bg-white text-slate-700 hover:bg-slate-50 border-slate-200'
            }`}
          >
            <div className="flex items-center gap-2.5">
              <div className={`p-2 rounded-xl ${activeTab === 'user-monthly-feed' ? 'bg-amber-500/20 text-amber-400' : 'bg-amber-50 text-amber-700'}`}>
                <Table className="w-4 h-4" />
              </div>
              <div className="text-left">
                <div className="font-black text-xs">3. User-Wise Monthly Feed</div>
                <div className={`text-[10px] font-normal ${activeTab === 'user-monthly-feed' ? 'text-slate-300' : 'text-slate-500'}`}>
                  Calculated Formulas & Data Grid
                </div>
              </div>
            </div>
            <ChevronRight className={`w-4 h-4 ${activeTab === 'user-monthly-feed' ? 'text-amber-400' : 'text-slate-400'}`} />
          </button>
        </div>
      </div>

      {/* ========================================================================= */}
      {/* ==================== SUB-SECTION 1: DASHBOARD =========================== */}
      {/* ========================================================================= */}
      {activeTab === 'dashboard' && (
        <div className="space-y-6">
          {/* Top KPI Summary Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
            <div className="bg-white rounded-2xl p-4 border border-slate-200/90 shadow-2xs space-y-1">
              <div className="flex items-center justify-between text-xs font-bold text-slate-500">
                <span>Avg Days Present</span>
                <CalendarCheck className="w-4 h-4 text-emerald-600" />
              </div>
              <div className="text-2xl font-black text-slate-900 font-mono">
                {companySummary.avgDaysPresent} <span className="text-xs text-slate-400 font-normal">/ 26 Days</span>
              </div>
            </div>

            <div className="bg-white rounded-2xl p-4 border border-slate-200/90 shadow-2xs space-y-1">
              <div className="flex items-center justify-between text-xs font-bold text-slate-500">
                <span>Pro-rated Target Pages</span>
                <Layers className="w-4 h-4 text-indigo-500" />
              </div>
              <div className="text-2xl font-black text-slate-900 font-mono">
                {companySummary.totalProratedReq.toLocaleString()}
              </div>
              <p className="text-[10px] text-slate-400">Scaled target for present days</p>
            </div>

            <div className="bg-white rounded-2xl p-4 border border-slate-200/90 shadow-2xs space-y-1">
              <div className="flex items-center justify-between text-xs font-bold text-slate-500">
                <span>Completed Pages</span>
                <CheckCircle2 className="w-4 h-4 text-emerald-500" />
              </div>
              <div className="text-2xl font-black text-emerald-700 font-mono">
                {companySummary.totalComp.toLocaleString()}
              </div>
              <p className="text-[10px] text-emerald-600 font-medium">Achieved production volume</p>
            </div>

            <div className="bg-white rounded-2xl p-4 border border-slate-200/90 shadow-2xs space-y-1">
              <div className="flex items-center justify-between text-xs font-bold text-slate-500">
                <span>Company Productivity</span>
                <Zap className="w-4 h-4 text-amber-500" />
              </div>
              <div className="text-2xl font-black text-amber-700 font-mono">
                {companySummary.avgProd}%
              </div>
              <p className="text-[10px] text-slate-400">(Completed / Pro-rated Target) * 100</p>
            </div>

            <div className="bg-white rounded-2xl p-4 border border-slate-200/90 shadow-2xs space-y-1">
              <div className="flex items-center justify-between text-xs font-bold text-slate-500">
                <span>Company Avg Quality</span>
                <Award className="w-4 h-4 text-blue-500" />
              </div>
              <div className="text-2xl font-black text-blue-700 font-mono">
                {companySummary.avgQual}%
              </div>
              <p className="text-[10px] text-slate-400">Accuracy rate after error deduction</p>
            </div>
          </div>

          {/* Dashboard Internal Navigation Bar */}
          <div className="bg-slate-100 p-1.5 rounded-2xl flex items-center gap-2 border border-slate-200">
            <button
              onClick={() => setDashboardSubMode('trended')}
              className={`px-4 py-2 rounded-xl text-xs font-extrabold transition cursor-pointer flex items-center gap-2 ${
                dashboardSubMode === 'trended'
                  ? 'bg-white text-slate-900 shadow-2xs border border-slate-200'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <TrendingUp className="w-3.5 h-3.5 text-emerald-600" />
              <span>Department / User-Wise Trended</span>
            </button>

            <button
              onClick={() => setDashboardSubMode('report-card')}
              className={`px-4 py-2 rounded-xl text-xs font-extrabold transition cursor-pointer flex items-center gap-2 ${
                dashboardSubMode === 'report-card'
                  ? 'bg-white text-slate-900 shadow-2xs border border-slate-200'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <User className="w-3.5 h-3.5 text-blue-600" />
              <span>Employee Report Card</span>
            </button>

            <button
              onClick={() => setDashboardSubMode('ranking')}
              className={`px-4 py-2 rounded-xl text-xs font-extrabold transition cursor-pointer flex items-center gap-2 ${
                dashboardSubMode === 'ranking'
                  ? 'bg-white text-slate-900 shadow-2xs border border-slate-200'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Trophy className="w-3.5 h-3.5 text-amber-500" />
              <span>Performance Ranking & Leaderboard</span>
            </button>
          </div>

          {/* ----- MODE 1A: DEPARTMENT / USER-WISE TRENDED ANALYTICS ----- */}
          {dashboardSubMode === 'trended' && (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Chart 1: Department Target vs Completed Pages */}
              <div className="bg-white rounded-3xl p-6 border border-slate-200/90 shadow-2xs space-y-4">
                <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                  <div>
                    <h3 className="text-sm font-black text-slate-900">Department Target vs Completed Output</h3>
                    <p className="text-[11px] text-slate-500">Comparison across all 5 key operational departments</p>
                  </div>
                  <span className="text-[10px] font-extrabold bg-slate-100 px-2.5 py-1 rounded-lg text-slate-700">
                    {selectedMonthFilter}
                  </span>
                </div>

                <div className="h-72 w-full pt-2">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={departmentAggregates}>
                      <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                      <XAxis dataKey="department" tick={{ fontSize: 10, fill: '#64748b', fontWeight: 600 }} />
                      <YAxis tick={{ fontSize: 10, fill: '#64748b' }} />
                      <Tooltip
                        contentStyle={{ backgroundColor: '#0f172a', borderRadius: '12px', border: 'none', color: '#fff', fontSize: '11px' }}
                      />
                      <Legend wrapperStyle={{ fontSize: '11px', paddingTop: '10px' }} />
                      <Bar dataKey="targetPages" name="Department Policy Target" fill="#94a3b8" radius={[6, 6, 0, 0]} />
                      <Bar dataKey="totalUserCompleted" name="Actual Completed Output" fill="#059669" radius={[6, 6, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>

              {/* Chart 2: Month-Wise Productivity & Quality Trend */}
              <div className="bg-white rounded-3xl p-6 border border-slate-200/90 shadow-2xs space-y-4">
                <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                  <div>
                    <h3 className="text-sm font-black text-slate-900">Monthly Productivity & Quality Trend</h3>
                    <p className="text-[11px] text-slate-500">Month-over-month company productivity velocity</p>
                  </div>
                  <span className="text-[10px] font-extrabold bg-emerald-50 text-emerald-800 px-2.5 py-1 rounded-lg border border-emerald-200">
                    8 Month History
                  </span>
                </div>

                <div className="h-72 w-full pt-2">
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={monthTrendChartData}>
                      <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                      <XAxis dataKey="month" tick={{ fontSize: 10, fill: '#64748b', fontWeight: 600 }} />
                      <YAxis tick={{ fontSize: 10, fill: '#64748b' }} domain={[80, 120]} />
                      <Tooltip
                        contentStyle={{ backgroundColor: '#0f172a', borderRadius: '12px', border: 'none', color: '#fff', fontSize: '11px' }}
                      />
                      <Legend wrapperStyle={{ fontSize: '11px', paddingTop: '10px' }} />
                      <Line type="monotone" dataKey="productivityPct" name="Overall Productivity %" stroke="#10b981" strokeWidth={3} dot={{ r: 5 }} />
                      <Line type="monotone" dataKey="qualityPct" name="Quality Score %" stroke="#3b82f6" strokeWidth={3} dot={{ r: 5 }} />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              </div>
            </div>
          )}

          {/* ----- MODE 1B: EMPLOYEE REPORT CARD ----- */}
          {dashboardSubMode === 'report-card' && (
            <div className="space-y-6">
              {/* Search & Selector for Report Card */}
              <div className="bg-white p-4 rounded-2xl border border-slate-200/90 shadow-2xs flex flex-col sm:flex-row items-center justify-between gap-4">
                <div className="flex items-center gap-3 w-full sm:w-auto">
                  <User className="w-5 h-5 text-emerald-600 shrink-0" />
                  <span className="text-xs font-bold text-slate-700 shrink-0">Select Employee:</span>
                  <select
                    value={selectedReportEmpId}
                    onChange={(e) => setSelectedReportEmpId(e.target.value)}
                    className="w-full sm:w-64 p-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500 cursor-pointer"
                  >
                    {processedFeedData.map((item) => (
                      <option key={item.empId} value={item.empId}>
                        {item.name} ({item.department})
                      </option>
                    ))}
                  </select>
                </div>

                <button
                  onClick={() => window.print()}
                  className="px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-xs font-bold transition flex items-center gap-2 shadow-xs cursor-pointer shrink-0"
                >
                  <Printer className="w-3.5 h-3.5" />
                  <span>Print Report Card</span>
                </button>
              </div>

              {/* Report Card Details Display Card */}
              {reportCardEmpData && (
                <div className="bg-white rounded-3xl border-2 border-slate-200 shadow-md p-6 md:p-8 space-y-6 max-w-4xl mx-auto">
                  {/* Card Header */}
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200 pb-6">
                    <div className="flex items-center gap-4">
                      <div className="w-16 h-16 rounded-2xl bg-slate-100 border-2 border-slate-200 overflow-hidden flex items-center justify-center shrink-0 shadow-xs">
                        {reportCardEmpData.photoUrl ? (
                          <img src={reportCardEmpData.photoUrl} alt={reportCardEmpData.name} className="w-full h-full object-cover" />
                        ) : (
                          <User className="w-8 h-8 text-slate-400" />
                        )}
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <h2 className="text-xl font-black text-slate-900">{reportCardEmpData.name}</h2>
                          <span className="px-2 py-0.5 bg-slate-100 text-slate-700 text-[10px] font-mono font-bold rounded">
                            {reportCardEmpData.empCode}
                          </span>
                        </div>
                        <p className="text-xs text-slate-600 font-semibold">{reportCardEmpData.designation}</p>
                        <p className="text-[11px] text-emerald-800 font-bold">{reportCardEmpData.department} Department</p>
                      </div>
                    </div>

                    <div className="flex flex-col items-start sm:items-end gap-1">
                      <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Rating & Grade</span>
                      <span className={`px-3 py-1.5 rounded-xl font-black text-xs border shadow-2xs ${reportCardEmpData.gradeBg}`}>
                        {reportCardEmpData.grade}
                      </span>
                      <span className="text-[10px] text-slate-500">Period: {reportCardEmpData.month}</span>
                    </div>
                  </div>

                  {/* Key Metrics Grid */}
                  <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
                    <div className="bg-slate-50 p-3 rounded-2xl border border-slate-200 text-center space-y-1">
                      <span className="block text-[10px] font-bold text-slate-500 uppercase">Days Present</span>
                      <span className="block text-lg font-black text-slate-900 font-mono">
                        {reportCardEmpData.totalDaysPresent} <span className="text-xs font-normal text-slate-400">/ {reportCardEmpData.totalWorkingDays}</span>
                      </span>
                      <span className="block text-[9px] text-slate-400">Total Attendance</span>
                    </div>

                    <div className="bg-slate-50 p-3 rounded-2xl border border-slate-200 text-center space-y-1">
                      <span className="block text-[10px] font-bold text-slate-500 uppercase">Pro-rated Target</span>
                      <span className="block text-lg font-black text-indigo-900 font-mono">{reportCardEmpData.proratedTarget}</span>
                      <span className="block text-[9px] text-slate-400">Base: {reportCardEmpData.totalRequiredTarget}</span>
                    </div>

                    <div className="bg-slate-50 p-3 rounded-2xl border border-slate-200 text-center space-y-1">
                      <span className="block text-[10px] font-bold text-slate-500 uppercase">Completed Output</span>
                      <span className="block text-lg font-black text-emerald-700 font-mono">{reportCardEmpData.completedTargetCount}</span>
                      <span className="block text-[9px] text-slate-400">Pages / Tasks</span>
                    </div>

                    <div className="bg-emerald-50 p-3 rounded-2xl border border-emerald-200 text-center space-y-1">
                      <span className="block text-[10px] font-bold text-emerald-800 uppercase">Overall Productivity</span>
                      <span className="block text-lg font-black text-emerald-900 font-mono">{reportCardEmpData.overallProductivity}%</span>
                      <span className="block text-[9px] text-emerald-700 font-medium">Calculated Score</span>
                    </div>

                    <div className="bg-blue-50 p-3 rounded-2xl border border-blue-200 text-center space-y-1">
                      <span className="block text-[10px] font-bold text-blue-800 uppercase">Quality Score</span>
                      <span className="block text-lg font-black text-blue-900 font-mono">{reportCardEmpData.qualityPercentage}%</span>
                      <span className="block text-[9px] text-blue-700 font-medium">Accuracy</span>
                    </div>

                    <div className="bg-slate-50 p-3 rounded-2xl border border-slate-200 text-center space-y-1">
                      <span className="block text-[10px] font-bold text-slate-500 uppercase">Idle Duration</span>
                      <span className="block text-base font-black text-slate-800 font-mono">{reportCardEmpData.idle}</span>
                      <span className="block text-[9px] text-slate-400">Logged Time</span>
                    </div>
                  </div>

                  {/* Formula Explanation Note */}
                  <div className="bg-slate-900 text-white p-3.5 rounded-2xl text-xs space-y-1">
                    <span className="font-bold text-emerald-400 block text-[11px]">Formula Applied:</span>
                    <p className="text-[11px] text-slate-300 font-mono">
                      Pro-rated Target = ({reportCardEmpData.totalRequiredTarget} Base / {reportCardEmpData.totalWorkingDays} Days) * {reportCardEmpData.totalDaysPresent} Present = {reportCardEmpData.proratedTarget} Pages
                    </p>
                    <p className="text-[11px] text-slate-300 font-mono">
                      Overall Productivity (%) = ({reportCardEmpData.completedTargetCount} Completed / {reportCardEmpData.proratedTarget} Pro-rated Target) * 100 = <strong className="text-emerald-400">{reportCardEmpData.overallProductivity}%</strong>
                    </p>
                    <p className="text-[11px] text-slate-300 font-mono">
                      Automatic Idle = {reportCardEmpData.overallProductivity >= 100 ? '0 mins (0%) (Score ≥ 100% → 0% Idle)' : `${reportCardEmpData.idle}`}
                    </p>
                  </div>

                  {/* Visual Progress Bar */}
                  <div className="space-y-2 bg-slate-50 p-4 rounded-2xl border border-slate-200">
                    <div className="flex justify-between text-xs font-bold text-slate-800">
                      <span>Target Achievement Progress Gauge:</span>
                      <span className="text-emerald-800 font-extrabold">{reportCardEmpData.overallProductivity}% Achieved</span>
                    </div>
                    <div className="w-full h-3 bg-slate-200 rounded-full overflow-hidden p-0.5">
                      <div
                        className={`h-full rounded-full transition-all duration-500 ${
                          reportCardEmpData.overallProductivity >= 100
                            ? 'bg-emerald-600'
                            : reportCardEmpData.overallProductivity >= 85
                            ? 'bg-amber-500'
                            : 'bg-rose-500'
                        }`}
                        style={{ width: `${Math.min(100, reportCardEmpData.overallProductivity)}%` }}
                      />
                    </div>
                  </div>

                  {/* Highlights & Manager Remarks */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
                    <div className="p-4 bg-emerald-50/60 rounded-2xl border border-emerald-200/80 space-y-2">
                      <h4 className="text-xs font-bold text-emerald-900 flex items-center gap-1.5">
                        <Sparkles className="w-4 h-4 text-emerald-600" />
                        <span>Key Strengths & Highlights</span>
                      </h4>
                      <ul className="text-xs text-slate-700 space-y-1 list-disc list-inside">
                        <li>High composition output speed exceeding present days target</li>
                        <li>Maintained clean formatting with zero critical errors</li>
                        <li>Logged {reportCardEmpData.totalDaysPresent} present days out of {reportCardEmpData.totalWorkingDays} working days</li>
                      </ul>
                    </div>

                    <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200 space-y-2">
                      <h4 className="text-xs font-bold text-slate-900 flex items-center gap-1.5">
                        <CheckCircle2 className="w-4 h-4 text-slate-600" />
                        <span>Manager Summary Remarks</span>
                      </h4>
                      <p className="text-xs text-slate-600 leading-relaxed italic">
                        "Consistently strong performance during {reportCardEmpData.month}. Recommended for project leadership and monthly performance bonus eligibility."
                      </p>
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* ----- MODE 1C: PERFORMANCE RANKING & LEADERBOARD ----- */}
          {dashboardSubMode === 'ranking' && (
            <div className="space-y-6">
              {/* Leaderboard Ranking Table */}
              <div className="bg-white rounded-3xl border border-slate-200/90 shadow-md overflow-hidden">
                <div className="px-6 py-4 border-b border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="flex items-center gap-2">
                    <Trophy className="w-5 h-5 text-amber-500" />
                    <h2 className="text-base font-black text-slate-900">
                      Company Leaderboard & Employee Ranking ({selectedMonthFilter})
                    </h2>
                  </div>

                  <div className="flex items-center gap-2">
                    <span className="text-xs font-bold text-slate-500">Filter Dept:</span>
                    <select
                      value={selectedDeptFilter}
                      onChange={(e) => setSelectedDeptFilter(e.target.value)}
                      className="p-1.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-800 outline-none cursor-pointer"
                    >
                      <option value="all">All Departments</option>
                      <option value="Production">Production</option>
                      <option value="Editorial">Editorial</option>
                      <option value="Technical / IT">Technical / IT</option>
                      <option value="Quality Assurance">Quality Assurance</option>
                      <option value="Creative & Design">Creative & Design</option>
                    </select>
                  </div>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs whitespace-nowrap">
                    <thead className="bg-slate-50 border-b border-slate-200 text-slate-600 font-black uppercase tracking-wider text-[10px]">
                      <tr>
                        <th className="py-3 px-4 text-center">Rank</th>
                        <th className="py-3 px-4 text-left">Employee Name</th>
                        <th className="py-3 px-4 text-left">Designation</th>
                        <th className="py-3 px-4 text-left">Department</th>
                        <th className="py-3 px-4 text-center">Days Present</th>
                        <th className="py-3 px-4 text-right">Pro-rated Target</th>
                        <th className="py-3 px-4 text-right">Completed Output</th>
                        <th className="py-3 px-4 text-right">Over all Productivity</th>
                        <th className="py-3 px-4 text-right">Quality Percentage</th>
                        <th className="py-3 px-4 text-center">Status Badge</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 font-medium text-slate-800">
                      {leaderboardData
                        .filter(item => selectedDeptFilter === 'all' || item.department.toLowerCase().includes(selectedDeptFilter.toLowerCase()))
                        .map((item) => {
                          let rankBadge = null;
                          if (item.rank === 1) {
                            rankBadge = <span className="px-2.5 py-1 rounded-lg bg-amber-100 text-amber-900 font-black text-xs border border-amber-300 flex items-center justify-center gap-1 shadow-2xs">🥇 Rank #1</span>;
                          } else if (item.rank === 2) {
                            rankBadge = <span className="px-2.5 py-1 rounded-lg bg-slate-200 text-slate-900 font-black text-xs border border-slate-300 flex items-center justify-center gap-1">🥈 Rank #2</span>;
                          } else if (item.rank === 3) {
                            rankBadge = <span className="px-2.5 py-1 rounded-lg bg-amber-50 text-amber-800 font-black text-xs border border-amber-200 flex items-center justify-center gap-1">🥉 Rank #3</span>;
                          } else {
                            rankBadge = <span className="text-slate-500 font-mono font-bold">#{item.rank}</span>;
                          }

                          return (
                            <tr key={item.id} className="hover:bg-slate-50 transition">
                              <td className="py-3.5 px-4 text-center font-bold">
                                {rankBadge}
                              </td>
                              <td className="py-3.5 px-4 font-black text-slate-900">
                                {item.name}
                              </td>
                              <td className="py-3.5 px-4 text-slate-600 font-semibold">
                                {item.designation}
                              </td>
                              <td className="py-3.5 px-4">
                                <span className="px-2.5 py-1 rounded-md bg-slate-100 text-slate-700 font-bold text-[11px] border border-slate-200">
                                  {item.department}
                                </span>
                              </td>
                              <td className="py-3.5 px-4 text-center font-mono font-bold text-slate-700">
                                {item.totalDaysPresent} / {item.totalWorkingDays}
                              </td>
                              <td className="py-3.5 px-4 text-right font-mono font-bold text-slate-600">
                                {item.proratedTarget}
                              </td>
                              <td className="py-3.5 px-4 text-right font-mono font-black text-emerald-800 text-sm">
                                {item.completedTargetCount}
                              </td>
                              <td className="py-3.5 px-4 text-right">
                                <span className={`font-mono font-black px-2 py-0.5 rounded-md text-xs ${
                                  item.overallProductivity >= 100 ? 'bg-emerald-100 text-emerald-900' : 'bg-amber-100 text-amber-900'
                                }`}>
                                  {item.overallProductivity}%
                                </span>
                              </td>
                              <td className="py-3.5 px-4 text-right">
                                <span className="font-mono font-black px-2 py-0.5 rounded-md text-xs bg-blue-100 text-blue-900">
                                  {item.qualityPercentage}%
                                </span>
                              </td>
                              <td className="py-3.5 px-4 text-center">
                                {item.overallProductivity >= 100 ? (
                                  <span className="text-[10px] font-extrabold text-emerald-800 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
                                    Target Exceeded
                                  </span>
                                ) : (
                                  <span className="text-[10px] font-extrabold text-slate-600 bg-slate-100 px-2 py-0.5 rounded">
                                    In Progress
                                  </span>
                                )}
                              </td>
                            </tr>
                          );
                        })}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* ========================================================================= */}
      {/* ==================== SUB-SECTION 2: DEPARTMENT-WISE SECTION ============ */}
      {/* ========================================================================= */}
      {activeTab === 'department-wise' && (
        <div className="space-y-6">
          {/* Department Selection Cards Bar */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
            {departmentAggregates.map((dept) => {
              const isSelected = activeDeptKey === dept.department;
              return (
                <button
                  key={dept.department}
                  onClick={() => setActiveDeptKey(dept.department)}
                  className={`p-4 rounded-2xl border text-left transition cursor-pointer space-y-2 ${
                    isSelected
                      ? 'bg-slate-900 text-white border-slate-900 shadow-md ring-2 ring-emerald-500/20'
                      : 'bg-white text-slate-800 border-slate-200 hover:border-emerald-600 hover:bg-slate-50'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-black truncate">{dept.department}</span>
                    <Building2 className={`w-4 h-4 ${isSelected ? 'text-emerald-400' : 'text-slate-400'}`} />
                  </div>
                  <div>
                    <span className={`block text-lg font-black font-mono ${isSelected ? 'text-emerald-400' : 'text-slate-900'}`}>
                      {dept.totalUserCompleted.toLocaleString()}
                    </span>
                    <span className={`block text-[10px] font-semibold ${isSelected ? 'text-slate-300' : 'text-slate-500'}`}>
                      Policy Target: {dept.targetPages.toLocaleString()} pages
                    </span>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Active Department Details Card */}
          {activeDeptData && (
            <div className="bg-white rounded-3xl border border-slate-200/90 shadow-md p-6 space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-100 pb-4">
                <div>
                  <div className="flex items-center gap-2">
                    <h2 className="text-lg font-black text-slate-900">{activeDeptData.department} Department Target Matrix</h2>
                    <span className="px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-900 text-[10px] font-extrabold border border-emerald-300">
                      {activeDeptData.staffCount} Active Staff Members
                    </span>
                  </div>
                  <p className="text-xs text-slate-500">
                    Target Pages Policy: <strong className="text-slate-900">{activeDeptData.targetPages.toLocaleString()} pages/tasks</strong>
                  </p>
                </div>

                <button
                  onClick={() => {
                    setEditingDeptName(activeDeptData.department);
                    setDeptTargetInputValue(activeDeptData.targetPages);
                    setShowDeptTargetModal(true);
                  }}
                  className="px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-xs font-bold transition flex items-center gap-2 shadow-xs cursor-pointer shrink-0"
                >
                  <Edit3 className="w-3.5 h-3.5 text-emerald-400" />
                  <span>Adjust Department Target Policy</span>
                </button>
              </div>

              {/* Department Performance Cards */}
              <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
                <div className="bg-slate-50 p-4 rounded-2xl border border-slate-200 space-y-1">
                  <span className="block text-[10px] font-bold text-slate-500 uppercase">Target Completion Rate</span>
                  <span className="block text-xl font-black text-slate-900 font-mono">{activeDeptData.completionPct}%</span>
                  <span className="block text-[10px] text-slate-500">Achieved vs Policy Target</span>
                </div>

                <div className="bg-emerald-50 p-4 rounded-2xl border border-emerald-200 space-y-1">
                  <span className="block text-[10px] font-bold text-emerald-800 uppercase">Completed Output</span>
                  <span className="block text-xl font-black text-emerald-900 font-mono">{activeDeptData.totalUserCompleted.toLocaleString()}</span>
                  <span className="block text-[10px] text-emerald-700 font-medium">Pages / Tasks Done</span>
                </div>

                <div className="bg-amber-50 p-4 rounded-2xl border border-amber-200 space-y-1">
                  <span className="block text-[10px] font-bold text-amber-800 uppercase">Avg Productivity %</span>
                  <span className="block text-xl font-black text-amber-900 font-mono">{activeDeptData.avgDeptProductivity}%</span>
                  <span className="block text-[10px] text-amber-700 font-medium">Calculated Average</span>
                </div>

                <div className="bg-blue-50 p-4 rounded-2xl border border-blue-200 space-y-1">
                  <span className="block text-[10px] font-bold text-blue-800 uppercase">Avg Quality %</span>
                  <span className="block text-xl font-black text-blue-900 font-mono">{activeDeptData.avgDeptQuality}%</span>
                  <span className="block text-[10px] text-blue-700 font-medium">Error Audit Score</span>
                </div>
              </div>

              {/* Department Team Breakdown Table */}
              <div className="space-y-3 pt-2">
                <h3 className="text-xs font-black text-slate-900 uppercase tracking-wider">
                  {activeDeptData.department} Team Member Output Breakdown ({selectedMonthFilter})
                </h3>

                <div className="border border-slate-200 rounded-2xl overflow-hidden">
                  <table className="w-full text-left text-xs whitespace-nowrap">
                    <thead className="bg-slate-100 text-slate-700 font-black text-[10px] uppercase">
                      <tr>
                        <th className="py-3 px-4">Employee</th>
                        <th className="py-3 px-4">Designation</th>
                        <th className="py-3 px-4 text-center">Days Present</th>
                        <th className="py-3 px-4 text-right">Pro-rated Target</th>
                        <th className="py-3 px-4 text-right">Completed Count</th>
                        <th className="py-3 px-4 text-right">Productivity %</th>
                        <th className="py-3 px-4 text-right">% Dept Contribution</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 font-medium text-slate-800">
                      {activeDeptData.deptItems.length === 0 ? (
                        <tr>
                          <td colSpan={7} className="py-8 text-center text-slate-400 font-semibold">
                            No team members assigned to {activeDeptData.department} for {selectedMonthFilter}.
                          </td>
                        </tr>
                      ) : (
                        activeDeptData.deptItems.map((item) => {
                          const contribPct = activeDeptData.totalUserCompleted > 0
                            ? Number(((item.completedTargetCount / activeDeptData.totalUserCompleted) * 100).toFixed(1))
                            : 0;

                          return (
                            <tr key={item.id} className="hover:bg-slate-50 transition">
                              <td className="py-3 px-4 font-black text-slate-900">{item.name}</td>
                              <td className="py-3 px-4 text-slate-600 font-semibold">{item.designation}</td>
                              <td className="py-3 px-4 text-center font-mono font-bold text-slate-700">{item.totalDaysPresent} / {item.totalWorkingDays}</td>
                              <td className="py-3 px-4 text-right font-mono font-bold text-slate-600">{item.proratedTarget}</td>
                              <td className="py-3 px-4 text-right font-mono font-black text-emerald-800 text-sm">{item.completedTargetCount}</td>
                              <td className="py-3 px-4 text-right">
                                <span className={`font-mono font-black px-2 py-0.5 rounded text-xs ${
                                  item.overallProductivity >= 100 ? 'bg-emerald-100 text-emerald-900' : 'bg-amber-100 text-amber-900'
                                }`}>
                                  {item.overallProductivity}%
                                </span>
                              </td>
                              <td className="py-3 px-4 text-right font-mono font-extrabold text-indigo-700">{contribPct}%</td>
                            </tr>
                          );
                        })
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* ========================================================================= */}
      {/* ==================== SUB-SECTION 3: USER-WISE MONTHLY FEED ============== */}
      {/* ========================================================================= */}
      {activeTab === 'user-monthly-feed' && (
        <div className="space-y-6">
          {/* Action Bar & Controls */}
          <div className="bg-white rounded-3xl border border-slate-200/90 shadow-md p-5 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-100 pb-4">
              <div>
                <h2 className="text-base font-black text-slate-900">
                  User-Wise Monthly Data Feed Table ({filteredUserFeed.length} Employees)
                </h2>
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <button
                  onClick={() => {
                    setEditingFeedId(null);
                    setFeedForm({
                      empId: employees[0]?.id || 'W2C-001',
                      month: selectedMonthFilter,
                      totalWorkingDays: 26,
                      totalDaysPresent: 24,
                      totalRequiredTarget: 200,
                      completedTargetCount: 210,
                      errorsCount: 1,
                      idle: '15 mins'
                    });
                    setShowFeedModal(true);
                  }}
                  className="px-4 py-2 bg-emerald-700 hover:bg-emerald-800 text-white rounded-xl text-xs font-bold transition shadow-xs flex items-center gap-2 cursor-pointer shrink-0"
                >
                  <PlusCircle className="w-4 h-4" />
                  <span>Add Monthly Feed Record</span>
                </button>

                <button
                  onClick={handleExportCsv}
                  className="px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-xs font-bold transition shadow-xs flex items-center gap-2 cursor-pointer shrink-0"
                >
                  <Download className="w-4 h-4 text-emerald-400" />
                  <span>Export Feed (CSV)</span>
                </button>
              </div>
            </div>

            {/* Filter Row */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div className="relative">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  placeholder="Search by Employee Name or Designation..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-9 pr-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
                />
              </div>

              <div>
                <select
                  value={selectedDeptFilter}
                  onChange={(e) => setSelectedDeptFilter(e.target.value)}
                  className="w-full p-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-800 focus:bg-white outline-none cursor-pointer"
                >
                  <option value="all">All Departments</option>
                  <option value="Production">Production</option>
                  <option value="Editorial">Editorial</option>
                  <option value="Technical / IT">Technical / IT</option>
                  <option value="Quality Assurance">Quality Assurance</option>
                  <option value="Creative & Design">Creative & Design</option>
                </select>
              </div>

              <div className="flex items-center justify-end text-xs font-bold text-slate-500 pr-2">
                Showing {filteredUserFeed.length} logs for {selectedMonthFilter}
              </div>
            </div>
          </div>

          {/* USER-WISE MONTHLY DATA FEED TABLE WITH TOTAL DAYS PRESENT */}
          <div className="bg-white rounded-3xl border border-slate-200/90 shadow-md overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs whitespace-nowrap">
                <thead className="bg-slate-900 text-white font-black uppercase tracking-wider text-[10px]">
                  <tr>
                    <th className="py-3.5 px-4 text-left">Name</th>
                    <th className="py-3.5 px-4 text-left">Designation</th>
                    <th className="py-3.5 px-4 text-center bg-slate-800 text-emerald-300">Total Days Present</th>
                    <th className="py-3.5 px-4 text-right">Total required Target</th>
                    <th className="py-3.5 px-4 text-right">completed target count</th>
                    <th className="py-3.5 px-4 text-right bg-emerald-950 text-emerald-300">Over all Productivity</th>
                    <th className="py-3.5 px-4 text-center">Idle</th>
                    <th className="py-3.5 px-4 text-right bg-blue-950 text-blue-300">Quality Percentage</th>
                    <th className="py-3.5 px-4 text-center">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 font-medium text-slate-800">
                  {filteredUserFeed.length === 0 ? (
                    <tr>
                      <td colSpan={9} className="py-12 text-center text-slate-400 font-semibold text-xs">
                        No monthly feed records found for {selectedMonthFilter}. Click "+ Add Monthly Feed Record" to create one.
                      </td>
                    </tr>
                  ) : (
                    filteredUserFeed.map((row) => (
                      <tr key={row.id} className="hover:bg-slate-50 transition">
                        {/* 1. Name */}
                        <td className="py-3.5 px-4 font-black text-slate-900">
                          {row.name}
                        </td>

                        {/* 2. Designation */}
                        <td className="py-3.5 px-4 text-slate-600 font-semibold">
                          {row.designation}
                        </td>

                        {/* 3. Total Days Present */}
                        <td className="py-3.5 px-4 text-center bg-slate-50/50">
                          <span className="px-2.5 py-1 rounded-lg bg-emerald-50 text-emerald-900 border border-emerald-200 font-mono font-black text-xs inline-flex items-center gap-1">
                            <CalendarCheck className="w-3 h-3 text-emerald-600 shrink-0" />
                            {row.totalDaysPresent} / {row.totalWorkingDays} Days
                          </span>
                        </td>

                        {/* 4. Total required Target (With Pro-rated Subtext) */}
                        <td className="py-3.5 px-4 text-right font-mono">
                          <div className="font-bold text-slate-800">{row.totalRequiredTarget}</div>
                          <div className="text-[10px] text-emerald-800 font-bold">
                            (Pro-rated: {row.proratedTarget})
                          </div>
                        </td>

                        {/* 5. completed target count */}
                        <td className="py-3.5 px-4 text-right font-mono font-black text-emerald-800 text-sm">
                          {row.completedTargetCount}
                        </td>

                        {/* 6. Over all Productivity (Calculated Formula based on Days Present) */}
                        <td className="py-3.5 px-4 text-right font-mono bg-emerald-50/50">
                          <span className={`font-black px-2.5 py-1 rounded-lg text-xs ${
                            row.overallProductivity >= 100
                              ? 'bg-emerald-100 text-emerald-900 border border-emerald-300'
                              : 'bg-amber-100 text-amber-900 border border-amber-300'
                          }`}>
                            {row.overallProductivity}%
                          </span>
                        </td>

                        {/* 7. Idle */}
                        <td className="py-3.5 px-4 text-center font-mono text-slate-600 font-bold">
                          {row.idle}
                        </td>

                        {/* 8. Quality Percentage (Calculated Formula) */}
                        <td className="py-3.5 px-4 text-right font-mono bg-blue-50/50">
                          <span className="font-black px-2.5 py-1 rounded-lg text-xs bg-blue-100 text-blue-900 border border-blue-300">
                            {row.qualityPercentage}%
                          </span>
                        </td>

                        {/* Actions */}
                        <td className="py-3.5 px-4 text-center">
                          <div className="flex items-center justify-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => handleEditFeedClick(row)}
                              className="p-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg transition cursor-pointer"
                              title="Edit Monthly Feed"
                            >
                              <Edit3 className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => handleDeleteFeedClick(row.id, row.name)}
                              className="p-1.5 bg-rose-50 hover:bg-rose-100 text-rose-600 rounded-lg transition cursor-pointer"
                              title="Delete Feed Record"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* ==================== ADD / EDIT MONTHLY FEED MODAL ======================= */}
      {/* ========================================================================= */}
      {showFeedModal && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-3xl max-w-xl w-full border border-slate-200 shadow-2xl p-6 space-y-5 animate-in fade-in zoom-in-95 duration-150">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div>
                <h3 className="text-base font-black text-slate-900">
                  {editingFeedId ? 'Edit Monthly Feed Record' : 'Add User Monthly Data Feed Record'}
                </h3>
                <p className="text-xs text-slate-500">
                  Formulas automatically calculate Overall Productivity % and Quality Percentage % based on Total Days Present
                </p>
              </div>
              <button
                onClick={() => setShowFeedModal(false)}
                className="p-1.5 text-slate-400 hover:text-slate-600 rounded-lg hover:bg-slate-100 cursor-pointer transition"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveFeedItem} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Select Employee</label>
                  <select
                    value={feedForm.empId}
                    onChange={(e) => setFeedForm({ ...feedForm, empId: e.target.value })}
                    className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-900 focus:bg-white outline-none cursor-pointer"
                  >
                    {employees.map((emp) => (
                      <option key={emp.id} value={emp.id}>
                        {emp.name} ({emp.designation || 'Specialist'})
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Month & Year</label>
                  <select
                    value={feedForm.month}
                    onChange={(e) => setFeedForm({ ...feedForm, month: e.target.value })}
                    className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-900 focus:bg-white outline-none cursor-pointer"
                  >
                    <option value="August 2026">August 2026</option>
                    <option value="July 2026">July 2026</option>
                    <option value="June 2026">June 2026</option>
                  </select>
                </div>
              </div>

              {/* Attendance Inputs: Total Working Days & Total Days Present */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 bg-emerald-50/80 p-3.5 rounded-2xl border border-emerald-200">
                <div>
                  <label className="block text-xs font-bold text-emerald-950 mb-1 flex items-center justify-between">
                    <span>Total Working Days</span>
                    <span className="text-[10px] text-emerald-800 font-bold bg-emerald-100 px-2 py-0.5 rounded border border-emerald-200">
                      Auto-Synced Sheet
                    </span>
                  </label>
                  <input
                    type="number"
                    min="1"
                    max="31"
                    value={feedForm.totalWorkingDays}
                    onChange={(e) => setFeedForm({ ...feedForm, totalWorkingDays: Math.max(1, parseInt(e.target.value, 10) || 1) })}
                    className="w-full p-2.5 bg-white border border-emerald-200 rounded-xl text-xs font-extrabold text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                    placeholder="e.g. 26"
                    required
                  />
                  <span className="text-[10px] text-emerald-700 block mt-1">Calendar Days minus Weekly Offs & Holidays</span>
                </div>

                <div>
                  <label className="block text-xs font-bold text-emerald-950 mb-1 flex items-center justify-between">
                    <span>Total Days Present</span>
                    <span className="text-[10px] text-emerald-800 font-bold bg-emerald-100 px-2 py-0.5 rounded border border-emerald-200">
                      Auto-Synced Sheet
                    </span>
                  </label>
                  <input
                    type="number"
                    min="0"
                    max={feedForm.totalWorkingDays}
                    value={feedForm.totalDaysPresent}
                    onChange={(e) => setFeedForm({ ...feedForm, totalDaysPresent: Math.max(0, parseInt(e.target.value, 10) || 0) })}
                    className="w-full p-2.5 bg-white border border-emerald-300 rounded-xl text-xs font-black text-emerald-900 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                    placeholder="e.g. 22"
                    required
                  />
                  <span className="text-[10px] text-emerald-700 block mt-1">Total Present Days recorded in Attendance Register</span>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Total Required Target (Base Monthly)</label>
                  <input
                    type="number"
                    min="1"
                    value={feedForm.totalRequiredTarget}
                    onChange={(e) => setFeedForm({ ...feedForm, totalRequiredTarget: Math.max(1, parseInt(e.target.value, 10) || 1) })}
                    className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-900 focus:bg-white outline-none"
                    placeholder="e.g. 200"
                    required
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Completed Target Count</label>
                  <input
                    type="number"
                    min="0"
                    value={feedForm.completedTargetCount}
                    onChange={(e) => setFeedForm({ ...feedForm, completedTargetCount: Math.max(0, parseInt(e.target.value, 10) || 0) })}
                    className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-900 focus:bg-white outline-none"
                    placeholder="e.g. 215"
                    required
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1 flex items-center justify-between">
                    <span>Idle Time / Duration</span>
                    <span className="text-[10px] font-bold text-emerald-800 bg-emerald-100 px-2 py-0.5 rounded border border-emerald-200">
                      Auto-Formula: Score ≥ 100% → 0% Idle
                    </span>
                  </label>
                  <input
                    type="text"
                    value={
                      (() => {
                        const wD = feedForm.totalWorkingDays || 26;
                        const pD = feedForm.totalDaysPresent !== undefined ? feedForm.totalDaysPresent : wD;
                        const bT = feedForm.totalRequiredTarget || 1;
                        const pT = Math.max(1, Math.round((bT / wD) * pD));
                        const comp = feedForm.completedTargetCount || 0;
                        const prod = (comp / pT) * 100;
                        if (prod >= 100) return '0 mins (0%)';
                        const idlePct = Number((100 - prod).toFixed(1));
                        const idleMins = Math.round((idlePct / 100) * pD * 8 * 60);
                        return `${idleMins} mins (${idlePct}%)`;
                      })()
                    }
                    onChange={(e) => setFeedForm({ ...feedForm, idle: e.target.value })}
                    className="w-full p-2.5 bg-slate-100 border border-slate-200 rounded-xl text-xs font-bold text-slate-900 outline-none"
                    readOnly
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Errors Count (For Quality %)</label>
                  <input
                    type="number"
                    min="0"
                    value={feedForm.errorsCount}
                    onChange={(e) => setFeedForm({ ...feedForm, errorsCount: Math.max(0, parseInt(e.target.value, 10) || 0) })}
                    className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-900 focus:bg-white outline-none"
                    placeholder="e.g. 1"
                  />
                </div>
              </div>

              {/* Live Formula Calculation Box with Days Present Breakdown */}
              <div className="bg-slate-900 text-white p-4 rounded-2xl space-y-3">
                <div className="text-[10px] font-bold text-emerald-400 uppercase tracking-wider flex items-center justify-between">
                  <span>Real-time Formula Preview (Attendance Pro-Rated)</span>
                  <span className="text-slate-400 font-mono">Present: {feedForm.totalDaysPresent} / {feedForm.totalWorkingDays} Days</span>
                </div>

                {(() => {
                  const wDays = feedForm.totalWorkingDays || 26;
                  const pDays = feedForm.totalDaysPresent !== undefined ? feedForm.totalDaysPresent : wDays;
                  const baseTarget = feedForm.totalRequiredTarget || 1;
                  const proratedTarget = Math.round((baseTarget / wDays) * pDays);
                  const targetToUse = Math.max(1, proratedTarget);
                  const completed = feedForm.completedTargetCount || 0;
                  const errors = feedForm.errorsCount || 0;
                  const prodNum = (completed / targetToUse) * 100;
                  const prodPct = prodNum.toFixed(1);
                  const qualPct = completed > 0 ? (((completed - errors) / completed) * 100).toFixed(1) : '100.0';

                  const isTargetAchieved = prodNum >= 100;
                  const autoIdlePct = isTargetAchieved ? 0 : Number((100 - prodNum).toFixed(1));
                  const autoIdleMins = isTargetAchieved ? 0 : Math.round((autoIdlePct / 100) * pDays * 8 * 60);
                  const autoIdleStr = isTargetAchieved ? '0 mins (0%)' : `${autoIdleMins} mins (${autoIdlePct}%)`;

                  return (
                    <div className="space-y-2">
                      <div className="bg-slate-800/80 p-2.5 rounded-xl border border-slate-700/80 text-[11px] font-mono text-slate-300">
                        Pro-rated Target = ({baseTarget} / {wDays}) * {pDays} = <strong className="text-emerald-300 font-bold">{proratedTarget} Pages</strong>
                      </div>

                      <div className="grid grid-cols-3 gap-2 text-xs">
                        <div>
                          <span className="block text-slate-400 text-[10px]">Over all Productivity (%)</span>
                          <span className="block font-black font-mono text-emerald-400 text-sm">
                            {prodPct}%
                          </span>
                          <span className="block text-[9px] text-slate-400 font-mono">
                            ({completed} / {proratedTarget}) * 100
                          </span>
                        </div>

                        <div>
                          <span className="block text-slate-400 text-[10px]">Quality Percentage (%)</span>
                          <span className="block font-black font-mono text-blue-400 text-sm">
                            {qualPct}%
                          </span>
                          <span className="block text-[9px] text-slate-400 font-mono">
                            (({completed} - {errors}) / {completed}) * 100
                          </span>
                        </div>

                        <div>
                          <span className="block text-slate-400 text-[10px]">Automatic Idle</span>
                          <span className={`block font-black font-mono text-sm ${isTargetAchieved ? 'text-emerald-400' : 'text-amber-400'}`}>
                            {autoIdleStr}
                          </span>
                          <span className="block text-[9px] text-slate-400 font-mono">
                            {isTargetAchieved ? 'TargetMet → 0% Idle' : `Shortfall: ${autoIdlePct}%`}
                          </span>
                        </div>
                      </div>
                    </div>
                  );
                })()}
              </div>

              <div className="flex items-center justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setShowFeedModal(false)}
                  className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-bold transition cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-emerald-700 hover:bg-emerald-800 text-white rounded-xl text-xs font-extrabold transition shadow-xs cursor-pointer"
                >
                  Save Monthly Record
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* ==================== EDIT DEPARTMENT TARGET MODAL ======================= */}
      {/* ========================================================================= */}
      {showDeptTargetModal && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-3xl max-w-md w-full border border-slate-200 shadow-2xl p-6 space-y-5 animate-in fade-in zoom-in-95 duration-150">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div>
                <h3 className="text-base font-black text-slate-900">Adjust Department Target Policy</h3>
                <p className="text-xs text-slate-500">Set total target pages/tasks for {editingDeptName}</p>
              </div>
              <button
                onClick={() => setShowDeptTargetModal(false)}
                className="p-1.5 text-slate-400 hover:text-slate-600 rounded-lg hover:bg-slate-100 cursor-pointer transition"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveDeptTarget} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Department Name</label>
                <input
                  type="text"
                  value={editingDeptName}
                  disabled
                  className="w-full p-2.5 bg-slate-100 border border-slate-200 rounded-xl text-xs font-extrabold text-slate-800"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Total Department Target (Pages/Tasks)</label>
                <input
                  type="number"
                  min="100"
                  value={deptTargetInputValue}
                  onChange={(e) => setDeptTargetInputValue(Math.max(100, parseInt(e.target.value, 10) || 100))}
                  className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm font-black text-slate-900 focus:bg-white outline-none"
                  required
                />
              </div>

              <div className="flex items-center justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setShowDeptTargetModal(false)}
                  className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-bold transition cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-emerald-700 hover:bg-emerald-800 text-white rounded-xl text-xs font-extrabold transition shadow-xs cursor-pointer"
                >
                  Update Target
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
