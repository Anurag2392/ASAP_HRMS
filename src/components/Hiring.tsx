import React, { useState } from 'react';
import { Candidate, WorkHistoryItem, EducationHistoryItem } from '../types';
import { DEPARTMENTS, DESIGNATIONS } from '../data/seedData';
import { exportCSV } from '../utils/export';
import { 
  UserPlus, 
  Download, 
  Search, 
  Edit3, 
  X, 
  Check, 
  UserCheck, 
  Archive, 
  ArchiveRestore, 
  Trash2, 
  Users, 
  FolderArchive,
  Filter,
  GraduationCap,
  Briefcase,
  MapPin,
  CreditCard,
  FileText,
  Eye,
  Plus,
  Building,
  Sparkles,
  Phone,
  Mail,
  Calendar,
  Award
} from 'lucide-react';

interface HiringProps {
  candidates: Candidate[];
  onSaveCandidate: (candData: Partial<Candidate>, id?: string) => void;
  onConvertCandidateToEmployee: (candidate: Candidate) => void;
  onArchiveCandidate?: (id: string) => void;
  onRestoreCandidate?: (id: string) => void;
  onDeleteCandidate?: (id: string) => void;
}

const STAGES: Candidate['status'][] = [
  'Applied',
  'Screening',
  'Round 1',
  'Round 2',
  'HR Round',
  'Offer Sent',
  'Joined',
  'Rejected',
  'On Hold',
];

const STAGE_STYLES: Record<Candidate['status'], { bg: string; text: string; border: string }> = {
  Applied: { bg: 'bg-blue-500/10', text: 'text-blue-600', border: 'border-blue-500/20' },
  Screening: { bg: 'bg-purple-500/10', text: 'text-purple-600', border: 'border-purple-500/20' },
  'Round 1': { bg: 'bg-indigo-500/10', text: 'text-indigo-600', border: 'border-indigo-500/20' },
  'Round 2': { bg: 'bg-cyan-500/10', text: 'text-cyan-600', border: 'border-cyan-500/20' },
  'HR Round': { bg: 'bg-amber-500/10', text: 'text-amber-600', border: 'border-amber-500/20' },
  'Offer Sent': { bg: 'bg-emerald-500/10', text: 'text-emerald-600', border: 'border-emerald-500/20' },
  Joined: { bg: 'bg-teal-500/20', text: 'text-teal-700', border: 'border-teal-500/40' },
  Rejected: { bg: 'bg-rose-500/10', text: 'text-rose-600', border: 'border-rose-500/20' },
  'On Hold': { bg: 'bg-slate-500/10', text: 'text-slate-600', border: 'border-slate-500/20' },
  Archived: { bg: 'bg-gray-500/10', text: 'text-slate-600', border: 'border-gray-500/20' },
};

const DEFAULT_WORK_HISTORY: WorkHistoryItem[] = [
  { companyName: '', designation: '', duration: '', lastCtc: '', leavingReason: '' },
  { companyName: '', designation: '', duration: '', lastCtc: '', leavingReason: '' },
  { companyName: '', designation: '', duration: '', lastCtc: '', leavingReason: '' },
];

const DEFAULT_EDUCATION_HISTORY: EducationHistoryItem[] = [
  { qualification: 'Graduation / Degree (e.g. B.Tech / B.Com)', institute: '', passingYear: '', grade: '' },
  { qualification: 'Higher Secondary (12th / Diploma)', institute: '', passingYear: '', grade: '' },
  { qualification: 'Secondary School (10th)', institute: '', passingYear: '', grade: '' },
];

export const Hiring: React.FC<HiringProps> = ({
  candidates,
  onSaveCandidate,
  onConvertCandidateToEmployee,
  onArchiveCandidate,
  onRestoreCandidate,
  onDeleteCandidate,
}) => {
  const [activeTab, setActiveTab] = useState<'active' | 'archive'>('active');
  const [search, setSearch] = useState('');
  const [stageFilter, setStageFilter] = useState<string>('');
  const [deptFilter, setDeptFilter] = useState<string>('');
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3800);
  };
  
  // Modal & Form State
  const [modalOpen, setModalOpen] = useState(false);
  const [editingCand, setEditingCand] = useState<Candidate | null>(null);
  const [formTab, setFormTab] = useState<'basic' | 'verification' | 'workHistory' | 'education'>('basic');
  const [viewCandModal, setViewCandModal] = useState<Candidate | null>(null);

  const [form, setForm] = useState<Partial<Candidate>>({
    name: '',
    gender: 'Male',
    dob: '',
    designation: DESIGNATIONS[0] || 'Software Engineer',
    role: '',
    department: DEPARTMENTS[0] || 'Production',
    source: 'Naukri',
    appliedDate: new Date().toISOString().split('T')[0],
    email: '',
    phone: '',
    experience: 2,
    currentCTC: 25000,
    expectedCTC: 35000,
    offerCTC: 35000,
    joiningDate: new Date(Date.now() + 15 * 86400000).toISOString().split('T')[0],
    status: 'Applied',
    skills: '',
    notes: '',
    address: { street: '', city: '', state: '', pincode: '' },
    emergencyContact: { name: '', relation: '', phone: '' },
    pan: '',
    aadhaar: '',
    uan: '',
    bankName: '',
    bankAccount: '',
    ifsc: '',
    workHistory: DEFAULT_WORK_HISTORY,
    educationHistory: DEFAULT_EDUCATION_HISTORY,
  });

  // Separate active and archived candidates
  const activeCandidates = candidates.filter((c) => c.status !== 'Archived' && !c.isArchived);
  const archivedCandidates = candidates.filter((c) => c.status === 'Archived' || c.isArchived);

  const handleOpenAdd = () => {
    setEditingCand(null);
    setFormTab('basic');
    setForm({
      name: '',
      gender: 'Male',
      dob: '',
      designation: DESIGNATIONS[0] || 'Software Engineer',
      role: '',
      department: DEPARTMENTS[0] || 'Production',
      source: 'Naukri',
      appliedDate: new Date().toISOString().split('T')[0],
      email: '',
      phone: '',
      experience: 2,
      currentCTC: 25000,
      expectedCTC: 35000,
      offerCTC: 35000,
      joiningDate: new Date(Date.now() + 15 * 86400000).toISOString().split('T')[0],
      status: 'Applied',
      skills: '',
      notes: '',
      address: { street: '', city: '', state: '', pincode: '' },
      emergencyContact: { name: '', relation: '', phone: '' },
      pan: '',
      aadhaar: '',
      uan: '',
      bankName: '',
      bankAccount: '',
      ifsc: '',
      workHistory: [
        { companyName: '', designation: '', duration: '', lastCtc: '', leavingReason: '' },
        { companyName: '', designation: '', duration: '', lastCtc: '', leavingReason: '' },
        { companyName: '', designation: '', duration: '', lastCtc: '', leavingReason: '' },
      ],
      educationHistory: [
        { qualification: 'Graduation / Degree (e.g. B.Tech / B.Com)', institute: '', passingYear: '', grade: '' },
        { qualification: 'Higher Secondary (12th / Diploma)', institute: '', passingYear: '', grade: '' },
        { qualification: 'Secondary School (10th)', institute: '', passingYear: '', grade: '' },
      ],
    });
    setModalOpen(true);
  };

  const handleOpenEdit = (cand: Candidate) => {
    setEditingCand(cand);
    setFormTab('basic');
    setForm({
      ...cand,
      address: cand.address || { street: '', city: '', state: '', pincode: '' },
      emergencyContact: cand.emergencyContact || { name: '', relation: '', phone: '' },
      workHistory: cand.workHistory && cand.workHistory.length >= 3 
        ? cand.workHistory 
        : [
            ...(cand.workHistory || []),
            ...DEFAULT_WORK_HISTORY
          ].slice(0, 3),
      educationHistory: cand.educationHistory && cand.educationHistory.length > 0 
        ? cand.educationHistory 
        : DEFAULT_EDUCATION_HISTORY,
    });
    setModalOpen(true);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name || !form.designation) {
      showToast('⚠️ Please fill in candidate name and target designation');
      return;
    }
    onSaveCandidate(form, editingCand?.id);
    showToast(`✅ Candidate profile for ${form.name} saved successfully!`);
    setModalOpen(false);
  };

  // Work History field updates
  const handleWorkHistoryChange = (index: number, field: keyof WorkHistoryItem, value: string) => {
    const list = [...(form.workHistory || DEFAULT_WORK_HISTORY)];
    list[index] = { ...list[index], [field]: value };
    setForm({ ...form, workHistory: list });
  };

  // Education History field updates
  const handleEducationChange = (index: number, field: keyof EducationHistoryItem, value: string) => {
    const list = [...(form.educationHistory || DEFAULT_EDUCATION_HISTORY)];
    list[index] = { ...list[index], [field]: value };
    setForm({ ...form, educationHistory: list });
  };

  const handleAddEducationRow = () => {
    const list = [...(form.educationHistory || DEFAULT_EDUCATION_HISTORY)];
    list.push({ qualification: '', institute: '', passingYear: '', grade: '' });
    setForm({ ...form, educationHistory: list });
  };

  const handleRemoveEducationRow = (index: number) => {
    const list = [...(form.educationHistory || DEFAULT_EDUCATION_HISTORY)];
    if (list.length <= 1) return;
    list.splice(index, 1);
    setForm({ ...form, educationHistory: list });
  };

  const filteredActive = activeCandidates.filter((c) => {
    const mSearch =
      c.name.toLowerCase().includes(search.toLowerCase()) ||
      c.id.toLowerCase().includes(search.toLowerCase()) ||
      (c.email && c.email.toLowerCase().includes(search.toLowerCase())) ||
      (c.phone && c.phone.includes(search));

    const mStage = !stageFilter || c.status === stageFilter;
    const mDept = !deptFilter || c.department === deptFilter;
    return mSearch && mStage && mDept;
  });

  const filteredArchived = archivedCandidates.filter((c) => {
    const mSearch =
      c.name.toLowerCase().includes(search.toLowerCase()) ||
      c.id.toLowerCase().includes(search.toLowerCase()) ||
      (c.email && c.email.toLowerCase().includes(search.toLowerCase()));

    const mDept = !deptFilter || c.department === deptFilter;
    return mSearch && mDept;
  });

  const handleExportCSV = () => {
    const targetList = activeTab === 'active' ? filteredActive : filteredArchived;
    const data = targetList.map((c) => {
      const wh = c.workHistory || [];
      const edu = c.educationHistory || [];
      
      return {
        'Candidate ID': c.id,
        Name: c.name,
        Gender: c.gender || '',
        DOB: c.dob || '',
        Email: c.email || '',
        Phone: c.phone || '',
        Department: c.department || '',
        Designation: c.designation || '',
        Status: c.status,
        Source: c.source || '',
        AppliedDate: c.appliedDate || '',
        TargetJoiningDate: c.joiningDate || '',
        ExperienceYears: c.experience || '',
        CurrentCTC: c.currentCTC || '',
        ExpectedCTC: c.expectedCTC || '',
        OfferCTC: c.offerCTC || '',
        Skills: c.skills || '',
        PAN: c.pan || '',
        Aadhaar: c.aadhaar || '',
        UAN: c.uan || '',
        BankName: c.bankName || '',
        BankAccount: c.bankAccount || '',
        IFSC: c.ifsc || '',
        // Last 3 Working History
        'Last Employer 1 Name': wh[0]?.companyName || '',
        'Last Employer 1 Designation': wh[0]?.designation || '',
        'Last Employer 1 Duration': wh[0]?.duration || '',
        'Last Employer 1 CTC': wh[0]?.lastCtc || '',
        'Last Employer 1 Reason For Leaving': wh[0]?.leavingReason || '',

        'Last Employer 2 Name': wh[1]?.companyName || '',
        'Last Employer 2 Designation': wh[1]?.designation || '',
        'Last Employer 2 Duration': wh[1]?.duration || '',
        'Last Employer 2 CTC': wh[1]?.lastCtc || '',

        'Last Employer 3 Name': wh[2]?.companyName || '',
        'Last Employer 3 Designation': wh[2]?.designation || '',
        'Last Employer 3 Duration': wh[2]?.duration || '',
        'Last Employer 3 CTC': wh[2]?.lastCtc || '',

        // Education Qualifications Summary
        'Highest Education Qualification': edu[0]?.qualification || '',
        'Highest Education Institute': edu[0]?.institute || '',
        'Highest Education Passing Year': edu[0]?.passingYear || '',
        'Highest Education Score': edu[0]?.grade || '',
        'Secondary Education Detail': edu[1] ? `${edu[1].qualification} - ${edu[1].institute} (${edu[1].passingYear})` : '',
        'School Education Detail': edu[2] ? `${edu[2].qualification} - ${edu[2].institute} (${edu[2].passingYear})` : '',
        Notes: c.notes || '',
      };
    });

    exportCSV(
      data, 
      `${activeTab === 'active' ? 'Active_Candidate_Pipeline_Onboarding' : 'Archived_Candidates_Pipeline'}_ASAP_HR.csv`
    );
  };

  return (
    <div className="space-y-6">
      {/* Toast Notification Alert */}
      {toastMessage && (
        <div className="bg-slate-900 border border-slate-700 text-white rounded-2xl p-4 flex items-center justify-between shadow-xl animate-in fade-in">
          <div className="flex items-center gap-3">
            <span className="text-xs font-bold">{toastMessage}</span>
          </div>
          <button
            onClick={() => setToastMessage(null)}
            className="text-slate-400 hover:text-white p-1 rounded-lg cursor-pointer"
          >
            ✕
          </button>
        </div>
      )}

      {/* Top Header & Pipeline Toolbar */}
      <div className="bg-white border border-slate-200/80 rounded-2xl p-5 shadow-xs flex flex-wrap items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <span className="p-2 bg-emerald-100 text-emerald-800 rounded-xl font-bold">
              <UserPlus className="w-5 h-5 text-emerald-700" />
            </span>
            <h2 className="text-lg font-black text-slate-900 tracking-tight">
              Candidate Onboarding & Hiring Pipeline
            </h2>
          </div>
          <p className="text-xs text-slate-500 font-medium pl-11">
            Complete candidate onboarding form, store 3 past work histories, education records & export CSV reports.
          </p>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          {/* Tab Switcher */}
          <div className="bg-slate-100 p-1 rounded-xl flex items-center gap-1 border border-slate-200">
            <button
              onClick={() => setActiveTab('active')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition ${
                activeTab === 'active'
                  ? 'bg-white text-emerald-800 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Active Pipeline ({activeCandidates.length})
            </button>
            <button
              onClick={() => setActiveTab('archive')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition ${
                activeTab === 'archive'
                  ? 'bg-white text-amber-800 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Archived Vault ({archivedCandidates.length})
            </button>
          </div>

          <button
            onClick={handleExportCSV}
            className="px-3.5 py-2 bg-white hover:bg-slate-50 text-slate-800 border border-slate-200/80 rounded-xl text-xs font-bold transition flex items-center gap-1.5 shadow-xs cursor-pointer"
          >
            <Download className="w-4 h-4 text-emerald-700" />
            <span>Export CSV</span>
          </button>

          <button
            onClick={handleOpenAdd}
            className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-extrabold transition flex items-center gap-1.5 shadow-sm cursor-pointer"
          >
            <UserPlus className="w-4 h-4" />
            <span>New Candidate Onboarding Form</span>
          </button>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="bg-white border border-slate-200/80 rounded-2xl p-4 flex flex-wrap items-center justify-between gap-3 shadow-xs">
        <div className="flex items-center gap-3 flex-1 min-w-[280px]">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search candidate by name, phone, email, or candidate ID..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full bg-slate-50 border border-slate-200 text-slate-800 text-xs rounded-xl pl-9 pr-3 py-2.5 focus:outline-none focus:ring-2 focus:ring-emerald-500 placeholder-slate-400"
            />
          </div>

          <select
            value={stageFilter}
            onChange={(e) => setStageFilter(e.target.value)}
            className="bg-slate-50 border border-slate-200 text-slate-800 text-xs rounded-xl px-3 py-2.5 focus:outline-none focus:ring-2 focus:ring-emerald-500 font-medium"
          >
            <option value="">All Stages</option>
            {STAGES.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>

          <select
            value={deptFilter}
            onChange={(e) => setDeptFilter(e.target.value)}
            className="bg-slate-50 border border-slate-200 text-slate-800 text-xs rounded-xl px-3 py-2.5 focus:outline-none focus:ring-2 focus:ring-emerald-500 font-medium"
          >
            <option value="">All Departments</option>
            {DEPARTMENTS.map((d) => (
              <option key={d} value={d}>
                {d}
              </option>
            ))}
          </select>
        </div>
      </div>

      {activeTab === 'active' ? (
        <>
          {/* Pipeline Stage Counts Grid */}
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
            {STAGES.slice(0, 6).map((stg) => {
              const count = activeCandidates.filter((c) => c.status === stg).length;
              const stStyle = STAGE_STYLES[stg];
              return (
                <div
                  key={stg}
                  onClick={() => setStageFilter(stageFilter === stg ? '' : stg)}
                  className={`p-3.5 rounded-2xl border cursor-pointer transition-all ${
                    stageFilter === stg
                      ? 'bg-emerald-50 border-emerald-500 shadow-sm'
                      : 'bg-white border-slate-200/80 hover:bg-slate-50'
                  }`}
                >
                  <div className="text-[10px] font-black text-slate-500 uppercase tracking-wider truncate">
                    {stg}
                  </div>
                  <div className={`text-xl font-extrabold mt-1 ${stStyle.text}`}>{count}</div>
                </div>
              );
            })}
          </div>

          {/* Active Candidates Pipeline Table */}
          <div className="bg-white border border-slate-200/80 rounded-2xl overflow-hidden shadow-xs">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 text-slate-600 uppercase tracking-wider text-[11px] border-b border-slate-200 font-extrabold">
                  <tr>
                    <th className="py-3.5 px-4">Candidate Profile</th>
                    <th className="py-3.5 px-3">Target Role & Dept</th>
                    <th className="py-3.5 px-3">Exp & Offered CTC</th>
                    <th className="py-3.5 px-3">Last 3 Work History</th>
                    <th className="py-3.5 px-3">Stage Status</th>
                    <th className="py-3.5 px-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredActive.map((cand) => {
                    const stStyle = STAGE_STYLES[cand.status] || STAGE_STYLES.Applied;
                    const wh = cand.workHistory || [];
                    const edu = cand.educationHistory || [];

                    return (
                      <tr key={cand.id} className="hover:bg-slate-50/80 transition">
                        <td className="py-3.5 px-4">
                          <div className="flex items-center gap-3">
                            <div className="w-9 h-9 rounded-xl bg-emerald-100 text-emerald-800 font-black flex items-center justify-center text-xs border border-emerald-200 shrink-0">
                              {cand.name[0]}
                            </div>
                            <div>
                              <div className="font-extrabold text-slate-900 flex items-center gap-1.5">
                                <span>{cand.name}</span>
                                <span className="text-[10px] font-mono font-normal text-slate-400">({cand.id})</span>
                              </div>
                              <div className="text-[11px] text-slate-500 flex items-center gap-2 mt-0.5">
                                <span>{cand.email || 'No Email'}</span>
                                {cand.phone && <span>• {cand.phone}</span>}
                              </div>
                            </div>
                          </div>
                        </td>

                        <td className="py-3.5 px-3">
                          <div className="text-slate-900 font-bold">{cand.designation}</div>
                          <div className="text-[10px] text-slate-500">{cand.department}</div>
                        </td>

                        <td className="py-3.5 px-3 text-slate-700">
                          <div className="font-medium">{cand.experience ? `${cand.experience} yrs exp` : 'Fresher'}</div>
                          <div className="text-[10px] text-emerald-700 font-black">
                            CTC: ₹{cand.offerCTC || cand.expectedCTC ? parseFloat(String(cand.offerCTC || cand.expectedCTC)).toLocaleString() : 'N/A'}
                          </div>
                        </td>

                        <td className="py-3.5 px-3">
                          {wh.filter(w => w.companyName).length > 0 ? (
                            <div className="space-y-0.5 text-[11px]">
                              {wh.filter(w => w.companyName).slice(0, 2).map((w, idx) => (
                                <div key={idx} className="text-slate-700 flex items-center gap-1">
                                  <Building className="w-3 h-3 text-slate-400 shrink-0" />
                                  <span className="font-bold">{w.companyName}</span>
                                  {w.designation && <span className="text-slate-400">({w.designation})</span>}
                                </div>
                              ))}
                              {wh.filter(w => w.companyName).length > 2 && (
                                <div className="text-[10px] text-emerald-700 font-bold pl-4">
                                  +{wh.filter(w => w.companyName).length - 2} earlier employer(s)
                                </div>
                              )}
                            </div>
                          ) : (
                            <span className="text-slate-400 text-[11px] italic">No work history logged</span>
                          )}
                        </td>

                        <td className="py-3.5 px-3">
                          <span
                            className={`inline-block px-2.5 py-1 rounded-lg text-[10px] font-extrabold uppercase tracking-wider border ${stStyle.bg} ${stStyle.text} ${stStyle.border}`}
                          >
                            {cand.status}
                          </span>
                        </td>

                        <td className="py-3.5 px-4 text-right">
                          <div className="flex items-center justify-end gap-1.5">
                            <button
                              onClick={() => setViewCandModal(cand)}
                              className="p-1.5 text-slate-600 hover:bg-slate-100 rounded-lg transition"
                              title="View Full Candidate Onboarding Card"
                            >
                              <Eye className="w-4 h-4" />
                            </button>

                            {cand.status !== 'Joined' && (
                              <button
                                onClick={() => onConvertCandidateToEmployee(cand)}
                                className="flex items-center gap-1 px-2.5 py-1 rounded-lg bg-teal-50 hover:bg-teal-100 text-teal-800 text-[11px] font-extrabold border border-teal-200 transition cursor-pointer"
                                title="Onboard to Employee Directory"
                              >
                                <UserCheck className="w-3.5 h-3.5 text-teal-700" />
                                <span>Onboard</span>
                              </button>
                            )}

                            <button
                              onClick={() => handleOpenEdit(cand)}
                              className="p-1.5 text-emerald-700 hover:bg-emerald-50 rounded-lg transition"
                              title="Edit Candidate Onboarding Details"
                            >
                              <Edit3 className="w-4 h-4" />
                            </button>

                            <button
                              onClick={() => onArchiveCandidate && onArchiveCandidate(cand.id)}
                              className="p-1.5 text-amber-600 hover:bg-amber-50 rounded-lg transition"
                              title="Archive Candidate"
                            >
                              <Archive className="w-4 h-4" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                  {filteredActive.length === 0 && (
                    <tr>
                      <td colSpan={6} className="py-10 text-center text-slate-500 font-medium">
                        No active candidates found matching search criteria.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </>
      ) : (
        <>
          {/* Archived Candidates Section */}
          <div className="bg-white border border-slate-200/80 rounded-2xl p-5 shadow-xs">
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 rounded-xl bg-amber-50 text-amber-800 flex items-center justify-center font-bold shrink-0 border border-amber-200">
                <FolderArchive className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-extrabold text-slate-900 text-sm">
                  Candidate Archive Vault
                </h3>
                <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                  Archived candidates are preserved safely with full working history and education records. You can restore them to active pipeline or remove permanently.
                </p>
              </div>
            </div>
          </div>

          <div className="bg-white border border-slate-200/80 rounded-2xl overflow-hidden shadow-xs">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 text-slate-600 uppercase tracking-wider text-[11px] border-b border-slate-200 font-extrabold">
                  <tr>
                    <th className="py-3.5 px-4">Archived Candidate</th>
                    <th className="py-3.5 px-3">Role & Dept</th>
                    <th className="py-3.5 px-3">Exp & CTC</th>
                    <th className="py-3.5 px-3">Source</th>
                    <th className="py-3.5 px-3">Applied Date</th>
                    <th className="py-3.5 px-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredArchived.map((cand) => (
                    <tr key={cand.id} className="hover:bg-slate-50 transition">
                      <td className="py-3 px-4">
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 rounded-full bg-slate-100 text-slate-600 font-bold flex items-center justify-center text-xs border border-slate-200">
                            {cand.name[0]}
                          </div>
                          <div>
                            <div className="font-bold text-slate-900">{cand.name}</div>
                            <div className="text-[11px] text-slate-500">{cand.email || cand.phone || '—'}</div>
                          </div>
                        </div>
                      </td>
                      <td className="py-3 px-3">
                        <div className="text-slate-800 font-medium">{cand.designation}</div>
                        <div className="text-[10px] text-slate-500">{cand.department}</div>
                      </td>
                      <td className="py-3 px-3 text-slate-700">
                        <div>{cand.experience ? `${cand.experience} yrs exp` : 'Fresher'}</div>
                        <div className="text-[10px] text-emerald-700 font-semibold">
                          Expected CTC: ₹{cand.expectedCTC ? parseFloat(String(cand.expectedCTC)).toLocaleString() : 'N/A'}
                        </div>
                      </td>
                      <td className="py-3 px-3 text-slate-500">{cand.source || 'Direct'}</td>
                      <td className="py-3 px-3 text-slate-500 whitespace-nowrap">{cand.appliedDate}</td>
                      <td className="py-3 px-4 text-right">
                        <div className="flex items-center justify-end gap-1.5">
                          <button
                            onClick={() => onRestoreCandidate && onRestoreCandidate(cand.id)}
                            className="flex items-center gap-1 px-2.5 py-1 rounded-lg bg-indigo-50 hover:bg-indigo-100 text-indigo-800 text-[11px] font-bold border border-indigo-200 transition cursor-pointer"
                            title="Restore candidate to active pipeline"
                          >
                            <ArchiveRestore className="w-3.5 h-3.5" />
                            <span>Restore</span>
                          </button>

                          <button
                            onClick={() => onConvertCandidateToEmployee(cand)}
                            className="flex items-center gap-1 px-2.5 py-1 rounded-lg bg-teal-50 hover:bg-teal-100 text-teal-800 text-[11px] font-bold border border-teal-200 transition cursor-pointer"
                            title="Onboard candidate directly"
                          >
                            <UserCheck className="w-3.5 h-3.5" />
                            <span>Onboard</span>
                          </button>

                          <button
                            onClick={() => {
                              onDeleteCandidate && onDeleteCandidate(cand.id);
                            }}
                            className="p-1.5 text-rose-500 hover:bg-rose-50 rounded-lg transition"
                            title="Delete candidate permanently"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                  {filteredArchived.length === 0 && (
                    <tr>
                      <td colSpan={6} className="py-10 text-center text-slate-400">
                        <FolderArchive className="w-8 h-8 text-slate-300 mx-auto mb-2" />
                        No archived candidates found.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}

      {/* Comprehensive Candidate Onboarding Form Modal */}
      {modalOpen && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs z-50 flex items-center justify-center p-4">
          <div className="bg-white border border-slate-200/80 rounded-2xl w-full max-w-4xl max-h-[90vh] flex flex-col shadow-2xl overflow-hidden">
            {/* Modal Header */}
            <div className="flex items-center justify-between p-5 border-b border-slate-200 bg-slate-50">
              <div className="flex items-center gap-2.5">
                <span className="p-2 bg-emerald-100 text-emerald-800 rounded-xl font-bold">
                  <UserPlus className="w-5 h-5 text-emerald-700" />
                </span>
                <div>
                  <h3 className="font-extrabold text-slate-900 text-base">
                    {editingCand ? `Edit Candidate Onboarding: ${editingCand.name}` : 'New Candidate Onboarding Form'}
                  </h3>
                  <p className="text-xs text-slate-500">
                    Enter full onboarding profile, 3 previous working histories & all education records.
                  </p>
                </div>
              </div>
              <button
                onClick={() => setModalOpen(false)}
                className="text-slate-400 hover:text-slate-700 p-1.5 rounded-xl hover:bg-slate-200/60 transition cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Form Tab Navigation */}
            <div className="flex border-b border-slate-200 bg-slate-100/70 px-5 gap-2 overflow-x-auto">
              <button
                type="button"
                onClick={() => setFormTab('basic')}
                className={`py-3 px-3.5 text-xs font-black border-b-2 transition flex items-center gap-1.5 cursor-pointer whitespace-nowrap ${
                  formTab === 'basic'
                    ? 'border-emerald-600 text-emerald-800 bg-white'
                    : 'border-transparent text-slate-600 hover:text-slate-900'
                }`}
              >
                <FileText className="w-3.5 h-3.5" />
                <span>1. Basic Profile & Pipeline</span>
              </button>

              <button
                type="button"
                onClick={() => setFormTab('verification')}
                className={`py-3 px-3.5 text-xs font-black border-b-2 transition flex items-center gap-1.5 cursor-pointer whitespace-nowrap ${
                  formTab === 'verification'
                    ? 'border-emerald-600 text-emerald-800 bg-white'
                    : 'border-transparent text-slate-600 hover:text-slate-900'
                }`}
              >
                <CreditCard className="w-3.5 h-3.5" />
                <span>2. Addresses, PAN, Aadhaar & Bank</span>
              </button>

              <button
                type="button"
                onClick={() => setFormTab('workHistory')}
                className={`py-3 px-3.5 text-xs font-black border-b-2 transition flex items-center gap-1.5 cursor-pointer whitespace-nowrap ${
                  formTab === 'workHistory'
                    ? 'border-emerald-600 text-emerald-800 bg-white'
                    : 'border-transparent text-slate-600 hover:text-slate-900'
                }`}
              >
                <Briefcase className="w-3.5 h-3.5" />
                <span>3. Last 3 Working History</span>
              </button>

              <button
                type="button"
                onClick={() => setFormTab('education')}
                className={`py-3 px-3.5 text-xs font-black border-b-2 transition flex items-center gap-1.5 cursor-pointer whitespace-nowrap ${
                  formTab === 'education'
                    ? 'border-emerald-600 text-emerald-800 bg-white'
                    : 'border-transparent text-slate-600 hover:text-slate-900'
                }`}
              >
                <GraduationCap className="w-3.5 h-3.5" />
                <span>4. All Education Qualifications</span>
              </button>
            </div>

            {/* Modal Form Content */}
            <form onSubmit={handleSave} className="flex-1 overflow-y-auto p-6 space-y-6 text-xs">
              {/* TAB 1: BASIC PROFILE */}
              {formTab === 'basic' && (
                <div className="space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <div>
                      <label className="block text-slate-700 mb-1 font-bold">Candidate Full Name *</label>
                      <input
                        type="text"
                        required
                        value={form.name || ''}
                        onChange={(e) => setForm({ ...form, name: e.target.value })}
                        className="w-full bg-slate-50 border border-slate-300 text-slate-800 font-medium rounded-xl p-2.5 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                        placeholder="e.g. Vikramaditya Singh"
                      />
                    </div>

                    <div>
                      <label className="block text-slate-700 mb-1 font-bold">Gender</label>
                      <select
                        value={form.gender || 'Male'}
                        onChange={(e) => setForm({ ...form, gender: e.target.value })}
                        className="w-full bg-slate-50 border border-slate-300 text-slate-800 font-medium rounded-xl p-2.5 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                      >
                        <option value="Male">Male</option>
                        <option value="Female">Female</option>
                        <option value="Other">Other</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-slate-700 mb-1 font-bold">Date of Birth</label>
                      <input
                        type="date"
                        value={form.dob || ''}
                        onChange={(e) => setForm({ ...form, dob: e.target.value })}
                        className="w-full bg-slate-50 border border-slate-300 text-slate-800 font-medium rounded-xl p-2.5 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                      />
                    </div>

                    <div>
                      <label className="block text-slate-700 mb-1 font-bold">Primary Email *</label>
                      <input
                        type="email"
                        required
                        value={form.email || ''}
                        onChange={(e) => setForm({ ...form, email: e.target.value })}
                        className="w-full bg-slate-50 border border-slate-300 text-slate-800 font-medium rounded-xl p-2.5 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                        placeholder="candidate@gmail.com"
                      />
                    </div>

                    <div>
                      <label className="block text-slate-700 mb-1 font-bold">Phone Number *</label>
                      <input
                        type="text"
                        required
                        value={form.phone || ''}
                        onChange={(e) => setForm({ ...form, phone: e.target.value })}
                        className="w-full bg-slate-50 border border-slate-300 text-slate-800 font-medium rounded-xl p-2.5 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                        placeholder="9876543210"
                      />
                    </div>

                    <div>
                      <label className="block text-slate-700 mb-1 font-bold">Pipeline Stage / Status</label>
                      <select
                        value={form.status || 'Applied'}
                        onChange={(e) => setForm({ ...form, status: e.target.value as any })}
                        className="w-full bg-slate-50 border border-slate-300 text-slate-800 font-bold rounded-xl p-2.5 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                      >
                        {STAGES.map((s) => (
                          <option key={s} value={s}>
                            {s}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="block text-slate-700 mb-1 font-bold">Proposed Department *</label>
                      <select
                        value={form.department || ''}
                        onChange={(e) => setForm({ ...form, department: e.target.value })}
                        className="w-full bg-slate-50 border border-slate-300 text-slate-800 font-medium rounded-xl p-2.5 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                      >
                        {DEPARTMENTS.map((d) => (
                          <option key={d} value={d}>
                            {d}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="block text-slate-700 mb-1 font-bold">Target Designation *</label>
                      <select
                        value={form.designation || ''}
                        onChange={(e) => setForm({ ...form, designation: e.target.value })}
                        className="w-full bg-slate-50 border border-slate-300 text-slate-800 font-medium rounded-xl p-2.5 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                      >
                        {DESIGNATIONS.map((d) => (
                          <option key={d} value={d}>
                            {d}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="block text-slate-700 mb-1 font-bold">Source Channel</label>
                      <select
                        value={form.source || 'Naukri'}
                        onChange={(e) => setForm({ ...form, source: e.target.value })}
                        className="w-full bg-slate-50 border border-slate-300 text-slate-800 font-medium rounded-xl p-2.5 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                      >
                        <option value="Naukri">Naukri.com</option>
                        <option value="LinkedIn">LinkedIn</option>
                        <option value="Referral">Employee Referral</option>
                        <option value="Direct">Direct Application / Walk-in</option>
                        <option value="Agency">Placement Agency</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-slate-700 mb-1 font-bold">Total Experience (Years)</label>
                      <input
                        type="number"
                        step="0.5"
                        value={form.experience || ''}
                        onChange={(e) => setForm({ ...form, experience: e.target.value })}
                        className="w-full bg-slate-50 border border-slate-300 text-slate-800 font-medium rounded-xl p-2.5 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                        placeholder="e.g. 4"
                      />
                    </div>

                    <div>
                      <label className="block text-slate-700 mb-1 font-bold">Current CTC (₹/Month)</label>
                      <input
                        type="number"
                        value={form.currentCTC || ''}
                        onChange={(e) => setForm({ ...form, currentCTC: e.target.value })}
                        className="w-full bg-slate-50 border border-slate-300 text-slate-800 font-medium rounded-xl p-2.5 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                        placeholder="30000"
                      />
                    </div>

                    <div>
                      <label className="block text-slate-700 mb-1 font-bold">Expected / Offered CTC (₹/Month)</label>
                      <input
                        type="number"
                        value={form.offerCTC || form.expectedCTC || ''}
                        onChange={(e) => setForm({ ...form, offerCTC: e.target.value, expectedCTC: e.target.value })}
                        className="w-full bg-slate-50 border border-slate-300 text-emerald-800 font-black rounded-xl p-2.5 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                        placeholder="38000"
                      />
                    </div>

                    <div>
                      <label className="block text-slate-700 mb-1 font-bold">Target Joining Date</label>
                      <input
                        type="date"
                        value={form.joiningDate || ''}
                        onChange={(e) => setForm({ ...form, joiningDate: e.target.value })}
                        className="w-full bg-slate-50 border border-slate-300 text-slate-800 font-medium rounded-xl p-2.5 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                      />
                    </div>

                    <div>
                      <label className="block text-slate-700 mb-1 font-bold">Applied Date</label>
                      <input
                        type="date"
                        value={form.appliedDate || ''}
                        onChange={(e) => setForm({ ...form, appliedDate: e.target.value })}
                        className="w-full bg-slate-50 border border-slate-300 text-slate-800 font-medium rounded-xl p-2.5 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-slate-700 mb-1 font-bold">Skills & Specializations</label>
                    <input
                      type="text"
                      value={form.skills || ''}
                      onChange={(e) => setForm({ ...form, skills: e.target.value })}
                      className="w-full bg-slate-50 border border-slate-300 text-slate-800 font-medium rounded-xl p-2.5 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                      placeholder="e.g. Adobe InDesign, MathType, Copy editing, React, Node.js..."
                    />
                  </div>

                  <div>
                    <label className="block text-slate-700 mb-1 font-bold">Interviewer & Onboarding Notes</label>
                    <textarea
                      rows={2}
                      value={form.notes || ''}
                      onChange={(e) => setForm({ ...form, notes: e.target.value })}
                      className="w-full bg-slate-50 border border-slate-300 text-slate-800 font-medium rounded-xl p-2.5 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                      placeholder="Interview feedback, notice period details, salary negotiation notes..."
                    />
                  </div>
                </div>
              )}

              {/* TAB 2: VERIFICATION & BANKING */}
              {formTab === 'verification' && (
                <div className="space-y-6">
                  {/* Address Box */}
                  <div className="p-4 bg-slate-50 border border-slate-200 rounded-2xl space-y-3">
                    <h4 className="font-extrabold text-slate-900 text-xs flex items-center gap-1.5">
                      <MapPin className="w-4 h-4 text-emerald-700" />
                      <span>Correspondence Address</span>
                    </h4>
                    <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
                      <div className="sm:col-span-2">
                        <label className="block text-slate-600 mb-1 font-medium">Street / House No.</label>
                        <input
                          type="text"
                          value={form.address?.street || ''}
                          onChange={(e) => setForm({ ...form, address: { ...form.address, street: e.target.value } })}
                          className="w-full bg-white border border-slate-300 text-slate-800 rounded-xl p-2"
                          placeholder="House #12, Phase 1"
                        />
                      </div>
                      <div>
                        <label className="block text-slate-600 mb-1 font-medium">City</label>
                        <input
                          type="text"
                          value={form.address?.city || ''}
                          onChange={(e) => setForm({ ...form, address: { ...form.address, city: e.target.value } })}
                          className="w-full bg-white border border-slate-300 text-slate-800 rounded-xl p-2"
                          placeholder="Pondicherry"
                        />
                      </div>
                      <div>
                        <label className="block text-slate-600 mb-1 font-medium">State / Pincode</label>
                        <input
                          type="text"
                          value={form.address?.state || ''}
                          onChange={(e) => setForm({ ...form, address: { ...form.address, state: e.target.value } })}
                          className="w-full bg-white border border-slate-300 text-slate-800 rounded-xl p-2"
                          placeholder="Puducherry - 605008"
                        />
                      </div>
                    </div>
                  </div>

                  {/* Verification Docs */}
                  <div className="p-4 bg-slate-50 border border-slate-200 rounded-2xl space-y-3">
                    <h4 className="font-extrabold text-slate-900 text-xs flex items-center gap-1.5">
                      <CreditCard className="w-4 h-4 text-emerald-700" />
                      <span>Government Verification IDs</span>
                    </h4>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                      <div>
                        <label className="block text-slate-600 mb-1 font-medium">PAN Card Number</label>
                        <input
                          type="text"
                          value={form.pan || ''}
                          onChange={(e) => setForm({ ...form, pan: e.target.value.toUpperCase() })}
                          className="w-full bg-white border border-slate-300 text-slate-800 rounded-xl p-2 font-mono uppercase"
                          placeholder="ABCDE1234F"
                        />
                      </div>
                      <div>
                        <label className="block text-slate-600 mb-1 font-medium">Aadhaar Number</label>
                        <input
                          type="text"
                          value={form.aadhaar || ''}
                          onChange={(e) => setForm({ ...form, aadhaar: e.target.value })}
                          className="w-full bg-white border border-slate-300 text-slate-800 rounded-xl p-2 font-mono"
                          placeholder="1234 5678 9012"
                        />
                      </div>
                      <div>
                        <label className="block text-slate-600 mb-1 font-medium">UAN / PF Number</label>
                        <input
                          type="text"
                          value={form.uan || ''}
                          onChange={(e) => setForm({ ...form, uan: e.target.value })}
                          className="w-full bg-white border border-slate-300 text-slate-800 rounded-xl p-2 font-mono"
                          placeholder="100123456789"
                        />
                      </div>
                    </div>
                  </div>

                  {/* Bank Details */}
                  <div className="p-4 bg-slate-50 border border-slate-200 rounded-2xl space-y-3">
                    <h4 className="font-extrabold text-slate-900 text-xs flex items-center gap-1.5">
                      <Building className="w-4 h-4 text-emerald-700" />
                      <span>Salary Bank Account Details</span>
                    </h4>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                      <div>
                        <label className="block text-slate-600 mb-1 font-medium">Bank Name</label>
                        <input
                          type="text"
                          value={form.bankName || ''}
                          onChange={(e) => setForm({ ...form, bankName: e.target.value })}
                          className="w-full bg-white border border-slate-300 text-slate-800 rounded-xl p-2"
                          placeholder="HDFC Bank / ICICI Bank"
                        />
                      </div>
                      <div>
                        <label className="block text-slate-600 mb-1 font-medium">Account Number</label>
                        <input
                          type="text"
                          value={form.bankAccount || ''}
                          onChange={(e) => setForm({ ...form, bankAccount: e.target.value })}
                          className="w-full bg-white border border-slate-300 text-slate-800 rounded-xl p-2 font-mono"
                          placeholder="501002345678"
                        />
                      </div>
                      <div>
                        <label className="block text-slate-600 mb-1 font-medium">IFSC Code</label>
                        <input
                          type="text"
                          value={form.ifsc || ''}
                          onChange={(e) => setForm({ ...form, ifsc: e.target.value.toUpperCase() })}
                          className="w-full bg-white border border-slate-300 text-slate-800 rounded-xl p-2 font-mono uppercase"
                          placeholder="HDFC0001234"
                        />
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* TAB 3: LAST 3 WORKING HISTORY */}
              {formTab === 'workHistory' && (
                <div className="space-y-4">
                  <div className="p-3 bg-amber-50 border border-amber-200 rounded-xl text-xs text-amber-900 font-medium">
                    📌 <strong>Candidate Experience History:</strong> Enter details for the candidate's last 3 working positions for background verification and salary calculation.
                  </div>

                  {[0, 1, 2].map((idx) => {
                    const item = form.workHistory?.[idx] || { companyName: '', designation: '', duration: '', lastCtc: '', leavingReason: '' };
                    return (
                      <div key={idx} className="p-4 bg-slate-50 border border-slate-200 rounded-2xl space-y-3">
                        <div className="flex items-center justify-between border-b border-slate-200/80 pb-2">
                          <span className="font-extrabold text-slate-900 text-xs flex items-center gap-1.5">
                            <Briefcase className="w-4 h-4 text-emerald-700" />
                            <span>Employer #{idx + 1} {idx === 0 ? '(Most Recent Previous Employer)' : ''}</span>
                          </span>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                          <div>
                            <label className="block text-slate-600 mb-1 font-medium">Company / Organization Name</label>
                            <input
                              type="text"
                              value={item.companyName}
                              onChange={(e) => handleWorkHistoryChange(idx, 'companyName', e.target.value)}
                              className="w-full bg-white border border-slate-300 text-slate-800 rounded-xl p-2 font-medium"
                              placeholder="e.g. Oxford University Press"
                            />
                          </div>

                          <div>
                            <label className="block text-slate-600 mb-1 font-medium">Designation / Role Held</label>
                            <input
                              type="text"
                              value={item.designation}
                              onChange={(e) => handleWorkHistoryChange(idx, 'designation', e.target.value)}
                              className="w-full bg-white border border-slate-300 text-slate-800 rounded-xl p-2 font-medium"
                              placeholder="e.g. Junior Compositor"
                            />
                          </div>

                          <div>
                            <label className="block text-slate-600 mb-1 font-medium">Duration (Months/Years)</label>
                            <input
                              type="text"
                              value={item.duration}
                              onChange={(e) => handleWorkHistoryChange(idx, 'duration', e.target.value)}
                              className="w-full bg-white border border-slate-300 text-slate-800 rounded-xl p-2"
                              placeholder="e.g. June 2023 - July 2025 (2 yrs)"
                            />
                          </div>

                          <div>
                            <label className="block text-slate-600 mb-1 font-medium">Last Drawn CTC (₹/Month)</label>
                            <input
                              type="text"
                              value={item.lastCtc}
                              onChange={(e) => handleWorkHistoryChange(idx, 'lastCtc', e.target.value)}
                              className="w-full bg-white border border-slate-300 text-slate-800 rounded-xl p-2 font-bold text-emerald-800"
                              placeholder="e.g. 25000"
                            />
                          </div>

                          <div className="sm:col-span-2">
                            <label className="block text-slate-600 mb-1 font-medium">Reason for Leaving</label>
                            <input
                              type="text"
                              value={item.leavingReason}
                              onChange={(e) => handleWorkHistoryChange(idx, 'leavingReason', e.target.value)}
                              className="w-full bg-white border border-slate-300 text-slate-800 rounded-xl p-2"
                              placeholder="Career growth, relocation, higher studies..."
                            />
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}

              {/* TAB 4: ALL EDUCATION QUALIFICATIONS */}
              {formTab === 'education' && (
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <span className="font-extrabold text-slate-900 text-xs flex items-center gap-1.5">
                      <GraduationCap className="w-4 h-4 text-emerald-700" />
                      <span>Education & Academic Credentials</span>
                    </span>

                    <button
                      type="button"
                      onClick={handleAddEducationRow}
                      className="px-3 py-1.5 bg-emerald-50 hover:bg-emerald-100 text-emerald-800 rounded-xl text-xs font-bold border border-emerald-200 transition flex items-center gap-1 cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>Add Education Record</span>
                    </button>
                  </div>

                  <div className="space-y-3">
                    {(form.educationHistory || DEFAULT_EDUCATION_HISTORY).map((edu, idx) => (
                      <div key={idx} className="p-4 bg-slate-50 border border-slate-200 rounded-2xl space-y-3">
                        <div className="flex items-center justify-between border-b border-slate-200/80 pb-2">
                          <span className="font-bold text-slate-800 text-xs">
                            Qualification #{idx + 1}
                          </span>
                          {(form.educationHistory || []).length > 1 && (
                            <button
                              type="button"
                              onClick={() => handleRemoveEducationRow(idx)}
                              className="text-rose-500 hover:text-rose-700 p-1 rounded-lg text-xs font-bold flex items-center gap-1"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                              <span>Remove</span>
                            </button>
                          )}
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                          <div className="sm:col-span-2">
                            <label className="block text-slate-600 mb-1 font-medium">Degree / Qualification *</label>
                            <input
                              type="text"
                              value={edu.qualification}
                              onChange={(e) => handleEducationChange(idx, 'qualification', e.target.value)}
                              className="w-full bg-white border border-slate-300 text-slate-800 rounded-xl p-2 font-medium"
                              placeholder="e.g. B.Tech Computer Science / MBA"
                            />
                          </div>

                          <div>
                            <label className="block text-slate-600 mb-1 font-medium">Passing Year</label>
                            <input
                              type="text"
                              value={edu.passingYear}
                              onChange={(e) => handleEducationChange(idx, 'passingYear', e.target.value)}
                              className="w-full bg-white border border-slate-300 text-slate-800 rounded-xl p-2"
                              placeholder="2022"
                            />
                          </div>

                          <div>
                            <label className="block text-slate-600 mb-1 font-medium">Percentage / CGPA</label>
                            <input
                              type="text"
                              value={edu.grade}
                              onChange={(e) => handleEducationChange(idx, 'grade', e.target.value)}
                              className="w-full bg-white border border-slate-300 text-slate-800 rounded-xl p-2"
                              placeholder="82% or 8.5 CGPA"
                            />
                          </div>

                          <div className="sm:col-span-4">
                            <label className="block text-slate-600 mb-1 font-medium">Institute / University / Board</label>
                            <input
                              type="text"
                              value={edu.institute}
                              onChange={(e) => handleEducationChange(idx, 'institute', e.target.value)}
                              className="w-full bg-white border border-slate-300 text-slate-800 rounded-xl p-2"
                              placeholder="Pondicherry University / CBSE Board"
                            />
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Submit Buttons Bar */}
              <div className="pt-4 border-t border-slate-200 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  {formTab !== 'basic' && (
                    <button
                      type="button"
                      onClick={() => {
                        if (formTab === 'verification') setFormTab('basic');
                        if (formTab === 'workHistory') setFormTab('verification');
                        if (formTab === 'education') setFormTab('workHistory');
                      }}
                      className="px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold transition text-xs cursor-pointer"
                    >
                      Back
                    </button>
                  )}
                  {formTab !== 'education' && (
                    <button
                      type="button"
                      onClick={() => {
                        if (formTab === 'basic') setFormTab('verification');
                        if (formTab === 'verification') setFormTab('workHistory');
                        if (formTab === 'workHistory') setFormTab('education');
                      }}
                      className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-900 text-white font-bold transition text-xs cursor-pointer"
                    >
                      Next Step →
                    </button>
                  )}
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setModalOpen(false)}
                    className="px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold transition text-xs cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-black text-xs transition shadow-md cursor-pointer"
                  >
                    <Check className="w-4 h-4" />
                    <span>Save Candidate Onboarding Record</span>
                  </button>
                </div>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Candidate Profile Details View Modal */}
      {viewCandModal && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs z-50 flex items-center justify-center p-4">
          <div className="bg-white border border-slate-200/80 rounded-2xl w-full max-w-3xl max-h-[90vh] flex flex-col shadow-2xl overflow-hidden">
            <div className="p-5 border-b border-slate-200 bg-slate-900 text-white flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-emerald-500 text-slate-950 font-black flex items-center justify-center text-base">
                  {viewCandModal.name[0]}
                </div>
                <div>
                  <h3 className="font-extrabold text-base text-white">{viewCandModal.name}</h3>
                  <p className="text-xs text-slate-300">
                    {viewCandModal.designation} • {viewCandModal.department} ({viewCandModal.id})
                  </p>
                </div>
              </div>
              <button
                onClick={() => setViewCandModal(null)}
                className="text-slate-400 hover:text-white p-1 rounded-lg cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-6 space-y-6 text-xs text-slate-800">
              {/* Profile Summary */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 p-4 bg-slate-50 border border-slate-200 rounded-2xl">
                <div>
                  <span className="text-[10px] font-bold text-slate-500 uppercase block">Pipeline Stage</span>
                  <span className="font-extrabold text-emerald-800">{viewCandModal.status}</span>
                </div>
                <div>
                  <span className="text-[10px] font-bold text-slate-500 uppercase block">Offered CTC</span>
                  <span className="font-extrabold text-slate-900">₹{viewCandModal.offerCTC || viewCandModal.expectedCTC || 'N/A'}</span>
                </div>
                <div>
                  <span className="text-[10px] font-bold text-slate-500 uppercase block">Total Experience</span>
                  <span className="font-bold text-slate-900">{viewCandModal.experience || '0'} Years</span>
                </div>
                <div>
                  <span className="text-[10px] font-bold text-slate-500 uppercase block">Joining Date</span>
                  <span className="font-bold text-slate-900">{viewCandModal.joiningDate || 'TBD'}</span>
                </div>
              </div>

              {/* Contact & Verification */}
              <div className="p-4 bg-white border border-slate-200 rounded-2xl space-y-2">
                <h4 className="font-extrabold text-slate-900 text-xs flex items-center gap-1.5">
                  <Mail className="w-4 h-4 text-emerald-700" />
                  <span>Contact & Identity Info</span>
                </h4>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 text-slate-700 pt-1">
                  <div><strong>Email:</strong> {viewCandModal.email || 'N/A'}</div>
                  <div><strong>Phone:</strong> {viewCandModal.phone || 'N/A'}</div>
                  <div><strong>PAN:</strong> {viewCandModal.pan || 'N/A'}</div>
                  <div><strong>Aadhaar:</strong> {viewCandModal.aadhaar || 'N/A'}</div>
                  <div><strong>Bank:</strong> {viewCandModal.bankName || 'N/A'}</div>
                  <div><strong>Account:</strong> {viewCandModal.bankAccount || 'N/A'}</div>
                </div>
              </div>

              {/* Work History */}
              <div className="p-4 bg-white border border-slate-200 rounded-2xl space-y-3">
                <h4 className="font-extrabold text-slate-900 text-xs flex items-center gap-1.5">
                  <Briefcase className="w-4 h-4 text-emerald-700" />
                  <span>Last 3 Working Histories</span>
                </h4>
                {viewCandModal.workHistory && viewCandModal.workHistory.filter(w => w.companyName).length > 0 ? (
                  <div className="space-y-2">
                    {viewCandModal.workHistory.filter(w => w.companyName).map((wh, idx) => (
                      <div key={idx} className="p-3 bg-slate-50 border border-slate-200 rounded-xl space-y-1">
                        <div className="flex items-center justify-between font-bold text-slate-900">
                          <span>{idx + 1}. {wh.companyName} ({wh.designation})</span>
                          <span className="text-emerald-800 text-[11px]">CTC: ₹{wh.lastCtc || 'N/A'}</span>
                        </div>
                        <div className="text-[11px] text-slate-600 flex justify-between">
                          <span>Duration: {wh.duration || 'N/A'}</span>
                          <span>Leaving Reason: {wh.leavingReason || 'N/A'}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-slate-500 italic">No previous employer records logged.</p>
                )}
              </div>

              {/* Education History */}
              <div className="p-4 bg-white border border-slate-200 rounded-2xl space-y-3">
                <h4 className="font-extrabold text-slate-900 text-xs flex items-center gap-1.5">
                  <GraduationCap className="w-4 h-4 text-emerald-700" />
                  <span>Academic Qualifications</span>
                </h4>
                {viewCandModal.educationHistory && viewCandModal.educationHistory.filter(e => e.qualification).length > 0 ? (
                  <div className="space-y-2">
                    {viewCandModal.educationHistory.filter(e => e.qualification).map((edu, idx) => (
                      <div key={idx} className="p-3 bg-slate-50 border border-slate-200 rounded-xl space-y-1">
                        <div className="flex items-center justify-between font-bold text-slate-900">
                          <span>{edu.qualification}</span>
                          <span className="text-emerald-800">{edu.grade || 'N/A'}</span>
                        </div>
                        <div className="text-[11px] text-slate-600 flex justify-between">
                          <span>{edu.institute}</span>
                          <span>Year: {edu.passingYear || 'N/A'}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-slate-500 italic">No education records logged.</p>
                )}
              </div>
            </div>

            <div className="p-4 border-t border-slate-200 bg-slate-50 flex justify-between items-center">
              <button
                onClick={() => setViewCandModal(null)}
                className="px-4 py-2 rounded-xl bg-slate-200 text-slate-700 font-bold cursor-pointer"
              >
                Close Card
              </button>
              <button
                onClick={() => {
                  const cand = viewCandModal;
                  setViewCandModal(null);
                  onConvertCandidateToEmployee(cand);
                }}
                className="px-5 py-2 rounded-xl bg-teal-600 hover:bg-teal-700 text-white font-extrabold shadow-sm flex items-center gap-1.5 cursor-pointer"
              >
                <UserCheck className="w-4 h-4" />
                <span>Convert to Active Employee</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
