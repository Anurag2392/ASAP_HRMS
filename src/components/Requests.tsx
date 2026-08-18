import React, { useState } from 'react';
import { Employee, HRRequest } from '../types';
import { exportCSV } from '../utils/export';
import {
  Inbox,
  CheckCircle2,
  XCircle,
  Clock,
  Search,
  Filter,
  Plus,
  Download,
  CreditCard,
  FileText,
  Laptop,
  DollarSign,
  AlertCircle,
  User,
  Building2,
  Calendar,
  Check,
  X,
  ShieldCheck,
  Layers,
  Trash2,
  Sparkles,
  ChevronRight,
  Grid,
  List,
  Tag,
  Send,
  HelpCircle,
  Award,
  RefreshCw,
  FileCode,
  FileSpreadsheet
} from 'lucide-react';

interface RequestsProps {
  employees: Employee[];
}

const MONTH_NAMES = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December'
];

const REQUEST_CATEGORIES = [
  { id: 'all', name: 'All Requests', icon: Layers },
  { id: 'Salary Slip', name: 'Salary Slips & Payslips', icon: FileSpreadsheet },
  { id: 'Document Request', name: 'Documents & Certificates', icon: FileText },
  { id: 'ID Replacement', name: 'ID & Access Badges', icon: CreditCard },
  { id: 'Asset & Hardware', name: 'Asset & Hardware', icon: Laptop },
  { id: 'Expense Reimbursement', name: 'Expense & Reimbursements', icon: DollarSign },
  { id: 'Shift Swap', name: 'Shift & General HR', icon: RefreshCw },
];

const INITIAL_REQUESTS: HRRequest[] = [
  {
    id: 'REQ-2026-001',
    empId: 'W2C-060',
    empName: 'Anurag Dubey',
    department: 'Management',
    type: 'Salary Slip',
    category: 'Payslip - July 2026',
    title: 'Salary Slip Request for July 2026',
    dateSubmitted: '2026-08-08',
    targetMonthYear: '2026-07',
    priority: 'Medium',
    status: 'Approved',
    comments: 'Routine salary slip verification.',
    resolutionNote: 'Approved and generated.'
  }
];

export const Requests: React.FC<RequestsProps> = ({ employees }) => {
  const [requestsList, setRequestsList] = useState<HRRequest[]>(() => {
    try {
      const cached = localStorage.getItem('asap_hr_requests');
      return cached ? JSON.parse(cached) : INITIAL_REQUESTS;
    } catch {
      return INITIAL_REQUESTS;
    }
  });
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [filterStatus, setFilterStatus] = useState<string>('all');
  const [filterDepartment, setFilterDepartment] = useState<string>('all');
  const [filterPriority, setFilterPriority] = useState<string>('all');
  const [search, setSearch] = useState<string>('');
  const [viewMode, setViewMode] = useState<'table' | 'cards'>('table');
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Modal State for New Customized Request
  const [isModalOpen, setIsModalOpen] = useState<boolean>(false);
  const [selectedEmpId, setSelectedEmpId] = useState<string>(employees[0]?.id || 'W2C-001');
  const [requestType, setRequestType] = useState<string>('Salary Slip');
  const [requestCategory, setRequestCategory] = useState<string>('Payslip Copy');
  const [requestTitle, setRequestTitle] = useState<string>('');
  const [priority, setPriority] = useState<'Low' | 'Medium' | 'High' | 'Urgent'>('Medium');
  const [comments, setComments] = useState<string>('');
  const [amount, setAmount] = useState<string>('');
  const [targetMonthYear, setTargetMonthYear] = useState<string>('2026-07');
  const [documentType, setDocumentType] = useState<string>('Experience Certificate');

  // Action / Details Modal State
  const [selectedRequestForDetails, setSelectedRequestForDetails] = useState<HRRequest | null>(null);
  const [resolutionInput, setResolutionInput] = useState<string>('');
  const [actionType, setActionType] = useState<'approve' | 'process' | 'complete' | 'reject' | null>(null);
  const [requestToDelete, setRequestToDelete] = useState<HRRequest | null>(null);

  // Sync with LocalStorage
  React.useEffect(() => {
    try {
      localStorage.setItem('asap_hr_requests', JSON.stringify(requestsList));
    } catch (err) {
      console.warn('Could not save requests to localStorage:', err);
    }
  }, [requestsList]);

  // Toast message auto-dismiss
  React.useEffect(() => {
    if (toastMessage) {
      const timer = setTimeout(() => setToastMessage(null), 4000);
      return () => clearTimeout(timer);
    }
  }, [toastMessage]);

  // Active Employees List
  const activeEmps = employees.filter((e) => e.status === 'active');
  const selectedEmp = activeEmps.find((e) => e.id === selectedEmpId) || activeEmps[0];

  // Unique departments for filter
  const departments = Array.from(new Set(employees.map((e) => e.department))).filter(Boolean);

  // Auto-fill Title when type or category changes in creation modal
  const handleTypeChange = (type: string) => {
    setRequestType(type);
    if (type === 'Salary Slip') {
      setRequestCategory('Payslip Copy');
      setRequestTitle(`Salary Slip Copy Request for ${targetMonthYear}`);
    } else if (type === 'Document Request') {
      setRequestCategory('Official Certificate');
      setRequestTitle(`Official ${documentType} Request`);
    } else if (type === 'ID Replacement') {
      setRequestCategory('Lost / Damaged Badge');
      setRequestTitle('Employee Smart ID & Access Badge Replacement');
    } else if (type === 'Asset & Hardware') {
      setRequestCategory('Hardware Upgrade');
      setRequestTitle('Laptop / Accessory Upgrade Request');
    } else if (type === 'Expense Reimbursement') {
      setRequestCategory('Travel & Client Expense');
      setRequestTitle('Business Expense Reimbursement Request');
    } else if (type === 'Shift Swap') {
      setRequestCategory('Shift Change');
      setRequestTitle('Shift Schedule Swap Request');
    } else {
      setRequestCategory('General Inquiry');
      setRequestTitle('General HR Request');
    }
  };

  // Submit New Customized Request
  const handleCreateRequest = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedEmp) {
      setToastMessage('⚠️ Please select an employee.');
      return;
    }

    if (!requestTitle.trim()) {
      setToastMessage('⚠️ Please enter a request title or subject.');
      return;
    }

    const newReq: HRRequest = {
      id: `REQ-${new Date().getFullYear()}-${String(Date.now()).slice(-4)}`,
      empId: selectedEmp.id,
      empName: selectedEmp.name,
      department: selectedEmp.department,
      type: requestType,
      category: requestCategory,
      title: requestTitle,
      dateSubmitted: new Date().toISOString().split('T')[0],
      priority,
      status: 'Pending',
      comments: comments.trim() || 'No additional comments provided.',
      amount: amount ? Number(amount) : undefined,
      targetMonthYear: requestType === 'Salary Slip' ? targetMonthYear : undefined,
      documentType: requestType === 'Document Request' ? documentType : undefined,
    };

    setRequestsList((prev) => [newReq, ...prev]);
    setIsModalOpen(false);
    setComments('');
    setAmount('');
    setRequestTitle('');
  };

  // Update Request Status with Resolution Note
  const handleExecuteStatusUpdate = () => {
    if (!selectedRequestForDetails || !actionType) return;

    let newStatus: HRRequest['status'] = selectedRequestForDetails.status;
    if (actionType === 'approve') newStatus = 'Approved';
    if (actionType === 'process') newStatus = 'In Processing';
    if (actionType === 'complete') newStatus = 'Completed';
    if (actionType === 'reject') newStatus = 'Rejected';

    setRequestsList((prev) =>
      prev.map((r) =>
        r.id === selectedRequestForDetails.id
          ? {
              ...r,
              status: newStatus,
              approver: 'HR Operations',
              resolutionNote: resolutionInput.trim() || r.resolutionNote || 'Updated by HR Admin.',
            }
          : r
      )
    );

    setSelectedRequestForDetails(null);
    setActionType(null);
    setResolutionInput('');
  };

  // Delete Request Handlers (In-app safe confirmation)
  const handleOpenDeleteModal = (req: HRRequest) => {
    setRequestToDelete(req);
  };

  const handleConfirmDelete = () => {
    if (!requestToDelete) return;
    const deletedId = requestToDelete.id;
    const deletedTitle = requestToDelete.title;
    setRequestsList((prev) => prev.filter((r) => r.id !== deletedId));
    if (selectedRequestForDetails?.id === deletedId) {
      setSelectedRequestForDetails(null);
    }
    setRequestToDelete(null);
    setToastMessage(`Request "${deletedTitle}" (${deletedId}) was successfully deleted.`);
  };

  // Filter Requests
  const filteredRequests = requestsList.filter((req) => {
    // Category match
    if (selectedCategory !== 'all' && req.type !== selectedCategory) return false;

    // Status match
    if (filterStatus !== 'all' && req.status !== filterStatus) return false;

    // Department match
    if (filterDepartment !== 'all' && req.department !== filterDepartment) return false;

    // Priority match
    if (filterPriority !== 'all' && req.priority !== filterPriority) return false;

    // Search query
    if (search.trim()) {
      const q = search.toLowerCase();
      const matchName = req.empName.toLowerCase().includes(q);
      const matchId = req.empId.toLowerCase().includes(q);
      const matchTitle = req.title.toLowerCase().includes(q);
      const matchCategory = (req.category || '').toLowerCase().includes(q);
      const matchDept = (req.department || '').toLowerCase().includes(q);
      if (!matchName && !matchId && !matchTitle && !matchCategory && !matchDept) return false;
    }

    return true;
  });

  // Summary Metrics
  const pendingCount = requestsList.filter((r) => r.status === 'Pending').length;
  const processingCount = requestsList.filter((r) => r.status === 'In Processing').length;
  const approvedCount = requestsList.filter((r) => r.status === 'Approved').length;
  const completedCount = requestsList.filter((r) => r.status === 'Completed').length;
  const totalReimbursementClaimed = requestsList
    .filter((r) => r.amount && r.status !== 'Rejected')
    .reduce((sum, r) => sum + (r.amount || 0), 0);

  // Export CSV Report
  const handleExportReport = () => {
    const reportData = filteredRequests.map((r) => ({
      'Request ID': r.id,
      'Employee ID': r.empId,
      'Employee Name': r.empName,
      Department: r.department || 'General',
      'Request Type': r.type,
      Category: r.category || 'General',
      Title: r.title,
      'Date Submitted': r.dateSubmitted,
      'Target Period': r.targetMonthYear || 'N/A',
      'Document Subtype': r.documentType || 'N/A',
      'Amount (INR)': r.amount ? `Rs. ${r.amount}` : 'N/A',
      Priority: r.priority || 'Medium',
      Status: r.status,
      'Approver / HR': r.approver || 'Pending',
      Comments: r.comments || '',
      'Resolution Note': r.resolutionNote || '',
    }));

    exportCSV(reportData, `HR_Employee_Requests_Report_${new Date().toISOString().split('T')[0]}.csv`);
  };

  return (
    <div className="space-y-6">
      {/* Toast Notification Alert */}
      {toastMessage && (
        <div className="bg-emerald-600 text-white px-5 py-3.5 rounded-2xl shadow-md flex items-center justify-between animate-in fade-in slide-in-from-top duration-200">
          <div className="flex items-center gap-3">
            <CheckCircle2 className="w-5 h-5 text-emerald-200 shrink-0" />
            <span className="text-xs font-bold">{toastMessage}</span>
          </div>
          <button
            onClick={() => setToastMessage(null)}
            className="p-1 text-white/80 hover:text-white rounded-lg hover:bg-white/10 transition cursor-pointer"
            title="Dismiss"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Top Banner Header */}
      <div className="bg-slate-900 text-white rounded-3xl p-6 md:p-8 shadow-lg relative overflow-hidden">
        <div className="absolute -right-10 -bottom-10 w-64 h-64 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/20 text-emerald-300 text-xs font-bold border border-emerald-500/30">
              <Inbox className="w-3.5 h-3.5" />
              <span>CUSTOM EMPLOYEE REQUEST MANAGEMENT HUB</span>
            </div>
            <h1 className="text-2xl md:text-3xl font-extrabold tracking-tight">
              Employee Requests & Operations
            </h1>
            <p className="text-xs md:text-sm text-slate-300 max-w-2xl leading-relaxed">
              Process customized employee requests for Salary Slips, Document Certificates, ID Badge replacements, Asset support, Expense Reimbursements, and General HR queries.
            </p>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <button
              onClick={handleExportReport}
              className="px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 text-white font-bold text-xs transition border border-white/10 flex items-center gap-2 cursor-pointer"
            >
              <Download className="w-4 h-4 text-emerald-400" />
              <span>Export CSV Report</span>
            </button>

            <button
              onClick={() => setIsModalOpen(true)}
              className="px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-extrabold text-xs transition shadow-md flex items-center gap-2 cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>+ New Customized Request</span>
            </button>
          </div>
        </div>
      </div>

      {/* Metrics Bar */}
      <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
        <div className="bg-white rounded-2xl p-4 border border-slate-200/90 shadow-2xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-500">Pending Review</span>
            <div className="p-2 bg-amber-50 text-amber-800 rounded-xl">
              <Clock className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl font-black text-slate-900 mt-2 font-mono">{pendingCount}</div>
          <div className="text-[11px] text-amber-700 font-bold mt-1">Needs HR Action</div>
        </div>

        <div className="bg-white rounded-2xl p-4 border border-slate-200/90 shadow-2xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-500">In Processing</span>
            <div className="p-2 bg-blue-50 text-blue-800 rounded-xl">
              <RefreshCw className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl font-black text-slate-900 mt-2 font-mono">{processingCount}</div>
          <div className="text-[11px] text-blue-700 font-bold mt-1">In Progress</div>
        </div>

        <div className="bg-white rounded-2xl p-4 border border-slate-200/90 shadow-2xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-500">Approved</span>
            <div className="p-2 bg-emerald-50 text-emerald-800 rounded-xl">
              <CheckCircle2 className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl font-black text-slate-900 mt-2 font-mono">{approvedCount}</div>
          <div className="text-[11px] text-emerald-700 font-bold mt-1">Approved Requests</div>
        </div>

        <div className="bg-white rounded-2xl p-4 border border-slate-200/90 shadow-2xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-500">Completed</span>
            <div className="p-2 bg-indigo-50 text-indigo-800 rounded-xl">
              <ShieldCheck className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl font-black text-slate-900 mt-2 font-mono">{completedCount}</div>
          <div className="text-[11px] text-indigo-700 font-bold mt-1">Fulfilled / Dispatched</div>
        </div>

        <div className="bg-white rounded-2xl p-4 border border-slate-200/90 shadow-2xs col-span-2 sm:col-span-1">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-500">Claims Value</span>
            <div className="p-2 bg-teal-50 text-teal-800 rounded-xl">
              <DollarSign className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl font-black text-slate-900 mt-2 font-mono">
            ₹{totalReimbursementClaimed.toLocaleString('en-IN')}
          </div>
          <div className="text-[11px] text-teal-700 font-bold mt-1">Active Expense Claims</div>
        </div>
      </div>

      {/* Category Tabs & Quick Selectors */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none">
        {REQUEST_CATEGORIES.map((cat) => {
          const Icon = cat.icon;
          const isActive = selectedCategory === cat.id;
          const count =
            cat.id === 'all'
              ? requestsList.length
              : requestsList.filter((r) => r.type === cat.id).length;

          return (
            <button
              key={cat.id}
              onClick={() => setSelectedCategory(cat.id)}
              className={`px-4 py-2.5 rounded-xl text-xs font-bold transition flex items-center gap-2 shrink-0 cursor-pointer border ${
                isActive
                  ? 'bg-slate-900 text-white border-slate-900 shadow-xs'
                  : 'bg-white hover:bg-slate-100 text-slate-700 border-slate-200/90'
              }`}
            >
              <Icon className={`w-3.5 h-3.5 ${isActive ? 'text-emerald-400' : 'text-slate-500'}`} />
              <span>{cat.name}</span>
              <span
                className={`px-1.5 py-0.5 rounded-full text-[10px] font-mono font-bold ${
                  isActive ? 'bg-white/20 text-white' : 'bg-slate-100 text-slate-600'
                }`}
              >
                {count}
              </span>
            </button>
          );
        })}
      </div>

      {/* Control Filter Bar */}
      <div className="bg-white rounded-2xl p-4 border border-slate-200/90 shadow-2xs space-y-3">
        <div className="flex flex-col sm:flex-row items-center justify-between gap-3">
          {/* Search Box */}
          <div className="relative w-full sm:w-80">
            <Search className="w-4 h-4 absolute left-3.5 top-2.5 text-slate-400" />
            <input
              type="text"
              placeholder="Search employee, request ID, category..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-9 pr-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium focus:bg-white focus:ring-2 focus:ring-slate-900 outline-none"
            />
          </div>

          {/* Filter Dropdowns */}
          <div className="flex items-center gap-2 flex-wrap w-full sm:w-auto">
            {/* Status */}
            <select
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value)}
              className="py-2 px-3 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-700 outline-none cursor-pointer focus:bg-white"
            >
              <option value="all">All Statuses</option>
              <option value="Pending">Pending Only</option>
              <option value="In Processing">In Processing</option>
              <option value="Approved">Approved</option>
              <option value="Completed">Completed</option>
              <option value="Rejected">Rejected</option>
            </select>

            {/* Department */}
            <select
              value={filterDepartment}
              onChange={(e) => setFilterDepartment(e.target.value)}
              className="py-2 px-3 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-700 outline-none cursor-pointer focus:bg-white"
            >
              <option value="all">All Departments</option>
              {departments.map((d) => (
                <option key={d} value={d}>
                  {d}
                </option>
              ))}
            </select>

            {/* Priority */}
            <select
              value={filterPriority}
              onChange={(e) => setFilterPriority(e.target.value)}
              className="py-2 px-3 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-700 outline-none cursor-pointer focus:bg-white"
            >
              <option value="all">All Priorities</option>
              <option value="Urgent">Urgent</option>
              <option value="High">High</option>
              <option value="Medium">Medium</option>
              <option value="Low">Low</option>
            </select>

            {/* View Mode Toggle */}
            <div className="flex items-center bg-slate-100 p-1 rounded-xl border border-slate-200">
              <button
                onClick={() => setViewMode('table')}
                className={`p-1.5 rounded-lg text-xs font-bold transition cursor-pointer ${
                  viewMode === 'table' ? 'bg-white text-slate-900 shadow-2xs' : 'text-slate-500'
                }`}
                title="Table View"
              >
                <List className="w-4 h-4" />
              </button>
              <button
                onClick={() => setViewMode('cards')}
                className={`p-1.5 rounded-lg text-xs font-bold transition cursor-pointer ${
                  viewMode === 'cards' ? 'bg-white text-slate-900 shadow-2xs' : 'text-slate-500'
                }`}
                title="Grid Cards View"
              >
                <Grid className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Main List Display: Table View or Cards View */}
      {viewMode === 'table' ? (
        <div className="bg-white border border-slate-200/90 rounded-2xl overflow-hidden shadow-2xs">
          <div className="p-4 bg-slate-50 border-b border-slate-200 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Inbox className="w-4 h-4 text-emerald-600" />
              <h3 className="font-bold text-slate-800 text-xs uppercase tracking-wider">
                Employee Requests ({filteredRequests.length})
              </h3>
            </div>
            <span className="text-[11px] text-slate-500 font-medium font-mono">
              Showing filtered requests
            </span>
          </div>

          {filteredRequests.length === 0 ? (
            <div className="p-12 text-center text-slate-400 space-y-2">
              <Inbox className="w-10 h-10 mx-auto text-slate-300" />
              <p className="text-xs font-semibold text-slate-600">No requests found matching your filter criteria.</p>
              <p className="text-[11px] text-slate-400">Try adjusting your category, status, or search keywords.</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-100 text-slate-700 font-bold uppercase text-[10px] tracking-wider border-b border-slate-200">
                  <tr>
                    <th className="py-3.5 px-4">Request ID & Date</th>
                    <th className="py-3.5 px-4">Employee</th>
                    <th className="py-3.5 px-3">Type & Category</th>
                    <th className="py-3.5 px-4 max-w-xs">Title & Details</th>
                    <th className="py-3.5 px-3 text-center">Priority</th>
                    <th className="py-3.5 px-3 text-center">Status</th>
                    <th className="py-3.5 px-4 text-right">HR Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 font-medium">
                  {filteredRequests.map((req) => (
                    <tr key={req.id} className="hover:bg-slate-50/80 transition">
                      <td className="py-3.5 px-4 font-mono">
                        <div className="font-extrabold text-slate-900">{req.id}</div>
                        <div className="text-[10px] text-slate-500">{req.dateSubmitted}</div>
                      </td>

                      <td className="py-3.5 px-4">
                        <div className="font-extrabold text-slate-900">{req.empName}</div>
                        <div className="text-[10px] text-slate-500 font-mono">
                          {req.empId} • {req.department || 'General'}
                        </div>
                      </td>

                      <td className="py-3.5 px-3">
                        <span className="inline-block px-2.5 py-0.5 rounded-md text-[10px] font-extrabold bg-slate-100 text-slate-800 border border-slate-200 uppercase">
                          {req.type}
                        </span>
                        {req.category && (
                          <div className="text-[10px] text-slate-500 font-semibold mt-0.5">
                            {req.category}
                          </div>
                        )}
                      </td>

                      <td className="py-3.5 px-4 max-w-xs">
                        <div className="font-bold text-slate-900 truncate">{req.title}</div>
                        <div className="text-[11px] text-slate-500 truncate" title={req.comments}>
                          {req.comments}
                        </div>
                        {req.amount && (
                          <span className="inline-block mt-1 text-[11px] font-mono font-bold text-emerald-800 bg-emerald-50 px-2 py-0.5 rounded-md border border-emerald-200">
                            Amount: ₹{req.amount.toLocaleString('en-IN')}
                          </span>
                        )}
                      </td>

                      <td className="py-3.5 px-3 text-center">
                        <span
                          className={`inline-block px-2 py-0.5 rounded-md text-[10px] font-extrabold ${
                            req.priority === 'Urgent'
                              ? 'bg-rose-100 text-rose-800 border border-rose-300'
                              : req.priority === 'High'
                              ? 'bg-amber-100 text-amber-900 border border-amber-300'
                              : req.priority === 'Medium'
                              ? 'bg-blue-50 text-blue-800 border border-blue-200'
                              : 'bg-slate-100 text-slate-700'
                          }`}
                        >
                          {req.priority || 'Medium'}
                        </span>
                      </td>

                      <td className="py-3.5 px-3 text-center">
                        <span
                          className={`inline-block px-2.5 py-1 rounded-full text-[10px] font-black uppercase tracking-wider ${
                            req.status === 'Approved'
                              ? 'bg-emerald-100 text-emerald-800'
                              : req.status === 'Completed'
                              ? 'bg-indigo-100 text-indigo-800'
                              : req.status === 'In Processing'
                              ? 'bg-blue-100 text-blue-800'
                              : req.status === 'Rejected'
                              ? 'bg-rose-100 text-rose-800'
                              : 'bg-amber-100 text-amber-900'
                          }`}
                        >
                          {req.status}
                        </span>
                      </td>

                      <td className="py-3.5 px-4 text-right">
                        <div className="flex items-center justify-end gap-1.5">
                          <button
                            onClick={() => setSelectedRequestForDetails(req)}
                            className="flex items-center gap-1 px-3 py-1.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs shadow-2xs transition cursor-pointer"
                            title="Manage & Update Request Status"
                          >
                            <span>Manage</span>
                          </button>
                          <button
                            onClick={() => handleOpenDeleteModal(req)}
                            className="p-1.5 rounded-xl text-rose-500 hover:text-rose-700 hover:bg-rose-50 border border-slate-200 hover:border-rose-200 transition cursor-pointer"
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
      ) : (
        /* Grid Cards View */
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredRequests.map((req) => (
            <div
              key={req.id}
              className="bg-white rounded-2xl border border-slate-200/90 p-5 shadow-2xs space-y-4 flex flex-col justify-between hover:border-slate-300 transition"
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between border-b border-slate-100 pb-2">
                  <span className="text-[10px] font-mono font-extrabold text-slate-400">
                    {req.id} • {req.dateSubmitted}
                  </span>
                  <span
                    className={`px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase ${
                      req.status === 'Approved'
                        ? 'bg-emerald-100 text-emerald-800'
                        : req.status === 'Completed'
                        ? 'bg-indigo-100 text-indigo-800'
                        : req.status === 'In Processing'
                        ? 'bg-blue-100 text-blue-800'
                        : req.status === 'Rejected'
                        ? 'bg-rose-100 text-rose-800'
                        : 'bg-amber-100 text-amber-900'
                    }`}
                  >
                    {req.status}
                  </span>
                </div>

                <div>
                  <div className="flex items-center gap-1.5 text-xs font-extrabold text-slate-900">
                    <span>{req.empName}</span>
                    <span className="text-[10px] text-slate-500 font-normal">({req.empId})</span>
                  </div>
                  <div className="text-[10px] text-slate-500 font-medium">{req.department}</div>
                </div>

                <div className="p-3 bg-slate-50 rounded-xl space-y-1">
                  <div className="flex items-center justify-between text-[10px] font-bold text-slate-500">
                    <span>TYPE: {req.type}</span>
                    <span className="text-slate-700">{req.category}</span>
                  </div>
                  <h4 className="text-xs font-bold text-slate-900 leading-snug">{req.title}</h4>
                  <p className="text-[11px] text-slate-600 line-clamp-2">{req.comments}</p>
                  {req.amount && (
                    <div className="text-xs font-mono font-black text-emerald-800 pt-1">
                      Amount: ₹{req.amount.toLocaleString('en-IN')}
                    </div>
                  )}
                </div>

                {req.resolutionNote && (
                  <div className="p-2.5 bg-blue-50/70 border border-blue-200/60 rounded-xl text-[11px] text-blue-900">
                    <span className="font-bold block text-[10px] text-blue-700 uppercase">HR Note:</span>
                    {req.resolutionNote}
                  </div>
                )}
              </div>

              <div className="pt-3 border-t border-slate-100 flex items-center justify-between">
                <span className="text-[10px] font-bold text-slate-400">
                  Priority: <strong className="text-slate-700">{req.priority || 'Medium'}</strong>
                </span>

                <div className="flex items-center gap-1.5">
                  <button
                    onClick={() => handleOpenDeleteModal(req)}
                    className="p-1.5 rounded-xl text-rose-500 hover:text-rose-700 hover:bg-rose-50 border border-slate-200 hover:border-rose-200 transition cursor-pointer"
                    title="Delete Request"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                  <button
                    onClick={() => setSelectedRequestForDetails(req)}
                    className="px-3 py-1.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs cursor-pointer transition flex items-center gap-1"
                  >
                    <span>Manage Request</span>
                    <ChevronRight className="w-3.5 h-3.5 text-emerald-400" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* CREATE NEW CUSTOMIZED REQUEST MODAL */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-xl w-full p-6 md:p-8 shadow-2xl space-y-5 max-h-[90vh] overflow-y-auto animate-in fade-in">
            <div className="flex items-center justify-between border-b border-slate-100 pb-4">
              <div className="flex items-center gap-2.5">
                <div className="w-10 h-10 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-700 flex items-center justify-center font-bold">
                  <Plus className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-base font-extrabold text-slate-900">
                    Create Customized Employee Request
                  </h3>
                  <p className="text-xs text-slate-500">
                    Submit a customized request for salary slips, documents, ID cards, hardware or expense claims.
                  </p>
                </div>
              </div>

              <button
                onClick={() => setIsModalOpen(false)}
                className="p-1.5 rounded-xl text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateRequest} className="space-y-4">
              {/* Select Employee */}
              <div>
                <label className="block text-xs font-bold text-slate-800 mb-1">
                  Select Employee *
                </label>
                <select
                  value={selectedEmpId}
                  onChange={(e) => setSelectedEmpId(e.target.value)}
                  className="w-full text-xs font-semibold p-3 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-slate-900 cursor-pointer"
                >
                  {activeEmps.map((emp) => (
                    <option key={emp.id} value={emp.id}>
                      {emp.name} ({emp.id}) — {emp.department}
                    </option>
                  ))}
                </select>
              </div>

              {/* Request Category Cards */}
              <div>
                <label className="block text-xs font-bold text-slate-800 mb-2">
                  Request Type Category *
                </label>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                  {[
                    { type: 'Salary Slip', label: 'Salary Slip / Payslip', icon: FileSpreadsheet },
                    { type: 'Document Request', label: 'Document / Certificate', icon: FileText },
                    { type: 'ID Replacement', label: 'ID Card / Badge', icon: CreditCard },
                    { type: 'Asset & Hardware', label: 'Asset & Laptop', icon: Laptop },
                    { type: 'Expense Reimbursement', label: 'Expense Reimbursement', icon: DollarSign },
                    { type: 'Shift Swap', label: 'Shift & General HR', icon: RefreshCw },
                  ].map((item) => {
                    const ItemIcon = item.icon;
                    const isSelected = requestType === item.type;
                    return (
                      <button
                        type="button"
                        key={item.type}
                        onClick={() => handleTypeChange(item.type)}
                        className={`p-3 rounded-xl text-left border text-xs font-bold transition flex flex-col gap-1.5 cursor-pointer ${
                          isSelected
                            ? 'bg-slate-900 text-white border-slate-900 shadow-xs'
                            : 'bg-slate-50 hover:bg-slate-100 text-slate-700 border-slate-200'
                        }`}
                      >
                        <ItemIcon className={`w-4 h-4 ${isSelected ? 'text-emerald-400' : 'text-slate-500'}`} />
                        <span className="text-[11px] leading-tight">{item.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Conditional Fields Based on Type */}
              {requestType === 'Salary Slip' && (
                <div className="p-3.5 bg-slate-50 border border-slate-200 rounded-2xl space-y-3">
                  <div className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
                    <FileSpreadsheet className="w-4 h-4 text-emerald-600" />
                    <span>Payslip Period Selection</span>
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                        Target Period (YYYY-MM)
                      </label>
                      <input
                        type="month"
                        value={targetMonthYear}
                        onChange={(e) => {
                          setTargetMonthYear(e.target.value);
                          setRequestTitle(`Salary Slip Copy Request for ${e.target.value}`);
                        }}
                        className="w-full text-xs font-mono p-2.5 rounded-xl border border-slate-200 bg-white focus:outline-none focus:ring-2 focus:ring-slate-900"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                        Purpose
                      </label>
                      <select
                        value={requestCategory}
                        onChange={(e) => setRequestCategory(e.target.value)}
                        className="w-full text-xs p-2.5 rounded-xl border border-slate-200 bg-white focus:outline-none focus:ring-2 focus:ring-slate-900 cursor-pointer"
                      >
                        <option value="Home / Personal Loan Verification">Bank / Home Loan Verification</option>
                        <option value="Visa / Immigration Application">Visa / Travel Immigration</option>
                        <option value="Income Tax / ITR Computation">Income Tax & ITR Filing</option>
                        <option value="Personal Digital Copy">Personal Digital Backup</option>
                      </select>
                    </div>
                  </div>
                </div>
              )}

              {requestType === 'Document Request' && (
                <div className="p-3.5 bg-slate-50 border border-slate-200 rounded-2xl space-y-3">
                  <div className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
                    <FileText className="w-4 h-4 text-emerald-600" />
                    <span>Document & Certificate Specifics</span>
                  </div>
                  <div>
                    <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                      Required Document Type
                    </label>
                    <select
                      value={documentType}
                      onChange={(e) => {
                        setDocumentType(e.target.value);
                        setRequestTitle(`Official ${e.target.value} Request`);
                      }}
                      className="w-full text-xs p-2.5 rounded-xl border border-slate-200 bg-white focus:outline-none focus:ring-2 focus:ring-slate-900 cursor-pointer"
                    >
                      <option value="Experience Certificate">Experience Certificate</option>
                      <option value="Relieving Letter">Relieving Letter</option>
                      <option value="Salary Certificate">Official Salary Certificate</option>
                      <option value="NOC for Passport / Visa">NOC (No Objection Certificate)</option>
                      <option value="Form 16 Tax Certificate">Form 16 Tax Certificate</option>
                      <option value="Address & Identity Proof">Address / Identity Proof Letter</option>
                      <option value="Training & Skill Certificate">Training / Skill Completion Certificate</option>
                    </select>
                  </div>
                </div>
              )}

              {requestType === 'Expense Reimbursement' && (
                <div className="p-3.5 bg-slate-50 border border-slate-200 rounded-2xl space-y-3">
                  <div className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
                    <DollarSign className="w-4 h-4 text-emerald-600" />
                    <span>Expense Claim Details</span>
                  </div>
                  <div>
                    <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                      Claim Amount (₹) *
                    </label>
                    <input
                      type="number"
                      placeholder="e.g. 4500"
                      value={amount}
                      onChange={(e) => setAmount(e.target.value)}
                      className="w-full text-xs font-mono p-2.5 rounded-xl border border-slate-200 bg-white focus:outline-none focus:ring-2 focus:ring-slate-900"
                    />
                  </div>
                </div>
              )}

              {/* Subject / Title */}
              <div>
                <label className="block text-xs font-bold text-slate-800 mb-1">
                  Request Subject / Title *
                </label>
                <input
                  type="text"
                  required
                  value={requestTitle}
                  onChange={(e) => setRequestTitle(e.target.value)}
                  placeholder="Title describing employee requirement..."
                  className="w-full text-xs font-semibold p-3 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-slate-900"
                />
              </div>

              {/* Priority */}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-800 mb-1">
                    Urgency Priority
                  </label>
                  <select
                    value={priority}
                    onChange={(e) => setPriority(e.target.value as any)}
                    className="w-full text-xs font-bold p-3 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-slate-900 cursor-pointer"
                  >
                    <option value="Low">Low</option>
                    <option value="Medium">Medium</option>
                    <option value="High">High</option>
                    <option value="Urgent">Urgent</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-800 mb-1">
                    Custom Sub-Category
                  </label>
                  <input
                    type="text"
                    value={requestCategory}
                    onChange={(e) => setRequestCategory(e.target.value)}
                    placeholder="e.g. Bank Loan, Lost Badge..."
                    className="w-full text-xs font-semibold p-3 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-slate-900"
                  />
                </div>
              </div>

              {/* Comments / Details */}
              <div>
                <label className="block text-xs font-bold text-slate-800 mb-1">
                  Details & Reasons *
                </label>
                <textarea
                  rows={3}
                  required
                  value={comments}
                  onChange={(e) => setComments(e.target.value)}
                  placeholder="Detailed justification or additional instructions for HR team..."
                  className="w-full text-xs p-3 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-slate-900 resize-none"
                />
              </div>

              {/* Modal Buttons */}
              <div className="pt-3 border-t border-slate-100 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2.5 rounded-xl border border-slate-200 text-slate-700 font-bold text-xs hover:bg-slate-100 transition cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-6 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-extrabold text-xs transition shadow-xs flex items-center gap-2 cursor-pointer"
                >
                  <Send className="w-4 h-4 text-emerald-400" />
                  <span>Submit Customized Request</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MANAGE & RESOLUTION MODAL */}
      {selectedRequestForDetails && (
        <div className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 shadow-2xl space-y-5 animate-in fade-in">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div className="space-y-0.5">
                <span className="text-[10px] font-mono font-bold text-slate-400 uppercase">
                  {selectedRequestForDetails.id} • {selectedRequestForDetails.dateSubmitted}
                </span>
                <h3 className="text-sm font-extrabold text-slate-900">
                  Manage Employee Request
                </h3>
              </div>

              <button
                onClick={() => {
                  setSelectedRequestForDetails(null);
                  setActionType(null);
                }}
                className="p-1.5 rounded-xl text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Employee & Request Overview */}
            <div className="p-4 bg-slate-50 rounded-2xl space-y-2 border border-slate-200/80">
              <div className="flex justify-between items-start">
                <div>
                  <div className="font-extrabold text-slate-900 text-xs">
                    {selectedRequestForDetails.empName} ({selectedRequestForDetails.empId})
                  </div>
                  <div className="text-[11px] text-slate-500 font-medium">
                    Department: {selectedRequestForDetails.department || 'General'}
                  </div>
                </div>
                <span
                  className={`px-2 py-0.5 rounded-full text-[10px] font-black uppercase ${
                    selectedRequestForDetails.status === 'Approved'
                      ? 'bg-emerald-100 text-emerald-800'
                      : selectedRequestForDetails.status === 'Completed'
                      ? 'bg-indigo-100 text-indigo-800'
                      : selectedRequestForDetails.status === 'In Processing'
                      ? 'bg-blue-100 text-blue-800'
                      : selectedRequestForDetails.status === 'Rejected'
                      ? 'bg-rose-100 text-rose-800'
                      : 'bg-amber-100 text-amber-900'
                  }`}
                >
                  {selectedRequestForDetails.status}
                </span>
              </div>

              <div className="pt-2 border-t border-slate-200/60">
                <div className="text-xs font-bold text-slate-900">{selectedRequestForDetails.title}</div>
                <div className="text-[11px] text-slate-600 mt-1 leading-relaxed">
                  {selectedRequestForDetails.comments}
                </div>
                {selectedRequestForDetails.amount && (
                  <div className="text-xs font-mono font-bold text-emerald-800 mt-1">
                    Claim Amount: ₹{selectedRequestForDetails.amount.toLocaleString('en-IN')}
                  </div>
                )}
              </div>
            </div>

            {/* Quick Action Selector */}
            <div className="space-y-2">
              <label className="block text-xs font-bold text-slate-800">
                Select Resolution Action
              </label>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                <button
                  type="button"
                  onClick={() => setActionType('approve')}
                  className={`p-2 rounded-xl text-xs font-bold border transition cursor-pointer ${
                    actionType === 'approve'
                      ? 'bg-emerald-700 text-white border-emerald-700'
                      : 'bg-emerald-50 text-emerald-800 border-emerald-200 hover:bg-emerald-100'
                  }`}
                >
                  Approve
                </button>
                <button
                  type="button"
                  onClick={() => setActionType('process')}
                  className={`p-2 rounded-xl text-xs font-bold border transition cursor-pointer ${
                    actionType === 'process'
                      ? 'bg-blue-700 text-white border-blue-700'
                      : 'bg-blue-50 text-blue-800 border-blue-200 hover:bg-blue-100'
                  }`}
                >
                  In Processing
                </button>
                <button
                  type="button"
                  onClick={() => setActionType('complete')}
                  className={`p-2 rounded-xl text-xs font-bold border transition cursor-pointer ${
                    actionType === 'complete'
                      ? 'bg-indigo-700 text-white border-indigo-700'
                      : 'bg-indigo-50 text-indigo-800 border-indigo-200 hover:bg-indigo-100'
                  }`}
                >
                  Mark Complete
                </button>
                <button
                  type="button"
                  onClick={() => setActionType('reject')}
                  className={`p-2 rounded-xl text-xs font-bold border transition cursor-pointer ${
                    actionType === 'reject'
                      ? 'bg-rose-700 text-white border-rose-700'
                      : 'bg-rose-50 text-rose-800 border-rose-200 hover:bg-rose-100'
                  }`}
                >
                  Reject
                </button>
              </div>
            </div>

            {/* Resolution Note Input */}
            <div>
              <label className="block text-xs font-bold text-slate-800 mb-1">
                HR Resolution / Status Note
              </label>
              <textarea
                rows={2}
                value={resolutionInput}
                onChange={(e) => setResolutionInput(e.target.value)}
                placeholder="e.g. Payslip PDF sent to employee email / ID printed and sent to reception..."
                className="w-full text-xs p-3 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-slate-900 resize-none"
              />
            </div>

            {/* Modal Actions */}
            <div className="pt-3 border-t border-slate-100 flex items-center justify-between">
              <button
                type="button"
                onClick={() => {
                  const req = selectedRequestForDetails;
                  setSelectedRequestForDetails(null);
                  handleOpenDeleteModal(req);
                }}
                className="px-3 py-1.5 rounded-xl text-rose-600 hover:bg-rose-50 text-xs font-bold transition flex items-center gap-1 cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Delete</span>
              </button>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setSelectedRequestForDetails(null);
                    setActionType(null);
                  }}
                  className="px-4 py-2 rounded-xl border border-slate-200 text-slate-700 font-bold text-xs hover:bg-slate-100 transition cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  disabled={!actionType}
                  onClick={handleExecuteStatusUpdate}
                  className={`px-5 py-2 rounded-xl text-white font-extrabold text-xs transition shadow-xs cursor-pointer ${
                    actionType
                      ? 'bg-slate-900 hover:bg-slate-800'
                      : 'bg-slate-300 cursor-not-allowed'
                  }`}
                >
                  Save Status
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* IN-APP CONFIRMATION MODAL FOR DELETING REQUEST */}
      {requestToDelete && (
        <div className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-xs flex items-center justify-center p-4 animate-in fade-in">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl space-y-4 border border-slate-200">
            <div className="flex items-center gap-3 text-rose-600">
              <div className="w-10 h-10 rounded-2xl bg-rose-50 border border-rose-200 flex items-center justify-center shrink-0">
                <Trash2 className="w-5 h-5 text-rose-600" />
              </div>
              <div>
                <h3 className="text-base font-extrabold text-slate-900">
                  Delete Employee Request?
                </h3>
                <p className="text-xs text-slate-500 font-mono">
                  {requestToDelete.id}
                </p>
              </div>
            </div>

            <div className="bg-rose-50/70 border border-rose-200/80 rounded-2xl p-4 space-y-1.5 text-xs">
              <div className="font-bold text-slate-900">
                {requestToDelete.title}
              </div>
              <div className="text-slate-600">
                Employee: <span className="font-semibold text-slate-800">{requestToDelete.empName}</span> ({requestToDelete.empId})
              </div>
              <div className="text-[11px] text-slate-500">
                Type: {requestToDelete.type} • Status: {requestToDelete.status}
              </div>
              <p className="text-[11px] text-rose-700 font-medium pt-1">
                Are you sure you want to permanently delete this request record? This action cannot be undone.
              </p>
            </div>

            <div className="flex items-center justify-end gap-2.5 pt-2">
              <button
                type="button"
                onClick={() => setRequestToDelete(null)}
                className="px-4 py-2.5 rounded-xl border border-slate-200 text-slate-700 font-bold text-xs hover:bg-slate-100 transition cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleConfirmDelete}
                className="px-5 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white font-extrabold text-xs transition shadow-sm cursor-pointer flex items-center gap-1.5"
              >
                <Trash2 className="w-4 h-4" />
                <span>Delete Request</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
