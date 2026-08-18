import React, { useState } from 'react';
import { Employee, MonthlyAttendanceMap, LeaveLedgerItem, SalaryRules, CompanyInfo } from '../types';
import { exportCSV, exportFormCSV, toTitleCase, calcConfirmationDate } from '../utils/export';
import { calcSalary } from '../utils/salary';
import { runFFUnitTests } from '../utils/payroll.test';
import { 
  FileSpreadsheet, 
  Download, 
  Users, 
  Calendar, 
  DollarSign, 
  UserCheck, 
  CheckCircle, 
  Building, 
  ShieldCheck, 
  Layers,
  FileText,
  Search,
  Filter,
  Play,
  FolderArchive
} from 'lucide-react';

interface ReportsProps {
  employees: Employee[];
  attendanceMap: MonthlyAttendanceMap;
  ledgerMap: Record<string, LeaveLedgerItem>;
  rules: SalaryRules;
  company: CompanyInfo;
  selMonth: number;
  selYear: number;
}

export const Reports: React.FC<ReportsProps> = ({
  employees,
  attendanceMap,
  ledgerMap,
  rules,
  company,
  selMonth,
  selYear,
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [departmentFilter, setDepartmentFilter] = useState('all');
  const [testResults, setTestResults] = useState<{ passed: number; failed: number; logs: string[] } | null>(null);

  const monthName = new Date(selYear, selMonth, 1).toLocaleString('default', { month: 'long' });

  // Filtered employees list
  const filteredEmps = employees.filter(emp => {
    const matchesSearch = 
      emp.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (emp.empCode || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
      (emp.department || '').toLowerCase().includes(searchTerm.toLowerCase());
    const matchesDept = departmentFilter === 'all' || emp.department === departmentFilter;
    return matchesSearch && matchesDept;
  });

  const departments = Array.from(new Set(employees.map(e => e.department).filter(Boolean)));

  // Report 1: Employee Directory Master CSV
  const handleExportDirectoryCSV = () => {
    const data = filteredEmps.map(emp => {
      const probM = emp.probationPeriod !== undefined ? Number(emp.probationPeriod) : 6;
      return {
        'Emp Code': emp.empCode || emp.id,
        'Full Name': toTitleCase(emp.name),
        'Department': toTitleCase(emp.department),
        'Designation': toTitleCase(emp.designation),
        'Status': emp.status || 'active',
        'Employment Stage': emp.employmentStatus || 'Onboarded',
        'Joining Date': emp.joiningDate || '—',
        'Probation Period': `${probM} Months`,
        'Confirmation Date': emp.confirmationDate || calcConfirmationDate(emp.joiningDate, probM),
        'Official Email': emp.email || '—',
        'Phone': emp.phone || '—',
        'Location': toTitleCase(emp.location || '—'),
        'Monthly CTC': `₹${Math.round(Number(emp.ctc || 0) / 12).toLocaleString('en-IN')}`,
        'Annual CTC': `₹${Number(emp.ctc || 0).toLocaleString('en-IN')}`,
        'Bank Name': toTitleCase(emp.bankName || '—'),
        'Account Number': emp.bankAccount || '—',
        'IFSC': emp.ifsc || '—',
        'PAN': emp.pan || '—',
        'UAN': emp.uan || '—',
      };
    });
    exportCSV(data, `Employee_Master_Directory_${selYear}_${selMonth + 1}.csv`);
  };

  // Report 2: Monthly Attendance & Leave Ledger CSV
  const handleExportAttendanceCSV = () => {
    const periodKey = `${selYear}-${selMonth}`;
    const monthlyAtt = attendanceMap[periodKey] || {};

    const data = filteredEmps.map(emp => {
      const att = monthlyAtt[emp.id] || { present: 0, sl: 0, cl: 0, el: 0, lop: 0, wfh: 0, lopAmt: 0 };
      const ledger = ledgerMap[emp.id] || { elBal: 0, clBal: 0, slBal: 0, eligibility: 'Eligible' };
      return {
        'Emp Code': emp.empCode || emp.id,
        'Full Name': toTitleCase(emp.name),
        'Department': toTitleCase(emp.department),
        'Month Year': `${monthName} ${selYear}`,
        'Days Present': att.present || 0,
        'WFH Days': att.wfh || 0,
        'Sick Leave (SL)': att.sl || 0,
        'Casual Leave (CL)': att.cl || 0,
        'Earned Leave (EL)': att.el || 0,
        'Loss of Pay (LOP)': att.lop || 0,
        'EL Balance': ledger.elBal || 0,
        'CL Balance': ledger.clBal || 0,
        'SL Balance': ledger.slBal || 0,
        'Leave Eligibility': ledger.eligibility || 'Eligible',
      };
    });
    exportCSV(data, `Attendance_Leave_Ledger_${monthName}_${selYear}.csv`);
  };

  // Report 3: Monthly Payroll & Salary Register CSV
  const handleExportPayrollCSV = () => {
    const periodKey = `${selYear}-${selMonth}`;
    const monthlyAtt = attendanceMap[periodKey] || {};

    const data = filteredEmps.map(emp => {
      const att = monthlyAtt[emp.id] || { present: 0, sl: 0, cl: 0, el: 0, lop: 0, wfh: 0, lopAmt: 0 };
      const sal = calcSalary(emp, att, rules, selMonth, selYear);
      return {
        'Emp Code': emp.empCode || emp.id,
        'Full Name': toTitleCase(emp.name),
        'Department': toTitleCase(emp.department),
        'Designation': toTitleCase(emp.designation),
        'Monthly Gross CTC': Math.round(Number(emp.ctc || 0) / 12),
        'Gross Earned': sal.ge,
        'Basic Salary': sal.bA,
        'HRA': sal.hA,
        'DA': sal.dA,
        'Special Allowance': sal.sA,
        'PF Deduction': sal.pf,
        'ESI Deduction': sal.esi,
        'Professional Tax': sal.pt,
        'LOP Deduction': sal.lopAmt,
        'Total Deductions': sal.td,
        'Net Salary Payable': sal.net,
        'Bank Name': toTitleCase(emp.bankName || '—'),
        'Account Number': emp.bankAccount || '—',
        'IFSC Code': emp.ifsc || '—',
      };
    });
    exportCSV(data, `Payroll_Register_${monthName}_${selYear}.csv`);
  };

  // Report 4: Onboarding & Probation Lifecycle Report
  const handleExportProbationCSV = () => {
    const data = filteredEmps.map(emp => {
      const probM = emp.probationPeriod !== undefined ? Number(emp.probationPeriod) : 6;
      return {
        'Emp Code': emp.empCode || emp.id,
        'Full Name': toTitleCase(emp.name),
        'Department': toTitleCase(emp.department),
        'Joining Date': emp.joiningDate || '—',
        'Probation Period': `${probM} Months (Norm)`,
        'Auto Confirmation Date': emp.confirmationDate || calcConfirmationDate(emp.joiningDate, probM),
        'Current Stage': emp.employmentStatus || 'Onboarded',
        'Lifecycle Stage': emp.lifecycleStage || (emp.employmentStatus === 'Confirmed' ? 'Active' : 'Probation'),
        'Reporting Manager': toTitleCase(emp.manager || 'Jaiveer Poonia'),
      };
    });
    exportCSV(data, `Onboarding_Probation_Report_${selYear}.csv`);
  };

  // Report 5: Full & Final (F&F) Settlement Report
  const handleExportFnFCSV = () => {
    const exitingEmps = filteredEmps.filter(e => 
      e.employmentStatus === 'Resigned' || 
      e.employmentStatus === 'Notice Period' || 
      e.employmentStatus === 'Full & Final' || 
      e.fnfStatus
    );

    const list = exitingEmps.length > 0 ? exitingEmps : filteredEmps;

    const data = list.map(emp => {
      return {
        'Emp Code': emp.empCode || emp.id,
        'Full Name': toTitleCase(emp.name),
        'Department': toTitleCase(emp.department),
        'Status': emp.employmentStatus || 'Active',
        'Resignation Date': emp.resignationDate || '—',
        'Last Working Day (LWD)': emp.lastWorkingDay || '—',
        'F&F Settlement Date': emp.fnfDate || '—',
        'F&F Settlement Status': emp.fnfStatus || 'Pending',
        'F&F Remarks / Notes': emp.fnfNotes || '—',
      };
    });
    exportCSV(data, `Full_And_Final_Settlement_Report.csv`);
  };

  // Report 6: Archived Records & Inactive Staff Register
  const handleExportArchiveCSV = () => {
    const archivedEmps = filteredEmps.filter(e => e.status === 'inactive' || Boolean(e.isArchived));
    const list = archivedEmps.length > 0 ? archivedEmps : filteredEmps;

    const data = list.map(emp => {
      return {
        'Emp Code': emp.empCode || emp.id,
        'Full Name': toTitleCase(emp.name),
        'Department': toTitleCase(emp.department),
        'Designation': toTitleCase(emp.designation),
        'Status': 'Archived / Inactive',
        'Archived Date': emp.archivedAt || '—',
        'Joining Date': emp.joiningDate || '—',
        'Official Email': emp.email || '—',
        'Phone': emp.phone || '—',
        'Monthly CTC': Math.round(Number(emp.ctc || 0) / 12),
        'Bank Name': toTitleCase(emp.bankName || '—'),
        'Account Number': emp.bankAccount || '—',
      };
    });
    exportCSV(data, `Archived_Employees_Vault_Report.csv`);
  };

  // Run Payroll F&F Diagnostic Tests
  const handleRunTests = () => {
    const res = runFFUnitTests();
    setTestResults(res);
  };

  return (
    <div className="p-4 sm:p-6 space-[#2d1b] space-y-6 max-w-7xl mx-auto">
      {/* Header Banner */}
      <div className="bg-gradient-to-r from-[#012d21] via-[#024431] to-[#01251b] rounded-2xl p-6 text-white shadow-lg border border-emerald-900/40 relative overflow-hidden">
        <div className="absolute top-0 right-0 w-80 h-80 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 text-emerald-300 text-xs font-bold uppercase tracking-widest mb-1">
              <FileText className="w-4 h-4 text-[#f3ca65]" />
              Centralized HR Reports Hub
            </div>
            <h1 className="text-xl sm:text-2xl font-extrabold text-white tracking-tight">
              Reports & Audit Analytics
            </h1>
            <p className="text-xs text-emerald-200/90 mt-1 max-w-2xl">
              Download complete CSV and PDF exports for Employee Master Records, Monthly Payroll Registers, Attendance & Leave Ledgers, Probation Lifecycles, and Statutory Compliance.
            </p>
          </div>

          <div className="flex items-center gap-3 bg-white/10 backdrop-blur-md p-3 rounded-xl border border-white/10">
            <Calendar className="w-5 h-5 text-[#f3ca65]" />
            <div>
              <p className="text-[10px] text-emerald-200 uppercase font-semibold">Active Report Cycle</p>
              <p className="text-xs font-bold text-white">{monthName} {selYear}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Filter Bar */}
      <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs flex flex-col sm:flex-row items-center justify-between gap-3">
        <div className="flex flex-col sm:flex-row items-center gap-3 w-full sm:w-auto flex-1">
          <div className="relative w-full sm:w-72">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search by name, code, dept..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full text-xs pl-9 pr-3 py-2 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-500 font-medium"
            />
          </div>

          <div className="flex items-center gap-2 w-full sm:w-auto">
            <Filter className="w-4 h-4 text-slate-400 shrink-0" />
            <select
              value={departmentFilter}
              onChange={(e) => setDepartmentFilter(e.target.value)}
              className="w-full sm:w-48 text-xs p-2 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-500 bg-white font-medium"
            >
              <option value="all">All Departments ({employees.length})</option>
              {departments.map((dept) => (
                <option key={dept} value={dept}>{toTitleCase(String(dept))}</option>
              ))}
            </select>
          </div>
        </div>

        <div className="text-xs font-semibold text-slate-500 whitespace-nowrap">
          Showing <span className="text-emerald-700 font-bold">{filteredEmps.length}</span> Employees
        </div>
      </div>

      {/* Reports Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {/* Card 1: Employee Directory */}
        <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-xs hover:shadow-md transition flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-3">
              <div className="p-3 rounded-xl bg-emerald-50 text-emerald-800 border border-emerald-100">
                <Users className="w-6 h-6" />
              </div>
              <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-800 bg-emerald-100 px-2.5 py-1 rounded-full">
                Master Data
              </span>
            </div>
            <h3 className="font-bold text-slate-900 text-sm">Employee Directory Master Report</h3>
            <p className="text-xs text-slate-500 mt-1">
              Complete master database including DOJ, Probation, Auto Confirmation Date, Bank details, and Contact Info.
            </p>
          </div>

          <button
            onClick={handleExportDirectoryCSV}
            className="mt-5 w-full py-2.5 px-4 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-bold transition flex items-center justify-center gap-2 cursor-pointer shadow-xs"
          >
            <Download className="w-4 h-4" />
            <span>Download Master Directory (CSV)</span>
          </button>
        </div>

        {/* Card 2: Attendance & Leave Ledger */}
        <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-xs hover:shadow-md transition flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-3">
              <div className="p-3 rounded-xl bg-blue-50 text-blue-800 border border-blue-100">
                <Calendar className="w-6 h-6" />
              </div>
              <span className="text-[10px] font-bold uppercase tracking-wider text-blue-800 bg-blue-100 px-2.5 py-1 rounded-full">
                Monthly Cycle
              </span>
            </div>
            <h3 className="font-bold text-slate-900 text-sm">Attendance & Leave Ledger Report</h3>
            <p className="text-xs text-slate-500 mt-1">
              Breakdown of Present days, LOP, Sick Leave, Casual Leave, WFH, and EL accrued balances for {monthName} {selYear}.
            </p>
          </div>

          <button
            onClick={handleExportAttendanceCSV}
            className="mt-5 w-full py-2.5 px-4 rounded-xl bg-slate-800 hover:bg-slate-900 text-white text-xs font-bold transition flex items-center justify-center gap-2 cursor-pointer shadow-xs"
          >
            <Download className="w-4 h-4 text-emerald-400" />
            <span>Download Attendance Ledger (CSV)</span>
          </button>
        </div>

        {/* Card 3: Salary & Payroll Register */}
        <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-xs hover:shadow-md transition flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-3">
              <div className="p-3 rounded-xl bg-emerald-50 text-emerald-800 border border-emerald-100">
                <DollarSign className="w-6 h-6" />
              </div>
              <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-800 bg-emerald-100 px-2.5 py-1 rounded-full">
                Payroll Register
              </span>
            </div>
            <h3 className="font-bold text-slate-900 text-sm">Monthly Payroll & Salary Register</h3>
            <p className="text-xs text-slate-500 mt-1">
              Detailed salary breakup including Gross CTC, Basic, HRA, PF, ESI, PT, LOP deductions, and Net Payables.
            </p>
          </div>

          <button
            onClick={handleExportPayrollCSV}
            className="mt-5 w-full py-2.5 px-4 rounded-xl bg-emerald-800 hover:bg-emerald-900 text-white text-xs font-bold transition flex items-center justify-center gap-2 cursor-pointer shadow-xs"
          >
            <Download className="w-4 h-4" />
            <span>Download Payroll Register (CSV)</span>
          </button>
        </div>

        {/* Card 4: Onboarding & Probation Tracker */}
        <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-xs hover:shadow-md transition flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-3">
              <div className="p-3 rounded-xl bg-amber-50 text-amber-800 border border-amber-100">
                <UserCheck className="w-6 h-6" />
              </div>
              <span className="text-[10px] font-bold uppercase tracking-wider text-amber-800 bg-amber-100 px-2.5 py-1 rounded-full">
                Probation Norms
              </span>
            </div>
            <h3 className="font-bold text-slate-900 text-sm">Onboarding & Probation Status Report</h3>
            <p className="text-xs text-slate-500 mt-1">
              Tracks probation durations (6M company norm), calculated confirmation dates, reporting managers, and lifecycle stages.
            </p>
          </div>

          <button
            onClick={handleExportProbationCSV}
            className="mt-5 w-full py-2.5 px-4 rounded-xl bg-amber-700 hover:bg-amber-800 text-white text-xs font-bold transition flex items-center justify-center gap-2 cursor-pointer shadow-xs"
          >
            <Download className="w-4 h-4" />
            <span>Download Probation Report (CSV)</span>
          </button>
        </div>

        {/* Card 5: Full & Final (F&F) Settlement Report */}
        <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-xs hover:shadow-md transition flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-3">
              <div className="p-3 rounded-xl bg-purple-50 text-purple-800 border border-purple-100">
                <Layers className="w-6 h-6" />
              </div>
              <span className="text-[10px] font-bold uppercase tracking-wider text-purple-800 bg-purple-100 px-2.5 py-1 rounded-full">
                Exit & Clearance
              </span>
            </div>
            <h3 className="font-bold text-slate-900 text-sm">Full & Final (F&F) Settlement Register</h3>
            <p className="text-xs text-slate-500 mt-1">
              Exit register showing resignation dates, last working days (LWD), settlement statuses, and clearance notes.
            </p>
          </div>

          <button
            onClick={handleExportFnFCSV}
            className="mt-5 w-full py-2.5 px-4 rounded-xl bg-purple-800 hover:bg-purple-900 text-white text-xs font-bold transition flex items-center justify-center gap-2 cursor-pointer shadow-xs"
          >
            <Download className="w-4 h-4" />
            <span>Download F&F Settlement Report (CSV)</span>
          </button>
        </div>

        {/* Card 6: Archived Employees Vault Report */}
        <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-xs hover:shadow-md transition flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-3">
              <div className="p-3 rounded-xl bg-amber-50 text-amber-800 border border-amber-100">
                <FolderArchive className="w-6 h-6" />
              </div>
              <span className="text-[10px] font-bold uppercase tracking-wider text-amber-800 bg-amber-100 px-2.5 py-1 rounded-full">
                Historical Vault
              </span>
            </div>
            <h3 className="font-bold text-slate-900 text-sm">Archived Employees & Historical Records</h3>
            <p className="text-xs text-slate-500 mt-1">
              Download complete master backup of all archived and separated employee profiles preserved in the vault.
            </p>
          </div>

          <button
            onClick={handleExportArchiveCSV}
            className="mt-5 w-full py-2.5 px-4 rounded-xl bg-amber-700 hover:bg-amber-800 text-white text-xs font-bold transition flex items-center justify-center gap-2 cursor-pointer shadow-xs"
          >
            <Download className="w-4 h-4" />
            <span>Download Archive Vault Report (CSV)</span>
          </button>
        </div>

        {/* Card 7: F&F Engine Diagnostic Unit Tests */}
        <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-xs hover:shadow-md transition flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-3">
              <div className="p-3 rounded-xl bg-emerald-50 text-emerald-800 border border-emerald-100">
                <ShieldCheck className="w-6 h-6" />
              </div>
              <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-800 bg-emerald-100 px-2.5 py-1 rounded-full">
                Engine Audit
              </span>
            </div>
            <h3 className="font-bold text-slate-900 text-sm">Payroll F&F Engine Unit Tests</h3>
            <p className="text-xs text-slate-500 mt-1">
              Verify accuracy of Gratuity, Notice Shortfall, Leave Encashment, and Recoverable vs Payable calculation logic.
            </p>
          </div>

          <button
            onClick={handleRunTests}
            className="mt-5 w-full py-2.5 px-4 rounded-xl bg-slate-900 hover:bg-black text-white text-xs font-bold transition flex items-center justify-center gap-2 cursor-pointer shadow-xs"
          >
            <Play className="w-4 h-4 text-emerald-400 fill-emerald-400" />
            <span>Run F&F Engine Diagnostics</span>
          </button>
        </div>
      </div>

      {/* Test Results Section if run */}
      {testResults && (
        <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-xs space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="font-bold text-slate-900 text-sm flex items-center gap-2">
              <CheckCircle className="w-4 h-4 text-emerald-600" />
              Payroll F&F Engine Diagnostic Results
            </h3>
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold text-emerald-700 bg-emerald-100 px-3 py-1 rounded-full">
                Passed: {testResults.passed}
              </span>
              {testResults.failed > 0 && (
                <span className="text-xs font-bold text-rose-700 bg-rose-100 px-3 py-1 rounded-full">
                  Failed: {testResults.failed}
                </span>
              )}
            </div>
          </div>

          <div className="bg-slate-900 text-emerald-300 p-4 rounded-xl font-mono text-xs space-y-1.5 max-h-60 overflow-y-auto">
            {testResults.logs.map((log, idx) => (
              <div key={idx}>{log}</div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
