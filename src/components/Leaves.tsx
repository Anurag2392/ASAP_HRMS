import React, { useState } from 'react';
import { Employee, LeaveLedgerItem, LeaveRequestItem, MonthlyAttendanceMap, SalaryRules } from '../types';
import { exportCSV } from '../utils/export';
import { getDynamicLedger } from '../utils/salary';
import {
  Download,
  Search,
  ShieldAlert,
  Palmtree,
  HeartPulse,
  Stethoscope,
  Calendar,
  AlertTriangle,
  UserCheck,
  Plus,
  CheckCircle2,
  XCircle,
  Clock,
  Building2,
  Users,
  Filter,
  FileSpreadsheet,
  Info,
  ChevronRight,
  ArrowRight,
  Layers,
  Sparkles,
  Trash2,
  Check,
  X,
  AlertCircle
} from 'lucide-react';

interface LeavesProps {
  employees: Employee[];
  ledgerMap: Record<string, LeaveLedgerItem>;
  attendanceMap?: MonthlyAttendanceMap;
  rules?: SalaryRules;
  onUpdateLedger: (empId: string, updates: Partial<LeaveLedgerItem>) => void;
}

const MONTH_NAMES = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December'
];

const INITIAL_SAMPLE_LEAVES: LeaveRequestItem[] = [];

export const Leaves: React.FC<LeavesProps> = ({
  employees,
  ledgerMap,
  attendanceMap = {},
  rules,
  onUpdateLedger,
}) => {
  const [activeTab, setActiveTab] = useState<'form' | 'requests' | 'ledger'>('form');
  const [search, setSearch] = useState('');
  const [eligibilityFilter, setEligibilityFilter] = useState<'all' | 'Eligible' | 'Not Eligible'>('all');

  // Month-wise Filter
  const [filterMonth, setFilterMonth] = useState<number>(8); // August (1-based: 8)
  const [filterYear, setFilterYear] = useState<number>(2026);
  const [filterDepartment, setFilterDepartment] = useState<string>('all');
  const [filterStatus, setFilterStatus] = useState<string>('all');

  // Leave Requests State
  const [leaveRequests, setLeaveRequests] = useState<LeaveRequestItem[]>(INITIAL_SAMPLE_LEAVES);

  // Form State
  const [selectedEmpId, setSelectedEmpId] = useState<string>(employees[0]?.id || '');
  const [leaveType, setLeaveType] = useState<string>('Casual Leave (CL)');
  const [startDate, setStartDate] = useState<string>('2026-08-15');
  const [endDate, setEndDate] = useState<string>('2026-08-16');
  const [reason, setReason] = useState<string>('');

  // Overlap Modal State
  const [showOverlapModal, setShowOverlapModal] = useState<boolean>(false);
  const [overlappingLeavesList, setOverlappingLeavesList] = useState<LeaveRequestItem[]>([]);
  const [pendingSubmission, setPendingSubmission] = useState<LeaveRequestItem | null>(null);

  // Success & Error Notification banner
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const showError = (msg: string) => {
    setErrorMsg(msg);
    setTimeout(() => setErrorMsg(null), 4500);
  };

  // Active Employees
  const activeEmps = employees.filter((e) => e.status === 'active');
  const selectedEmp = activeEmps.find((e) => e.id === selectedEmpId) || activeEmps[0];

  // Dynamic Ledger for selected employee
  const selectedEmpLedger = selectedEmp
    ? getDynamicLedger(selectedEmp.id, attendanceMap, ledgerMap, rules)
    : null;

  // Calculate days between 2 dates (inclusive)
  const calculateTotalDays = (startStr: string, endStr: string): number => {
    if (!startStr || !endStr) return 0;
    const start = new Date(startStr);
    const end = new Date(endStr);
    if (isNaN(start.getTime()) || isNaN(end.getTime()) || end < start) return 0;
    const diffTime = Math.abs(end.getTime() - start.getTime());
    return Math.ceil(diffTime / (1000 * 60 * 60 * 24)) + 1;
  };

  const calculatedDays = calculateTotalDays(startDate, endDate);

  // Department Overlap Detection Logic
  const checkDepartmentOverlaps = (
    empId: string,
    dept: string,
    startStr: string,
    endStr: string
  ): LeaveRequestItem[] => {
    if (!dept || !startStr || !endStr) return [];

    const reqStart = new Date(startStr).getTime();
    const reqEnd = new Date(endStr).getTime();

    return leaveRequests.filter((existing) => {
      // Must be in SAME department, DIFFERENT employee, and NOT rejected
      if (
        existing.department.toLowerCase() === dept.toLowerCase() &&
        existing.empId !== empId &&
        existing.status !== 'Rejected'
      ) {
        const existStart = new Date(existing.startDate).getTime();
        const existEnd = new Date(existing.endDate).getTime();

        // Check if date ranges overlap: (reqStart <= existEnd) && (reqEnd >= existStart)
        const isOverlapping = reqStart <= existEnd && reqEnd >= existStart;
        return isOverlapping;
      }
      return false;
    });
  };

  // Form Submit Handler
  const handleLeaveSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!selectedEmp) {
      showError('⚠️ Please select an employee from the dropdown');
      return;
    }

    if (!startDate || !endDate) {
      showError('⚠️ Please enter valid Start Date and End Date');
      return;
    }

    if (new Date(endDate) < new Date(startDate)) {
      showError('⚠️ End Date cannot be earlier than Start Date!');
      return;
    }

    if (!reason.trim()) {
      showError('⚠️ Please provide a reason for the leave request');
      return;
    }

    const overlaps = checkDepartmentOverlaps(
      selectedEmp.id,
      selectedEmp.department,
      startDate,
      endDate
    );

    const overlapNames = overlaps.map((o) => o.empName);

    const newReq: LeaveRequestItem = {
      id: `l_req_${Date.now()}`,
      empId: selectedEmp.id,
      empName: selectedEmp.name,
      department: selectedEmp.department,
      leaveType,
      startDate,
      endDate,
      totalDays: calculatedDays,
      reason,
      status: overlaps.length > 0 ? 'Pending' : 'Approved',
      requestedAt: new Date().toISOString().split('T')[0],
      overlapDetected: overlaps.length > 0,
      overlappingEmployees: overlapNames
    };

    if (overlaps.length > 0) {
      // Show Pop-Up Notification for Department Overlap
      setOverlappingLeavesList(overlaps);
      setPendingSubmission(newReq);
      setShowOverlapModal(true);
    } else {
      // Directly submit clean request
      setLeaveRequests((prev) => [newReq, ...prev]);
      setSuccessMsg(`Leave request submitted successfully for ${selectedEmp.name}!`);
      setTimeout(() => setSuccessMsg(null), 4000);
      setReason('');
      setActiveTab('requests');
    }
  };

  // Confirm submission despite overlap
  const handleConfirmWithOverlap = (overrideStatus: 'Approved with Overlap Warning' | 'Pending') => {
    if (!pendingSubmission) return;

    const finalReq: LeaveRequestItem = {
      ...pendingSubmission,
      status: overrideStatus
    };

    setLeaveRequests((prev) => [finalReq, ...prev]);
    setShowOverlapModal(false);
    setPendingSubmission(null);
    setOverlappingLeavesList([]);
    setReason('');
    setSuccessMsg(
      `Leave request submitted with status "${overrideStatus}" for ${finalReq.empName}. Department overlap noted.`
    );
    setTimeout(() => setSuccessMsg(null), 5000);
    setActiveTab('requests');
  };

  // Status Actions
  const handleUpdateStatus = (id: string, newStatus: LeaveRequestItem['status']) => {
    setLeaveRequests((prev) =>
      prev.map((item) => (item.id === id ? { ...item, status: newStatus } : item))
    );
  };

  const handleDeleteRequest = (id: string) => {
    setLeaveRequests((prev) => prev.filter((item) => item.id !== id));
    setSuccessMsg('Leave request deleted successfully.');
    setTimeout(() => setSuccessMsg(null), 3000);
  };

  // Filter Leave Requests month-wise and department-wise
  const filteredLeaveRequests = leaveRequests.filter((item) => {
    const itemDate = new Date(item.startDate);
    const mMatch =
      filterMonth === 0 || itemDate.getMonth() + 1 === Number(filterMonth);
    const yMatch =
      filterYear === 0 || itemDate.getFullYear() === Number(filterYear);
    const dMatch =
      filterDepartment === 'all' ||
      item.department.toLowerCase() === filterDepartment.toLowerCase();
    const sMatch = filterStatus === 'all' || item.status === filterStatus;
    const searchMatch =
      !search ||
      item.empName.toLowerCase().includes(search.toLowerCase()) ||
      item.empId.toLowerCase().includes(search.toLowerCase()) ||
      item.department.toLowerCase().includes(search.toLowerCase());

    return mMatch && yMatch && dMatch && sMatch && searchMatch;
  });

  // Filtered Ledger Employees
  const filteredLedgerEmps = activeEmps.filter((e) => {
    const lg = getDynamicLedger(e.id, attendanceMap, ledgerMap, rules);
    const mSearch =
      e.name.toLowerCase().includes(search.toLowerCase()) ||
      e.id.toLowerCase().includes(search.toLowerCase());
    const mElig = eligibilityFilter === 'all' || lg.eligibility === eligibilityFilter;
    return mSearch && mElig;
  });

  const handleExportCSV = () => {
    const data = activeEmps.map((emp) => {
      const lg = getDynamicLedger(emp.id, attendanceMap, ledgerMap, rules);

      return {
        'Emp ID': emp.id,
        Name: emp.name,
        Department: emp.department,
        JoiningDate: emp.joiningDate,
        TotalPresentDays: lg.totalPresent,
        ELEligibility: lg.eligibility,
        ELEarned: lg.elEarned,
        ELUsed: lg.elUsed,
        ELBalance: lg.elBal,
        CLEarned: lg.clEarned,
        CLUsed: lg.clUsed,
        CLBalance: lg.clBal,
        SLEarned: lg.slEarned,
        SLUsed: lg.slUsed,
        SLBalance: lg.slBal,
      };
    });

    exportCSV(data, 'Leave_Ledger_ASAP_HR.csv');
  };

  const calcPercent = (used: number, earned: number) => {
    if (!earned || earned === 0) return 0;
    return Math.min(100, Math.round((used / earned) * 100));
  };

  // Overlap Count
  const totalOverlaps = leaveRequests.filter((l) => l.overlapDetected).length;
  const pendingRequestsCount = leaveRequests.filter((l) => l.status === 'Pending').length;

  // Extract unique departments
  const departments = Array.from(new Set(employees.map((e) => e.department))).filter(Boolean);

  return (
    <div className="space-y-6">
      {/* Banner Header */}
      <div className="bg-slate-900 text-white rounded-3xl p-6 md:p-8 shadow-lg relative overflow-hidden">
        <div className="absolute -right-10 -bottom-10 w-64 h-64 bg-amber-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-500/20 text-amber-300 text-xs font-bold border border-amber-500/30">
              <Palmtree className="w-3.5 h-3.5" />
              <span>EMPLOYEE LEAVE & DEPT OVERLAP ENGINE</span>
            </div>
            <h1 className="text-2xl md:text-3xl font-extrabold tracking-tight">
              Leave Request & Department Overlap Hub
            </h1>
            <p className="text-xs md:text-sm text-slate-300 max-w-2xl leading-relaxed">
              Submit month-wise employee leave requests with real-time department overlap checks, live quota verification, and custom approval workflows.
            </p>
          </div>

          {/* Quick Metrics */}
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 shrink-0">
            <div className="bg-white/10 backdrop-blur-md p-3.5 rounded-2xl border border-white/10 text-center">
              <span className="block text-2xl font-black text-amber-400 font-mono">{leaveRequests.length}</span>
              <span className="text-[11px] font-semibold text-slate-300">Total Requests</span>
            </div>
            <div className="bg-white/10 backdrop-blur-md p-3.5 rounded-2xl border border-white/10 text-center">
              <span className="block text-2xl font-black text-rose-400 font-mono">{totalOverlaps}</span>
              <span className="text-[11px] font-semibold text-slate-300">Dept Overlaps</span>
            </div>
            <div className="bg-white/10 backdrop-blur-md p-3.5 rounded-2xl border border-white/10 text-center col-span-2 sm:col-span-1">
              <span className="block text-2xl font-black text-blue-300 font-mono">{pendingRequestsCount}</span>
              <span className="text-[11px] font-semibold text-slate-300">Pending Review</span>
            </div>
          </div>
        </div>
      </div>

      {/* Success Notification Alert */}
      {successMsg && (
        <div className="bg-emerald-50 border border-emerald-200 text-emerald-900 rounded-2xl p-4 flex items-center justify-between shadow-2xs animate-in fade-in">
          <div className="flex items-center gap-3">
            <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
            <span className="text-xs font-bold">{successMsg}</span>
          </div>
          <button
            onClick={() => setSuccessMsg(null)}
            className="text-emerald-700 hover:text-emerald-950 p-1 rounded-lg cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Error Notification Alert */}
      {errorMsg && (
        <div className="bg-rose-50 border border-rose-200 text-rose-900 rounded-2xl p-4 flex items-center justify-between shadow-2xs animate-in fade-in">
          <div className="flex items-center gap-3">
            <AlertCircle className="w-5 h-5 text-rose-600 shrink-0" />
            <span className="text-xs font-bold">{errorMsg}</span>
          </div>
          <button
            onClick={() => setErrorMsg(null)}
            className="text-rose-700 hover:text-rose-950 p-1 rounded-lg cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Main Tab Navigation */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200 pb-3">
        <div className="flex items-center gap-2 overflow-x-auto">
          <button
            onClick={() => setActiveTab('form')}
            className={`px-4 py-2.5 rounded-xl text-xs font-bold transition flex items-center gap-2 cursor-pointer shrink-0 ${
              activeTab === 'form'
                ? 'bg-slate-900 text-white shadow-xs'
                : 'bg-white hover:bg-slate-100 text-slate-700 border border-slate-200'
            }`}
          >
            <Calendar className="w-4 h-4 text-emerald-400" />
            <span>Apply Leave Request Form</span>
          </button>

          <button
            onClick={() => setActiveTab('requests')}
            className={`px-4 py-2.5 rounded-xl text-xs font-bold transition flex items-center gap-2 cursor-pointer shrink-0 ${
              activeTab === 'requests'
                ? 'bg-slate-900 text-white shadow-xs'
                : 'bg-white hover:bg-slate-100 text-slate-700 border border-slate-200'
            }`}
          >
            <Layers className="w-4 h-4 text-amber-400" />
            <span>Month-Wise Leave Requests</span>
            <span className="px-2 py-0.5 rounded-full text-[10px] font-mono bg-white/20 text-slate-200">
              {leaveRequests.length}
            </span>
          </button>

          <button
            onClick={() => setActiveTab('ledger')}
            className={`px-4 py-2.5 rounded-xl text-xs font-bold transition flex items-center gap-2 cursor-pointer shrink-0 ${
              activeTab === 'ledger'
                ? 'bg-slate-900 text-white shadow-xs'
                : 'bg-white hover:bg-slate-100 text-slate-700 border border-slate-200'
            }`}
          >
            <FileSpreadsheet className="w-4 h-4 text-teal-400" />
            <span>Annual Leave Quota Ledger</span>
          </button>
        </div>

        <button
          onClick={handleExportCSV}
          className="px-4 py-2 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-bold transition shadow-xs cursor-pointer flex items-center gap-1.5 shrink-0"
        >
          <Download className="w-3.5 h-3.5" />
          <span>Export Ledger CSV</span>
        </button>
      </div>

      {/* TAB 1: Apply Leave Request Form */}
      {activeTab === 'form' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Form Card */}
          <div className="lg:col-span-2 bg-white rounded-3xl border border-slate-200/90 p-6 md:p-8 shadow-2xs space-y-6">
            <div className="flex items-center justify-between border-b border-slate-100 pb-4">
              <div>
                <h2 className="text-base font-extrabold text-slate-900 flex items-center gap-2">
                  <Calendar className="w-5 h-5 text-emerald-600" />
                  <span>Existing Employee Leave Application Form</span>
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  Select employee, requested leave dates & type. Automatic department overlap check will run before submission.
                </p>
              </div>

              <span className="px-3 py-1 rounded-full bg-emerald-50 text-emerald-800 border border-emerald-200 font-mono text-[10px] font-extrabold uppercase">
                Month-Wise Form
              </span>
            </div>

            <form onSubmit={handleLeaveSubmit} className="space-y-5">
              {/* Employee Selection */}
              <div>
                <label className="block text-xs font-bold text-slate-800 mb-1.5">
                  Select Existing Employee *
                </label>
                <select
                  value={selectedEmpId}
                  onChange={(e) => setSelectedEmpId(e.target.value)}
                  className="w-full text-xs font-semibold p-3 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-slate-900 cursor-pointer"
                >
                  {activeEmps.map((emp) => (
                    <option key={emp.id} value={emp.id}>
                      {emp.name} ({emp.id}) — {emp.department} [{emp.designation}]
                    </option>
                  ))}
                </select>
              </div>

              {/* Dates & Leave Type Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-800 mb-1.5">
                    Start Date *
                  </label>
                  <input
                    type="date"
                    required
                    value={startDate}
                    onChange={(e) => setStartDate(e.target.value)}
                    className="w-full text-xs font-mono p-3 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-slate-900"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-800 mb-1.5">
                    End Date *
                  </label>
                  <input
                    type="date"
                    required
                    value={endDate}
                    onChange={(e) => setEndDate(e.target.value)}
                    className="w-full text-xs font-mono p-3 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-slate-900"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-800 mb-1.5">
                    Leave Type *
                  </label>
                  <select
                    value={leaveType}
                    onChange={(e) => setLeaveType(e.target.value)}
                    className="w-full text-xs font-semibold p-3 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-slate-900 cursor-pointer"
                  >
                    <option value="Casual Leave (CL)">Casual Leave (CL)</option>
                    <option value="Sick Leave (SL)">Sick Leave (SL)</option>
                    <option value="Earned Leave (EL)">Earned Leave (EL)</option>
                    <option value="Loss of Pay (LOP)">Loss of Pay (LOP)</option>
                    <option value="Maternity Leave">Maternity Leave</option>
                    <option value="Paternity Leave">Paternity Leave</option>
                  </select>
                </div>
              </div>

              {/* Calculated Days Display */}
              <div className="p-3.5 bg-slate-50 border border-slate-200/80 rounded-2xl flex items-center justify-between text-xs">
                <div className="flex items-center gap-2">
                  <Clock className="w-4 h-4 text-slate-500" />
                  <span className="font-bold text-slate-700">Calculated Duration:</span>
                </div>
                <span className="font-mono font-black text-slate-900 text-sm bg-white px-3 py-1 rounded-xl border border-slate-200 shadow-2xs">
                  {calculatedDays} Day(s)
                </span>
              </div>

              {/* Reason */}
              <div>
                <label className="block text-xs font-bold text-slate-800 mb-1.5">
                  Reason for Leave Application *
                </label>
                <textarea
                  rows={3}
                  required
                  placeholder="e.g. Attending family emergency / personal travel..."
                  value={reason}
                  onChange={(e) => setReason(e.target.value)}
                  className="w-full text-xs p-3 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-slate-900 resize-none"
                />
              </div>

              {/* Department Overlap Realtime Alert Indicator */}
              {selectedEmp && startDate && endDate && (
                (() => {
                  const currentOverlaps = checkDepartmentOverlaps(
                    selectedEmp.id,
                    selectedEmp.department,
                    startDate,
                    endDate
                  );

                  if (currentOverlaps.length > 0) {
                    return (
                      <div className="p-4 bg-amber-50 border border-amber-300 rounded-2xl text-amber-900 space-y-2 animate-in fade-in">
                        <div className="flex items-center gap-2 font-bold text-xs text-amber-800">
                          <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0" />
                          <span>Potential Department Leave Overlap Detected!</span>
                        </div>
                        <p className="text-[11px] leading-relaxed text-amber-800">
                          <strong className="font-bold">{currentOverlaps.length} employee(s)</strong> in the{' '}
                          <strong className="underline">{selectedEmp.department}</strong> department already have active leave during this period:
                        </p>
                        <ul className="list-disc list-inside text-[11px] font-mono space-y-0.5 text-amber-900">
                          {currentOverlaps.map((o) => (
                            <li key={o.id}>
                              {o.empName} ({o.startDate} to {o.endDate}) - {o.leaveType}
                            </li>
                          ))}
                        </ul>
                      </div>
                    );
                  }

                  return (
                    <div className="p-3 bg-emerald-50/80 border border-emerald-200 rounded-2xl text-emerald-900 flex items-center gap-2 text-xs">
                      <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                      <span>No department leave overlaps detected for {selectedEmp.department} department on these dates.</span>
                    </div>
                  );
                })()
              )}

              {/* Submit Button */}
              <div className="pt-3 border-t border-slate-100 flex items-center justify-end">
                <button
                  type="submit"
                  className="px-6 py-3 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs cursor-pointer transition flex items-center gap-2 shadow-xs"
                >
                  <Calendar className="w-4 h-4 text-emerald-400" />
                  <span>Check Overlap & Submit Leave Request</span>
                </button>
              </div>
            </form>
          </div>

          {/* Right Sidebar: Employee Quota Card & Policy Info */}
          <div className="space-y-6">
            {/* Live Quota Card */}
            {selectedEmp && selectedEmpLedger && (
              <div className="bg-white rounded-3xl border border-slate-200/90 p-6 shadow-2xs space-y-4">
                <div className="border-b border-slate-100 pb-3">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-extrabold uppercase text-slate-400 tracking-wider">
                      Selected Employee Quota
                    </span>
                    <span
                      className={`px-2 py-0.5 rounded-md text-[10px] font-bold border ${
                        selectedEmpLedger.eligibility === 'Eligible'
                          ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                          : 'bg-rose-50 text-rose-800 border-rose-200'
                      }`}
                    >
                      {selectedEmpLedger.eligibility}
                    </span>
                  </div>
                  <h3 className="text-sm font-extrabold text-slate-900 mt-1">{selectedEmp.name}</h3>
                  <p className="text-xs text-slate-500">{selectedEmp.department} • {selectedEmp.designation}</p>
                </div>

                <div className="space-y-3">
                  {/* CL Quota */}
                  <div className="p-3 rounded-2xl bg-purple-50/60 border border-purple-200/60 space-y-1">
                    <div className="flex justify-between text-xs font-bold text-purple-900">
                      <span>Casual Leave (CL)</span>
                      <span>{selectedEmpLedger.clUsed} / {selectedEmpLedger.clEarned} Used</span>
                    </div>
                    <div className="w-full h-1.5 bg-purple-200 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-purple-600 rounded-full"
                        style={{ width: `${calcPercent(selectedEmpLedger.clUsed, selectedEmpLedger.clEarned)}%` }}
                      />
                    </div>
                    <div className="text-[11px] text-purple-800 font-semibold text-right">
                      Balance Available: <strong className="font-mono text-purple-950">{selectedEmpLedger.clBal} Day(s)</strong>
                    </div>
                  </div>

                  {/* SL Quota */}
                  <div className="p-3 rounded-2xl bg-indigo-50/60 border border-indigo-200/60 space-y-1">
                    <div className="flex justify-between text-xs font-bold text-indigo-900">
                      <span>Sick Leave (SL)</span>
                      <span>{selectedEmpLedger.slUsed} / {selectedEmpLedger.slEarned} Used</span>
                    </div>
                    <div className="w-full h-1.5 bg-indigo-200 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-indigo-600 rounded-full"
                        style={{ width: `${calcPercent(selectedEmpLedger.slUsed, selectedEmpLedger.slEarned)}%` }}
                      />
                    </div>
                    <div className="text-[11px] text-indigo-800 font-semibold text-right">
                      Balance Available: <strong className="font-mono text-indigo-950">{selectedEmpLedger.slBal} Day(s)</strong>
                    </div>
                  </div>

                  {/* EL Quota */}
                  <div className="p-3 rounded-2xl bg-teal-50/60 border border-teal-200/60 space-y-1">
                    <div className="flex justify-between text-xs font-bold text-teal-900">
                      <span>Earned Leave (EL)</span>
                      <span>{selectedEmpLedger.elUsed} / {selectedEmpLedger.elEarned} Used</span>
                    </div>
                    <div className="w-full h-1.5 bg-teal-200 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-teal-600 rounded-full"
                        style={{ width: `${calcPercent(selectedEmpLedger.elUsed, selectedEmpLedger.elEarned)}%` }}
                      />
                    </div>
                    <div className="text-[11px] text-teal-800 font-semibold text-right">
                      Balance Available: <strong className="font-mono text-teal-950">{selectedEmpLedger.elBal} Day(s)</strong>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Policy Notes */}
            <div className="bg-amber-50/80 border border-amber-200/80 rounded-3xl p-5 space-y-3">
              <div className="flex items-center gap-2 text-amber-900 font-bold text-xs">
                <ShieldAlert className="w-4 h-4 text-amber-600" />
                <span>Department Overlap Rules</span>
              </div>
              <p className="text-[11px] text-amber-800 leading-relaxed">
                If 2 or more employees in the <strong>same department</strong> request leave on overlapping calendar dates, the system automatically triggers a <strong>Department Overlap Alert Modal</strong> to prevent department under-staffing.
              </p>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: Month-Wise Leave Requests */}
      {activeTab === 'requests' && (
        <div className="space-y-4">
          {/* Month-Wise Controls & Department Filter */}
          <div className="bg-white rounded-2xl p-4 border border-slate-200/90 shadow-2xs flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3 flex-wrap">
              {/* Month Selector */}
              <div className="flex items-center gap-1.5">
                <span className="text-xs font-bold text-slate-500 uppercase">Month:</span>
                <select
                  value={filterMonth}
                  onChange={(e) => setFilterMonth(Number(e.target.value))}
                  className="text-xs font-bold bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-slate-800 focus:outline-none focus:ring-2 focus:ring-slate-900 cursor-pointer"
                >
                  <option value={0}>All Months</option>
                  {MONTH_NAMES.map((name, idx) => (
                    <option key={idx} value={idx + 1}>
                      {name}
                    </option>
                  ))}
                </select>
              </div>

              {/* Year Selector */}
              <div className="flex items-center gap-1.5">
                <span className="text-xs font-bold text-slate-500 uppercase">Year:</span>
                <select
                  value={filterYear}
                  onChange={(e) => setFilterYear(Number(e.target.value))}
                  className="text-xs font-bold bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-slate-800 focus:outline-none focus:ring-2 focus:ring-slate-900 cursor-pointer"
                >
                  <option value={0}>All Years</option>
                  <option value={2026}>2026</option>
                  <option value={2025}>2025</option>
                </select>
              </div>

              {/* Department Filter */}
              <div className="flex items-center gap-1.5">
                <span className="text-xs font-bold text-slate-500 uppercase">Department:</span>
                <select
                  value={filterDepartment}
                  onChange={(e) => setFilterDepartment(e.target.value)}
                  className="text-xs font-bold bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-slate-800 focus:outline-none focus:ring-2 focus:ring-slate-900 cursor-pointer"
                >
                  <option value="all">All Departments</option>
                  {departments.map((dept) => (
                    <option key={dept} value={dept}>
                      {dept}
                    </option>
                  ))}
                </select>
              </div>

              {/* Status Filter */}
              <div className="flex items-center gap-1.5">
                <span className="text-xs font-bold text-slate-500 uppercase">Status:</span>
                <select
                  value={filterStatus}
                  onChange={(e) => setFilterStatus(e.target.value)}
                  className="text-xs font-bold bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-slate-800 focus:outline-none focus:ring-2 focus:ring-slate-900 cursor-pointer"
                >
                  <option value="all">All Statuses</option>
                  <option value="Approved">Approved</option>
                  <option value="Approved with Overlap Warning">Approved with Overlap</option>
                  <option value="Pending">Pending</option>
                  <option value="Rejected">Rejected</option>
                </select>
              </div>
            </div>

            {/* Search Box */}
            <div className="relative w-full sm:w-64">
              <Search className="w-4 h-4 absolute left-3.5 top-2.5 text-slate-400" />
              <input
                type="text"
                placeholder="Search employee or ID..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full pl-9 pr-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium focus:bg-white focus:ring-2 focus:ring-slate-900 outline-none"
              />
            </div>
          </div>

          {/* Table of Month-wise Leave Requests */}
          <div className="bg-white rounded-3xl border border-slate-200/90 overflow-hidden shadow-2xs">
            <div className="p-4 bg-slate-50 border-b border-slate-200 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Calendar className="w-4 h-4 text-emerald-600" />
                <h3 className="font-bold text-slate-800 text-xs uppercase tracking-wider">
                  Month-Wise Leave Applications List ({filteredLeaveRequests.length})
                </h3>
              </div>
              <span className="text-[11px] text-slate-500 font-medium font-mono">
                Showing {filterMonth === 0 ? 'All Months' : MONTH_NAMES[filterMonth - 1]} {filterYear !== 0 ? filterYear : ''}
              </span>
            </div>

            {filteredLeaveRequests.length === 0 ? (
              <div className="p-10 text-center text-slate-400 space-y-2">
                <Palmtree className="w-8 h-8 mx-auto text-slate-300" />
                <p className="text-xs font-semibold">No leave applications found matching your selected filters.</p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-100 text-slate-700 uppercase tracking-wider text-[11px] border-b border-slate-200 font-bold">
                    <tr>
                      <th className="py-3.5 px-4">Employee</th>
                      <th className="py-3.5 px-3">Department</th>
                      <th className="py-3.5 px-3">Leave Type</th>
                      <th className="py-3.5 px-4">Dates & Duration</th>
                      <th className="py-3.5 px-4">Reason</th>
                      <th className="py-3.5 px-3">Dept Overlap Check</th>
                      <th className="py-3.5 px-3">Status</th>
                      <th className="py-3.5 px-4 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {filteredLeaveRequests.map((req) => (
                      <tr key={req.id} className="hover:bg-slate-50/80 transition">
                        <td className="py-3.5 px-4">
                          <div className="font-bold text-slate-900">{req.empName}</div>
                          <div className="text-[10px] text-slate-500 font-mono">{req.empId}</div>
                        </td>

                        <td className="py-3.5 px-3 font-semibold text-slate-700">
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-slate-100 text-slate-700 font-mono text-[10px]">
                            <Building2 className="w-3 h-3 text-slate-400" />
                            {req.department}
                          </span>
                        </td>

                        <td className="py-3.5 px-3 font-bold text-slate-800">
                          {req.leaveType}
                        </td>

                        <td className="py-3.5 px-4 font-mono text-[11px]">
                          <div className="text-slate-900 font-bold">
                            {req.startDate} to {req.endDate}
                          </div>
                          <span className="text-[10px] text-slate-500 font-semibold">
                            {req.totalDays} Day(s)
                          </span>
                        </td>

                        <td className="py-3.5 px-4 text-slate-600 max-w-xs truncate" title={req.reason}>
                          {req.reason}
                        </td>

                        <td className="py-3.5 px-3">
                          {req.overlapDetected ? (
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg bg-amber-50 text-amber-800 border border-amber-300 font-bold text-[10px]">
                              <AlertTriangle className="w-3 h-3 text-amber-600" />
                              <span>Overlap ({req.overlappingEmployees?.join(', ')})</span>
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg bg-emerald-50 text-emerald-800 border border-emerald-200 font-bold text-[10px]">
                              <Check className="w-3 h-3 text-emerald-600" />
                              <span>Clear</span>
                            </span>
                          )}
                        </td>

                        <td className="py-3.5 px-3">
                          <span
                            className={`inline-block px-2.5 py-1 rounded-lg text-[10px] font-extrabold border ${
                              req.status === 'Approved'
                                ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                                : req.status === 'Approved with Overlap Warning'
                                ? 'bg-amber-50 text-amber-900 border-amber-300'
                                : req.status === 'Rejected'
                                ? 'bg-rose-50 text-rose-800 border-rose-200'
                                : 'bg-blue-50 text-blue-800 border-blue-200'
                            }`}
                          >
                            {req.status}
                          </span>
                        </td>

                        <td className="py-3.5 px-4 text-right">
                          <div className="flex items-center justify-end gap-1.5">
                            {req.status !== 'Approved' && (
                              <button
                                onClick={() => handleUpdateStatus(req.id, 'Approved')}
                                className="px-2.5 py-1 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white font-bold text-[10px] cursor-pointer"
                                title="Approve Leave"
                              >
                                Approve
                              </button>
                            )}

                            {req.status !== 'Rejected' && (
                              <button
                                onClick={() => handleUpdateStatus(req.id, 'Rejected')}
                                className="px-2.5 py-1 rounded-lg bg-rose-600 hover:bg-rose-700 text-white font-bold text-[10px] cursor-pointer"
                                title="Reject Leave"
                              >
                                Reject
                              </button>
                            )}

                            <button
                              onClick={() => handleDeleteRequest(req.id)}
                              className="p-1 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition cursor-pointer"
                              title="Delete Request"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      )}

      {/* TAB 3: Annual Leave Quota Ledger */}
      {activeTab === 'ledger' && (
        <div className="space-y-6">
          {/* Policy Explanation Banner */}
          <div className="bg-white border border-slate-200/80 rounded-2xl p-5 shadow-2xs">
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 rounded-xl bg-amber-50 text-amber-700 flex items-center justify-center font-bold flex-shrink-0 border border-amber-200">
                <ShieldAlert className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-extrabold text-slate-800 text-sm">
                  📜 ASAP Leave Rules & 180-Day EL Unlock Policy
                </h3>
                <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                  • <strong>Earned Leave (EL):</strong> Unlocks only after an employee completes <strong>180 present days</strong>. Once eligible, EL accrues at 1 day per 20 working days.
                  <br />• <strong>Casual Leave (CL) & Sick Leave (SL):</strong> Accrue at 0.5 days per 15 present days up to a maximum cap of 6 days each per year.
                </p>
              </div>
            </div>
          </div>

          {/* Controls Bar */}
          <div className="bg-white border border-slate-200/80 rounded-2xl p-4 flex flex-wrap items-center justify-between gap-4 shadow-2xs">
            <div className="flex items-center gap-3 flex-1 min-w-[280px]">
              <div className="relative flex-1">
                <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  placeholder="Search employee by name or ID..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 text-slate-800 text-xs rounded-xl pl-9 pr-3 py-2 focus:outline-none focus:ring-2 focus:ring-slate-900 placeholder-slate-400 font-medium"
                />
              </div>

              <select
                value={eligibilityFilter}
                onChange={(e) => setEligibilityFilter(e.target.value as any)}
                className="bg-slate-50 border border-slate-200 text-slate-800 text-xs rounded-xl px-3 py-2 focus:outline-none focus:ring-2 focus:ring-slate-900 font-semibold cursor-pointer"
              >
                <option value="all">All Eligibility Status</option>
                <option value="Eligible">Eligible Only (180+ Days)</option>
                <option value="Not Eligible">Not Eligible / Probation</option>
              </select>
            </div>
          </div>

          {/* Leave Ledger Table */}
          <div className="bg-white border border-slate-200/80 rounded-3xl overflow-hidden shadow-2xs">
            <div className="p-4 bg-slate-50 border-b border-slate-200 flex items-center justify-between">
              <h3 className="font-bold text-slate-800 text-xs uppercase tracking-wider">
                Annual Leave Utilization & Quota Tracking
              </h3>
              <span className="text-[11px] text-slate-500 font-medium">
                Visual quota utilization progress bars
              </span>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-100 text-slate-700 uppercase tracking-wider text-[11px] border-b border-slate-200 font-bold">
                  <tr>
                    <th className="py-3.5 px-4">Employee</th>
                    <th className="py-3.5 px-3 text-center">Present Days</th>
                    <th className="py-3.5 px-3 text-center">EL Eligibility</th>
                    <th className="py-3.5 px-4 min-w-[180px]">CL Quota (Casual)</th>
                    <th className="py-3.5 px-4 min-w-[180px]">SL Quota (Sick)</th>
                    <th className="py-3.5 px-4 min-w-[180px]">EL Quota (Earned)</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredLedgerEmps.map((emp) => {
                    const lg = getDynamicLedger(emp.id, attendanceMap, ledgerMap, rules);
                    const isEl = lg.eligibility === 'Eligible';

                    const clPct = calcPercent(lg.clUsed, lg.clEarned);
                    const slPct = calcPercent(lg.slUsed, lg.slEarned);
                    const elPct = isEl ? calcPercent(lg.elUsed, lg.elEarned) : 0;

                    return (
                      <tr key={emp.id} className="hover:bg-slate-50/80 transition">
                        <td className="py-3.5 px-4">
                          <div className="font-bold text-slate-900">{emp.name}</div>
                          <div className="text-[10px] text-slate-500 font-mono">
                            {emp.id} · {emp.department} · Joined {emp.joiningDate}
                          </div>
                        </td>

                        <td className="py-3.5 px-3 text-center font-bold text-amber-700 text-xs">
                          {lg.totalPresent} Days
                        </td>

                        <td className="py-3.5 px-3 text-center">
                          <span
                            className={`inline-block px-2.5 py-1 rounded-lg text-[10px] font-extrabold border ${
                              isEl
                                ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                                : 'bg-rose-50 text-rose-700 border-rose-200'
                            }`}
                          >
                            {isEl ? 'Eligible' : 'Locked (<180d)'}
                          </span>
                        </td>

                        {/* CL Progress Bar */}
                        <td className="py-3.5 px-4">
                          <div className="space-y-1">
                            <div className="flex justify-between text-[11px] font-semibold">
                              <span className="text-purple-900">
                                {lg.clUsed} / {lg.clEarned} Used
                              </span>
                              <span className="text-purple-700 font-bold">{clPct}%</span>
                            </div>
                            <div className="w-full h-2 bg-purple-100 rounded-full overflow-hidden">
                              <div
                                className="h-full bg-purple-600 rounded-full transition-all duration-300"
                                style={{ width: `${clPct}%` }}
                              />
                            </div>
                            <div className="text-[10px] text-slate-500 font-medium text-right">
                              Bal: <span className="font-bold text-purple-700">{lg.clBal}</span>
                            </div>
                          </div>
                        </td>

                        {/* SL Progress Bar */}
                        <td className="py-3.5 px-4">
                          <div className="space-y-1">
                            <div className="flex justify-between text-[11px] font-semibold">
                              <span className="text-indigo-900">
                                {lg.slUsed} / {lg.slEarned} Used
                              </span>
                              <span className="text-indigo-700 font-bold">{slPct}%</span>
                            </div>
                            <div className="w-full h-2 bg-indigo-100 rounded-full overflow-hidden">
                              <div
                                className="h-full bg-indigo-600 rounded-full transition-all duration-300"
                                style={{ width: `${slPct}%` }}
                              />
                            </div>
                            <div className="text-[10px] text-slate-500 font-medium text-right">
                              Bal: <span className="font-bold text-indigo-700">{lg.slBal}</span>
                            </div>
                          </div>
                        </td>

                        {/* EL Progress Bar */}
                        <td className="py-3.5 px-4">
                          {isEl ? (
                            <div className="space-y-1">
                              <div className="flex justify-between text-[11px] font-semibold">
                                <span className="text-teal-900">
                                  {lg.elUsed} / {lg.elEarned} Used
                                </span>
                                <span className="text-teal-700 font-bold">{elPct}%</span>
                              </div>
                              <div className="w-full h-2 bg-teal-100 rounded-full overflow-hidden">
                                <div
                                  className="h-full bg-teal-600 rounded-full transition-all duration-300"
                                  style={{ width: `${elPct}%` }}
                                />
                              </div>
                              <div className="text-[10px] text-slate-500 font-medium text-right">
                                Bal: <span className="font-bold text-teal-700">{lg.elBal}</span>
                              </div>
                            </div>
                          ) : (
                            <span className="text-[11px] text-slate-400 italic">
                              Locked until 180 present days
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

      {/* POPUP NOTIFICATION MODAL: Department Leave Overlap Warning */}
      {showOverlapModal && pendingSubmission && (
        <div className="fixed inset-0 z-50 bg-slate-900/70 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-xl w-full p-6 sm:p-8 shadow-2xl border border-amber-200 animate-in fade-in zoom-in-95 duration-150 space-y-5">
            {/* Modal Header */}
            <div className="flex items-start justify-between border-b border-amber-100 pb-4">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-2xl bg-amber-100 text-amber-700 flex items-center justify-center font-bold shrink-0 border border-amber-200">
                  <AlertTriangle className="w-6 h-6 text-amber-600" />
                </div>
                <div>
                  <div className="inline-block px-2.5 py-0.5 rounded-full bg-amber-100 text-amber-900 text-[10px] font-extrabold uppercase font-mono">
                    DEPARTMENT LEAVE CONFLICT
                  </div>
                  <h3 className="text-base font-extrabold text-slate-900 mt-0.5">
                    Department Leave Overlap Warning!
                  </h3>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setShowOverlapModal(false)}
                className="text-slate-400 hover:text-slate-700 p-1.5 rounded-xl hover:bg-slate-100 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Warning Details Message */}
            <div className="p-4 rounded-2xl bg-amber-50 border border-amber-200/80 text-amber-950 text-xs leading-relaxed space-y-2">
              <p>
                <strong className="font-extrabold text-amber-900">{pendingSubmission.empName}</strong> ({pendingSubmission.empId}) has requested leave from{' '}
                <strong className="font-mono underline">{pendingSubmission.startDate}</strong> to{' '}
                <strong className="font-mono underline">{pendingSubmission.endDate}</strong> in the{' '}
                <strong className="font-extrabold text-slate-900">{pendingSubmission.department}</strong> department.
              </p>
              <p className="font-semibold text-amber-900">
                ⚠️ Operational Impact Alert: The following colleague(s) in the SAME department are ALREADY scheduled on leave during these overlapping dates:
              </p>
            </div>

            {/* Overlapping Employees Table */}
            <div className="border border-slate-200 rounded-2xl overflow-hidden text-xs">
              <div className="bg-slate-100 p-2.5 font-bold text-slate-700 uppercase tracking-wider text-[10px] flex items-center justify-between">
                <span>Existing Approved/Pending Department Leaves</span>
                <span>{overlappingLeavesList.length} Conflict(s)</span>
              </div>
              <div className="divide-y divide-slate-100 max-h-40 overflow-y-auto">
                {overlappingLeavesList.map((overlap) => (
                  <div key={overlap.id} className="p-3 bg-white flex items-center justify-between gap-3">
                    <div>
                      <div className="font-bold text-slate-900">{overlap.empName} ({overlap.empId})</div>
                      <div className="text-[11px] text-slate-500 font-mono">
                        {overlap.startDate} to {overlap.endDate} • {overlap.leaveType}
                      </div>
                    </div>
                    <span className="px-2 py-0.5 rounded-md bg-amber-100 text-amber-800 text-[10px] font-extrabold border border-amber-200">
                      {overlap.status}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* Action Buttons */}
            <div className="pt-3 border-t border-slate-100 flex flex-col sm:flex-row items-center justify-end gap-2.5">
              <button
                type="button"
                onClick={() => setShowOverlapModal(false)}
                className="w-full sm:w-auto px-4 py-2.5 rounded-xl border border-slate-200 text-xs font-bold text-slate-700 hover:bg-slate-100 cursor-pointer"
              >
                Adjust Dates
              </button>

              <button
                type="button"
                onClick={() => handleConfirmWithOverlap('Pending')}
                className="w-full sm:w-auto px-4 py-2.5 rounded-xl bg-blue-700 hover:bg-blue-800 text-white text-xs font-bold cursor-pointer transition shadow-2xs"
              >
                Submit as Pending Review
              </button>

              <button
                type="button"
                onClick={() => handleConfirmWithOverlap('Approved with Overlap Warning')}
                className="w-full sm:w-auto px-5 py-2.5 rounded-xl bg-amber-600 hover:bg-amber-700 text-white text-xs font-extrabold cursor-pointer transition shadow-xs flex items-center justify-center gap-1.5"
              >
                <AlertTriangle className="w-3.5 h-3.5" />
                <span>Approve with Overlap Warning</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
