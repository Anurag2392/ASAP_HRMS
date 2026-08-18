import React, { useState } from 'react';
import { extractColorFromImage } from '../utils/colorExtractor';
import { 
  DepartmentItem, 
  DesignationItem, 
  BranchItem, 
  SalaryRules, 
  CompanyInfo, 
  Employee,
  Candidate,
  ComplianceRule
} from '../types';
import { 
  Building2, 
  Network, 
  Briefcase, 
  MapPin, 
  Calculator, 
  Palmtree, 
  CalendarDays, 
  Save, 
  Plus, 
  Edit3, 
  Trash2, 
  Check, 
  Users, 
  ShieldCheck, 
  Clock, 
  DollarSign, 
  Layers, 
  AlertCircle,
  Sparkles,
  Archive,
  ArchiveRestore,
  FolderArchive,
  Search,
  RefreshCw,
  FileText,
  Sliders,
  CheckCircle2,
  Info,
  Upload,
  X,
  Image as ImageIcon
} from 'lucide-react';
import { runPayrollUnitTests } from '../utils/payroll';

interface OrganizationProps {
  initialTab?: 'departments' | 'designations' | 'branches' | 'settings' | 'archive';
  departments: DepartmentItem[];
  setDepartments: React.Dispatch<React.SetStateAction<DepartmentItem[]>>;
  designations: DesignationItem[];
  setDesignations: React.Dispatch<React.SetStateAction<DesignationItem[]>>;
  branches: BranchItem[];
  setBranches: React.Dispatch<React.SetStateAction<BranchItem[]>>;
  company: CompanyInfo;
  setCompany: React.Dispatch<React.SetStateAction<CompanyInfo>>;
  rules: SalaryRules;
  setRules: React.Dispatch<React.SetStateAction<SalaryRules>>;
  employees: Employee[];
  setEmployees?: React.Dispatch<React.SetStateAction<Employee[]>>;
  onSaveEmployee?: (empData: Partial<Employee>, id?: string) => void;
  candidates?: Candidate[];
  setCandidates?: React.Dispatch<React.SetStateAction<Candidate[]>>;
  onDeleteAllEmployees?: () => void;
  onResetSoftware?: (mode?: 'empty' | 'seed') => void;
}

export const Organization: React.FC<OrganizationProps> = ({
  initialTab = 'departments',
  departments,
  setDepartments,
  designations,
  setDesignations,
  branches,
  setBranches,
  company,
  setCompany,
  rules,
  setRules,
  employees,
  setEmployees,
  onSaveEmployee,
  candidates = [],
  setCandidates,
  onDeleteAllEmployees,
  onResetSoftware
}) => {
  const [activeTab, setActiveTab] = useState<'departments' | 'designations' | 'branches' | 'settings' | 'archive'>(initialTab);
  const [savedBanner, setSavedBanner] = useState<string | null>(null);

  // Delete & System Reset Control State
  const [selectedEmpToDelete, setSelectedEmpToDelete] = useState('');
  const [isDeleteAllModalOpen, setIsDeleteAllModalOpen] = useState(false);
  const [deleteAllConfirmInput, setDeleteAllConfirmInput] = useState('');
  const [isResetSoftwareModalOpen, setIsResetSoftwareModalOpen] = useState(false);
  const [resetSoftwareConfirmInput, setResetSoftwareConfirmInput] = useState('');

  const handleDeleteSingleEmployee = () => {
    if (!selectedEmpToDelete) return;
    const target = employees.find(e => e.id === selectedEmpToDelete);
    if (!target) return;

    if (setEmployees) {
      setEmployees(prev => prev.filter(e => e.id !== selectedEmpToDelete));
    }
    triggerToast(`Permanently deleted employee record for ${target.name}.`);
    setSelectedEmpToDelete('');
  };

  const handleConfirmDeleteAllEmployees = () => {
    if (deleteAllConfirmInput.trim().toUpperCase() !== 'DELETE ALL') {
      triggerToast('⚠️ Please type "DELETE ALL" exactly to confirm.');
      return;
    }

    if (onDeleteAllEmployees) {
      onDeleteAllEmployees();
    } else if (setEmployees) {
      setEmployees([]);
    }

    setIsDeleteAllModalOpen(false);
    setDeleteAllConfirmInput('');
    triggerToast('🚨 All employee records have been deleted! Employee database reset to 0 staff.');
  };

  const handleConfirmResetSoftware = () => {
    if (resetSoftwareConfirmInput.trim().toUpperCase() !== 'RESET') {
      triggerToast('⚠️ Please type "RESET" exactly to confirm system reset.');
      return;
    }

    if (onResetSoftware) {
      onResetSoftware('empty');
    }

    setIsResetSoftwareModalOpen(false);
    setResetSoftwareConfirmInput('');
    triggerToast('⚡ Software System Reset Complete! All employees, candidates, and operational ledgers wiped. Software is ready like brand new.');
  };

  const handleRestoreFactoryData = () => {
    if (onResetSoftware) {
      onResetSoftware('seed');
    }
    triggerToast('🔄 Restored default factory demo seed data successfully!');
  };

  // Department Modal State
  const [isDeptModalOpen, setIsDeptModalOpen] = useState(false);
  const [editingDept, setEditingDept] = useState<DepartmentItem | null>(null);
  const [deptForm, setDeptForm] = useState({ name: '', code: '', headName: '', headEmail: '', budget: 500000, description: '' });

  // Designation Modal State
  const [isDesgModalOpen, setIsDesgModalOpen] = useState(false);
  const [editingDesg, setEditingDesg] = useState<DesignationItem | null>(null);
  const [desgForm, setDesgForm] = useState({ title: '', department: 'Production', level: 'L2', minCtc: 25000, maxCtc: 60000, description: '' });

  // Branch Modal State
  const [isBranchModalOpen, setIsBranchModalOpen] = useState(false);
  const [editingBranch, setEditingBranch] = useState<BranchItem | null>(null);
  const [branchForm, setBranchForm] = useState({ name: '', city: '', state: 'Uttarakhand', address: '', phone: '', isHeadquarters: false, workDaysPerWeek: 6, startTime: '09:30', endTime: '18:30' });

  // Global Settings Form State
  const [companyForm, setCompanyForm] = useState<CompanyInfo>({ ...company });
  const [isDraggingLogo, setIsDraggingLogo] = useState(false);

  const handleLogoFile = (file: File) => {
    if (file && file.type.startsWith('image/')) {
      const reader = new FileReader();
      reader.onload = (evt) => {
        if (evt.target?.result) {
          const logoDataUrl = evt.target.result as string;
          setCompanyForm((prev) => ({ ...prev, logoUrl: logoDataUrl }));
          extractColorFromImage(logoDataUrl).then((colors) => {
            setCompanyForm((prev) => ({
              ...prev,
              primaryColor: colors.primaryColor,
              accentColor: colors.accentColor
            }));
          });
        }
      };
      reader.readAsDataURL(file);
    }
  };

  const handleExtractLogoColors = (logoUrl: string) => {
    if (!logoUrl) return;
    extractColorFromImage(logoUrl).then((colors) => {
      setCompanyForm((prev) => ({
        ...prev,
        primaryColor: colors.primaryColor,
        accentColor: colors.accentColor
      }));
    });
  };
  const [rulesForm, setRulesForm] = useState<SalaryRules>({
    ...rules,
    noticePeriodDays: rules.noticePeriodDays ?? 60,
    gratuityPercent: rules.gratuityPercent ?? 4.81,
    gratuityEligibleTenureYears: rules.gratuityEligibleTenureYears ?? 5,
    configurableDayBasis: rules.configurableDayBasis ?? 30,
    confirmationDaysRequired: rules.confirmationDaysRequired ?? 180,
  });

  // Archive Filter State
  const [archiveSearch, setArchiveSearch] = useState('');
  const [archiveType, setArchiveType] = useState<'all' | 'employee' | 'candidate'>('all');
  const [selectedActiveEmpToArchive, setSelectedActiveEmpToArchive] = useState<string>('');

  // Payroll Unit Test State
  const [testResults, setTestResults] = useState<ReturnType<typeof runPayrollUnitTests> | null>(null);

  const triggerToast = (msg: string) => {
    setSavedBanner(msg);
    setTimeout(() => setSavedBanner(null), 4000);
  };

  // Run payroll tests
  const handleRunPayrollTests = () => {
    const results = runPayrollUnitTests();
    setTestResults(results);
    if (results.allPassed) {
      triggerToast('✅ All Payroll & F&F Unit Tests Passed Successfully! Statutory engine verified.');
    } else {
      triggerToast('⚠️ Unit tests completed with some failures. Check test log output.');
    }
  };

  // Department Handlers
  const handleOpenDeptModal = (dept?: DepartmentItem) => {
    if (dept) {
      setEditingDept(dept);
      setDeptForm({
        name: dept.name,
        code: dept.code,
        headName: dept.headName || '',
        headEmail: dept.headEmail || '',
        budget: dept.budget || 500000,
        description: dept.description || ''
      });
    } else {
      setEditingDept(null);
      setDeptForm({ name: '', code: `DEP-${Math.floor(100 + Math.random() * 900)}`, headName: '', headEmail: '', budget: 500000, description: '' });
    }
    setIsDeptModalOpen(true);
  };

  const handleSaveDept = (e: React.FormEvent) => {
    e.preventDefault();
    if (!deptForm.name.trim()) return;

    if (editingDept) {
      setDepartments(prev => prev.map(d => d.id === editingDept.id ? { ...d, ...deptForm } : d));
      triggerToast(`Department "${deptForm.name}" updated successfully across system!`);
    } else {
      const newDept: DepartmentItem = {
        id: `dept_${Date.now()}`,
        name: deptForm.name.trim(),
        code: deptForm.code || `DEP-${Math.floor(100 + Math.random() * 900)}`,
        headName: deptForm.headName,
        headEmail: deptForm.headEmail,
        budget: Number(deptForm.budget),
        description: deptForm.description,
        employeeCount: 0
      };
      setDepartments(prev => [...prev, newDept]);
      triggerToast(`New Department "${deptForm.name}" created! Available across all HR modules.`);
    }
    setIsDeptModalOpen(false);
  };

  const handleDeleteDept = (id: string, name: string) => {
    setDepartments(prev => prev.filter(d => d.id !== id));
    triggerToast(`Department "${name}" removed.`);
  };

  // Designation Handlers
  const handleOpenDesgModal = (desg?: DesignationItem) => {
    if (desg) {
      setEditingDesg(desg);
      setDesgForm({
        title: desg.title,
        department: desg.department,
        level: desg.level,
        minCtc: desg.minCtc || 20000,
        maxCtc: desg.maxCtc || 50000,
        description: desg.description || ''
      });
    } else {
      setEditingDesg(null);
      setDesgForm({ title: '', department: departments[0]?.name || 'Production', level: 'L2', minCtc: 25000, maxCtc: 60000, description: '' });
    }
    setIsDesgModalOpen(true);
  };

  const handleSaveDesg = (e: React.FormEvent) => {
    e.preventDefault();
    if (!desgForm.title.trim()) return;

    if (editingDesg) {
      setDesignations(prev => prev.map(d => d.id === editingDesg.id ? { ...d, ...desgForm } : d));
      triggerToast(`Designation "${desgForm.title}" updated.`);
    } else {
      const newDesg: DesignationItem = {
        id: `desg_${Date.now()}`,
        title: desgForm.title.trim(),
        department: desgForm.department,
        level: desgForm.level,
        minCtc: Number(desgForm.minCtc),
        maxCtc: Number(desgForm.maxCtc),
        description: desgForm.description
      };
      setDesignations(prev => [...prev, newDesg]);
      triggerToast(`Designation "${desgForm.title}" created successfully!`);
    }
    setIsDesgModalOpen(false);
  };

  const handleDeleteDesg = (id: string, title: string) => {
    setDesignations(prev => prev.filter(d => d.id !== id));
    triggerToast(`Designation "${title}" removed.`);
  };

  // Branch Handlers
  const handleOpenBranchModal = (branch?: BranchItem) => {
    if (branch) {
      setEditingBranch(branch);
      setBranchForm({
        name: branch.name,
        city: branch.city,
        state: branch.state,
        address: branch.address,
        phone: branch.phone || '',
        isHeadquarters: Boolean(branch.isHeadquarters),
        workDaysPerWeek: branch.workDaysPerWeek || 6,
        startTime: branch.startTime || '09:30',
        endTime: branch.endTime || '18:30'
      });
    } else {
      setEditingBranch(null);
      setBranchForm({ name: '', city: '', state: 'Uttarakhand', address: '', phone: '', isHeadquarters: false, workDaysPerWeek: 6, startTime: '09:30', endTime: '18:30' });
    }
    setIsBranchModalOpen(true);
  };

  const handleSaveBranch = (e: React.FormEvent) => {
    e.preventDefault();
    if (!branchForm.name.trim()) return;

    if (editingBranch) {
      setBranches(prev => prev.map(b => b.id === editingBranch.id ? { ...b, ...branchForm } : b));
      triggerToast(`Branch "${branchForm.name}" updated!`);
    } else {
      const newBranch: BranchItem = {
        id: `branch_${Date.now()}`,
        name: branchForm.name.trim(),
        city: branchForm.city,
        state: branchForm.state,
        address: branchForm.address,
        phone: branchForm.phone,
        isHeadquarters: branchForm.isHeadquarters,
        workDaysPerWeek: Number(branchForm.workDaysPerWeek),
        startTime: branchForm.startTime,
        endTime: branchForm.endTime
      };
      setBranches(prev => [...prev, newBranch]);
      triggerToast(`Branch "${branchForm.name}" added to Organization Directory.`);
    }
    setIsBranchModalOpen(false);
  };

  const handleDeleteBranch = (id: string, name: string) => {
    setBranches(prev => prev.filter(b => b.id !== id));
    triggerToast(`Branch "${name}" removed.`);
  };

  // Global Settings Save Handler
  const handleSaveAllGlobalSettings = (e: React.FormEvent) => {
    e.preventDefault();
    setCompany(companyForm);
    setRules(rulesForm);
    triggerToast('⚡ Global Organization Admin Rules Saved! All Salary, Leave, Attendance, and Statutory calculations updated system-wide.');
  };

  // Archive Handlers
  const archivedEmployees = employees.filter(e => e.isArchived || e.status === 'inactive');
  const activeEmployees = employees.filter(e => !e.isArchived && e.status === 'active');
  const archivedCandidatesList = candidates.filter(c => c.isArchived || c.status === 'Archived');

  const handleArchiveSelectedEmp = () => {
    if (!selectedActiveEmpToArchive) return;
    const target = employees.find(e => e.id === selectedActiveEmpToArchive);
    if (!target) return;

    if (onSaveEmployee) {
      const todayStr = new Date().toISOString().split('T')[0];
      onSaveEmployee({
        ...target,
        status: 'inactive',
        isArchived: true,
        archivedAt: todayStr,
      }, target.id);
      triggerToast(`Archived ${target.name} (${target.empCode || target.id}) into Organization Vault. Hidden from operational views.`);
      setSelectedActiveEmpToArchive('');
    }
  };

  const handleUnarchiveEmp = (emp: Employee) => {
    if (onSaveEmployee) {
      onSaveEmployee({
        ...emp,
        status: 'active',
        isArchived: false,
      }, emp.id);
      triggerToast(`Restored ${emp.name} to Active Staff Directory!`);
    }
  };

  const handleUnarchiveCandidate = (candidate: Candidate) => {
    if (setCandidates) {
      setCandidates(prev => prev.map(c => c.id === candidate.id ? { ...c, isArchived: false, status: 'Applied' } : c));
      triggerToast(`Restored Candidate "${candidate.name}" to Active Hiring Pipeline!`);
    }
  };

  // Compliance rules default list
  const complianceRulesList: ComplianceRule[] = rulesForm.complianceRules || [
    {
      id: 'COMP-PF-2026',
      ruleType: 'PF',
      state: 'All India',
      effectiveFrom: '2026-04-01',
      rate: rulesForm.pfPct || 12,
      threshold: 15000,
      calculationBasis: 'Basic Salary <= ₹15,000 statutory cap',
      version: 2.1,
      source: 'EPFO Statutory Guidelines'
    },
    {
      id: 'COMP-ESI-2026',
      ruleType: 'ESI',
      state: 'All India',
      effectiveFrom: '2026-04-01',
      rate: rulesForm.esiPct || 0.75,
      threshold: rulesForm.esiLimit || 21000,
      calculationBasis: 'Gross Salary <= ₹21,000 threshold',
      version: 1.8,
      source: 'ESIC Notification'
    },
    {
      id: 'COMP-GRAT-2026',
      ruleType: 'GRATUITY',
      state: 'All India',
      effectiveFrom: '2026-01-01',
      rate: rulesForm.gratuityPercent || 4.81,
      threshold: 5,
      calculationBasis: '(15/26) * Basic for tenure >= 5 years',
      version: 3.0,
      source: 'Payment of Gratuity Act'
    },
    {
      id: 'COMP-PT-2026',
      ruleType: 'PT',
      state: 'Uttarakhand / Maharashtra / KA',
      effectiveFrom: '2026-01-01',
      rate: rulesForm.pt || 200,
      threshold: 15000,
      calculationBasis: 'Fixed monthly slab ₹200 (₹300 in Feb)',
      version: 1.2,
      source: 'State Tax Slabs'
    }
  ];

  return (
    <div className="space-y-6">
      {/* Toast Banner */}
      {savedBanner && (
        <div className="p-4 bg-slate-900 border border-slate-700 text-white rounded-2xl text-xs sm:text-sm font-bold flex items-center gap-3 shadow-xl animate-in fade-in slide-in-from-top-2">
          <div className="p-2 bg-emerald-500 text-slate-950 rounded-xl">
            <Check className="w-5 h-5 font-black" />
          </div>
          <span className="flex-1">{savedBanner}</span>
        </div>
      )}

      {/* Header Banner */}
      <div className="bg-gradient-to-r from-[#012d21] via-[#024431] to-[#01251b] rounded-3xl p-6 text-white shadow-xl border border-emerald-800/60 relative overflow-hidden">
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider bg-amber-400 text-slate-950">
                Central Admin Control Panel
              </span>
            </div>
            <h1 className="text-xl sm:text-2xl font-extrabold tracking-tight text-white flex items-center gap-2">
              <Building2 className="w-7 h-7 text-[#f3ca65]" />
              <span>{company.name || 'Organization Admin & Global Rules'}</span>
            </h1>
            <p className="text-xs sm:text-sm text-emerald-200/90 mt-1 max-w-3xl leading-relaxed">
              Unified Admin Console to configure organizational structures, department hierarchies, office branches, statutory rules (PF, ESI, Gratuity), leave quotas, and archive management.
            </p>
          </div>

          <div className="flex items-center gap-3 self-start md:self-auto">
            <button
              onClick={handleRunPayrollTests}
              className="px-4 py-2.5 rounded-xl bg-emerald-700/80 hover:bg-emerald-600 text-white text-xs font-bold transition flex items-center gap-2 border border-emerald-500/50 cursor-pointer"
            >
              <CheckCircle2 className="w-4 h-4 text-emerald-300" />
              <span>Verify Payroll Unit Tests</span>
            </button>
            <button
              onClick={() => setActiveTab('settings')}
              className="px-4 py-2.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 text-xs font-black transition flex items-center gap-2 shadow-lg cursor-pointer"
            >
              <Calculator className="w-4 h-4" />
              <span>Admin Policy Rules</span>
            </button>
          </div>
        </div>
      </div>

      {/* Test Results Output Banner if run */}
      {testResults && (
        <div className={`p-4 rounded-2xl border ${testResults.allPassed ? 'bg-emerald-950/80 border-emerald-700 text-emerald-100' : 'bg-rose-950/80 border-rose-700 text-rose-100'} text-xs space-y-3`}>
          <div className="flex items-center justify-between">
            <span className="font-extrabold text-sm flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-amber-400" />
              <span>Payroll & F&F Statutory Engine Test Results ({testResults.results.filter(r => r.passed).length}/{testResults.results.length} Passed)</span>
            </span>
            <button onClick={() => setTestResults(null)} className="text-slate-400 hover:text-white font-bold">Dismiss</button>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
            {testResults.results.map((tr, idx) => (
              <div key={idx} className={`p-2.5 rounded-xl border ${tr.passed ? 'bg-emerald-900/40 border-emerald-700/60' : 'bg-rose-900/40 border-rose-700/60'}`}>
                <div className="font-bold text-white flex items-center gap-1.5">
                  {tr.passed ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <AlertCircle className="w-3.5 h-3.5 text-rose-400" />}
                  <span>{tr.testName}</span>
                </div>
                <div className="text-[11px] text-slate-300 mt-1">Expected: {tr.expected}</div>
                <div className="text-[11px] text-emerald-300 font-mono">Actual: {tr.actual}</div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Navigation Sub-Tabs */}
      <div className="bg-white border border-slate-200/80 rounded-2xl p-2 flex flex-wrap gap-2 shadow-xs">
        <button
          onClick={() => setActiveTab('departments')}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold transition cursor-pointer ${
            activeTab === 'departments'
              ? 'bg-emerald-800 text-white shadow-md'
              : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
          }`}
        >
          <Network className="w-4 h-4 text-emerald-400" />
          <span>Departments ({departments.length})</span>
        </button>

        <button
          onClick={() => setActiveTab('designations')}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold transition cursor-pointer ${
            activeTab === 'designations'
              ? 'bg-emerald-800 text-white shadow-md'
              : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
          }`}
        >
          <Briefcase className="w-4 h-4 text-emerald-400" />
          <span>Designations ({designations.length})</span>
        </button>

        <button
          onClick={() => setActiveTab('branches')}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold transition cursor-pointer ${
            activeTab === 'branches'
              ? 'bg-emerald-800 text-white shadow-md'
              : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
          }`}
        >
          <MapPin className="w-4 h-4 text-emerald-400" />
          <span>Office Branches ({branches.length})</span>
        </button>

        <button
          onClick={() => setActiveTab('settings')}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold transition cursor-pointer ${
            activeTab === 'settings'
              ? 'bg-amber-500 text-slate-950 shadow-md font-extrabold'
              : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
          }`}
        >
          <Calculator className="w-4 h-4" />
          <span>Admin Settings & Statutory Rules</span>
        </button>

        <button
          onClick={() => setActiveTab('archive')}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold transition cursor-pointer ${
            activeTab === 'archive'
              ? 'bg-slate-900 text-white shadow-md font-extrabold'
              : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
          }`}
        >
          <FolderArchive className="w-4 h-4 text-amber-400" />
          <span>Organization Archive Vault ({archivedEmployees.length + archivedCandidatesList.length})</span>
        </button>
      </div>

      {/* ---------------- DEPARTMENTS TAB ---------------- */}
      {activeTab === 'departments' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between gap-3">
            <div>
              <h2 className="text-base font-extrabold text-slate-900">Organization Departments</h2>
              <p className="text-xs text-slate-500">Manage organizational departments, head of departments, and budgets.</p>
            </div>
            <button
              onClick={() => handleOpenDeptModal()}
              className="px-4 py-2 bg-emerald-800 hover:bg-emerald-900 text-white rounded-xl text-xs font-bold transition flex items-center gap-1.5 shadow-xs cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>Add Department</span>
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {departments.map((dept) => {
              const empCount = employees.filter(e => (e.department || '').toLowerCase() === dept.name.toLowerCase()).length;
              return (
                <div key={dept.id} className="bg-white border border-slate-200/90 rounded-2xl p-5 shadow-2xs hover:shadow-md transition flex flex-col justify-between space-y-4">
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <span className="px-2.5 py-0.5 rounded-md text-[10px] font-extrabold uppercase tracking-wider bg-slate-100 text-slate-700 border border-slate-200">
                        {dept.code}
                      </span>
                      <div className="flex items-center gap-1">
                        <button
                          onClick={() => handleOpenDeptModal(dept)}
                          className="p-1.5 hover:bg-slate-100 text-slate-600 rounded-lg transition cursor-pointer"
                          title="Edit Department"
                        >
                          <Edit3 className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => handleDeleteDept(dept.id, dept.name)}
                          className="p-1.5 hover:bg-rose-50 text-rose-600 rounded-lg transition cursor-pointer"
                          title="Delete Department"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>

                    <h3 className="font-extrabold text-slate-900 text-base">{dept.name}</h3>
                    <p className="text-xs text-slate-500 mt-1 line-clamp-2">{dept.description || 'Core organizational unit.'}</p>

                    <div className="mt-4 pt-3 border-t border-slate-100 space-y-2 text-xs">
                      <div className="flex items-center justify-between text-slate-600">
                        <span className="font-medium">Head of Dept:</span>
                        <span className="font-bold text-slate-900">{dept.headName || 'Jaiveer Poonia'}</span>
                      </div>
                      <div className="flex items-center justify-between text-slate-600">
                        <span className="font-medium">Head Email:</span>
                        <span className="font-bold text-emerald-700 truncate max-w-[160px]">{dept.headEmail || 'admin@company.com'}</span>
                      </div>
                      <div className="flex items-center justify-between text-slate-600">
                        <span className="font-medium">Active Staff:</span>
                        <span className="font-extrabold text-slate-900 bg-emerald-50 px-2 py-0.5 rounded-md text-emerald-800 border border-emerald-200">{empCount} Members</span>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* ---------------- DESIGNATIONS TAB ---------------- */}
      {activeTab === 'designations' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between gap-3">
            <div>
              <h2 className="text-base font-extrabold text-slate-900">Designations & Job Titles</h2>
              <p className="text-xs text-slate-500">Configure job titles, department mappings, and CTC salary bands.</p>
            </div>
            <button
              onClick={() => handleOpenDesgModal()}
              className="px-4 py-2 bg-emerald-800 hover:bg-emerald-900 text-white rounded-xl text-xs font-bold transition flex items-center gap-1.5 shadow-xs cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>Add Designation</span>
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {designations.map((desg) => (
              <div key={desg.id} className="bg-white border border-slate-200/90 rounded-2xl p-5 shadow-2xs hover:shadow-md transition flex flex-col justify-between space-y-4">
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <span className="px-2.5 py-0.5 rounded-md text-[10px] font-extrabold uppercase tracking-wider bg-emerald-50 text-emerald-800 border border-emerald-200">
                      Level: {desg.level}
                    </span>
                    <div className="flex items-center gap-1">
                      <button
                        onClick={() => handleOpenDesgModal(desg)}
                        className="p-1.5 hover:bg-slate-100 text-slate-600 rounded-lg transition cursor-pointer"
                      >
                        <Edit3 className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() => handleDeleteDesg(desg.id, desg.title)}
                        className="p-1.5 hover:bg-rose-50 text-rose-600 rounded-lg transition cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>

                  <h3 className="font-extrabold text-slate-900 text-base">{desg.title}</h3>
                  <div className="text-xs font-bold text-slate-600 mt-0.5">{desg.department} Department</div>

                  <div className="mt-4 pt-3 border-t border-slate-100 grid grid-cols-2 gap-2 text-xs">
                    <div className="p-2 bg-slate-50 rounded-xl border border-slate-100">
                      <div className="text-slate-500 text-[10px] font-bold uppercase">Min Band</div>
                      <div className="text-slate-900 font-extrabold">₹{(desg.minCtc || 20000).toLocaleString('en-IN')}</div>
                    </div>
                    <div className="p-2 bg-slate-50 rounded-xl border border-slate-100">
                      <div className="text-slate-500 text-[10px] font-bold uppercase">Max Band</div>
                      <div className="text-emerald-800 font-extrabold">₹{(desg.maxCtc || 60000).toLocaleString('en-IN')}</div>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ---------------- BRANCHES TAB ---------------- */}
      {activeTab === 'branches' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between gap-3">
            <div>
              <h2 className="text-base font-extrabold text-slate-900">Office Branches & Locations</h2>
              <p className="text-xs text-slate-500">Manage physical office hubs, remote centers, shift hours, and working day schedules.</p>
            </div>
            <button
              onClick={() => handleOpenBranchModal()}
              className="px-4 py-2 bg-emerald-800 hover:bg-emerald-900 text-white rounded-xl text-xs font-bold transition flex items-center gap-1.5 shadow-xs cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>Add Office Branch</span>
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {branches.map((branch) => (
              <div key={branch.id} className="bg-white border border-slate-200/90 rounded-2xl p-5 shadow-2xs hover:shadow-md transition flex flex-col justify-between space-y-4">
                <div>
                  <div className="flex items-center justify-between mb-2">
                    {branch.isHeadquarters ? (
                      <span className="px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider bg-amber-100 text-amber-900 border border-amber-300">
                        ⭐ Corporate Headquarters
                      </span>
                    ) : (
                      <span className="px-2.5 py-0.5 rounded-full text-[10px] font-extrabold uppercase tracking-wider bg-slate-100 text-slate-700">
                        Regional Office
                      </span>
                    )}

                    <div className="flex items-center gap-1">
                      <button
                        onClick={() => handleOpenBranchModal(branch)}
                        className="p-1.5 hover:bg-slate-100 text-slate-600 rounded-lg transition cursor-pointer"
                      >
                        <Edit3 className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() => handleDeleteBranch(branch.id, branch.name)}
                        className="p-1.5 hover:bg-rose-50 text-rose-600 rounded-lg transition cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>

                  <h3 className="font-extrabold text-slate-900 text-base">{branch.name}</h3>
                  <p className="text-xs text-slate-500 mt-1">{branch.address}, {branch.city}, {branch.state}</p>

                  <div className="mt-4 pt-3 border-t border-slate-100 grid grid-cols-2 gap-3 text-xs">
                    <div className="p-2.5 bg-slate-50 rounded-xl border border-slate-100">
                      <div className="text-slate-500 text-[10px] font-bold uppercase">Work Days / Week</div>
                      <div className="text-slate-900 font-extrabold text-sm">{branch.workDaysPerWeek || 6} Days / Week</div>
                    </div>
                    <div className="p-2.5 bg-slate-50 rounded-xl border border-slate-100">
                      <div className="text-slate-500 text-[10px] font-bold uppercase">Standard Shift</div>
                      <div className="text-emerald-800 font-extrabold text-sm">{branch.startTime || '09:30'} - {branch.endTime || '18:30'}</div>
                    </div>
                  </div>
                </div>

                <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
                  <span>Phone: {branch.phone || '+91 81260 92162'}</span>
                  <span className="font-bold text-slate-700">{branch.city} Hub</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ---------------- GLOBAL SETTINGS & STATUTORY RULES TAB ---------------- */}
      {activeTab === 'settings' && (
        <form onSubmit={handleSaveAllGlobalSettings} className="space-y-6">
          <div className="bg-amber-50 border border-amber-200/80 rounded-2xl p-4 flex items-start gap-3 text-amber-900 text-xs shadow-2xs">
            <Sparkles className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
            <div>
              <strong className="font-extrabold text-sm block">Master Admin Rules & Statutory Central Engine</strong>
              Configurations defined here propagate directly across Salary Slips, Statutory Returns (PF/ESI/PT), Leave Ledgers, Exit Settlements (F&F), and Attendance calculations across the entire application.
            </div>
          </div>

          {/* Section 1: Company Profile */}
          <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-xs space-y-4">
            <h3 className="text-base font-extrabold text-slate-900 flex items-center gap-2 border-b pb-3">
              <Building2 className="w-5 h-5 text-emerald-800" />
              <span>Company & Organization Information</span>
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 text-xs">
              <div>
                <label className="block font-bold text-slate-700 mb-1">Company Registered Name</label>
                <input
                  type="text"
                  value={companyForm.name}
                  onChange={(e) => setCompanyForm({ ...companyForm, name: e.target.value })}
                  className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl font-bold text-slate-900 focus:bg-white focus:ring-2 focus:ring-emerald-700 outline-none"
                  required
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">Company GST / Tax ID</label>
                <input
                  type="text"
                  value={companyForm.gst || '05ABCDE1234F1Z5'}
                  onChange={(e) => setCompanyForm({ ...companyForm, gst: e.target.value })}
                  className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl font-bold text-slate-900 focus:bg-white focus:ring-2 focus:ring-emerald-700 outline-none"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">Official Contact Email</label>
                <input
                  type="email"
                  value={companyForm.email || 'hr@way2class.com'}
                  onChange={(e) => setCompanyForm({ ...companyForm, email: e.target.value })}
                  className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl font-bold text-slate-900 focus:bg-white focus:ring-2 focus:ring-emerald-700 outline-none"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">Official Phone Number</label>
                <input
                  type="text"
                  value={companyForm.phone || '+91 81260 92162'}
                  onChange={(e) => setCompanyForm({ ...companyForm, phone: e.target.value })}
                  className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl font-bold text-slate-900 focus:bg-white focus:ring-2 focus:ring-emerald-700 outline-none"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">HQ Address</label>
                <input
                  type="text"
                  value={companyForm.address || 'Way2Class Studio, Rajpur Road, Dehradun, Uttarakhand'}
                  onChange={(e) => setCompanyForm({ ...companyForm, address: e.target.value })}
                  className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl font-bold text-slate-900 focus:bg-white focus:ring-2 focus:ring-emerald-700 outline-none"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">Company Website URL</label>
                <input
                  type="text"
                  value={companyForm.website || ''}
                  onChange={(e) => setCompanyForm({ ...companyForm, website: e.target.value })}
                  placeholder="e.g. https://www.way2class.com"
                  className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl font-bold text-slate-900 focus:bg-white focus:ring-2 focus:ring-emerald-700 outline-none"
                />
              </div>

              <div className="md:col-span-2 lg:col-span-3 bg-slate-50 p-4 rounded-2xl border border-slate-200 space-y-3">
                <div className="flex items-center justify-between">
                  <label className="block text-slate-800 font-extrabold text-xs flex items-center gap-1.5">
                    <Upload className="w-4 h-4 text-emerald-700" />
                    <span>Company Official Branding & Logo Upload</span>
                  </label>
                  {companyForm.logoUrl && (
                    <button
                      type="button"
                      onClick={() => setCompanyForm({ ...companyForm, logoUrl: '' })}
                      className="text-xs font-bold text-red-600 hover:text-red-700 hover:underline flex items-center gap-1"
                    >
                      <X className="w-3.5 h-3.5" />
                      <span>Remove Logo</span>
                    </button>
                  )}
                </div>

                <div className="flex flex-col sm:flex-row items-center gap-4">
                  {/* Logo Preview Card */}
                  <div className="flex items-center gap-3 shrink-0">
                    <div className="bg-white p-2 rounded-xl border border-slate-200 shadow-xs flex items-center justify-center w-24 h-24 relative group">
                      {companyForm.logoUrl ? (
                        <>
                          <img src={companyForm.logoUrl} alt="Company Logo" className="max-w-full max-h-full object-contain" />
                          <button
                            type="button"
                            onClick={() => setCompanyForm({ ...companyForm, logoUrl: '' })}
                            className="absolute -top-2 -right-2 p-1.5 bg-red-600 hover:bg-red-700 text-white rounded-full shadow-md transition cursor-pointer z-10"
                            title="Remove logo"
                          >
                            <X className="w-3.5 h-3.5" />
                          </button>
                        </>
                      ) : (
                        <span className="text-[10px] text-slate-400 font-bold text-center">No Logo Uploaded</span>
                      )}
                    </div>
                  </div>

                  {/* Drag and Drop Upload Dropzone & Presets */}
                  <div className="flex-1 w-full space-y-2">
                    <div
                      onDragOver={(e) => {
                        e.preventDefault();
                        e.stopPropagation();
                        setIsDraggingLogo(true);
                      }}
                      onDragLeave={(e) => {
                        e.preventDefault();
                        e.stopPropagation();
                        setIsDraggingLogo(false);
                      }}
                      onDrop={(e) => {
                        e.preventDefault();
                        e.stopPropagation();
                        setIsDraggingLogo(false);
                        const file = e.dataTransfer.files?.[0];
                        if (file) {
                          handleLogoFile(file);
                        }
                      }}
                      className={`relative cursor-pointer w-full p-3.5 rounded-xl border-2 border-dashed transition flex items-center justify-center gap-3 text-slate-700 shadow-2xs group ${
                        isDraggingLogo
                          ? 'bg-emerald-100/70 border-emerald-600 scale-[1.01]'
                          : 'bg-white hover:bg-emerald-50/60 border-slate-300 hover:border-emerald-600'
                      }`}
                    >
                      <label className="flex items-center justify-between w-full cursor-pointer gap-3">
                        <div className="w-9 h-9 rounded-full bg-emerald-100 text-emerald-800 flex items-center justify-center group-hover:scale-105 transition shrink-0">
                          <Upload className="w-4 h-4" />
                        </div>
                        <div className="flex flex-col text-left flex-1">
                          <span className="text-slate-900 font-bold text-xs">
                            {isDraggingLogo ? 'Drop Image Here to Upload' : 'Drag & Drop Logo Image Here or Browse'}
                          </span>
                          <span className="text-[10px] text-slate-500 font-normal">Supports PNG, JPG, WEBP, or SVG image formats</span>
                        </div>
                        <div className="flex items-center gap-2 shrink-0">
                          <span className="px-3 py-1.5 bg-emerald-800 text-white rounded-lg text-xs font-bold shadow-xs group-hover:bg-emerald-900 transition">
                            Browse File
                          </span>
                        </div>
                        <input
                          type="file"
                          accept="image/*"
                          className="hidden"
                          onChange={(e) => {
                            const file = e.target.files?.[0];
                            if (file) {
                              handleLogoFile(file);
                            }
                          }}
                        />
                      </label>
                    </div>

                    <div className="flex items-center gap-2 pt-1 border-t border-slate-200/60">
                      <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider shrink-0">Quick Presets:</span>
                      <div className="flex flex-wrap gap-1.5">
                        <button
                          type="button"
                          onClick={() => {
                            const url = '/src/assets/images/hr_firm_logo_1785934200992.jpg';
                            setCompanyForm({ ...companyForm, logoUrl: url });
                            handleExtractLogoColors(url);
                          }}
                          className={`px-2.5 py-1 rounded-lg text-[10px] font-bold border transition ${
                            companyForm.logoUrl === '/src/assets/images/hr_firm_logo_1785934200992.jpg'
                              ? 'bg-emerald-800 text-white border-emerald-900'
                              : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-100'
                          }`}
                        >
                          ASAP HR Logo
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            const url = '/src/assets/images/asap_learning_logo_1785933324081.jpg';
                            setCompanyForm({ ...companyForm, logoUrl: url });
                            handleExtractLogoColors(url);
                          }}
                          className={`px-2.5 py-1 rounded-lg text-[10px] font-bold border transition ${
                            companyForm.logoUrl === '/src/assets/images/asap_learning_logo_1785933324081.jpg'
                              ? 'bg-emerald-800 text-white border-emerald-900'
                              : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-100'
                          }`}
                        >
                          ASAP Learning Logo
                        </button>
                      </div>
                    </div>

                    {/* Brand Primary & Accent Color Settings */}
                    <div className="pt-2 border-t border-slate-200/60 flex flex-wrap items-center justify-between gap-3">
                      <div className="flex items-center gap-4">
                        <div className="flex items-center gap-2">
                          <label className="text-[11px] font-extrabold text-slate-700">Primary Brand Color:</label>
                          <div className="flex items-center gap-1.5">
                            <input
                              type="color"
                              value={companyForm.primaryColor || '#0f2b5c'}
                              onChange={(e) => setCompanyForm({ ...companyForm, primaryColor: e.target.value })}
                              className="w-8 h-8 rounded-lg cursor-pointer border border-slate-300 p-0.5 bg-white"
                            />
                            <span className="text-xs font-mono font-bold text-slate-800 uppercase">
                              {companyForm.primaryColor || '#0f2b5c'}
                            </span>
                          </div>
                        </div>

                        <div className="flex items-center gap-2">
                          <label className="text-[11px] font-extrabold text-slate-700">Accent Color:</label>
                          <div className="flex items-center gap-1.5">
                            <input
                              type="color"
                              value={companyForm.accentColor || '#2563eb'}
                              onChange={(e) => setCompanyForm({ ...companyForm, accentColor: e.target.value })}
                              className="w-8 h-8 rounded-lg cursor-pointer border border-slate-300 p-0.5 bg-white"
                            />
                            <span className="text-xs font-mono font-bold text-slate-800 uppercase">
                              {companyForm.accentColor || '#2563eb'}
                            </span>
                          </div>
                        </div>
                      </div>

                      {companyForm.logoUrl && (
                        <button
                          type="button"
                          onClick={() => handleExtractLogoColors(companyForm.logoUrl!)}
                          className="px-3 py-1.5 rounded-lg bg-blue-700 hover:bg-blue-800 text-white text-xs font-bold transition shadow-2xs flex items-center gap-1.5 cursor-pointer"
                        >
                          <span>Auto-Pick Color from Logo</span>
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Section 2: Salary & Statutory Calculation Policy */}
          <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-xs space-y-4">
            <h3 className="text-base font-extrabold text-slate-900 flex items-center gap-2 border-b pb-3">
              <Calculator className="w-5 h-5 text-emerald-800" />
              <span>Payroll Structure & Statutory Rules (PF, ESI, Gratuity, PT)</span>
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 text-xs">
              <div>
                <label className="block font-bold text-slate-700 mb-1">Basic Salary (% of Gross CTC)</label>
                <input
                  type="number"
                  value={rulesForm.basicPct}
                  onChange={(e) => setRulesForm({ ...rulesForm, basicPct: Number(e.target.value) })}
                  className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl font-bold text-slate-900 focus:bg-white focus:ring-2 focus:ring-emerald-700 outline-none"
                  step="1"
                  min="30"
                  max="100"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">HRA (% of Gross CTC)</label>
                <input
                  type="number"
                  value={rulesForm.hraPct}
                  onChange={(e) => setRulesForm({ ...rulesForm, hraPct: Number(e.target.value) })}
                  className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl font-bold text-slate-900 focus:bg-white focus:ring-2 focus:ring-emerald-700 outline-none"
                  step="1"
                />
              </div>

              <div className="md:col-span-2 bg-slate-50 p-3 rounded-xl border border-slate-200">
                <label className="block font-bold text-slate-800 mb-1.5 text-xs uppercase tracking-wide">
                  PF Calculation Mode
                </label>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setRulesForm({ ...rulesForm, pfOption: '12_PERCENT' })}
                    className={`p-2 rounded-lg text-xs font-bold transition-all border text-center ${
                      (rulesForm.pfOption || '12_PERCENT') === '12_PERCENT'
                        ? 'bg-emerald-800 text-white border-emerald-900 shadow-2xs'
                        : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-100'
                    }`}
                  >
                    12% of Basic Pay
                  </button>
                  <button
                    type="button"
                    onClick={() => setRulesForm({ ...rulesForm, pfOption: 'FIXED_1800' })}
                    className={`p-2 rounded-lg text-xs font-bold transition-all border text-center ${
                      rulesForm.pfOption === 'FIXED_1800'
                        ? 'bg-emerald-800 text-white border-emerald-900 shadow-2xs'
                        : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-100'
                    }`}
                  >
                    ₹1800 Fixed PF
                  </button>
                </div>
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">Employee Provident Fund - PF (%)</label>
                <input
                  type="number"
                  value={rulesForm.pfPct}
                  onChange={(e) => setRulesForm({ ...rulesForm, pfPct: Number(e.target.value) })}
                  disabled={rulesForm.pfOption === 'FIXED_1800'}
                  className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl font-bold text-slate-900 focus:bg-white focus:ring-2 focus:ring-emerald-700 outline-none disabled:opacity-50"
                  step="0.1"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">Employee ESI Rate (%)</label>
                <input
                  type="number"
                  value={rulesForm.esiPct}
                  onChange={(e) => setRulesForm({ ...rulesForm, esiPct: Number(e.target.value) })}
                  className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl font-bold text-slate-900 focus:bg-white focus:ring-2 focus:ring-emerald-700 outline-none"
                  step="0.05"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">ESI Gross Cap Threshold (₹)</label>
                <input
                  type="number"
                  value={rulesForm.esiLimit}
                  onChange={(e) => setRulesForm({ ...rulesForm, esiLimit: Number(e.target.value) })}
                  className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl font-bold text-slate-900 focus:bg-white focus:ring-2 focus:ring-emerald-700 outline-none"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">Professional Tax - PT (₹/mo)</label>
                <input
                  type="number"
                  value={rulesForm.pt}
                  onChange={(e) => setRulesForm({ ...rulesForm, pt: Number(e.target.value) })}
                  className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl font-bold text-slate-900 focus:bg-white focus:ring-2 focus:ring-emerald-700 outline-none"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">Working Days Basis for Monthly Salary</label>
                <select
                  value={rulesForm.configurableDayBasis || 30}
                  onChange={(e) => setRulesForm({ ...rulesForm, configurableDayBasis: Number(e.target.value) as 26 | 30 | 31 })}
                  className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl font-bold text-slate-900 focus:bg-white focus:ring-2 focus:ring-emerald-700 outline-none"
                >
                  <option value={26}>26 Working Days Basis</option>
                  <option value={30}>30 Calendar Days Basis</option>
                  <option value={31}>31 Days Max Basis</option>
                </select>
              </div>

              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <label className="block font-bold text-slate-700">Standard Notice Period Required (Days)</label>
                  <span className="text-[11px] font-extrabold text-emerald-800 bg-emerald-50 px-2.5 py-0.5 rounded-md border border-emerald-200">
                    Day-Wise Manual Entry
                  </span>
                </div>
                <div className="relative">
                  <input
                    type="number"
                    value={rulesForm.noticePeriodDays ?? ''}
                    onChange={(e) => setRulesForm({ ...rulesForm, noticePeriodDays: Math.max(0, parseInt(e.target.value, 10) || 0) })}
                    className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl font-extrabold text-slate-900 focus:bg-white focus:ring-2 focus:ring-emerald-700 outline-none pr-16"
                    min="0"
                    placeholder="Enter notice period in days (e.g. 15, 30, 45, 60, 90)"
                  />
                  <div className="absolute right-3 top-1/2 -translate-y-1/2 text-xs font-bold text-slate-500 pointer-events-none">
                    Days
                  </div>
                </div>
                <div className="flex flex-wrap items-center gap-1.5 pt-1">
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider shrink-0">Quick Presets:</span>
                  {[15, 30, 45, 60, 90, 120].map((days) => (
                    <button
                      key={days}
                      type="button"
                      onClick={() => setRulesForm({ ...rulesForm, noticePeriodDays: days })}
                      className={`text-[11px] font-bold px-2.5 py-1 rounded-lg border transition cursor-pointer ${
                        rulesForm.noticePeriodDays === days
                          ? 'bg-emerald-800 text-white border-emerald-800 shadow-2xs'
                          : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-100'
                      }`}
                    >
                      {days} Days
                    </button>
                  ))}
                </div>
                <p className="text-[11px] text-slate-500 italic">
                  Manual day-wise notice period duration used for employee resignations, exit workflows, and Full & Final (F&F) settlement calculations.
                </p>
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">Gratuity Eligibility Tenure (Years)</label>
                <input
                  type="number"
                  value={rulesForm.gratuityEligibleTenureYears}
                  onChange={(e) => setRulesForm({ ...rulesForm, gratuityEligibleTenureYears: Number(e.target.value) })}
                  className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl font-bold text-slate-900 focus:bg-white focus:ring-2 focus:ring-emerald-700 outline-none"
                  step="0.5"
                  min="1"
                />
              </div>
            </div>
          </div>

          {/* Section 3: Versioned Statutory Compliance Rules Table */}
          <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-xs space-y-4">
            <h3 className="text-base font-extrabold text-slate-900 flex items-center gap-2 border-b pb-3 justify-between">
              <div className="flex items-center gap-2">
                <ShieldCheck className="w-5 h-5 text-emerald-800" />
                <span>Versioned Statutory Compliance Rules & Effective Dates</span>
              </div>
              <span className="text-xs bg-emerald-50 text-emerald-800 px-2.5 py-1 rounded-lg font-bold border border-emerald-200">
                Audited Version 2026.1
              </span>
            </h3>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-200 text-slate-600 font-extrabold uppercase text-[10px]">
                    <th className="p-3">Statutory Rule</th>
                    <th className="p-3">Jurisdiction</th>
                    <th className="p-3">Effective Date</th>
                    <th className="p-3">Rate / Value</th>
                    <th className="p-3">Threshold / Formula</th>
                    <th className="p-3">Version</th>
                    <th className="p-3">Source & Statutory Reference</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {complianceRulesList.map((cr) => (
                    <tr key={cr.id} className="hover:bg-slate-50/80 transition">
                      <td className="p-3 font-extrabold text-slate-900">{cr.ruleType}</td>
                      <td className="p-3 text-slate-600 font-medium">{cr.state || 'All India'}</td>
                      <td className="p-3 text-emerald-800 font-bold">{cr.effectiveFrom}</td>
                      <td className="p-3 text-slate-900 font-black">{cr.rate}%</td>
                      <td className="p-3 text-slate-600 font-medium">{cr.calculationBasis}</td>
                      <td className="p-3"><span className="px-2 py-0.5 bg-amber-100 text-amber-900 rounded font-bold text-[10px]">v{cr.version}</span></td>
                      <td className="p-3 text-slate-500 font-mono text-[10px]">{cr.source}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Section 4: Data Management, Employee Deletion & Software System Reset */}
          <div className="bg-white border border-rose-200 rounded-2xl p-6 shadow-xs space-y-6">
            <div className="flex items-center justify-between border-b pb-3">
              <h3 className="text-base font-extrabold text-slate-900 flex items-center gap-2">
                <Trash2 className="w-5 h-5 text-rose-600" />
                <span>Employee Delete & System Reset Control Center</span>
              </h3>
              <span className="px-2.5 py-1 bg-rose-50 text-rose-700 text-xs font-black rounded-lg border border-rose-200">
                Admin Privilege Only
              </span>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Option A: Delete Employees */}
              <div className="p-5 bg-rose-50/50 border border-rose-200/80 rounded-2xl space-y-4 flex flex-col justify-between">
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="font-extrabold text-slate-900 text-sm flex items-center gap-2">
                      <Users className="w-4 h-4 text-rose-600" />
                      <span>Employee Database Reset</span>
                    </span>
                    <span className="px-2 py-0.5 bg-rose-100 text-rose-900 font-extrabold text-[11px] rounded-md">
                      {employees.length} Employees in System
                    </span>
                  </div>
                  <p className="text-xs text-slate-600 leading-relaxed">
                    Permanently delete all active and archived employee records. This clears the employee database, resetting staff count to 0 so you can start fresh or re-import staff.
                  </p>
                </div>

                {/* Individual employee quick delete */}
                <div className="space-y-2 pt-2 border-t border-rose-200/60">
                  <label className="text-[11px] font-bold text-slate-700 block">Delete Specific Individual Employee:</label>
                  <div className="flex gap-2">
                    <select
                      value={selectedEmpToDelete}
                      onChange={(e) => setSelectedEmpToDelete(e.target.value)}
                      className="flex-1 bg-white border border-slate-300 rounded-xl p-2 text-xs font-bold outline-none focus:ring-2 focus:ring-rose-500"
                    >
                      <option value="">Select employee to delete...</option>
                      {employees.map(e => (
                        <option key={e.id} value={e.id}>{e.name} ({e.empCode || e.id}) - {e.department}</option>
                      ))}
                    </select>
                    <button
                      type="button"
                      disabled={!selectedEmpToDelete}
                      onClick={handleDeleteSingleEmployee}
                      className="px-3 py-2 bg-rose-600 hover:bg-rose-700 disabled:opacity-50 text-white rounded-xl text-xs font-bold transition shrink-0 cursor-pointer flex items-center gap-1"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      <span>Delete</span>
                    </button>
                  </div>
                </div>

                <div className="pt-2">
                  <button
                    type="button"
                    onClick={() => setIsDeleteAllModalOpen(true)}
                    disabled={employees.length === 0}
                    className="w-full py-2.5 px-4 bg-rose-600 hover:bg-rose-700 disabled:opacity-50 text-white rounded-xl text-xs font-black transition shadow-xs flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                    <span>Delete All Employees (Reset Directory to 0)</span>
                  </button>
                </div>
              </div>

              {/* Option B: System Reset (Create Like New Software) */}
              <div className="p-5 bg-slate-900 text-white border border-slate-800 rounded-2xl space-y-4 flex flex-col justify-between">
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="font-extrabold text-amber-400 text-sm flex items-center gap-2">
                      <RefreshCw className="w-4 h-4 text-amber-400" />
                      <span>Complete System Reset (New Software Slate)</span>
                    </span>
                    <span className="px-2 py-0.5 bg-amber-400 text-slate-950 font-black text-[10px] rounded uppercase tracking-wider">
                      Factory Wipe
                    </span>
                  </div>
                  <p className="text-xs text-slate-300 leading-relaxed">
                    Completely clear all data records (employees, candidates, attendance logs, leave ledgers). Resets the system into a brand-new, clean slate ready for fresh company deployment.
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-2 border-t border-slate-800">
                  <button
                    type="button"
                    onClick={() => setIsResetSoftwareModalOpen(true)}
                    className="py-2.5 px-3 bg-amber-400 hover:bg-amber-300 text-slate-950 rounded-xl text-xs font-black transition shadow-md flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <Sparkles className="w-4 h-4" />
                    <span>Clean Reset (0 Data)</span>
                  </button>
                  <button
                    type="button"
                    onClick={handleRestoreFactoryData}
                    className="py-2.5 px-3 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-xl text-xs font-bold transition border border-slate-700 flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <RefreshCw className="w-3.5 h-3.5 text-emerald-400" />
                    <span>Restore Demo Data</span>
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Save Button Bar */}
          <div className="flex items-center justify-end gap-3 pt-2">
            <button
              type="submit"
              className="px-6 py-3 bg-emerald-800 hover:bg-emerald-900 text-white rounded-xl text-xs font-black transition flex items-center gap-2 shadow-md cursor-pointer"
            >
              <Save className="w-4 h-4" />
              <span>Save & Apply All Admin Settings System-Wide</span>
            </button>
          </div>
        </form>
      )}

      {/* ---------------- ORGANIZATION ARCHIVE VAULT TAB ---------------- */}
      {activeTab === 'archive' && (
        <div className="space-y-6">
          <div className="bg-slate-900 text-white rounded-2xl p-5 shadow-xl border border-slate-800 flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <div className="flex items-center gap-2 mb-1">
                <span className="px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider bg-amber-400 text-slate-950">
                  Data Persistence Vault
                </span>
              </div>
              <h2 className="text-lg font-extrabold flex items-center gap-2">
                <FolderArchive className="w-5 h-5 text-amber-400" />
                <span>Organization Archive Vault</span>
              </h2>
              <p className="text-xs text-slate-400 mt-1">
                Preserves historical record data for relieved staff, inactive candidates, and terminated entries. Archived records are excluded from active operational views while remaining searchable and restorable.
              </p>
            </div>

            {/* Quick Archive Active Employee Action */}
            <div className="bg-slate-800 p-3 rounded-xl border border-slate-700 flex flex-col sm:flex-row items-center gap-2">
              <select
                value={selectedActiveEmpToArchive}
                onChange={(e) => setSelectedActiveEmpToArchive(e.target.value)}
                className="bg-slate-900 text-white border border-slate-700 rounded-lg p-2 text-xs font-semibold outline-none w-full sm:w-52"
              >
                <option value="">Select Active Staff to Archive...</option>
                {activeEmployees.map((e) => (
                  <option key={e.id} value={e.id}>{e.name} ({e.empCode || e.id})</option>
                ))}
              </select>
              <button
                onClick={handleArchiveSelectedEmp}
                disabled={!selectedActiveEmpToArchive}
                className="px-3 py-2 bg-amber-400 hover:bg-amber-300 disabled:opacity-50 text-slate-950 rounded-lg text-xs font-black transition flex items-center gap-1 shrink-0 cursor-pointer"
              >
                <Archive className="w-3.5 h-3.5" />
                <span>Archive Record</span>
              </button>
            </div>
          </div>

          {/* Search & Type Filter Bar */}
          <div className="bg-white border border-slate-200/80 rounded-2xl p-4 flex flex-col sm:flex-row items-center justify-between gap-3 shadow-2xs">
            <div className="relative w-full sm:w-72">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
              <input
                type="text"
                value={archiveSearch}
                onChange={(e) => setArchiveSearch(e.target.value)}
                placeholder="Search archive by name, code..."
                className="w-full pl-9 pr-3 py-2 text-xs border border-slate-200 rounded-xl font-bold outline-none focus:ring-2 focus:ring-emerald-700"
              />
            </div>

            <div className="flex items-center gap-2 self-start sm:self-auto">
              <button
                onClick={() => setArchiveType('all')}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer ${archiveType === 'all' ? 'bg-slate-900 text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'}`}
              >
                All Archived ({archivedEmployees.length + archivedCandidatesList.length})
              </button>
              <button
                onClick={() => setArchiveType('employee')}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer ${archiveType === 'employee' ? 'bg-slate-900 text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'}`}
              >
                Employees ({archivedEmployees.length})
              </button>
              <button
                onClick={() => setArchiveType('candidate')}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer ${archiveType === 'candidate' ? 'bg-slate-900 text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'}`}
              >
                Candidates ({archivedCandidatesList.length})
              </button>
            </div>
          </div>

          {/* Archive Record List */}
          <div className="bg-white border border-slate-200 rounded-2xl shadow-xs overflow-hidden">
            <div className="p-4 bg-slate-50 border-b border-slate-200 flex items-center justify-between">
              <span className="font-extrabold text-xs text-slate-700 uppercase tracking-wider">Archived Data Records</span>
              <span className="text-xs text-slate-500 font-medium">Safe Historical Retention</span>
            </div>

            <div className="divide-y divide-slate-100">
              {/* Employee Records */}
              {(archiveType === 'all' || archiveType === 'employee') &&
                archivedEmployees
                  .filter(e => e.name.toLowerCase().includes(archiveSearch.toLowerCase()) || (e.empCode || '').toLowerCase().includes(archiveSearch.toLowerCase()))
                  .map((emp) => (
                    <div key={emp.id} className="p-4 hover:bg-slate-50/80 transition flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-xl bg-slate-100 text-slate-600 font-extrabold flex items-center justify-center text-xs border border-slate-200">
                          {emp.name.split(' ').map(n => n[0]).join('').slice(0, 2)}
                        </div>
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="font-extrabold text-slate-900 text-sm">{emp.name}</span>
                            <span className="px-2 py-0.5 rounded text-[10px] font-black uppercase bg-slate-200 text-slate-700">
                              {emp.empCode || emp.id}
                            </span>
                            <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-amber-100 text-amber-800">
                              Archived Staff
                            </span>
                          </div>
                          <p className="text-xs text-slate-500 mt-0.5">
                            {emp.designation} • {emp.department} • Joined: {emp.joiningDate}
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center gap-3 self-end sm:self-auto">
                        <div className="text-right hidden sm:block">
                          <div className="text-[10px] text-slate-400 font-bold uppercase">Archived Date</div>
                          <div className="text-xs font-bold text-slate-700">{emp.archivedAt || '2026-08-01'}</div>
                        </div>
                        <button
                          onClick={() => handleUnarchiveEmp(emp)}
                          className="px-3 py-1.5 rounded-xl bg-emerald-50 hover:bg-emerald-100 text-emerald-800 font-extrabold text-xs transition border border-emerald-200 flex items-center gap-1.5 cursor-pointer"
                        >
                          <ArchiveRestore className="w-3.5 h-3.5" />
                          <span>Unarchive & Restore</span>
                        </button>
                      </div>
                    </div>
                  ))}

              {/* Candidate Records */}
              {(archiveType === 'all' || archiveType === 'candidate') &&
                archivedCandidatesList
                  .filter(c => c.name.toLowerCase().includes(archiveSearch.toLowerCase()))
                  .map((cand) => (
                    <div key={cand.id} className="p-4 hover:bg-slate-50/80 transition flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-xl bg-amber-50 text-amber-800 font-extrabold flex items-center justify-center text-xs border border-amber-200">
                          {cand.name.split(' ').map(n => n[0]).join('').slice(0, 2)}
                        </div>
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="font-extrabold text-slate-900 text-sm">{cand.name}</span>
                            <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-slate-100 text-slate-700">
                              Candidate
                            </span>
                          </div>
                          <p className="text-xs text-slate-500 mt-0.5">
                            Role: {cand.designation || 'Applicant'} • Applied: {cand.appliedDate || '2026-07-15'}
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center gap-3 self-end sm:self-auto">
                        <button
                          onClick={() => handleUnarchiveCandidate(cand)}
                          className="px-3 py-1.5 rounded-xl bg-emerald-50 hover:bg-emerald-100 text-emerald-800 font-extrabold text-xs transition border border-emerald-200 flex items-center gap-1.5 cursor-pointer"
                        >
                          <ArchiveRestore className="w-3.5 h-3.5" />
                          <span>Restore to Hiring</span>
                        </button>
                      </div>
                    </div>
                  ))}

              {archivedEmployees.length === 0 && archivedCandidatesList.length === 0 && (
                <div className="p-12 text-center text-slate-400 space-y-2">
                  <FolderArchive className="w-8 h-8 mx-auto text-slate-300" />
                  <p className="text-sm font-bold text-slate-600">Organization Archive Vault is Empty</p>
                  <p className="text-xs">Select active employees above to move them into archived data state.</p>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Department Modal */}
      {isDeptModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl border border-slate-200 space-y-4">
            <h3 className="text-base font-extrabold text-slate-900">
              {editingDept ? 'Edit Department' : 'Add New Department'}
            </h3>
            <form onSubmit={handleSaveDept} className="space-y-3 text-xs">
              <div>
                <label className="block font-bold text-slate-700 mb-1">Department Name *</label>
                <input
                  type="text"
                  value={deptForm.name}
                  onChange={(e) => setDeptForm({ ...deptForm, name: e.target.value })}
                  placeholder="e.g. Quality Assurance"
                  className="w-full p-2.5 border border-slate-200 rounded-xl font-bold text-slate-900 focus:ring-2 focus:ring-emerald-700 outline-none"
                  required
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">Department Code</label>
                <input
                  type="text"
                  value={deptForm.code}
                  onChange={(e) => setDeptForm({ ...deptForm, code: e.target.value })}
                  className="w-full p-2.5 border border-slate-200 rounded-xl font-bold text-slate-900 focus:ring-2 focus:ring-emerald-700 outline-none"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">Head of Department</label>
                <input
                  type="text"
                  value={deptForm.headName}
                  onChange={(e) => setDeptForm({ ...deptForm, headName: e.target.value })}
                  placeholder="e.g. Jaiveer Poonia"
                  className="w-full p-2.5 border border-slate-200 rounded-xl font-bold text-slate-900 focus:ring-2 focus:ring-emerald-700 outline-none"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">Head Contact Email</label>
                <input
                  type="email"
                  value={deptForm.headEmail}
                  onChange={(e) => setDeptForm({ ...deptForm, headEmail: e.target.value })}
                  placeholder="e.g. head@way2class.com"
                  className="w-full p-2.5 border border-slate-200 rounded-xl font-bold text-slate-900 focus:ring-2 focus:ring-emerald-700 outline-none"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">Annual Budget (₹)</label>
                <input
                  type="number"
                  value={deptForm.budget}
                  onChange={(e) => setDeptForm({ ...deptForm, budget: Number(e.target.value) })}
                  className="w-full p-2.5 border border-slate-200 rounded-xl font-bold text-slate-900 focus:ring-2 focus:ring-emerald-700 outline-none"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">Description</label>
                <textarea
                  value={deptForm.description}
                  onChange={(e) => setDeptForm({ ...deptForm, description: e.target.value })}
                  rows={2}
                  className="w-full p-2.5 border border-slate-200 rounded-xl font-medium text-slate-900 focus:ring-2 focus:ring-emerald-700 outline-none"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-3">
                <button
                  type="button"
                  onClick={() => setIsDeptModalOpen(false)}
                  className="px-4 py-2 rounded-xl text-slate-600 font-bold hover:bg-slate-100"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl bg-emerald-800 text-white font-bold hover:bg-emerald-900 shadow-xs"
                >
                  Save Department
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Designation Modal */}
      {isDesgModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl border border-slate-200 space-y-4">
            <h3 className="text-base font-extrabold text-slate-900">
              {editingDesg ? 'Edit Designation' : 'Add Designation'}
            </h3>
            <form onSubmit={handleSaveDesg} className="space-y-3 text-xs">
              <div>
                <label className="block font-bold text-slate-700 mb-1">Job Title *</label>
                <input
                  type="text"
                  value={desgForm.title}
                  onChange={(e) => setDesgForm({ ...desgForm, title: e.target.value })}
                  placeholder="e.g. Senior Compositor"
                  className="w-full p-2.5 border border-slate-200 rounded-xl font-bold text-slate-900 focus:ring-2 focus:ring-emerald-700 outline-none"
                  required
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">Department</label>
                <select
                  value={desgForm.department}
                  onChange={(e) => setDesgForm({ ...desgForm, department: e.target.value })}
                  className="w-full p-2.5 border border-slate-200 rounded-xl font-bold text-slate-900 focus:ring-2 focus:ring-emerald-700 outline-none"
                >
                  {departments.map((d) => (
                    <option key={d.id} value={d.name}>{d.name}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">Grade / Level</label>
                <input
                  type="text"
                  value={desgForm.level}
                  onChange={(e) => setDesgForm({ ...desgForm, level: e.target.value })}
                  placeholder="e.g. L2, Manager, Senior"
                  className="w-full p-2.5 border border-slate-200 rounded-xl font-bold text-slate-900 focus:ring-2 focus:ring-emerald-700 outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Min CTC (₹)</label>
                  <input
                    type="number"
                    value={desgForm.minCtc}
                    onChange={(e) => setDesgForm({ ...desgForm, minCtc: Number(e.target.value) })}
                    className="w-full p-2.5 border border-slate-200 rounded-xl font-bold text-slate-900 focus:ring-2 focus:ring-emerald-700 outline-none"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Max CTC (₹)</label>
                  <input
                    type="number"
                    value={desgForm.maxCtc}
                    onChange={(e) => setDesgForm({ ...desgForm, maxCtc: Number(e.target.value) })}
                    className="w-full p-2.5 border border-slate-200 rounded-xl font-bold text-slate-900 focus:ring-2 focus:ring-emerald-700 outline-none"
                  />
                </div>
              </div>

              <div className="flex items-center justify-end gap-2 pt-3">
                <button
                  type="button"
                  onClick={() => setIsDesgModalOpen(false)}
                  className="px-4 py-2 rounded-xl text-slate-600 font-bold hover:bg-slate-100"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl bg-emerald-800 text-white font-bold hover:bg-emerald-900 shadow-xs"
                >
                  Save Designation
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Branch Modal */}
      {isBranchModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl border border-slate-200 space-y-4">
            <h3 className="text-base font-extrabold text-slate-900">
              {editingBranch ? 'Edit Office Branch' : 'Add Office Branch'}
            </h3>
            <form onSubmit={handleSaveBranch} className="space-y-3 text-xs">
              <div>
                <label className="block font-bold text-slate-700 mb-1">Branch Name *</label>
                <input
                  type="text"
                  value={branchForm.name}
                  onChange={(e) => setBranchForm({ ...branchForm, name: e.target.value })}
                  placeholder="e.g. Dehradun Tech Hub"
                  className="w-full p-2.5 border border-slate-200 rounded-xl font-bold text-slate-900 focus:ring-2 focus:ring-emerald-700 outline-none"
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">City</label>
                  <input
                    type="text"
                    value={branchForm.city}
                    onChange={(e) => setBranchForm({ ...branchForm, city: e.target.value })}
                    placeholder="Dehradun"
                    className="w-full p-2.5 border border-slate-200 rounded-xl font-bold text-slate-900 focus:ring-2 focus:ring-emerald-700 outline-none"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">State</label>
                  <input
                    type="text"
                    value={branchForm.state}
                    onChange={(e) => setBranchForm({ ...branchForm, state: e.target.value })}
                    placeholder="Uttarakhand"
                    className="w-full p-2.5 border border-slate-200 rounded-xl font-bold text-slate-900 focus:ring-2 focus:ring-emerald-700 outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">Full Address</label>
                <input
                  type="text"
                  value={branchForm.address}
                  onChange={(e) => setBranchForm({ ...branchForm, address: e.target.value })}
                  placeholder="Rajpur Road, Dehradun"
                  className="w-full p-2.5 border border-slate-200 rounded-xl font-bold text-slate-900 focus:ring-2 focus:ring-emerald-700 outline-none"
                />
              </div>

              <div className="flex items-center gap-2 pt-2">
                <input
                  type="checkbox"
                  id="isHq"
                  checked={branchForm.isHeadquarters}
                  onChange={(e) => setBranchForm({ ...branchForm, isHeadquarters: e.target.checked })}
                  className="w-4 h-4 rounded-sm text-emerald-800"
                />
                <label htmlFor="isHq" className="font-bold text-slate-800 cursor-pointer">Set as Corporate Headquarters</label>
              </div>

              <div className="flex items-center justify-end gap-2 pt-3">
                <button
                  type="button"
                  onClick={() => setIsBranchModalOpen(false)}
                  className="px-4 py-2 rounded-xl text-slate-600 font-bold hover:bg-slate-100"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl bg-emerald-800 text-white font-bold hover:bg-emerald-900 shadow-xs"
                >
                  Save Branch
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete All Employees Confirmation Modal */}
      {isDeleteAllModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl border border-rose-200 space-y-4">
            <div className="flex items-center gap-3 text-rose-600">
              <AlertCircle className="w-6 h-6 shrink-0" />
              <h3 className="text-base font-extrabold text-slate-900">
                Confirm Delete All Employee Records
              </h3>
            </div>
            
            <p className="text-xs text-slate-600 leading-relaxed">
              You are about to permanently delete <strong>{employees.length} employee records</strong>. This action will wipe all active and archived staff profiles and clear their associated leave and attendance records.
            </p>

            <div className="p-3 bg-rose-50 border border-rose-200 rounded-xl text-xs text-rose-900 space-y-1">
              <span className="font-bold block">To confirm, type "DELETE ALL" below:</span>
              <input
                type="text"
                value={deleteAllConfirmInput}
                onChange={(e) => setDeleteAllConfirmInput(e.target.value)}
                placeholder='Type "DELETE ALL"'
                className="w-full p-2 bg-white border border-rose-300 rounded-lg text-xs font-black text-rose-900 focus:outline-none focus:ring-2 focus:ring-rose-500 uppercase"
              />
            </div>

            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => {
                  setIsDeleteAllModalOpen(false);
                  setDeleteAllConfirmInput('');
                }}
                className="px-4 py-2 rounded-xl text-slate-600 font-bold hover:bg-slate-100 text-xs cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={deleteAllConfirmInput.trim().toUpperCase() !== 'DELETE ALL'}
                onClick={handleConfirmDeleteAllEmployees}
                className="px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 disabled:opacity-40 text-white font-extrabold text-xs shadow-xs cursor-pointer flex items-center gap-1.5"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Confirm Delete All</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Complete System Reset Confirmation Modal */}
      {isResetSoftwareModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/75 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-slate-900 text-white rounded-2xl max-w-md w-full p-6 shadow-2xl border border-slate-800 space-y-4">
            <div className="flex items-center gap-3 text-amber-400">
              <Sparkles className="w-6 h-6 shrink-0" />
              <h3 className="text-base font-extrabold text-white">
                Confirm Full System Reset
              </h3>
            </div>
            
            <p className="text-xs text-slate-300 leading-relaxed">
              This operation will return the entire software to a <strong>100% clean, blank state</strong> (like a brand-new software installation). All employee profiles, candidates, attendance logs, and leave ledgers will be erased.
            </p>

            <div className="p-3 bg-slate-800 border border-slate-700 rounded-xl text-xs space-y-1">
              <span className="font-bold text-amber-300 block">To confirm, type "RESET" below:</span>
              <input
                type="text"
                value={resetSoftwareConfirmInput}
                onChange={(e) => setResetSoftwareConfirmInput(e.target.value)}
                placeholder='Type "RESET"'
                className="w-full p-2 bg-slate-950 border border-slate-700 rounded-lg text-xs font-black text-amber-400 focus:outline-none focus:ring-2 focus:ring-amber-400 uppercase"
              />
            </div>

            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => {
                  setIsResetSoftwareModalOpen(false);
                  setResetSoftwareConfirmInput('');
                }}
                className="px-4 py-2 rounded-xl text-slate-400 font-bold hover:bg-slate-800 text-xs cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={resetSoftwareConfirmInput.trim().toUpperCase() !== 'RESET'}
                onClick={handleConfirmResetSoftware}
                className="px-4 py-2 rounded-xl bg-amber-400 hover:bg-amber-300 disabled:opacity-40 text-slate-950 font-black text-xs shadow-xs cursor-pointer flex items-center gap-1.5"
              >
                <Sparkles className="w-3.5 h-3.5" />
                <span>Wipe & Reset Software</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
