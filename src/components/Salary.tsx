import React, { useState, useEffect } from 'react';
import { Employee, MonthlyAttendanceMap, SalaryRules, SlipConfig, CompanyInfo, ReimbursementsData, ReimbursementDetail } from '../types';
import { MONTHS } from '../data/seedData';
import { calculateSalary, workingDays, numWords } from '../utils/salary';
import { generatePayslipPDF, generateMonthlyPayrollSummaryPDF } from '../utils/pdfGenerator';
import { exportCSV } from '../utils/export';
import { Download, FileText, Printer, Search, Eye, X, Sliders, Check, Receipt, Calculator, Sparkles } from 'lucide-react';

interface SalaryProps {
  employees: Employee[];
  attendanceMap: MonthlyAttendanceMap;
  selMonth: number;
  selYear: number;
  rules: SalaryRules;
  slipConfig: SlipConfig;
  company: CompanyInfo;
  manualHolidaysMap: Record<string, number[]>;
  customHolidays: any[];
  onUpdateAllowance?: (
    empId: string,
    allowances: {
      childAllowance?: number;
      nonCompeteAllowance?: number;
      foodCoupons?: number;
      performanceBonus?: number;
      shiftAllowance?: number;
      reimbursements?: ReimbursementsData;
    }
  ) => void;
}

const REIMB_ITEMS = [
  { key: 'booksAndPeriodicals' as const, label: 'BOOKS & PERIODICALS REIMBURSEMENT' },
  { key: 'leaveTravelAllowance' as const, label: 'LEAVE TRAVEL ALLOWANCE' },
  { key: 'personalAssistant' as const, label: 'PERSONAL ASSISTANT ALLOWANCES' },
  { key: 'professionalAttire' as const, label: 'PROFESSIONAL ATTIRE ALLOWANCES' },
  { key: 'fuelReimbursement' as const, label: 'FUEL REIMBURSEMENT' },
  { key: 'telephoneReimbursement' as const, label: 'TELEPHONE REIMBURSEMENT' },
];

export const Salary: React.FC<SalaryProps> = ({
  employees,
  attendanceMap,
  selMonth,
  selYear,
  rules,
  slipConfig,
  company,
  manualHolidaysMap,
  customHolidays,
  onUpdateAllowance,
}) => {
  const [search, setSearch] = useState('');
  const [deptFilter, setDeptFilter] = useState('');
  const [previewEmp, setPreviewEmp] = useState<Employee | null>(null);

  // Wisevarsha Salary Calculator State
  const [showWisevarshaModal, setShowWisevarshaModal] = useState(false);
  const [calcSalary, setCalcSalary] = useState<number>(30000);
  const [calcBasicPct, setCalcBasicPct] = useState<number>(50);
  const [calcHraPct, setCalcHraPct] = useState<number>(20);
  const [calcDaPct, setCalcDaPct] = useState<number>(0);
  const [calcSpecialPct, setCalcSpecialPct] = useState<number>(30);
  const [calcPfOption, setCalcPfOption] = useState<'12_PERCENT' | 'FIXED_1800'>('12_PERCENT');

  // Allowance Edit Modal State
  const [modalTab, setModalTab] = useState<'allowances' | 'reimbursements'>('allowances');
  const [editAllowanceEmp, setEditAllowanceEmp] = useState<Employee | null>(null);
  const [allowanceForm, setAllowanceForm] = useState<{
    childAllowance: number;
    nonCompeteAllowance: number;
    foodCoupons: number;
    performanceBonus: number;
    shiftAllowance: number;
    reimbursements: Record<
      string,
      { eligibility: number; billsSubmitted: number; amountPaid: number }
    >;
  }>({
    childAllowance: 0,
    nonCompeteAllowance: 0,
    foodCoupons: 0,
    performanceBonus: 0,
    shiftAllowance: 0,
    reimbursements: {
      booksAndPeriodicals: { eligibility: 0, billsSubmitted: 0, amountPaid: 0 },
      leaveTravelAllowance: { eligibility: 0, billsSubmitted: 0, amountPaid: 0 },
      personalAssistant: { eligibility: 0, billsSubmitted: 0, amountPaid: 0 },
      professionalAttire: { eligibility: 0, billsSubmitted: 0, amountPaid: 0 },
      fuelReimbursement: { eligibility: 0, billsSubmitted: 0, amountPaid: 0 },
      telephoneReimbursement: { eligibility: 0, billsSubmitted: 0, amountPaid: 0 },
    },
  });

  // Escape key listener for closing modals
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setPreviewEmp(null);
        setEditAllowanceEmp(null);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  const activeEmps = employees.filter(
    (e) =>
      e.status === 'active' &&
      (!deptFilter || e.department === deptFilter) &&
      (e.name.toLowerCase().includes(search.toLowerCase()) ||
        e.id.toLowerCase().includes(search.toLowerCase()))
  );

  const wd = workingDays(selYear, selMonth, manualHolidaysMap, customHolidays, rules);
  const monthKey = `${selYear}-${selMonth}`;
  const monthData = attendanceMap[monthKey] || {};

  const handleOpenAllowanceModal = (emp: Employee) => {
    const emd = monthData[emp.id] || {};
    const eReimb = (emd.reimbursements || emp.reimbursements || {}) as any;

    const defaultReimb = {
      booksAndPeriodicals: { eligibility: 0, billsSubmitted: 0, amountPaid: 0 },
      leaveTravelAllowance: { eligibility: 0, billsSubmitted: 0, amountPaid: 0 },
      personalAssistant: { eligibility: 0, billsSubmitted: 0, amountPaid: 0 },
      professionalAttire: { eligibility: 0, billsSubmitted: 0, amountPaid: 0 },
      fuelReimbursement: { eligibility: 0, billsSubmitted: 0, amountPaid: 0 },
      telephoneReimbursement: { eligibility: 0, billsSubmitted: 0, amountPaid: 0 },
    };

    setAllowanceForm({
      childAllowance: emd.childAllowance ?? emp.childAllowance ?? 0,
      nonCompeteAllowance: emd.nonCompeteAllowance ?? emp.nonCompeteAllowance ?? 0,
      foodCoupons: emd.foodCoupons ?? emp.foodCoupons ?? 0,
      performanceBonus: emd.performanceBonus ?? emp.performanceBonus ?? 0,
      shiftAllowance: emd.shiftAllowance ?? emp.shiftAllowance ?? 0,
      reimbursements: {
        booksAndPeriodicals: { ...defaultReimb.booksAndPeriodicals, ...(eReimb.booksAndPeriodicals || {}) },
        leaveTravelAllowance: { ...defaultReimb.leaveTravelAllowance, ...(eReimb.leaveTravelAllowance || {}) },
        personalAssistant: { ...defaultReimb.personalAssistant, ...(eReimb.personalAssistant || {}) },
        professionalAttire: { ...defaultReimb.professionalAttire, ...(eReimb.professionalAttire || {}) },
        fuelReimbursement: { ...defaultReimb.fuelReimbursement, ...(eReimb.fuelReimbursement || {}) },
        telephoneReimbursement: { ...defaultReimb.telephoneReimbursement, ...(eReimb.telephoneReimbursement || {}) },
      },
    });
    setModalTab('allowances');
    setEditAllowanceEmp(emp);
  };

  const handleSaveAllowances = (e: React.FormEvent) => {
    e.preventDefault();
    if (editAllowanceEmp && onUpdateAllowance) {
      onUpdateAllowance(editAllowanceEmp.id, allowanceForm);
    }
    setEditAllowanceEmp(null);
  };

  const handleDownloadPDF = (emp: Employee) => {
    const emd = monthData[emp.id] || { present: wd, lop: 0 };
    const sal = calculateSalary(emp, emd, wd, rules);
    generatePayslipPDF(emp, sal, MONTHS[selMonth], selYear, company, slipConfig);
  };

  const handleExportSummaryPDF = () => {
    generateMonthlyPayrollSummaryPDF(
      activeEmps,
      selYear,
      selMonth,
      attendanceMap,
      rules,
      company,
      manualHolidaysMap,
      customHolidays,
      company.logoUrl
    );
  };

  const handleExportCSV = () => {
    const data = activeEmps.map((emp) => {
      const emd = monthData[emp.id] || { present: wd, lop: 0 };
      const sal = calculateSalary(emp, emd, wd, rules);
      return {
        'Emp ID': emp.id,
        Name: emp.name,
        Department: emp.department,
        Designation: emp.designation,
        GrossCTC: emp.ctc,
        WorkingDays: sal.wd,
        PresentDays: sal.present,
        LOPDays: sal.lop,
        BasicMaster: sal.bM,
        BasicActual: sal.bA,
        HRAMaster: sal.hM,
        HRAActual: sal.hA,
        ChildEduAllowance: sal.childA,
        NonCompeteAllowance: sal.ncA,
        FoodCoupons: sal.fcA,
        PerformanceBonus: sal.pbA,
        ShiftAllowance: sal.saA,
        SpecialAllowance: sal.sA,
        GrossEarned: sal.ge,
        PFDeduction: sal.pf,
        ESIDeduction: sal.esi,
        PTDeduction: sal.pt,
        LOPDeduction: sal.lopAmt,
        TotalDeductions: sal.td,
        NetPayable: sal.net,
      };
    });

    exportCSV(data, `Payroll_Summary_${MONTHS[selMonth]}_${selYear}.csv`);
  };

  const totalNetPayroll = activeEmps.reduce((acc, emp) => {
    const emd = monthData[emp.id] || { present: wd, lop: 0 };
    const sal = calculateSalary(emp, emd, wd, rules);
    return acc + sal.net;
  }, 0);

  const previewSal = previewEmp
    ? calculateSalary(previewEmp, monthData[previewEmp.id] || { present: wd, lop: 0 }, wd, rules)
    : null;

  return (
    <div className="space-y-6">
      {/* Metrics Row */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white border border-slate-200/80 rounded-2xl p-5 shadow-sm">
          <div className="text-slate-500 text-xs font-medium">Total Net Payroll Commitment</div>
          <div className="text-2xl font-extrabold text-emerald-700 mt-1">
            ₹{totalNetPayroll.toLocaleString()}
          </div>
          <div className="text-[11px] text-slate-500 mt-1">
            For {activeEmps.length} active team members in {MONTHS[selMonth]} {selYear}
          </div>
        </div>

        <div className="bg-white border border-slate-200/80 rounded-2xl p-5 shadow-sm">
          <div className="text-slate-500 text-xs font-medium">Month Standard Payroll Days</div>
          <div className="text-2xl font-extrabold text-indigo-700 mt-1">{wd} Days</div>
          <div className="text-[11px] text-slate-500 mt-1">
            Standard payroll basis (30 days/month)
          </div>
        </div>

        <div className="bg-white border border-slate-200/80 rounded-2xl p-5 shadow-sm">
          <div className="text-slate-500 text-xs font-medium">Statutory Compliance Status</div>
          <div className="text-2xl font-extrabold text-amber-700 mt-1">PF, ESI & PT Active</div>
          <div className="text-[11px] text-slate-500 mt-1">
            Auto-configured in Settings rules
          </div>
        </div>
      </div>

      {/* Controls Bar */}
      <div className="bg-white border border-slate-200/80 rounded-2xl p-4 flex flex-wrap items-center justify-between gap-4 shadow-sm">
        <div className="flex items-center gap-3 flex-1 min-w-[280px]">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search by employee name or ID..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full bg-slate-50 border border-slate-200 text-slate-800 text-xs rounded-xl pl-9 pr-3 py-2 focus:outline-none focus:border-emerald-600 placeholder-slate-400"
            />
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => setShowWisevarshaModal(true)}
            className="px-3.5 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold whitespace-nowrap transition shadow-sm cursor-pointer flex items-center gap-1.5"
            title="Open Wisevarsha Live Salary Distribution Calculator"
          >
            <Sparkles className="w-3.5 h-3.5 text-emerald-400" />
            <span>Wisevarsha Live Calculator</span>
          </button>
          <button
            onClick={handleExportSummaryPDF}
            className="px-3.5 py-2 rounded-xl bg-amber-500 hover:bg-amber-600 text-white text-xs font-bold whitespace-nowrap transition shadow-sm cursor-pointer"
            title="Export Monthly Payroll Summary PDF Report"
          >
            Export Summary (PDF)
          </button>
          <button
            onClick={handleExportCSV}
            className="px-3.5 py-2 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-bold whitespace-nowrap transition shadow-sm cursor-pointer"
            title="Export Monthly Payroll CSV Spreadsheet"
          >
            Export Summary (CSV)
          </button>
        </div>
      </div>

      {/* Payroll Calculation Table */}
      <div className="bg-white border border-slate-200/80 rounded-2xl overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 text-slate-600 uppercase tracking-wider text-[11px] border-b border-slate-200 font-bold">
              <tr>
                <th className="py-3 px-4">Employee</th>
                <th className="py-3 px-3">CTC Gross</th>
                <th className="py-3 px-3 text-center">P / LOP</th>
                <th className="py-3 px-3 text-right">Basic Actual</th>
                <th className="py-3 px-3 text-right">HRA Actual</th>
                <th className="py-3 px-3 text-right">Gross Earned</th>
                <th className="py-3 px-3 text-right text-rose-600">Total Deductions</th>
                <th className="py-3 px-3 text-right text-emerald-700 font-bold">Net Salary</th>
                <th className="py-3 px-4 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {activeEmps.map((emp) => {
                const emd = monthData[emp.id] || { present: wd, lop: 0 };
                const sal = calculateSalary(emp, emd, wd, rules);

                return (
                  <tr key={emp.id} className="hover:bg-slate-50 transition">
                    <td className="py-3 px-4">
                      <div className="font-bold text-slate-900">{emp.name}</div>
                      <div className="text-[10px] text-slate-500 font-mono">{emp.id} · {emp.department}</div>
                    </td>
                    <td className="py-3 px-3 font-semibold text-slate-800">
                      ₹{parseFloat(String(emp.ctc || 0)).toLocaleString()}
                    </td>
                    <td className="py-3 px-3 text-center">
                      <span className="text-emerald-700 font-bold">{sal.present}</span>
                      <span className="text-slate-400"> / </span>
                      <span className={sal.lop > 0 ? 'text-rose-600 font-bold' : 'text-slate-400'}>
                        {sal.lop}
                      </span>
                    </td>
                    <td className="py-3 px-3 text-right text-slate-700">₹{sal.bA.toLocaleString()}</td>
                    <td className="py-3 px-3 text-right text-slate-700">₹{sal.hA.toLocaleString()}</td>
                    <td className="py-3 px-3 text-right font-semibold text-slate-900">₹{sal.ge.toLocaleString()}</td>
                    <td className="py-3 px-3 text-right text-rose-600 font-medium">₹{sal.td.toLocaleString()}</td>
                    <td className="py-3 px-3 text-right font-extrabold text-emerald-700 text-sm">
                      ₹{sal.net.toLocaleString()}
                    </td>
                    <td className="py-3 px-4 text-right">
                      <div className="flex items-center justify-end gap-1.5">
                        <button
                          onClick={() => handleOpenAllowanceModal(emp)}
                          className="flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-amber-50 hover:bg-amber-100 text-amber-800 text-xs font-bold border border-amber-200 transition"
                          title="Adjust user-wise monthly allowances (Child Edu, Non-Compete, Food, Performance, Shift)"
                        >
                          <Sliders className="w-3.5 h-3.5 text-amber-600" />
                          <span>Allowances</span>
                        </button>
                        <button
                          onClick={() => setPreviewEmp(emp)}
                          className="flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold border border-slate-200 transition"
                          title="View Payslip on screen"
                        >
                          <Eye className="w-3.5 h-3.5 text-emerald-700" />
                          <span>View</span>
                        </button>
                        <button
                          onClick={() => handleDownloadPDF(emp)}
                          className="flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-bold transition shadow-xs"
                          title="Generate Official Payslip PDF"
                        >
                          <FileText className="w-3.5 h-3.5 text-amber-300" />
                          <span>PDF</span>
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Payslip Interactive Paper Modal */}
      {previewEmp && previewSal && (
        <div
          className="fixed inset-0 z-50 bg-slate-950/85 backdrop-blur-md flex items-center justify-center p-2 sm:p-4 md:p-6 overflow-hidden"
          onClick={(e) => {
            if (e.target === e.currentTarget) setPreviewEmp(null);
          }}
        >
          <div className="bg-white text-slate-900 rounded-2xl shadow-2xl max-w-4xl w-full max-h-[94vh] flex flex-col border border-slate-300 overflow-hidden">
            {/* Modal Header Controls */}
            <div className="bg-slate-900 text-white px-5 py-3.5 flex items-center justify-between border-b border-slate-800 shrink-0">
              <div className="flex items-center gap-2.5">
                <FileText className="w-5 h-5 text-amber-400" />
                <div>
                  <h3 className="font-extrabold text-sm tracking-wide text-white">
                    Official Pay Slip — {MONTHS[selMonth]} {selYear}
                  </h3>
                  <p className="text-[11px] text-slate-400">
                    {previewEmp.name} ({previewEmp.id}) • {previewEmp.designation || 'Staff'}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => handleDownloadPDF(previewEmp)}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold transition shadow-sm"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">Download PDF</span>
                </button>
                <button
                  onClick={() => window.print()}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/10 hover:bg-white/20 text-white text-xs font-semibold transition"
                >
                  <Printer className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">Print</span>
                </button>
                <button
                  onClick={() => setPreviewEmp(null)}
                  className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-rose-500/20 hover:text-rose-300 transition"
                  title="Close Preview (ESC)"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            {/* Paper Payslip Content Area (Scrollable) */}
            <div className="p-6 sm:p-8 space-y-4 font-sans text-xs text-slate-900 bg-white flex-1 overflow-y-auto">
              {/* Company Header */}
              <div className="flex items-center gap-4 pb-3 border-b border-slate-800">
                {company.logoUrl && (
                  <img
                    src={company.logoUrl}
                    alt="Company Logo"
                    className="w-16 h-16 object-contain rounded-lg border border-slate-200 p-1 bg-white"
                  />
                )}
                <div>
                  <h2 className="text-base font-extrabold text-slate-900 uppercase tracking-tight">
                    {company.name || 'ASAP Learning Pvt. Ltd.'}
                  </h2>
                  <p className="text-[11px] text-slate-600 font-medium">
                    {company.address || '100 feet road, ECR road, Pakkamudiyanpet, Pondicherry - 605008.'}
                  </p>
                  <p className="text-xs font-bold text-indigo-900 mt-1">
                    Pay Slip for the Month of {MONTHS[selMonth]} {selYear}
                  </p>
                </div>
              </div>

              {/* Employee Metadata Grid */}
              <div className="grid grid-cols-2 border border-slate-300 text-[11px] divide-x divide-slate-300 rounded-md overflow-hidden">
                <div className="divide-y divide-slate-200">
                  <div className="p-1.5 flex items-center justify-between gap-2">
                    <span className="font-bold text-slate-700 shrink-0">EMPCODE :</span>
                    <span className="font-semibold text-slate-900 truncate">{previewEmp.id}</span>
                  </div>
                  <div className="p-1.5 flex items-center justify-between gap-2 bg-slate-50/70">
                    <span className="font-bold text-slate-700 shrink-0">EMPNAME :</span>
                    <span className="font-semibold text-slate-900 truncate">{previewEmp.name}</span>
                  </div>
                  <div className="p-1.5 flex items-center justify-between gap-2">
                    <span className="font-bold text-slate-700 shrink-0">DESIGNATION :</span>
                    <span className="font-semibold text-slate-900 truncate">{previewEmp.designation}</span>
                  </div>
                  <div className="p-1.5 flex items-center justify-between gap-2 bg-slate-50/70">
                    <span className="font-bold text-slate-700 shrink-0">DOJ :</span>
                    <span className="font-semibold text-slate-900 shrink-0">{previewEmp.joiningDate}</span>
                  </div>
                  <div className="p-1.5 flex items-center justify-between gap-2">
                    <span className="font-bold text-slate-700 shrink-0">BUSINESS UNIT :</span>
                    <span className="font-semibold text-slate-900 truncate">{previewEmp.department || 'Production'}</span>
                  </div>
                  <div className="p-1.5 flex items-center justify-between gap-2 bg-slate-50/70">
                    <span className="font-bold text-slate-700 shrink-0">PAN :</span>
                    <span className="font-semibold text-slate-900 shrink-0">{previewEmp.pan || '—'}</span>
                  </div>
                  <div className="p-1.5 flex items-center justify-between gap-2">
                    <span className="font-bold text-slate-700 shrink-0">UAN :</span>
                    <span className="font-semibold text-slate-900 shrink-0">{previewEmp.uan || '—'}</span>
                  </div>
                  <div className="p-1.5 flex items-center justify-between gap-2 bg-slate-50/70">
                    <span className="font-bold text-slate-700 shrink-0 text-[10px]">PREVIOUS ARREAR DAYS :</span>
                    <span className="font-semibold text-slate-900 shrink-0 font-mono">0.0000</span>
                  </div>
                </div>

                <div className="divide-y divide-slate-200">
                  <div className="p-1.5 flex items-center justify-between gap-2">
                    <span className="font-bold text-slate-700 shrink-0">DAYS WORKED :</span>
                    <span className="font-semibold text-slate-900 shrink-0">{previewSal.present.toFixed(2)}</span>
                  </div>
                  <div className="p-1.5 flex items-center justify-between gap-2 bg-slate-50/70">
                    <span className="font-bold text-slate-700 shrink-0">WORKING DAYS :</span>
                    <span className="font-semibold text-slate-900 shrink-0">{previewSal.wd.toFixed(2)}</span>
                  </div>
                  <div className="p-1.5 flex items-center justify-between gap-2">
                    <span className="font-bold text-slate-700 shrink-0">LOP DAYS :</span>
                    <span className="font-semibold text-slate-900 shrink-0">{previewSal.lop.toFixed(2)}</span>
                  </div>
                  <div className="p-1.5 flex items-center justify-between gap-2 bg-slate-50/70">
                    <span className="font-bold text-slate-700 shrink-0">BANK NAME :</span>
                    <span className="font-semibold text-slate-900 truncate">{previewEmp.bankName || 'HDFC Bank'}</span>
                  </div>
                  <div className="p-1.5 flex items-center justify-between gap-2">
                    <span className="font-bold text-slate-700 shrink-0">ACCOUNT NO :</span>
                    <span className="font-semibold text-slate-900 truncate">{previewEmp.bankAccount || '—'}</span>
                  </div>
                  <div className="p-1.5 flex items-center justify-between gap-2 bg-slate-50/70">
                    <span className="font-bold text-slate-700 shrink-0">LOCATION :</span>
                    <span className="font-semibold text-slate-900 truncate">{previewEmp.location || company.location || 'Pondicherry'}</span>
                  </div>
                  <div className="p-1.5 flex items-center justify-between gap-2">
                    <span className="font-bold text-slate-700 shrink-0 text-[10px]">NEW JOINEE ARREAR DAYS :</span>
                    <span className="font-semibold text-slate-900 shrink-0 font-mono">0.00</span>
                  </div>
                  <div className="p-1.5 flex items-center justify-between gap-2 bg-slate-50/70">
                    <span className="font-bold text-slate-700 shrink-0 text-[10px]">PREVIOUS ADJUSTMENT DAYS :</span>
                    <span className="font-semibold text-slate-900 shrink-0 font-mono">0.0000</span>
                  </div>
                </div>
              </div>

              {/* Earnings & Deductions Table */}
              <div className="border border-slate-300 rounded-md overflow-hidden text-[11px]">
                <table className="w-full text-left divide-y divide-slate-200">
                  <thead className="bg-slate-100 font-extrabold text-slate-800 border-b border-slate-300">
                    <tr>
                      <th className="p-1.5 border-r border-slate-200">EARNINGS</th>
                      <th className="p-1.5 border-r border-slate-200 text-right">MASTER</th>
                      <th className="p-1.5 border-r border-slate-200 text-right">AMOUNT</th>
                      <th className="p-1.5 border-r border-slate-300 text-right">YTD</th>
                      <th className="p-1.5 border-r border-slate-200">DEDUCTIONS</th>
                      <th className="p-1.5 border-r border-slate-200 text-right">AMOUNT</th>
                      <th className="p-1.5 text-right">YTD</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200">
                    <tr>
                      <td className="p-1.5 border-r border-slate-200 font-medium text-slate-800">BASIC PAY</td>
                      <td className="p-1.5 border-r border-slate-200 text-right">{previewSal.bM.toFixed(2)}</td>
                      <td className="p-1.5 border-r border-slate-200 text-right">{previewSal.bA.toFixed(2)}</td>
                      <td className="p-1.5 border-r border-slate-300 text-right">{previewSal.bA.toFixed(2)}</td>
                      <td className="p-1.5 border-r border-slate-200 font-medium text-slate-800">PROVIDENT FUND</td>
                      <td className="p-1.5 border-r border-slate-200 text-right">{previewSal.pf.toFixed(2)}</td>
                      <td className="p-1.5 text-right">{previewSal.pf.toFixed(2)}</td>
                    </tr>
                    <tr className="bg-slate-50/60">
                      <td className="p-1.5 border-r border-slate-200 font-medium text-slate-800">HOUSE RENT ALLOWANCE</td>
                      <td className="p-1.5 border-r border-slate-200 text-right">{previewSal.hM.toFixed(2)}</td>
                      <td className="p-1.5 border-r border-slate-200 text-right">{previewSal.hA.toFixed(2)}</td>
                      <td className="p-1.5 border-r border-slate-300 text-right">{previewSal.hA.toFixed(2)}</td>
                      <td className="p-1.5 border-r border-slate-200 font-medium text-slate-800">{previewSal.esi > 0 ? 'ESI' : ''}</td>
                      <td className="p-1.5 border-r border-slate-200 text-right">{previewSal.esi > 0 ? previewSal.esi.toFixed(2) : ''}</td>
                      <td className="p-1.5 text-right">{previewSal.esi > 0 ? previewSal.esi.toFixed(2) : ''}</td>
                    </tr>
                    <tr>
                      <td className="p-1.5 border-r border-slate-200 font-medium text-slate-800">CONVEYANCE TAXABLE</td>
                      <td className="p-1.5 border-r border-slate-200 text-right">0.00</td>
                      <td className="p-1.5 border-r border-slate-200 text-right">0.00</td>
                      <td className="p-1.5 border-r border-slate-300 text-right">0.00</td>
                      <td className="p-1.5 border-r border-slate-200 font-medium text-slate-800">PROFESSIONAL TAX</td>
                      <td className="p-1.5 border-r border-slate-200 text-right">{previewSal.pt.toFixed(2)}</td>
                      <td className="p-1.5 text-right">{previewSal.pt.toFixed(2)}</td>
                    </tr>
                    <tr className="bg-slate-50/60">
                      <td className="p-1.5 border-r border-slate-200 font-medium text-slate-800">CHILD EDUCATION ALLOWANCE</td>
                      <td className="p-1.5 border-r border-slate-200 text-right">{previewSal.childM.toFixed(2)}</td>
                      <td className="p-1.5 border-r border-slate-200 text-right">{previewSal.childA.toFixed(2)}</td>
                      <td className="p-1.5 border-r border-slate-300 text-right">{previewSal.childA.toFixed(2)}</td>
                      <td className="p-1.5 border-r border-slate-200 font-medium text-slate-800">{previewSal.lopAmt > 0 ? 'LOSS OF PAY' : ''}</td>
                      <td className="p-1.5 border-r border-slate-200 text-right">{previewSal.lopAmt > 0 ? previewSal.lopAmt.toFixed(2) : ''}</td>
                      <td className="p-1.5 text-right">{previewSal.lopAmt > 0 ? previewSal.lopAmt.toFixed(2) : ''}</td>
                    </tr>
                    <tr>
                      <td className="p-1.5 border-r border-slate-200 font-medium text-slate-800">DEARNESS ALLOWANCE</td>
                      <td className="p-1.5 border-r border-slate-200 text-right">{previewSal.dM.toFixed(2)}</td>
                      <td className="p-1.5 border-r border-slate-200 text-right">{previewSal.dA.toFixed(2)}</td>
                      <td className="p-1.5 border-r border-slate-300 text-right">{previewSal.dA.toFixed(2)}</td>
                      <td className="p-1.5 border-r border-slate-200"></td>
                      <td className="p-1.5 border-r border-slate-200 text-right"></td>
                      <td className="p-1.5 text-right"></td>
                    </tr>
                    <tr className="bg-slate-50/60">
                      <td className="p-1.5 border-r border-slate-200 font-medium text-slate-800">SPECIAL ALLOWANCE</td>
                      <td className="p-1.5 border-r border-slate-200 text-right">{previewSal.sM.toFixed(2)}</td>
                      <td className="p-1.5 border-r border-slate-200 text-right">{previewSal.sA.toFixed(2)}</td>
                      <td className="p-1.5 border-r border-slate-300 text-right">{previewSal.sA.toFixed(2)}</td>
                      <td className="p-1.5 border-r border-slate-200"></td>
                      <td className="p-1.5 border-r border-slate-200 text-right"></td>
                      <td className="p-1.5 text-right"></td>
                    </tr>
                    <tr>
                      <td className="p-1.5 border-r border-slate-200 font-medium text-slate-800">NON COMPETE ALLOWANCE</td>
                      <td className="p-1.5 border-r border-slate-200 text-right">{previewSal.ncM.toFixed(2)}</td>
                      <td className="p-1.5 border-r border-slate-200 text-right">{previewSal.ncA.toFixed(2)}</td>
                      <td className="p-1.5 border-r border-slate-300 text-right">{previewSal.ncA.toFixed(2)}</td>
                      <td className="p-1.5 border-r border-slate-200"></td>
                      <td className="p-1.5 border-r border-slate-200 text-right"></td>
                      <td className="p-1.5 text-right"></td>
                    </tr>
                    <tr className="bg-slate-50/60">
                      <td className="p-1.5 border-r border-slate-200 font-medium text-slate-800">FOOD COUPONS</td>
                      <td className="p-1.5 border-r border-slate-200 text-right">{previewSal.fcM.toFixed(2)}</td>
                      <td className="p-1.5 border-r border-slate-200 text-right">{previewSal.fcA.toFixed(2)}</td>
                      <td className="p-1.5 border-r border-slate-300 text-right">{previewSal.fcA.toFixed(2)}</td>
                      <td className="p-1.5 border-r border-slate-200"></td>
                      <td className="p-1.5 border-r border-slate-200 text-right"></td>
                      <td className="p-1.5 text-right"></td>
                    </tr>
                    <tr>
                      <td className="p-1.5 border-r border-slate-200 font-medium text-slate-800">PERFORMANCE BONUS</td>
                      <td className="p-1.5 border-r border-slate-200 text-right">{previewSal.pbM.toFixed(2)}</td>
                      <td className="p-1.5 border-r border-slate-200 text-right">{previewSal.pbA.toFixed(2)}</td>
                      <td className="p-1.5 border-r border-slate-300 text-right">{previewSal.pbA.toFixed(2)}</td>
                      <td className="p-1.5 border-r border-slate-200"></td>
                      <td className="p-1.5 border-r border-slate-200 text-right"></td>
                      <td className="p-1.5 text-right"></td>
                    </tr>
                    <tr className="bg-slate-50/60">
                      <td className="p-1.5 border-r border-slate-200 font-medium text-slate-800">SHIFT ALLOWANCE</td>
                      <td className="p-1.5 border-r border-slate-200 text-right">{previewSal.saM.toFixed(2)}</td>
                      <td className="p-1.5 border-r border-slate-200 text-right">{previewSal.saA.toFixed(2)}</td>
                      <td className="p-1.5 border-r border-slate-300 text-right">{previewSal.saA.toFixed(2)}</td>
                      <td className="p-1.5 border-r border-slate-200"></td>
                      <td className="p-1.5 border-r border-slate-200 text-right"></td>
                      <td className="p-1.5 text-right"></td>
                    </tr>
                  </tbody>
                  <tfoot className="bg-slate-100 font-extrabold text-slate-900 border-t border-slate-300">
                    <tr>
                      <td className="p-1.5 border-r border-slate-200">GROSS EARNINGS</td>
                      <td className="p-1.5 border-r border-slate-200 text-right">
                        {(previewSal.bM + previewSal.hM + previewSal.dM + previewSal.sM + previewSal.conM + previewSal.childM + previewSal.ncM + previewSal.fcM + previewSal.pbM + previewSal.saM).toFixed(2)}
                      </td>
                      <td className="p-1.5 border-r border-slate-200 text-right">{previewSal.ge.toFixed(2)}</td>
                      <td className="p-1.5 border-r border-slate-300 text-right">{previewSal.ge.toFixed(2)}</td>
                      <td className="p-1.5 border-r border-slate-200">GROSS DEDUCTION</td>
                      <td className="p-1.5 border-r border-slate-200 text-right">{previewSal.td.toFixed(2)}</td>
                      <td className="p-1.5 text-right">0.00</td>
                    </tr>
                  </tfoot>
                </table>
              </div>

              {/* NET PAY Box */}
              <div className="p-2 border border-slate-300 rounded-md bg-slate-50/80 font-extrabold text-slate-900 flex justify-between text-xs">
                <span>NET PAY :</span>
                <span className="text-slate-900 font-mono text-sm">
                  ₹{previewSal.net.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                </span>
              </div>

              {/* Reimbursements Table */}
              <div className="border border-slate-300 rounded-md overflow-hidden text-[11px]">
                <table className="w-full text-left divide-y divide-slate-200">
                  <thead className="bg-slate-100 font-bold text-slate-800">
                    <tr>
                      <th className="p-1.5 border-r border-slate-200">REIMBURSEMENTS</th>
                      <th className="p-1.5 border-r border-slate-200 text-right">ELIGIBILITY</th>
                      <th className="p-1.5 border-r border-slate-200 text-right">BILLS SUBMITTED</th>
                      <th className="p-1.5 text-right">AMOUNT PAID</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200">
                    {REIMB_ITEMS.map((item, idx) => {
                      const rData = (previewSal.reimbursements as any)?.[item.key] || {
                        eligibility: 0,
                        billsSubmitted: 0,
                        amountPaid: 0,
                      };
                      return (
                        <tr key={item.key} className={idx % 2 === 1 ? 'bg-slate-50/60' : ''}>
                          <td className="p-1.5 border-r border-slate-200 font-medium text-slate-800">{item.label}</td>
                          <td className="p-1.5 border-r border-slate-200 text-right">
                            {Number(rData.eligibility || 0).toFixed(2)}
                          </td>
                          <td className="p-1.5 border-r border-slate-200 text-right">
                            {Number(rData.billsSubmitted || 0).toFixed(2)}
                          </td>
                          <td className="p-1.5 text-right">
                            {Number(rData.amountPaid || 0).toFixed(2)}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>

              {/* NET TRANSFER & IN WORDS */}
              <div className="p-2 border border-slate-300 rounded-md bg-slate-50/80 font-bold text-slate-900 flex justify-between text-xs">
                <span>NET TRANSFER :</span>
                <span className="font-mono text-slate-900">
                  ₹{previewSal.net.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                </span>
              </div>

              <div className="p-2 border border-slate-400 bg-amber-50/50 text-xs">
                <span className="font-bold">IN WORDS : </span>
                <span className="font-semibold text-slate-800">{numWords(previewSal.net)}</span>
              </div>

              {/* Note and Footer */}
              <div className="p-2 border border-slate-300 text-[11px] text-slate-600 italic">
                Note:- {slipConfig.footerNote || 'Reimbursement Payment will be done 05th of the subsequent month.'}
              </div>

              <div className="text-center text-[10px] text-slate-500 italic pt-2">
                This is a computer generated document, hence no signature is required.
              </div>
            </div>

            {/* Sticky Bottom Close Bar */}
            <div className="bg-slate-100 px-6 py-3 border-t border-slate-200 flex items-center justify-between shrink-0 text-xs">
              <span className="text-slate-500 font-medium text-[11px] hidden sm:inline">
                Press <kbd className="px-1.5 py-0.5 bg-slate-200 border border-slate-300 rounded text-[10px] font-mono text-slate-700">ESC</kbd> or click backdrop to close
              </span>
              <button
                onClick={() => setPreviewEmp(null)}
                className="ml-auto flex items-center gap-2 px-6 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs shadow-md transition group"
              >
                <X className="w-4 h-4 text-rose-400 group-hover:rotate-90 transition-transform" />
                <span>Close Payslip Preview</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Adjust Monthly Allowances & Reimbursements Modal */}
      {editAllowanceEmp && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white text-slate-900 border border-slate-200/80 rounded-2xl shadow-2xl max-w-xl w-full overflow-hidden flex flex-col max-h-[90vh]">
            <div className="p-5 border-b border-slate-100 flex items-center justify-between bg-slate-50 shrink-0">
              <div className="flex items-center gap-2">
                <Sliders className="w-5 h-5 text-amber-600" />
                <div>
                  <h3 className="font-extrabold text-sm text-slate-900">Adjust User Allowances & Reimbursements</h3>
                  <p className="text-[11px] text-slate-500">
                    For {editAllowanceEmp.name} ({MONTHS[selMonth]} {selYear})
                  </p>
                </div>
              </div>
              <button
                onClick={() => setEditAllowanceEmp(null)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-200 transition"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Modal Tabs */}
            <div className="flex border-b border-slate-200 bg-slate-50 shrink-0">
              <button
                type="button"
                onClick={() => setModalTab('allowances')}
                className={`flex-1 py-3 px-4 text-xs font-bold transition flex items-center justify-center gap-2 ${
                  modalTab === 'allowances'
                    ? 'bg-emerald-50 text-emerald-800 border-b-2 border-emerald-700'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <Sliders className="w-4 h-4" />
                <span>Monthly Allowances</span>
              </button>
              <button
                type="button"
                onClick={() => setModalTab('reimbursements')}
                className={`flex-1 py-3 px-4 text-xs font-bold transition flex items-center justify-center gap-2 ${
                  modalTab === 'reimbursements'
                    ? 'bg-emerald-50 text-emerald-800 border-b-2 border-emerald-700'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <Receipt className="w-4 h-4" />
                <span>Monthly Reimbursements</span>
              </button>
            </div>

            <form onSubmit={handleSaveAllowances} className="p-5 flex flex-col flex-1 overflow-hidden text-xs">
              <div className="flex-1 overflow-y-auto pr-1 space-y-4">
                {modalTab === 'allowances' ? (
                  <div className="space-y-3">
                    <div>
                      <label className="block text-slate-700 font-semibold mb-1">
                        CHILD EDUCATION ALLOWANCE (₹)
                      </label>
                      <input
                        type="number"
                        min="0"
                        step="1"
                        value={allowanceForm.childAllowance}
                        onChange={(e) =>
                          setAllowanceForm({ ...allowanceForm, childAllowance: parseFloat(e.target.value) || 0 })
                        }
                        className="w-full bg-slate-50 border border-slate-200 text-slate-800 font-bold rounded-xl p-2.5 focus:outline-none focus:border-emerald-600"
                        placeholder="0"
                      />
                    </div>

                    <div>
                      <label className="block text-slate-700 font-semibold mb-1">
                        NON-COMPETE ALLOWANCE (₹)
                      </label>
                      <input
                        type="number"
                        min="0"
                        step="1"
                        value={allowanceForm.nonCompeteAllowance}
                        onChange={(e) =>
                          setAllowanceForm({ ...allowanceForm, nonCompeteAllowance: parseFloat(e.target.value) || 0 })
                        }
                        className="w-full bg-slate-50 border border-slate-200 text-slate-800 font-bold rounded-xl p-2.5 focus:outline-none focus:border-emerald-600"
                        placeholder="0"
                      />
                    </div>

                    <div>
                      <label className="block text-slate-700 font-semibold mb-1">
                        FOOD COUPONS (₹)
                      </label>
                      <input
                        type="number"
                        min="0"
                        step="1"
                        value={allowanceForm.foodCoupons}
                        onChange={(e) =>
                          setAllowanceForm({ ...allowanceForm, foodCoupons: parseFloat(e.target.value) || 0 })
                        }
                        className="w-full bg-slate-50 border border-slate-200 text-slate-800 font-bold rounded-xl p-2.5 focus:outline-none focus:border-emerald-600"
                        placeholder="0"
                      />
                    </div>

                    <div>
                      <label className="block text-slate-700 font-semibold mb-1">
                        PERFORMANCE BONUS (₹)
                      </label>
                      <input
                        type="number"
                        min="0"
                        step="1"
                        value={allowanceForm.performanceBonus}
                        onChange={(e) =>
                          setAllowanceForm({ ...allowanceForm, performanceBonus: parseFloat(e.target.value) || 0 })
                        }
                        className="w-full bg-slate-50 border border-slate-200 text-slate-800 font-bold rounded-xl p-2.5 focus:outline-none focus:border-emerald-600"
                        placeholder="0"
                      />
                    </div>

                    <div>
                      <label className="block text-slate-700 font-semibold mb-1">
                        SHIFT ALLOWANCE (₹)
                      </label>
                      <input
                        type="number"
                        min="0"
                        step="1"
                        value={allowanceForm.shiftAllowance}
                        onChange={(e) =>
                          setAllowanceForm({ ...allowanceForm, shiftAllowance: parseFloat(e.target.value) || 0 })
                        }
                        className="w-full bg-slate-50 border border-slate-200 text-slate-800 font-bold rounded-xl p-2.5 focus:outline-none focus:border-emerald-600"
                        placeholder="0"
                      />
                    </div>
                  </div>
                ) : (
                  <div className="space-y-4">
                    <p className="text-[11px] text-slate-600 leading-relaxed">
                      Enter user-wise reimbursement figures for <strong className="text-slate-900">{editAllowanceEmp.name}</strong> for <strong className="text-slate-900">{MONTHS[selMonth]} {selYear}</strong>. These figures will be printed directly on the monthly salary slip.
                    </p>
                    {REIMB_ITEMS.map((item) => {
                      const rVal = allowanceForm.reimbursements[item.key] || {
                        eligibility: 0,
                        billsSubmitted: 0,
                        amountPaid: 0,
                      };
                      return (
                        <div
                          key={item.key}
                          className="p-3 bg-slate-50 border border-slate-200 rounded-xl space-y-2"
                        >
                          <div className="font-bold text-amber-800 text-[11px] uppercase tracking-wide">
                            {item.label}
                          </div>
                          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                            <div>
                              <label className="block text-[10px] text-slate-500 font-medium mb-1">
                                ELIGIBILITY (₹)
                              </label>
                              <input
                                type="number"
                                min="0"
                                step="any"
                                value={rVal.eligibility}
                                onChange={(e) => {
                                  const val = parseFloat(e.target.value) || 0;
                                  setAllowanceForm({
                                    ...allowanceForm,
                                    reimbursements: {
                                      ...allowanceForm.reimbursements,
                                      [item.key]: { ...rVal, eligibility: val },
                                    },
                                  });
                                }}
                                className="w-full bg-white border border-slate-200 text-slate-800 font-bold rounded-lg p-2 text-xs focus:outline-none focus:border-emerald-600"
                                placeholder="0.00"
                              />
                            </div>
                            <div>
                              <label className="block text-[10px] text-slate-500 font-medium mb-1">
                                BILLS SUBMITTED (₹)
                              </label>
                              <input
                                type="number"
                                min="0"
                                step="any"
                                value={rVal.billsSubmitted}
                                onChange={(e) => {
                                  const val = parseFloat(e.target.value) || 0;
                                  setAllowanceForm({
                                    ...allowanceForm,
                                    reimbursements: {
                                      ...allowanceForm.reimbursements,
                                      [item.key]: { ...rVal, billsSubmitted: val },
                                    },
                                  });
                                }}
                                className="w-full bg-white border border-slate-200 text-slate-800 font-bold rounded-lg p-2 text-xs focus:outline-none focus:border-emerald-600"
                                placeholder="0.00"
                              />
                            </div>
                            <div>
                              <label className="block text-[10px] text-slate-500 font-medium mb-1">
                                AMOUNT PAID (₹)
                              </label>
                              <input
                                type="number"
                                min="0"
                                step="any"
                                value={rVal.amountPaid}
                                onChange={(e) => {
                                  const val = parseFloat(e.target.value) || 0;
                                  setAllowanceForm({
                                    ...allowanceForm,
                                    reimbursements: {
                                      ...allowanceForm.reimbursements,
                                      [item.key]: { ...rVal, amountPaid: val },
                                    },
                                  });
                                }}
                                className="w-full bg-white border border-slate-200 text-slate-800 font-bold rounded-lg p-2 text-xs focus:outline-none focus:border-emerald-600"
                                placeholder="0.00"
                              />
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>

              <div className="pt-4 border-t border-slate-100 flex justify-end gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => setEditAllowanceEmp(null)}
                  className="px-4 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-slate-300 font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex items-center gap-1.5 px-5 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold transition shadow-lg shadow-amber-500/20"
                >
                  <Check className="w-4 h-4" />
                  <span>Save Changes</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
      {/* Wisevarsha Salary Percentage Live View Modal */}
      {showWisevarshaModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs overflow-y-auto">
          <div className="bg-white rounded-2xl shadow-2xl border border-slate-200 max-w-2xl w-full p-6 space-y-5 animate-in fade-in zoom-in-95 duration-200">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div className="flex items-center gap-2 text-slate-900 font-extrabold text-base">
                <Sparkles className="w-5 h-5 text-emerald-600" />
                <span>Wisevarsha Live Salary Distribution Engine</span>
              </div>
              <button
                onClick={() => setShowWisevarshaModal(false)}
                className="p-1 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Input & Presets */}
            <div className="bg-slate-900 text-white p-4 rounded-xl space-y-3">
              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
                <div className="flex-1 w-full">
                  <label className="block text-xs font-bold text-emerald-300 mb-1">
                    Enter Gross Salary / Package (₹ / month)
                  </label>
                  <div className="relative">
                    <span className="absolute left-3 top-2.5 text-emerald-400 font-extrabold text-base">₹</span>
                    <input
                      type="number"
                      step="500"
                      value={calcSalary || ''}
                      onChange={(e) => setCalcSalary(Number(e.target.value))}
                      className="w-full text-base font-extrabold font-mono pl-7 pr-3 py-2 rounded-xl bg-white/10 border border-emerald-700 text-white focus:outline-none focus:ring-2 focus:ring-emerald-400"
                      placeholder="30000"
                    />
                  </div>
                </div>

                <div className="flex gap-1.5 flex-wrap self-end">
                  <button
                    onClick={() => setCalcSalary(30000)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-extrabold transition cursor-pointer ${
                      calcSalary === 30000 ? 'bg-emerald-500 text-slate-950 font-black' : 'bg-white/10 hover:bg-white/20 text-white'
                    }`}
                  >
                    30k / mo
                  </button>
                  <button
                    onClick={() => setCalcSalary(50000)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-extrabold transition cursor-pointer ${
                      calcSalary === 50000 ? 'bg-emerald-500 text-slate-950 font-black' : 'bg-white/10 hover:bg-white/20 text-white'
                    }`}
                  >
                    50k / mo
                  </button>
                  <button
                    onClick={() => setCalcSalary(75000)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-extrabold transition cursor-pointer ${
                      calcSalary === 75000 ? 'bg-emerald-500 text-slate-950 font-black' : 'bg-white/10 hover:bg-white/20 text-white'
                    }`}
                  >
                    75k / mo
                  </button>
                </div>
              </div>
            </div>

            {/* Percentage Sliders & Presets */}
            <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-extrabold text-slate-800 uppercase tracking-wider flex items-center gap-1">
                  <Sliders className="w-3.5 h-3.5 text-emerald-600" /> Percentage Split
                </span>
                <div className="flex gap-1">
                  <button
                    onClick={() => { setCalcBasicPct(50); setCalcHraPct(20); setCalcDaPct(0); setCalcSpecialPct(30); }}
                    className="px-2 py-0.5 bg-white hover:bg-slate-100 border border-slate-200 rounded text-[10px] font-bold text-slate-700 shadow-2xs cursor-pointer"
                  >
                    50/20/30
                  </button>
                  <button
                    onClick={() => { setCalcBasicPct(60); setCalcHraPct(20); setCalcDaPct(10); setCalcSpecialPct(10); }}
                    className="px-2 py-0.5 bg-white hover:bg-slate-100 border border-slate-200 rounded text-[10px] font-bold text-slate-700 shadow-2xs cursor-pointer"
                  >
                    60/20/10/10
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div className="bg-white p-2.5 rounded-lg border border-slate-200 shadow-2xs space-y-1">
                  <div className="flex justify-between text-[11px] font-bold text-slate-700">
                    <span>Basic</span>
                    <span className="text-emerald-700">{calcBasicPct}%</span>
                  </div>
                  <input
                    type="range" min="30" max="70" value={calcBasicPct}
                    onChange={(e) => setCalcBasicPct(Number(e.target.value))}
                    className="w-full accent-emerald-600 h-1.5 bg-slate-200 rounded cursor-pointer"
                  />
                  <span className="text-[10px] font-mono text-emerald-800 block font-extrabold text-right">
                    ₹{Math.round(calcSalary * (calcBasicPct / 100)).toLocaleString('en-IN')}
                  </span>
                </div>

                <div className="bg-white p-2.5 rounded-lg border border-slate-200 shadow-2xs space-y-1">
                  <div className="flex justify-between text-[11px] font-bold text-slate-700">
                    <span>HRA</span>
                    <span className="text-blue-700">{calcHraPct}%</span>
                  </div>
                  <input
                    type="range" min="0" max="50" value={calcHraPct}
                    onChange={(e) => setCalcHraPct(Number(e.target.value))}
                    className="w-full accent-blue-600 h-1.5 bg-slate-200 rounded cursor-pointer"
                  />
                  <span className="text-[10px] font-mono text-blue-800 block font-extrabold text-right">
                    ₹{Math.round(calcSalary * (calcHraPct / 100)).toLocaleString('en-IN')}
                  </span>
                </div>

                <div className="bg-white p-2.5 rounded-lg border border-slate-200 shadow-2xs space-y-1">
                  <div className="flex justify-between text-[11px] font-bold text-slate-700">
                    <span>DA</span>
                    <span className="text-amber-700">{calcDaPct}%</span>
                  </div>
                  <input
                    type="range" min="0" max="30" value={calcDaPct}
                    onChange={(e) => setCalcDaPct(Number(e.target.value))}
                    className="w-full accent-amber-600 h-1.5 bg-slate-200 rounded cursor-pointer"
                  />
                  <span className="text-[10px] font-mono text-amber-800 block font-extrabold text-right">
                    ₹{Math.round(calcSalary * (calcDaPct / 100)).toLocaleString('en-IN')}
                  </span>
                </div>

                <div className="bg-white p-2.5 rounded-lg border border-slate-200 shadow-2xs space-y-1">
                  <div className="flex justify-between text-[11px] font-bold text-slate-700">
                    <span>Special</span>
                    <span className="text-purple-700">{calcSpecialPct}%</span>
                  </div>
                  <input
                    type="range" min="0" max="50" value={calcSpecialPct}
                    onChange={(e) => setCalcSpecialPct(Number(e.target.value))}
                    className="w-full accent-purple-600 h-1.5 bg-slate-200 rounded cursor-pointer"
                  />
                  <span className="text-[10px] font-mono text-purple-800 block font-extrabold text-right">
                    ₹{Math.round(calcSalary * (calcSpecialPct / 100)).toLocaleString('en-IN')}
                  </span>
                </div>
              </div>

              {/* PF Mode Selection Option */}
              <div className="bg-white p-3 rounded-xl border border-slate-200 flex flex-col sm:flex-row items-center justify-between gap-2">
                <div>
                  <span className="text-xs font-bold text-slate-800 block">PF Calculation Mode</span>
                  <span className="text-[10px] text-slate-500">Choose between statutory percentage or fixed capped amount</span>
                </div>
                <div className="flex items-center gap-2 w-full sm:w-auto">
                  <button
                    onClick={() => setCalcPfOption('12_PERCENT')}
                    className={`flex-1 sm:flex-none px-3 py-1.5 rounded-lg text-xs font-bold transition-all border ${
                      calcPfOption === '12_PERCENT'
                        ? 'bg-emerald-700 text-white border-emerald-800 shadow-2xs'
                        : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                    }`}
                  >
                    12% of Basic
                  </button>
                  <button
                    onClick={() => setCalcPfOption('FIXED_1800')}
                    className={`flex-1 sm:flex-none px-3 py-1.5 rounded-lg text-xs font-bold transition-all border ${
                      calcPfOption === 'FIXED_1800'
                        ? 'bg-emerald-700 text-white border-emerald-800 shadow-2xs'
                        : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                    }`}
                  >
                    ₹1800 Fixed PF
                  </button>
                </div>
              </div>
            </div>

            {/* Live Distribution Summary Card */}
            {(() => {
              const bPay = Math.round(calcSalary * (calcBasicPct / 100));
              const hraPay = Math.round(calcSalary * (calcHraPct / 100));
              const daPay = Math.round(calcSalary * (calcDaPct / 100));
              const specPay = Math.round(calcSalary * (calcSpecialPct / 100));
              const pfVal = calcPfOption === 'FIXED_1800' ? 1800 : Math.round(bPay * 0.12);
              const esiVal = calcSalary <= 21000 ? Math.round(calcSalary * 0.0075) : 0;
              const ptVal = 200;
              const totalDed = pfVal + esiVal + ptVal;
              const netTakeHome = calcSalary - totalDed;

              return (
                <div className="bg-emerald-900 text-white p-4 rounded-xl space-y-3">
                  <div className="flex items-center justify-between border-b border-emerald-800 pb-2">
                    <span className="text-xs font-bold text-emerald-200">Wisevarsha Live Breakdown Result</span>
                    <span className="text-xs font-mono font-bold text-amber-300">Net: ₹{netTakeHome.toLocaleString('en-IN')} / mo</span>
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs font-mono">
                    <div className="bg-white/10 p-2 rounded-lg">
                      <span className="text-[10px] text-emerald-200 block font-sans">Basic Pay</span>
                      <span className="font-bold text-emerald-300">₹{bPay.toLocaleString('en-IN')}</span>
                    </div>
                    <div className="bg-white/10 p-2 rounded-lg">
                      <span className="text-[10px] text-emerald-200 block font-sans">HRA</span>
                      <span className="font-bold text-emerald-300">₹{hraPay.toLocaleString('en-IN')}</span>
                    </div>
                    <div className="bg-white/10 p-2 rounded-lg">
                      <span className="text-[10px] text-emerald-200 block font-sans">Special / DA</span>
                      <span className="font-bold text-emerald-300">₹{(specPay + daPay).toLocaleString('en-IN')}</span>
                    </div>
                    <div className="bg-rose-500/20 p-2 rounded-lg border border-rose-400/30">
                      <span className="text-[10px] text-rose-200 block font-sans">Deductions (PF+ESI+PT)</span>
                      <span className="font-bold text-rose-300">-₹{totalDed.toLocaleString('en-IN')}</span>
                    </div>
                  </div>
                </div>
              );
            })()}

            <div className="flex justify-end pt-2">
              <button
                onClick={() => setShowWisevarshaModal(false)}
                className="px-5 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold transition cursor-pointer"
              >
                Close Calculator
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

