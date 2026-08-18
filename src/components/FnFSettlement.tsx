import React, { useState, useEffect } from 'react';
import { 
  Employee, 
  FnFSettlementRecord, 
  CompanyInfo, 
  SalaryRules, 
  LeaveLedgerItem 
} from '../types';
import { 
  Calculator, 
  Plus, 
  Search, 
  FileText, 
  Download, 
  CheckCircle2, 
  AlertTriangle, 
  UserCheck, 
  Calendar, 
  DollarSign, 
  RefreshCw, 
  Trash2, 
  Edit3, 
  X, 
  Sparkles, 
  Briefcase, 
  Clock, 
  ShieldAlert, 
  Building2,
  Send,
  Award,
  RotateCcw,
  Undo2,
  Archive
} from 'lucide-react';
import { generateFnFSettlementPDF, generateRelievingLetterPDF } from '../utils/pdfGenerator';
import { calcTenureFormatted } from '../utils/salary';

interface FnFSettlementProps {
  employees: Employee[];
  company: CompanyInfo;
  salaryRules: SalaryRules;
  ledgerMap: Record<string, LeaveLedgerItem>;
  onUpdateEmployeeStatus?: (empId: string, newStatus: string) => void;
  selectedEmpForFnF?: Employee | null;
  onClearSelectedEmpForFnF?: () => void;
}

export const FnFSettlement: React.FC<FnFSettlementProps> = ({
  employees,
  company,
  salaryRules,
  ledgerMap,
  onUpdateEmployeeStatus,
  selectedEmpForFnF,
  onClearSelectedEmpForFnF,
}) => {
  // Local storage persistence
  const [fnfRecords, setFnfRecords] = useState<FnFSettlementRecord[]>(() => {
    try {
      const cached = localStorage.getItem('asap_hr_fnf_records');
      return cached ? JSON.parse(cached) : [];
    } catch {
      return [];
    }
  });

  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('All');

  // Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingFnf, setEditingFnf] = useState<FnFSettlementRecord | null>(null);

  // Active form values for Modal
  const [selectedEmpId, setSelectedEmpId] = useState<string>('');
  const [resignationDate, setResignationDate] = useState<string>('');
  const [lastWorkingDate, setLastWorkingDate] = useState<string>('');
  const [requiredNoticeDays, setRequiredNoticeDays] = useState<number>(60);
  const [servedNoticeDays, setServedNoticeDays] = useState<number>(60);
  const [pendingElDays, setPendingElDays] = useState<number>(12);
  const [finalMonthWorkedDays, setFinalMonthWorkedDays] = useState<number>(15);
  const [pendingBonus, setPendingBonus] = useState<number>(0);
  const [reimbursements, setReimbursements] = useState<number>(0);
  const [otherAdditions, setOtherAdditions] = useState<number>(0);
  const [otherAdditionsRemark, setOtherAdditionsRemark] = useState<string>('');

  const [loanOutstanding, setLoanOutstanding] = useState<number>(0);
  const [assetDamageDeduction, setAssetDamageDeduction] = useState<number>(0);
  const [statutoryDeductions, setStatutoryDeductions] = useState<number>(1800);
  const [otherDeductions, setOtherDeductions] = useState<number>(0);
  const [otherDeductionsRemark, setOtherDeductionsRemark] = useState<string>('');

  const [status, setStatus] = useState<FnFSettlementRecord['status']>('Draft');
  const [paymentMode, setPaymentMode] = useState<FnFSettlementRecord['paymentMode']>('Bank Transfer');
  const [paymentReference, setPaymentReference] = useState<string>('');
  const [remarks, setRemarks] = useState<string>('');

  // Toast feedback & Undo stack
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [lastDeletedRecord, setLastDeletedRecord] = useState<{
    record: FnFSettlementRecord;
    prevEmpStatus?: string;
  } | null>(null);
  const [undoTimer, setUndoTimer] = useState<NodeJS.Timeout | null>(null);

  // Sync state to localStorage
  useEffect(() => {
    try {
      localStorage.setItem('asap_hr_fnf_records', JSON.stringify(fnfRecords));
    } catch (e) {
      console.error('Failed saving fnf records', e);
    }
  }, [fnfRecords]);

  // If navigated directly with an employee selected for F&F
  useEffect(() => {
    if (selectedEmpForFnF) {
      openCreateModalForEmployee(selectedEmpForFnF);
      if (onClearSelectedEmpForFnF) onClearSelectedEmpForFnF();
    }
  }, [selectedEmpForFnF]);

  // Helper: Open Modal & Populate for an Employee
  const openCreateModalForEmployee = (emp: Employee) => {
    const today = new Date().toISOString().split('T')[0];
    const elBal = ledgerMap[emp.id]?.elBalance ?? 12;
    const reqNotice = emp.noticePeriodDays || salaryRules.noticePeriodDays || 60;
    const todayDateObj = new Date(today);
    const defaultWorkedDays = !isNaN(todayDateObj.getTime()) ? todayDateObj.getDate() : 15;

    setSelectedEmpId(emp.id);
    setResignationDate(today);
    setLastWorkingDate(today);
    setRequiredNoticeDays(reqNotice);
    setServedNoticeDays(reqNotice); // Default assume completed unless changed
    setPendingElDays(elBal);
    setFinalMonthWorkedDays(defaultWorkedDays);
    setPendingBonus(0);
    setReimbursements(0);
    setOtherAdditions(0);
    setOtherAdditionsRemark('');
    setLoanOutstanding(0);
    setAssetDamageDeduction(0);
    setStatutoryDeductions(1800);
    setOtherDeductions(0);
    setOtherDeductionsRemark('');
    setStatus('Draft');
    setPaymentMode('Bank Transfer');
    setPaymentReference('');
    setRemarks('');

    setEditingFnf(null);
    setIsModalOpen(true);
  };

  const openEditModal = (rec: FnFSettlementRecord) => {
    setEditingFnf(rec);
    setSelectedEmpId(rec.empId);
    setResignationDate(rec.resignationDate);
    setLastWorkingDate(rec.lastWorkingDate);
    setRequiredNoticeDays(rec.requiredNoticeDays);
    setServedNoticeDays(rec.servedNoticeDays);
    setPendingElDays(rec.pendingElDays);
    setFinalMonthWorkedDays(rec.finalMonthWorkedDays);
    setPendingBonus(rec.pendingBonus);
    setReimbursements(rec.reimbursements);
    setOtherAdditions(rec.otherAdditions);
    setOtherAdditionsRemark(rec.otherAdditionsRemark || '');
    setLoanOutstanding(rec.loanOutstanding);
    setAssetDamageDeduction(rec.assetDamageDeduction);
    setStatutoryDeductions(rec.statutoryDeductions);
    setOtherDeductions(rec.otherDeductions);
    setOtherDeductionsRemark(rec.otherDeductionsRemark || '');
    setStatus(rec.status);
    setPaymentMode(rec.paymentMode || 'Bank Transfer');
    setPaymentReference(rec.paymentReference || '');
    setRemarks(rec.remarks || '');

    setIsModalOpen(true);
  };

  // Selected Employee Details
  const matchedEmp = employees.find((e) => e.id === selectedEmpId);
  const currentEmp = matchedEmp || (editingFnf ? ({
    id: editingFnf.empId,
    empCode: editingFnf.empCode,
    name: editingFnf.empName,
    department: editingFnf.department,
    designation: editingFnf.designation,
    joiningDate: editingFnf.joiningDate,
    ctc: editingFnf.grossSalaryMonthly,
    status: 'inactive',
  } as Employee) : employees[0]);

  // Selected Employee Salary & Computation Details
  const grossMonthly = currentEmp ? Number(currentEmp.ctc || 30000) : 30000;
  const basicPct = salaryRules.basicPct || 50;
  const basicMonthly = Math.round(grossMonthly * (basicPct / 100));

  // 1. Pending EL Encashment (Payable as per BASIC salary, 30 days basis by default)
  const elDivisor = salaryRules.configurableDayBasis || 30;
  const elDailyRate = Math.round(basicMonthly / elDivisor);
  const elEncashmentAmount = Math.round(elDailyRate * pendingElDays);

  // 2. Notice Period Calculation
  const noticePeriodCompleted = servedNoticeDays >= requiredNoticeDays;
  const unservedNoticeDays = noticePeriodCompleted ? 0 : Math.max(0, requiredNoticeDays - servedNoticeDays);
  const noticeShortfallRatePerDay = Math.round(grossMonthly / 30);
  const noticeShortfallDeduction = noticePeriodCompleted ? 0 : Math.round(unservedNoticeDays * noticeShortfallRatePerDay);

  // 3. Final Month Worked Days Salary
  const workedDaysSalary = Math.round((grossMonthly / 30) * finalMonthWorkedDays);

  // 4. Tenure & Gratuity Calculation
  const tenureInfo = calcTenureFormatted(currentEmp?.joiningDate, lastWorkingDate);
  const tenureYears = tenureInfo.totalYears;
  const tenureText = tenureInfo.tenureText;
  const gratuityEligible = tenureYears >= (salaryRules.gratuityEligibleTenureYears || 5);
  const gratuityAmount = gratuityEligible ? Math.round((15 / 26) * basicMonthly * Math.floor(tenureYears)) : 0;

  // 5. Total Additions & Deductions
  const totalAdditions = workedDaysSalary + elEncashmentAmount + gratuityAmount + pendingBonus + reimbursements + otherAdditions;
  const totalDeductions = noticeShortfallDeduction + loanOutstanding + assetDamageDeduction + statutoryDeductions + otherDeductions;
  const netSettlementAmount = totalAdditions - totalDeductions;
  const isPositivePayable = netSettlementAmount >= 0;

  // Save / Update Record
  const handleSaveFnf = (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentEmp) return;

    const record: FnFSettlementRecord = {
      id: editingFnf ? editingFnf.id : `fnf-${currentEmp.id || Date.now()}`,
      empId: currentEmp.id,
      empCode: currentEmp.empCode || currentEmp.id,
      empName: currentEmp.name,
      department: currentEmp.department,
      designation: currentEmp.designation,
      joiningDate: currentEmp.joiningDate || '',
      resignationDate,
      lastWorkingDate,
      requiredNoticeDays,
      servedNoticeDays,
      unservedNoticeDays,
      noticeShortfallRatePerDay,
      noticeShortfallDeduction,
      noticePeriodCompleted,
      pendingElDays,
      elDailyRateBasis: 'BASIC',
      elEncashmentAmount,
      finalMonthWorkedDays,
      finalMonthTotalDays: 30,
      grossSalaryMonthly: grossMonthly,
      basicSalaryMonthly: basicMonthly,
      workedDaysSalary,
      completedYearsOfService: Math.floor(tenureYears),
      tenureText,
      gratuityEligible,
      gratuityAmount,
      pendingBonus,
      reimbursements,
      otherAdditions,
      otherAdditionsRemark,
      loanOutstanding,
      assetDamageDeduction,
      statutoryDeductions,
      otherDeductions,
      otherDeductionsRemark,
      totalAdditions,
      totalDeductions,
      netSettlementAmount,
      isPositivePayable,
      status,
      paymentMode,
      paymentReference,
      remarks,
      updatedAt: new Date().toISOString(),
      settledDate: status === 'Paid & Settled' || status === 'Recovered' ? new Date().toISOString().split('T')[0] : undefined,
    };

    setFnfRecords((prev) => {
      const idx = prev.findIndex((r) => r.id === record.id);
      if (idx >= 0) {
        const copy = [...prev];
        copy[idx] = record;
        return copy;
      }
      return [record, ...prev];
    });

    // Update employee status to Full & Final in parent state if requested
    if (onUpdateEmployeeStatus) {
      onUpdateEmployeeStatus(currentEmp.id, 'Full & Final');
    }

    setToastMessage(`🎉 F&F Statement for ${currentEmp.name} saved successfully!`);
    setIsModalOpen(false);
    setTimeout(() => setToastMessage(null), 2500);
  };

  const handleRestoreCandidate = (targetRecord: FnFSettlementRecord) => {
    if (undoTimer) clearTimeout(undoTimer);

    const targetEmp = employees.find((e) => e.id === targetRecord.empId);
    const prevStatus = targetEmp?.status || 'inactive';

    setLastDeletedRecord({
      record: targetRecord,
      prevEmpStatus: prevStatus,
    });

    // Remove F&F record and update employee status to active
    setFnfRecords((prev) => prev.filter((r) => r.id !== targetRecord.id));
    if (onUpdateEmployeeStatus && targetRecord.empId) {
      onUpdateEmployeeStatus(targetRecord.empId, 'active');
    }

    setToastMessage(`🎉 Candidate ${targetRecord.empName} restored to Main Active Database!`);

    const timer = setTimeout(() => {
      setLastDeletedRecord(null);
      setToastMessage(null);
    }, 9000);
    setUndoTimer(timer);
  };

  const handleDeleteRecord = (id: string, restoreCandidate: boolean = true) => {
    const targetRecord = fnfRecords.find((r) => r.id === id);
    if (!targetRecord) return;

    if (undoTimer) clearTimeout(undoTimer);

    const targetEmp = employees.find((e) => e.id === targetRecord.empId);
    const prevStatus = targetEmp?.status || 'inactive';

    setLastDeletedRecord({
      record: targetRecord,
      prevEmpStatus: prevStatus,
    });

    // Remove F&F settlement record
    setFnfRecords((prev) => prev.filter((r) => r.id !== id));

    // Restore candidate back to main active database if requested
    if (restoreCandidate && onUpdateEmployeeStatus && targetRecord.empId) {
      onUpdateEmployeeStatus(targetRecord.empId, 'active');
    }

    setToastMessage(
      restoreCandidate
        ? `🗑️ Deleted F&F for ${targetRecord.empName} & restored candidate to Active Database!`
        : `🗑️ Deleted F&F record for ${targetRecord.empName}.`
    );

    const timer = setTimeout(() => {
      setLastDeletedRecord(null);
      setToastMessage(null);
    }, 9000);
    setUndoTimer(timer);
  };

  const handleArchiveRecord = (id: string) => {
    const targetRecord = fnfRecords.find((r) => r.id === id);
    if (!targetRecord) return;

    if (undoTimer) clearTimeout(undoTimer);

    setFnfRecords((prev) =>
      prev.map((r) => (r.id === id ? { ...r, status: 'Archived' as const } : r))
    );

    setToastMessage(`📦 Record for ${targetRecord.empName} archived successfully!`);

    const timer = setTimeout(() => {
      setToastMessage(null);
    }, 4000);
    setUndoTimer(timer);
  };

  const handleUndoDelete = () => {
    if (!lastDeletedRecord) return;

    const { record, prevEmpStatus } = lastDeletedRecord;

    // Restore F&F record
    setFnfRecords((prev) => [record, ...prev]);

    // Restore employee status back to Full & Final
    if (onUpdateEmployeeStatus && record.empId) {
      onUpdateEmployeeStatus(record.empId, prevEmpStatus || 'Full & Final');
    }

    setToastMessage(`🎉 Undo Successful! ${record.empName} restored to F&F Settlements.`);
    setLastDeletedRecord(null);
    if (undoTimer) clearTimeout(undoTimer);
    setTimeout(() => setToastMessage(null), 3000);
  };

  // Filtered List
  const filteredRecords = fnfRecords.filter((r) => {
    const matchesSearch = 
      r.empName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      r.empCode.toLowerCase().includes(searchTerm.toLowerCase()) ||
      r.department.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === 'All' || r.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  // Key Metrics
  const totalCases = fnfRecords.length;
  const positivePayables = fnfRecords.filter((r) => r.isPositivePayable);
  const negativeRecoveries = fnfRecords.filter((r) => !r.isPositivePayable);

  const totalPayableSum = positivePayables.reduce((acc, r) => acc + r.netSettlementAmount, 0);
  const totalRecoverySum = Math.abs(negativeRecoveries.reduce((acc, r) => acc + r.netSettlementAmount, 0));
  const completedNoticeCases = fnfRecords.filter((r) => r.noticePeriodCompleted).length;

  return (
    <div className="space-y-6 pb-12">
      {/* Toast Notification with UNDO */}
      {(toastMessage || lastDeletedRecord) && (
        <div className="fixed top-5 right-5 z-50 bg-slate-900 text-white px-5 py-3 rounded-2xl shadow-2xl flex items-center gap-3 border border-slate-700 animate-bounce">
          <Sparkles className="w-4 h-4 text-emerald-400 shrink-0" />
          <span className="text-xs font-bold">{toastMessage || `Candidate restored to main database.`}</span>
          {lastDeletedRecord && (
            <button
              type="button"
              onClick={handleUndoDelete}
              className="ml-2 px-3 py-1 bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-black text-xs rounded-xl flex items-center gap-1.5 transition cursor-pointer shadow-sm hover:scale-105 active:scale-95"
              title="Click to Undo delete and restore back to F&F Settlements"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>UNDO</span>
            </button>
          )}
        </div>
      )}

      {/* HEADER BAR */}
      <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-emerald-600 to-teal-700 text-white flex items-center justify-center shadow-md shadow-emerald-600/20 shrink-0">
            <Calculator className="w-6 h-6" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-xl font-extrabold text-slate-900">Full & Final Settlement (F&F) Hub</h1>
              <span className="px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800 text-[11px] font-extrabold border border-emerald-200">
                Exit Policy Engine
              </span>
            </div>
            <p className="text-xs text-slate-500 mt-0.5">
              Automated F&F Settlement: Pending EL payable at Basic salary rate, Notice Period shortfall recovery, worked days salary, gratuity & net positive/negative payment computation.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => {
              if (employees.length > 0) openCreateModalForEmployee(employees[0]);
            }}
            className="flex items-center gap-1.5 px-4 py-2.5 bg-emerald-700 hover:bg-emerald-800 text-white rounded-xl font-bold text-xs transition shadow-md shadow-emerald-700/20 cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Initiate F&F Settlement</span>
          </button>
        </div>
      </div>

      {/* METRIC STAT CARDS */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Card 1: Total F&F Cases */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs space-y-2">
          <div className="flex items-center justify-between text-slate-500 text-xs font-semibold">
            <span>Total F&F Cases</span>
            <div className="p-2 bg-blue-50 text-blue-700 rounded-xl">
              <Briefcase className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl font-black text-slate-900">{totalCases}</div>
          <div className="text-[11px] text-slate-500 flex items-center gap-1">
            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
            <span>{completedNoticeCases} Notice Completed</span>
          </div>
        </div>

        {/* Card 2: Net Payable Amount (Positive) */}
        <div className="bg-white p-5 rounded-2xl border border-emerald-200 bg-gradient-to-br from-emerald-50/40 to-white shadow-xs space-y-2">
          <div className="flex items-center justify-between text-emerald-800 text-xs font-extrabold">
            <span>Total Payable to Staff</span>
            <div className="p-2 bg-emerald-100 text-emerald-800 rounded-xl">
              <DollarSign className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl font-black text-emerald-700">₹{totalPayableSum.toLocaleString('en-IN')}</div>
          <div className="text-[11px] text-emerald-700 font-medium">
            Across {positivePayables.length} Positive Settlement Statements
          </div>
        </div>

        {/* Card 3: Total Recovery Count (Negative Statements) */}
        <div className="bg-white p-5 rounded-2xl border border-rose-200 bg-gradient-to-br from-rose-50/40 to-white shadow-xs space-y-2">
          <div className="flex items-center justify-between text-rose-800 text-xs font-extrabold">
            <span>Total Recovery Count</span>
            <div className="p-2 bg-rose-100 text-rose-800 rounded-xl">
              <ShieldAlert className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl font-black text-rose-700">{negativeRecoveries.length} {negativeRecoveries.length === 1 ? 'Case' : 'Cases'}</div>
          <div className="text-[11px] text-rose-700 font-medium">
            Total Shortfall Due: ₹{totalRecoverySum.toLocaleString('en-IN')}
          </div>
        </div>

        {/* Card 4: F&F Policy Summary */}
        <div className="bg-slate-900 p-5 rounded-2xl border border-slate-800 text-white shadow-xs space-y-1.5">
          <div className="text-[10px] font-extrabold uppercase tracking-wider text-emerald-400 flex items-center gap-1">
            <Sparkles className="w-3 h-3" />
            <span>Company F&F Policy Rules</span>
          </div>
          <div className="text-xs text-slate-300 space-y-1">
            <p>• <strong>Earned Leave (EL):</strong> Encashable @ Basic Daily Rate (Basic / {elDivisor})</p>
            <p>• <strong>Notice Shortfall:</strong> Deducted @ Gross Daily Rate if served &lt; required</p>
          </div>
        </div>
      </div>

      {/* FILTER & SEARCH BAR */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs flex flex-col md:flex-row items-center justify-between gap-3">
        <div className="relative w-full md:w-80">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
          <input
            type="text"
            placeholder="Search employee code, name..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-800 focus:outline-none focus:border-emerald-600"
          />
        </div>

        <div className="flex items-center gap-2 w-full md:w-auto overflow-x-auto">
          {['All', 'Draft', 'In Review', 'Approved', 'Paid & Settled', 'Recovered', 'Archived'].map((st) => (
            <button
              key={st}
              onClick={() => setStatusFilter(st)}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap transition cursor-pointer ${
                statusFilter === st
                  ? 'bg-slate-900 text-white shadow-xs'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              {st}
            </button>
          ))}
        </div>
      </div>

      {/* RECORDS TABLE */}
      <div className="bg-white rounded-3xl border border-slate-200 shadow-xs overflow-hidden">
        {filteredRecords.length === 0 ? (
          <div className="p-12 text-center space-y-3">
            <div className="w-12 h-12 rounded-2xl bg-slate-100 text-slate-400 flex items-center justify-center mx-auto">
              <Calculator className="w-6 h-6" />
            </div>
            <h3 className="text-base font-bold text-slate-800">No F&F Settlement Records Found</h3>
            <p className="text-xs text-slate-500 max-w-md mx-auto">
              Click the "Initiate F&F Settlement" button above to select an employee and automatically compute their notice shortfall, EL encashment, and final settlement balance.
            </p>
            <button
              onClick={() => {
                if (employees.length > 0) openCreateModalForEmployee(employees[0]);
              }}
              className="px-4 py-2 bg-emerald-700 hover:bg-emerald-800 text-white rounded-xl text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer shadow-md shadow-emerald-700/20"
            >
              <Plus className="w-4 h-4" />
              <span>Create First Settlement</span>
            </button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 text-slate-700 font-extrabold uppercase border-b border-slate-200 text-[10px] tracking-wider">
                <tr>
                  <th className="p-4">Employee Details</th>
                  <th className="p-4">Exit & LWD Date</th>
                  <th className="p-4">Notice Period Status</th>
                  <th className="p-4">Pending EL Encashment</th>
                  <th className="p-4">Final Net Amount</th>
                  <th className="p-4">Status</th>
                  <th className="p-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 font-medium text-slate-800">
                {filteredRecords.map((r) => {
                  const empObj = employees.find((e) => e.id === r.empId);
                  return (
                    <tr key={r.id} className="hover:bg-slate-50/80 transition">
                      {/* Employee Info */}
                      <td className="p-4">
                        <div className="font-bold text-slate-900">{r.empName}</div>
                        <div className="text-[11px] text-slate-500 font-mono flex items-center gap-1">
                          <span className="px-1.5 py-0.2 bg-slate-100 rounded text-slate-700 font-bold">{r.empCode}</span>
                          <span>• {r.department}</span>
                        </div>
                      </td>

                      {/* Exit Dates */}
                      <td className="p-4">
                        <div className="font-semibold text-slate-800">{r.lastWorkingDate}</div>
                        <div className="text-[10px] text-slate-500">
                          Resigned: {r.resignationDate || 'N/A'} • Tenure: {r.tenureText || calcTenureFormatted(r.joiningDate, r.lastWorkingDate).tenureText}
                        </div>
                      </td>

                      {/* Notice Status */}
                      <td className="p-4">
                        {r.noticePeriodCompleted ? (
                          <span className="px-2.5 py-1 rounded-full bg-emerald-100 text-emerald-800 font-bold text-[11px] inline-flex items-center gap-1 border border-emerald-200">
                            <CheckCircle2 className="w-3 h-3 text-emerald-600" /> Served ({r.servedNoticeDays}/{r.requiredNoticeDays} Days)
                          </span>
                        ) : (
                          <div className="space-y-0.5">
                            <span className="px-2 py-0.5 rounded bg-rose-100 text-rose-800 font-bold text-[10px] inline-flex items-center gap-1 border border-rose-200">
                              <AlertTriangle className="w-3 h-3 text-rose-600" /> Shortfall: {r.unservedNoticeDays} Days
                            </span>
                            <div className="text-[10px] text-rose-600 font-mono font-bold">
                              Deduction: -₹{r.noticeShortfallDeduction.toLocaleString('en-IN')}
                            </div>
                          </div>
                        )}
                      </td>

                      {/* EL Encashment */}
                      <td className="p-4">
                        <div className="font-extrabold text-emerald-800">
                          +₹{r.elEncashmentAmount.toLocaleString('en-IN')}
                        </div>
                        <div className="text-[10px] text-slate-500">
                          {r.pendingElDays} Days @ Basic Salary Rate
                        </div>
                      </td>

                      {/* Final Net Amount (Positive vs Negative) */}
                      <td className="p-4">
                        {r.isPositivePayable ? (
                          <div className="inline-block bg-emerald-50 border border-emerald-200 px-3 py-1.5 rounded-xl">
                            <div className="text-[10px] font-extrabold text-emerald-800 uppercase">Payable to Staff</div>
                            <div className="text-sm font-black text-emerald-700">
                              +₹{r.netSettlementAmount.toLocaleString('en-IN')}
                            </div>
                          </div>
                        ) : (
                          <div className="inline-block bg-rose-50 border border-rose-200 px-3 py-1.5 rounded-xl">
                            <div className="text-[10px] font-extrabold text-rose-800 uppercase">Recovery Due</div>
                            <div className="text-sm font-black text-rose-700">
                              -₹{Math.abs(r.netSettlementAmount).toLocaleString('en-IN')}
                            </div>
                          </div>
                        )}
                      </td>

                      {/* Status */}
                      <td className="p-4">
                        <span className={`px-2.5 py-1 rounded-full text-[10px] font-extrabold uppercase border ${
                          r.status === 'Approved' || r.status === 'Paid & Settled'
                            ? 'bg-emerald-100 text-emerald-800 border-emerald-200'
                            : r.status === 'Recovered'
                            ? 'bg-blue-100 text-blue-800 border-blue-200'
                            : r.status === 'Archived'
                            ? 'bg-purple-100 text-purple-800 border-purple-200'
                            : 'bg-amber-100 text-amber-800 border-amber-200'
                        }`}>
                          {r.status}
                        </span>
                      </td>

                      {/* Actions */}
                      <td className="p-4 text-right">
                        <div className="flex items-center justify-end gap-1">
                          <button
                            onClick={() => openEditModal(r)}
                            className="p-1.5 text-slate-600 hover:text-slate-900 bg-slate-100 hover:bg-slate-200 rounded-lg transition cursor-pointer"
                            title="Edit & Recalculate"
                          >
                            <Edit3 className="w-3.5 h-3.5" />
                          </button>

                          <button
                            onClick={() => generateFnFSettlementPDF(r, company, empObj)}
                            className="p-1.5 text-emerald-700 hover:text-emerald-900 bg-emerald-50 hover:bg-emerald-100 rounded-lg transition cursor-pointer"
                            title="Download F&F Statement PDF"
                          >
                            <Download className="w-3.5 h-3.5" />
                          </button>

                          <button
                            onClick={() => generateRelievingLetterPDF(r, company)}
                            className="p-1.5 text-blue-700 hover:text-blue-900 bg-blue-50 hover:bg-blue-100 rounded-lg transition cursor-pointer"
                            title="Download Relieving & Experience Letter PDF"
                          >
                            <Award className="w-3.5 h-3.5" />
                          </button>

                          <button
                            onClick={() => handleRestoreCandidate(r)}
                            className="p-1.5 text-indigo-700 hover:text-indigo-900 bg-indigo-50 hover:bg-indigo-100 rounded-lg transition cursor-pointer flex items-center gap-1"
                            title="Restore Candidate back to Main Active Database (Undo F&F)"
                          >
                            <RotateCcw className="w-3.5 h-3.5" />
                          </button>

                          <button
                            onClick={() => handleArchiveRecord(r.id)}
                            className="p-1.5 text-amber-700 hover:text-amber-900 bg-amber-50 hover:bg-amber-100 rounded-lg transition cursor-pointer"
                            title="Archive F&F Settlement Record"
                          >
                            <Archive className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* INTERACTIVE F&F CALCULATOR & STATEMENT MODAL */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs z-50 flex items-center justify-center p-3 sm:p-5 overflow-y-auto">
          <div className="bg-white border border-slate-200 rounded-3xl w-full max-w-5xl my-6 p-6 shadow-2xl space-y-6 max-h-[92vh] overflow-y-auto">
            {/* Modal Header */}
            <div className="flex items-center justify-between pb-4 border-b border-slate-100">
              <div className="flex items-center gap-3">
                <div className="p-3 bg-emerald-100 text-emerald-800 rounded-2xl border border-emerald-200">
                  <Calculator className="w-6 h-6" />
                </div>
                <div>
                  <h2 className="text-lg font-black text-slate-900">
                    {editingFnf ? `Edit F&F Settlement Statement: ${currentEmp?.name}` : 'Initiate Full & Final (F&F) Settlement'}
                  </h2>
                  <p className="text-xs text-slate-500">
                    Auto-calculate Notice Period shortfall, Pending EL encashment @ Basic salary rate, worked days salary, and final net payment/recovery.
                  </p>
                </div>
              </div>

              <button
                onClick={() => setIsModalOpen(false)}
                className="p-2 text-slate-400 hover:text-slate-700 rounded-xl hover:bg-slate-100 transition cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveFnf} className="space-y-6 text-xs">
              {/* SECTION 1: EMPLOYEE SELECTOR & TIMELINE */}
              <div className="bg-slate-50 p-4 rounded-2xl border border-slate-200 space-y-3">
                <div className="font-extrabold text-slate-800 uppercase tracking-wider text-[11px] flex items-center gap-1.5 border-b border-slate-200 pb-2">
                  <UserCheck className="w-4 h-4 text-emerald-700" />
                  <span>1. Employee & Exit Timeline Parameters</span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  {/* Select Employee */}
                  <div>
                    <label className="block text-slate-700 font-extrabold mb-1">Select Employee <span className="text-rose-500">*</span></label>
                    <select
                      disabled={!!editingFnf}
                      value={selectedEmpId}
                      onChange={(e) => {
                        const id = e.target.value;
                        const emp = employees.find((x) => x.id === id);
                        if (emp) openCreateModalForEmployee(emp);
                      }}
                      className="w-full bg-white border border-slate-300 text-slate-800 rounded-xl p-2.5 font-bold focus:outline-none focus:border-emerald-600"
                    >
                      {employees.map((emp) => (
                        <option key={emp.id} value={emp.id}>
                          {emp.name} ({emp.empCode || emp.id}) • {emp.department}
                        </option>
                      ))}
                    </select>
                  </div>

                  {/* Resignation Date */}
                  <div>
                    <label className="block text-slate-700 font-semibold mb-1">Resignation Date</label>
                    <input
                      type="date"
                      value={resignationDate}
                      onChange={(e) => setResignationDate(e.target.value)}
                      className="w-full bg-white border border-slate-300 rounded-xl p-2.5 font-medium focus:outline-none focus:border-emerald-600"
                    />
                  </div>

                  {/* Last Working Date */}
                  <div>
                    <label className="block text-slate-700 font-extrabold mb-1">Last Working Date (LWD) <span className="text-rose-500">*</span></label>
                    <input
                      type="date"
                      required
                      value={lastWorkingDate}
                      onChange={(e) => {
                        const newLwd = e.target.value;
                        setLastWorkingDate(newLwd);
                        if (newLwd) {
                          const d = new Date(newLwd);
                          if (!isNaN(d.getTime())) {
                            setFinalMonthWorkedDays(d.getDate());
                          }
                        }
                      }}
                      className="w-full bg-white border border-slate-300 rounded-xl p-2.5 font-bold text-slate-900 focus:outline-none focus:border-emerald-600"
                    />
                  </div>
                </div>

                {/* Quick Info Bar */}
                {currentEmp && (
                  <div className="bg-white p-3 rounded-xl border border-slate-200 grid grid-cols-2 sm:grid-cols-4 gap-2 text-[11px] text-slate-600 font-medium">
                    <div>Gross Salary: <span className="font-extrabold text-slate-900">₹{grossMonthly.toLocaleString('en-IN')}/mo</span></div>
                    <div>Basic Salary ({basicPct}%): <span className="font-extrabold text-slate-900">₹{basicMonthly.toLocaleString('en-IN')}/mo</span></div>
                    <div>EL Daily Rate (Basic/{elDivisor}): <span className="font-extrabold text-emerald-800">₹{elDailyRate}/day</span></div>
                    <div>Tenure: <span className="font-extrabold text-slate-900">{tenureText}</span></div>
                  </div>
                )}
              </div>

              {/* SECTION 2: NOTICE PERIOD & EL ENCASHMENT */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* NOTICE PERIOD CALCULATION CARD */}
                <div className="bg-slate-50 p-4 rounded-2xl border border-slate-200 space-y-3">
                  <div className="font-extrabold text-slate-800 uppercase tracking-wider text-[11px] flex items-center justify-between border-b border-slate-200 pb-2">
                    <div className="flex items-center gap-1.5">
                      <Clock className="w-4 h-4 text-emerald-700" />
                      <span>2. Notice Period Assessment</span>
                    </div>
                    {noticePeriodCompleted ? (
                      <span className="px-2 py-0.5 rounded bg-emerald-100 text-emerald-800 font-bold text-[10px]">
                        Notice Completed
                      </span>
                    ) : (
                      <span className="px-2 py-0.5 rounded bg-rose-100 text-rose-800 font-bold text-[10px]">
                        Shortfall: {unservedNoticeDays} Days
                      </span>
                    )}
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-slate-700 font-semibold mb-1">Required Notice (Days)</label>
                      <input
                        type="number"
                        value={requiredNoticeDays}
                        onChange={(e) => setRequiredNoticeDays(Number(e.target.value) || 0)}
                        className="w-full bg-white border border-slate-300 rounded-xl p-2 font-bold text-slate-800"
                      />
                    </div>
                    <div>
                      <label className="block text-slate-700 font-semibold mb-1">Served Notice (Days)</label>
                      <input
                        type="number"
                        value={servedNoticeDays}
                        onChange={(e) => setServedNoticeDays(Number(e.target.value) || 0)}
                        className="w-full bg-white border border-slate-300 rounded-xl p-2 font-bold text-slate-800"
                      />
                    </div>
                  </div>

                  {/* Notice Deduction Result */}
                  <div className={`p-3 rounded-xl border flex items-center justify-between ${
                    noticePeriodCompleted ? 'bg-emerald-50 border-emerald-200 text-emerald-800' : 'bg-rose-50 border-rose-200 text-rose-800'
                  }`}>
                    <div>
                      <div className="font-bold text-[11px]">
                        {noticePeriodCompleted ? 'Notice Requirement Completed' : `Unserved Notice Shortfall (${unservedNoticeDays} Days)`}
                      </div>
                      <div className="text-[10px] opacity-80">
                        {noticePeriodCompleted ? 'No notice shortfall deduction applicable' : `Recovery Rate: ₹${noticeShortfallRatePerDay}/day (Gross / 30)`}
                      </div>
                    </div>
                    <div className="text-base font-black">
                      -₹{noticeShortfallDeduction.toLocaleString('en-IN')}
                    </div>
                  </div>
                </div>

                {/* EARNED LEAVE (EL) ENCASHMENT CARD */}
                <div className="bg-slate-50 p-4 rounded-2xl border border-slate-200 space-y-3">
                  <div className="font-extrabold text-slate-800 uppercase tracking-wider text-[11px] flex items-center justify-between border-b border-slate-200 pb-2">
                    <div className="flex items-center gap-1.5">
                      <Briefcase className="w-4 h-4 text-emerald-700" />
                      <span>3. Pending EL Encashment (Basic Basis)</span>
                    </div>
                    <span className="px-2 py-0.5 rounded bg-emerald-100 text-emerald-800 font-bold text-[10px]">
                      Policy: Basic / {elDivisor}
                    </span>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-slate-700 font-semibold mb-1">Pending EL Balance (Days)</label>
                      <input
                        type="number"
                        step="0.5"
                        value={pendingElDays}
                        onChange={(e) => setPendingElDays(Number(e.target.value) || 0)}
                        className="w-full bg-white border border-slate-300 rounded-xl p-2 font-bold text-slate-800"
                      />
                    </div>
                    <div>
                      <label className="block text-slate-700 font-semibold mb-1">EL Rate per Day (Basic/{elDivisor})</label>
                      <input
                        type="text"
                        disabled
                        value={`₹${elDailyRate}`}
                        className="w-full bg-slate-100 border border-slate-200 rounded-xl p-2 font-mono font-bold text-slate-700"
                      />
                    </div>
                  </div>

                  <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-xl flex items-center justify-between text-emerald-800">
                    <div>
                      <div className="font-bold text-[11px]">Payable Pending EL Encashment</div>
                      <div className="text-[10px] opacity-80">{pendingElDays} Days × ₹{elDailyRate}/day</div>
                    </div>
                    <div className="text-base font-black text-emerald-700">
                      +₹{elEncashmentAmount.toLocaleString('en-IN')}
                    </div>
                  </div>
                </div>
              </div>

              {/* SECTION 3: EARNINGS & WORKED DAYS SALARY */}
              <div className="bg-slate-50 p-4 rounded-2xl border border-slate-200 space-y-3">
                <div className="font-extrabold text-slate-800 uppercase tracking-wider text-[11px] flex items-center gap-1.5 border-b border-slate-200 pb-2">
                  <DollarSign className="w-4 h-4 text-emerald-700" />
                  <span>4. Final Month Worked Days Salary & Benefits</span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
                  <div>
                    <label className="block text-slate-700 font-semibold mb-1">Worked Days in Exit Month</label>
                    <input
                      type="number"
                      value={finalMonthWorkedDays}
                      onChange={(e) => setFinalMonthWorkedDays(Number(e.target.value) || 0)}
                      className="w-full bg-white border border-slate-300 rounded-xl p-2 font-bold text-slate-800"
                    />
                  </div>

                  <div>
                    <label className="block text-slate-700 font-semibold mb-1">Worked Days Salary (Gross/30)</label>
                    <input
                      type="text"
                      disabled
                      value={`₹${workedDaysSalary.toLocaleString('en-IN')}`}
                      className="w-full bg-slate-100 border border-slate-200 rounded-xl p-2 font-mono font-bold text-emerald-800"
                    />
                  </div>

                  <div>
                    <label className="block text-slate-700 font-semibold mb-1">Gratuity ({gratuityEligible ? 'Eligible' : 'Ineligible'})</label>
                    <input
                      type="text"
                      disabled
                      value={`₹${gratuityAmount.toLocaleString('en-IN')}`}
                      className="w-full bg-slate-100 border border-slate-200 rounded-xl p-2 font-mono font-bold text-slate-800"
                    />
                  </div>

                  <div>
                    <label className="block text-slate-700 font-semibold mb-1">Pending Bonus / Incentive (₹)</label>
                    <input
                      type="number"
                      value={pendingBonus}
                      onChange={(e) => setPendingBonus(Number(e.target.value) || 0)}
                      className="w-full bg-white border border-slate-300 rounded-xl p-2 font-bold text-slate-800"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-1">
                  <div>
                    <label className="block text-slate-700 font-semibold mb-1">Expense Reimbursements (₹)</label>
                    <input
                      type="number"
                      value={reimbursements}
                      onChange={(e) => setReimbursements(Number(e.target.value) || 0)}
                      className="w-full bg-white border border-slate-300 rounded-xl p-2 font-bold text-slate-800"
                    />
                  </div>

                  <div>
                    <label className="block text-slate-700 font-semibold mb-1">Other Additions (₹)</label>
                    <input
                      type="number"
                      value={otherAdditions}
                      onChange={(e) => setOtherAdditions(Number(e.target.value) || 0)}
                      className="w-full bg-white border border-slate-300 rounded-xl p-2 font-bold text-slate-800"
                    />
                  </div>

                  <div>
                    <label className="block text-slate-700 font-semibold mb-1">Other Additions Remark</label>
                    <input
                      type="text"
                      placeholder="e.g. Special Project Incentive"
                      value={otherAdditionsRemark}
                      onChange={(e) => setOtherAdditionsRemark(e.target.value)}
                      className="w-full bg-white border border-slate-300 rounded-xl p-2 text-slate-800"
                    />
                  </div>
                </div>
              </div>

              {/* SECTION 4: DEDUCTIONS & RECOVERIES */}
              <div className="bg-slate-50 p-4 rounded-2xl border border-slate-200 space-y-3">
                <div className="font-extrabold text-slate-800 uppercase tracking-wider text-[11px] flex items-center gap-1.5 border-b border-slate-200 pb-2">
                  <ShieldAlert className="w-4 h-4 text-rose-700" />
                  <span>5. Deductions, Asset Recoveries & Statutory Loans</span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
                  <div>
                    <label className="block text-slate-700 font-semibold mb-1">Loan / Salary Advance (₹)</label>
                    <input
                      type="number"
                      value={loanOutstanding}
                      onChange={(e) => setLoanOutstanding(Number(e.target.value) || 0)}
                      className="w-full bg-white border border-slate-300 rounded-xl p-2 font-bold text-slate-800"
                    />
                  </div>

                  <div>
                    <label className="block text-slate-700 font-semibold mb-1">Asset Damage Charge (₹)</label>
                    <input
                      type="number"
                      value={assetDamageDeduction}
                      onChange={(e) => setAssetDamageDeduction(Number(e.target.value) || 0)}
                      className="w-full bg-white border border-slate-300 rounded-xl p-2 font-bold text-slate-800"
                    />
                  </div>

                  <div>
                    <label className="block text-slate-700 font-semibold mb-1">Statutory Deductions (PF/ESI/PT)</label>
                    <input
                      type="number"
                      value={statutoryDeductions}
                      onChange={(e) => setStatutoryDeductions(Number(e.target.value) || 0)}
                      className="w-full bg-white border border-slate-300 rounded-xl p-2 font-bold text-slate-800"
                    />
                  </div>

                  <div>
                    <label className="block text-slate-700 font-semibold mb-1">Other Deductions (₹)</label>
                    <input
                      type="number"
                      value={otherDeductions}
                      onChange={(e) => setOtherDeductions(Number(e.target.value) || 0)}
                      className="w-full bg-white border border-slate-300 rounded-xl p-2 font-bold text-slate-800"
                    />
                  </div>
                </div>
              </div>

              {/* SECTION 5: PROMINENT NET SETTLEMENT SUMMARY BANNER */}
              <div className={`p-5 rounded-2xl border ${
                isPositivePayable
                  ? 'bg-gradient-to-r from-emerald-800 to-teal-900 border-emerald-700 text-white shadow-xl shadow-emerald-900/20'
                  : 'bg-gradient-to-r from-rose-800 to-red-900 border-rose-700 text-white shadow-xl shadow-rose-900/20'
              }`}>
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                  <div>
                    <div className="text-[10px] font-extrabold uppercase tracking-widest text-emerald-300 flex items-center gap-1.5">
                      <Sparkles className="w-3.5 h-3.5" />
                      <span>Calculated Final Settlement Summary</span>
                    </div>
                    <div className="text-xl font-black mt-1">
                      {isPositivePayable ? 'FINAL NET PAYABLE TO EMPLOYEE' : 'FINAL NET RECOVERY DUE FROM EMPLOYEE'}
                    </div>
                    <div className="text-xs text-slate-200 mt-1 flex items-center gap-3">
                      <span>Total Earnings (A): <strong>₹{totalAdditions.toLocaleString('en-IN')}</strong></span>
                      <span>•</span>
                      <span>Total Deductions (B): <strong>₹{totalDeductions.toLocaleString('en-IN')}</strong></span>
                    </div>
                  </div>

                  <div className="text-right">
                    <div className="text-3xl font-black tracking-tight">
                      {isPositivePayable ? `+₹${netSettlementAmount.toLocaleString('en-IN')}` : `-₹${Math.abs(netSettlementAmount).toLocaleString('en-IN')}`}
                    </div>
                    <span className="inline-block mt-1 px-3 py-0.5 rounded-full bg-white/20 text-white text-[10px] font-extrabold border border-white/30">
                      {isPositivePayable ? 'Payable via Bank Transfer' : 'Recovery Due before Relieving Letter'}
                    </span>
                  </div>
                </div>
              </div>

              {/* SECTION 6: STATUS & PAYMENT DETAILS */}
              <div className="bg-slate-50 p-4 rounded-2xl border border-slate-200 space-y-3">
                <div className="font-extrabold text-slate-800 uppercase tracking-wider text-[11px]">
                  6. Approval Status & Payment Reference
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div>
                    <label className="block text-slate-700 font-semibold mb-1">Settlement Status</label>
                    <select
                      value={status}
                      onChange={(e) => setStatus(e.target.value as any)}
                      className="w-full bg-white border border-slate-300 text-slate-800 rounded-xl p-2.5 font-bold"
                    >
                      <option value="Draft">Draft</option>
                      <option value="In Review">In Review</option>
                      <option value="Approved">Approved</option>
                      <option value="Paid & Settled">Paid & Settled</option>
                      <option value="Recovered">Recovered</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-slate-700 font-semibold mb-1">Payment / Recovery Mode</label>
                    <select
                      value={paymentMode}
                      onChange={(e) => setPaymentMode(e.target.value as any)}
                      className="w-full bg-white border border-slate-300 text-slate-800 rounded-xl p-2.5 font-bold"
                    >
                      <option value="Bank Transfer">Bank Transfer (NEFT/RTGS)</option>
                      <option value="Cheque">Cheque</option>
                      <option value="Demand Draft">Demand Draft</option>
                      <option value="Pending Recovery">Pending Recovery</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-slate-700 font-semibold mb-1">Reference / Cheque Number</label>
                    <input
                      type="text"
                      placeholder="e.g. UTR10098721928"
                      value={paymentReference}
                      onChange={(e) => setPaymentReference(e.target.value)}
                      className="w-full bg-white border border-slate-300 rounded-xl p-2.5 text-slate-800"
                    />
                  </div>
                </div>
              </div>

              {/* MODAL ACTIONS */}
              <div className="pt-3 border-t border-slate-200 flex flex-col sm:flex-row items-center justify-between gap-3">
                <div className="text-[11px] text-slate-500 italic">
                  * All calculations adhere strictly to company F&F policy rules.
                </div>

                <div className="flex items-center gap-2">
                  {editingFnf && (
                    <button
                      type="button"
                      onClick={() => {
                        setIsModalOpen(false);
                        handleDeleteRecord(editingFnf.id, true);
                      }}
                      className="flex items-center gap-1.5 px-3.5 py-2.5 bg-rose-50 text-rose-700 hover:bg-rose-100 font-bold text-xs rounded-xl transition cursor-pointer border border-rose-200"
                      title="Delete F&F & Restore Candidate to Main Database"
                    >
                      <RotateCcw className="w-3.5 h-3.5" />
                      <span>Delete & Restore Candidate</span>
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={() => setIsModalOpen(false)}
                    className="px-4 py-2.5 rounded-xl text-slate-600 hover:text-slate-900 font-bold transition cursor-pointer"
                  >
                    Cancel
                  </button>

                  <button
                    type="submit"
                    className="flex items-center gap-1.5 px-6 py-2.5 bg-emerald-700 hover:bg-emerald-800 text-white font-extrabold rounded-xl transition shadow-md shadow-emerald-700/20 cursor-pointer"
                  >
                    <CheckCircle2 className="w-4 h-4" />
                    <span>Save Settlement Statement</span>
                  </button>
                </div>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
