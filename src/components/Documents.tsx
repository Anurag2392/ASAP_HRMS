import React, { useState } from 'react';
import { DocumentItem, DocumentStorageLink, CustomDocumentSection } from '../types';
import {
  FolderArchive,
  FileText,
  Download,
  Upload,
  Search,
  Plus,
  Link as LinkIcon,
  Copy,
  ExternalLink,
  FolderPlus,
  Trash2,
  Folder,
  Check,
  Share2,
  HardDrive,
  FileSpreadsheet,
  X,
  Sparkles,
  Layers,
  CheckCircle2
} from 'lucide-react';

const DEFAULT_DOC_FILES: DocumentItem[] = [
  {
    id: 'doc_1',
    title: 'Company HR Policy & Conduct Code Handbook 2026',
    category: 'Company Policy',
    uploadedDate: '2026-01-01',
    fileSize: '2.4 MB',
    format: 'PDF',
    verified: true
  },
  {
    id: 'doc_2',
    title: 'Non-Disclosure & Intellectual Property Agreement (Master Template)',
    category: 'NDA',
    uploadedDate: '2026-01-05',
    fileSize: '850 KB',
    format: 'PDF',
    verified: true
  },
  {
    id: 'doc_3',
    title: 'Form 16 Tax Certificate Format & Computation Guide',
    category: 'Tax Form',
    uploadedDate: '2026-04-10',
    fileSize: '1.2 MB',
    format: 'PDF',
    verified: true
  },
  {
    id: 'doc_4',
    title: 'Standard Employment Offer Letter & Probation Norms',
    category: 'Offer Letter',
    uploadedDate: '2026-02-01',
    fileSize: '512 KB',
    format: 'DOCX',
    verified: true
  },
  {
    id: 'doc_5',
    title: 'Simranjeet Kaur - Signed Offer Letter & Identification Set',
    category: 'Employee Upload',
    empName: 'Simranjeet Kaur',
    uploadedDate: '2026-06-11',
    fileSize: '3.1 MB',
    format: 'ZIP',
    verified: true
  }
];

const INITIAL_STORAGE_LINKS: DocumentStorageLink[] = [
  {
    id: 'hub-link-1',
    title: 'Google Drive - Employee Onboarding Master Storage',
    url: 'https://drive.google.com/drive/folders/1w2c_onboarding_master_forms',
    category: 'Google Drive',
    description: 'Central folder for candidate fillable forms, biodata & personal declaration files',
    addedAt: '2026-08-01'
  },
  {
    id: 'hub-link-2',
    title: 'EPF / EPS Declaration Form 11 Drive PDF',
    url: 'https://drive.google.com/file/d/1epf_form11_declaration/view',
    category: 'EPF Form',
    description: 'Provident fund joining declaration form for new hire compliance',
    addedAt: '2026-08-01'
  },
  {
    id: 'hub-link-3',
    title: 'Direct Deposit Bank Account Mandate Form',
    url: 'https://forms.gle/bank_mandate_payroll_direct_deposit',
    category: 'Bank Form',
    description: 'Online salary account setup & cancelled cheque upload form link',
    addedAt: '2026-08-02'
  },
  {
    id: 'hub-link-4',
    title: 'Company NDA & Code of Conduct Drive Agreement',
    url: 'https://drive.google.com/file/d/1nda_compliance_agreement/view',
    category: 'Legal NDA',
    description: 'Non-disclosure agreement & code of conduct acknowledgment link',
    addedAt: '2026-08-03'
  }
];

const INITIAL_CUSTOM_SECTIONS: CustomDocumentSection[] = [
  {
    id: 'sec-hub-1',
    sectionTitle: 'Candidate Verification & ID Proof Drive Storage',
    description: 'Cloud storage links for Aadhaar, PAN card, address proof & candidate photo folders',
    links: [
      {
        id: 'c-hub-1',
        title: 'PAN Card & Aadhaar Scans Master Folder',
        url: 'https://drive.google.com/drive/folders/1cand_id_proofs_hub',
        category: 'ID Proofs',
        description: 'Identity verification docs uploaded by candidates',
        addedAt: '2026-08-01'
      },
      {
        id: 'c-hub-2',
        title: 'Degree Certificates & Marksheets Drive',
        url: 'https://drive.google.com/drive/folders/1education_docs_hub',
        category: 'Education Docs',
        description: 'Highest degree certificates and background checks',
        addedAt: '2026-08-02'
      }
    ]
  },
  {
    id: 'sec-hub-2',
    sectionTitle: 'Joining Kit & Department Policy Drive Links',
    description: 'Operational drive links, handbook, asset allocation & policy forms',
    links: [
      {
        id: 'c-hub-3',
        title: 'ASAP HR Employee Handbook & Leave Policy (PDF)',
        url: 'https://drive.google.com/file/d/1hr_handbook_rules/view',
        category: 'Handbook',
        description: 'Company policies, leave rules and code of conduct',
        addedAt: '2026-08-01'
      },
      {
        id: 'c-hub-4',
        title: 'IT Asset Acknowledgment & Hardware Receipt Form',
        url: 'https://forms.gle/it_asset_allocation_receipt',
        category: 'IT Forms',
        description: 'Laptop allocation agreement and asset sign-off form',
        addedAt: '2026-08-04'
      }
    ]
  }
];

export const Documents: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'links' | 'sections' | 'files'>('links');
  const [search, setSearch] = useState('');
  const [filterCat, setFilterCat] = useState('all');
  const [copiedLinkId, setCopiedLinkId] = useState<string | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3800);
  };

  const handleDownloadDoc = (doc: DocumentItem) => {
    const content = `ASAP HR Document Repository\nTitle: ${doc.title}\nCategory: ${doc.category}\nUploaded For: ${doc.empName || 'Company Wide'}\nDate: ${doc.uploadedDate}\nFormat: ${doc.format}\nStatus: Verified`;
    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${doc.title.replace(/[^a-zA-Z0-9]/g, '_')}_document.txt`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    showToast(`📥 Downloaded ${doc.title} successfully!`);
  };

  // States
  const [docList, setDocList] = useState<DocumentItem[]>(DEFAULT_DOC_FILES);
  const [storageLinks, setStorageLinks] = useState<DocumentStorageLink[]>(INITIAL_STORAGE_LINKS);
  const [customSections, setCustomSections] = useState<CustomDocumentSection[]>(INITIAL_CUSTOM_SECTIONS);

  // Modals
  const [showAddLinkModal, setShowAddLinkModal] = useState(false);
  const [showAddSectionModal, setShowAddSectionModal] = useState(false);
  const [showUploadDocModal, setShowUploadDocModal] = useState(false);
  const [targetSectionId, setTargetSectionId] = useState<string>('master');

  // Form states
  const [newLink, setNewLink] = useState({
    title: '',
    url: '',
    category: 'Google Drive',
    description: ''
  });

  const [newSection, setNewSection] = useState({
    sectionTitle: '',
    description: ''
  });

  const [newFile, setNewFile] = useState({
    title: '',
    category: 'Company Policy',
    empName: '',
    format: 'PDF',
    fileSize: '1.5 MB'
  });

  const handleCopyLink = (url: string, id: string) => {
    navigator.clipboard.writeText(url);
    setCopiedLinkId(id);
    setTimeout(() => {
      setCopiedLinkId(null);
    }, 2500);
  };

  const handleAddLinkSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newLink.title || !newLink.url) {
      showToast('⚠️ Please enter document title and URL');
      return;
    }

    const created: DocumentStorageLink = {
      id: `link-${Date.now()}`,
      title: newLink.title,
      url: newLink.url.startsWith('http') ? newLink.url : `https://${newLink.url}`,
      category: newLink.category || 'Google Drive',
      description: newLink.description || '',
      addedAt: new Date().toISOString().split('T')[0]
    };

    if (targetSectionId === 'master') {
      setStorageLinks((prev) => [created, ...prev]);
    } else {
      setCustomSections((prev) =>
        prev.map((sec) => {
          if (sec.id === targetSectionId) {
            return {
              ...sec,
              links: [...sec.links, created]
            };
          }
          return sec;
        })
      );
    }

    setNewLink({ title: '', url: '', category: 'Google Drive', description: '' });
    setShowAddLinkModal(false);
    showToast(`✅ Link "${created.title}" attached successfully!`);
  };

  const handleCreateSectionSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newSection.sectionTitle) {
      showToast('⚠️ Please enter a section title');
      return;
    }

    const createdSec: CustomDocumentSection = {
      id: `sec-${Date.now()}`,
      sectionTitle: newSection.sectionTitle,
      description: newSection.description || '',
      links: []
    };

    setCustomSections((prev) => [...prev, createdSec]);
    setNewSection({ sectionTitle: '', description: '' });
    setShowAddSectionModal(false);
    showToast(`✅ Custom Section "${createdSec.sectionTitle}" created!`);
  };

  const handleUploadFileSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newFile.title) {
      showToast('⚠️ Please enter document title');
      return;
    }

    const createdDoc: DocumentItem = {
      id: `doc_${Date.now()}`,
      title: newFile.title,
      category: newFile.category,
      empName: newFile.empName || undefined,
      uploadedDate: new Date().toISOString().split('T')[0],
      fileSize: newFile.fileSize || '1.0 MB',
      format: newFile.format || 'PDF',
      verified: true
    };

    setDocList((prev) => [createdDoc, ...prev]);
    setNewFile({ title: '', category: 'Company Policy', empName: '', format: 'PDF', fileSize: '1.5 MB' });
    setShowUploadDocModal(false);
    showToast(`✅ Document "${createdDoc.title}" uploaded successfully!`);
  };

  const handleDeleteMasterLink = (id: string) => {
    setStorageLinks((prev) => prev.filter((l) => l.id !== id));
  };

  const handleDeleteSectionLink = (secId: string, linkId: string) => {
    setCustomSections((prev) =>
      prev.map((sec) => {
        if (sec.id === secId) {
          return {
            ...sec,
            links: sec.links.filter((l) => l.id !== linkId)
          };
        }
        return sec;
      })
    );
  };

  const handleDeleteCustomSection = (secId: string) => {
    setCustomSections((prev) => prev.filter((s) => s.id !== secId));
  };

  // Filtered links
  const filteredMasterLinks = storageLinks.filter((l) => {
    if (filterCat !== 'all' && l.category !== filterCat) return false;
    if (search && !l.title.toLowerCase().includes(search.toLowerCase()) && !l.url.toLowerCase().includes(search.toLowerCase())) return false;
    return true;
  });

  const filteredDocFiles = docList.filter((d) => {
    if (filterCat !== 'all' && d.category !== filterCat) return false;
    if (search && !d.title.toLowerCase().includes(search.toLowerCase())) return false;
    return true;
  });

  const totalAllLinksCount = storageLinks.length + customSections.reduce((acc, sec) => acc + sec.links.length, 0);

  return (
    <div className="space-y-6">
      {/* Toast Notification Alert */}
      {toastMessage && (
        <div className="bg-slate-900 border border-slate-700 text-white rounded-2xl p-4 flex items-center justify-between shadow-xl animate-in fade-in">
          <div className="flex items-center gap-3">
            <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />
            <span className="text-xs font-bold">{toastMessage}</span>
          </div>
          <button
            onClick={() => setToastMessage(null)}
            className="text-slate-400 hover:text-white p-1 rounded-lg cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Banner Header */}
      <div className="bg-slate-900 text-white rounded-3xl p-6 md:p-8 shadow-lg relative overflow-hidden">
        <div className="absolute -right-10 -bottom-10 w-64 h-64 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/20 text-emerald-300 text-xs font-bold border border-emerald-500/30">
              <HardDrive className="w-3.5 h-3.5" />
              <span>CENTRAL STORAGE & DATA HUB</span>
            </div>
            <h1 className="text-2xl md:text-3xl font-extrabold tracking-tight">
              Documents & Storage Links Hub
            </h1>
            <p className="text-xs md:text-sm text-slate-300 max-w-2xl leading-relaxed">
              Attach, organize, and copy required data links from Google Drive, OneDrive, Dropbox, or custom cloud storage forms. Create dedicated storage sections for employee onboarding, verification, and legal forms.
            </p>
          </div>

          {/* Quick Metrics */}
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 shrink-0">
            <div className="bg-white/10 backdrop-blur-md p-3.5 rounded-2xl border border-white/10 text-center">
              <span className="block text-2xl font-black text-emerald-400 font-mono">{totalAllLinksCount}</span>
              <span className="text-[11px] font-semibold text-slate-300">Total Drive Links</span>
            </div>
            <div className="bg-white/10 backdrop-blur-md p-3.5 rounded-2xl border border-white/10 text-center">
              <span className="block text-2xl font-black text-amber-300 font-mono">{customSections.length}</span>
              <span className="text-[11px] font-semibold text-slate-300">Custom Sections</span>
            </div>
            <div className="bg-white/10 backdrop-blur-md p-3.5 rounded-2xl border border-white/10 text-center col-span-2 sm:col-span-1">
              <span className="block text-2xl font-black text-blue-300 font-mono">{docList.length}</span>
              <span className="text-[11px] font-semibold text-slate-300">Verified Files</span>
            </div>
          </div>
        </div>
      </div>

      {/* Main Tabs Navigation */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200 pb-3">
        <div className="flex items-center gap-2 overflow-x-auto">
          <button
            onClick={() => setActiveTab('links')}
            className={`px-4 py-2.5 rounded-xl text-xs font-bold transition flex items-center gap-2 cursor-pointer shrink-0 ${
              activeTab === 'links'
                ? 'bg-emerald-800 text-white shadow-xs'
                : 'bg-white hover:bg-slate-100 text-slate-700 border border-slate-200'
            }`}
          >
            <LinkIcon className="w-4 h-4" />
            <span>Drive & Storage Links Hub</span>
            <span className="px-2 py-0.5 rounded-full text-[10px] font-mono bg-emerald-950/40 text-emerald-200">
              {storageLinks.length}
            </span>
          </button>

          <button
            onClick={() => setActiveTab('sections')}
            className={`px-4 py-2.5 rounded-xl text-xs font-bold transition flex items-center gap-2 cursor-pointer shrink-0 ${
              activeTab === 'sections'
                ? 'bg-emerald-800 text-white shadow-xs'
                : 'bg-white hover:bg-slate-100 text-slate-700 border border-slate-200'
            }`}
          >
            <Folder className="w-4 h-4 text-amber-400" />
            <span>Custom Storage Sections</span>
            <span className="px-2 py-0.5 rounded-full text-[10px] font-mono bg-emerald-950/40 text-emerald-200">
              {customSections.length}
            </span>
          </button>

          <button
            onClick={() => setActiveTab('files')}
            className={`px-4 py-2.5 rounded-xl text-xs font-bold transition flex items-center gap-2 cursor-pointer shrink-0 ${
              activeTab === 'files'
                ? 'bg-emerald-800 text-white shadow-xs'
                : 'bg-white hover:bg-slate-100 text-slate-700 border border-slate-200'
            }`}
          >
            <FileText className="w-4 h-4" />
            <span>Official Policy Documents</span>
            <span className="px-2 py-0.5 rounded-full text-[10px] font-mono bg-emerald-950/40 text-emerald-200">
              {docList.length}
            </span>
          </button>
        </div>

        {/* Primary Action Buttons */}
        <div className="flex items-center gap-2 shrink-0">
          <button
            onClick={() => {
              setTargetSectionId('master');
              setShowAddLinkModal(true);
            }}
            className="px-3.5 py-2.5 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-bold transition flex items-center gap-1.5 shadow-xs cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Attach Drive Link</span>
          </button>

          <button
            onClick={() => setShowAddSectionModal(true)}
            className="px-3.5 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold transition flex items-center gap-1.5 shadow-xs cursor-pointer"
          >
            <FolderPlus className="w-4 h-4 text-emerald-400" />
            <span>Create Custom Section</span>
          </button>
        </div>
      </div>

      {/* Control Search & Filter Bar */}
      <div className="bg-white rounded-2xl p-4 border border-slate-200/90 shadow-2xs flex flex-col md:flex-row items-center justify-between gap-3">
        <div className="relative w-full md:w-80">
          <Search className="w-4 h-4 absolute left-3.5 top-3 text-slate-400" />
          <input
            type="text"
            placeholder="Search links, title, or keywords..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-9 pr-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium focus:bg-white focus:ring-2 focus:ring-emerald-700 outline-none transition"
          />
        </div>

        <div className="flex items-center gap-2 w-full md:w-auto overflow-x-auto pb-1 md:pb-0">
          <span className="text-xs font-bold text-slate-500 uppercase tracking-wider shrink-0">Filter:</span>
          <button
            onClick={() => setFilterCat('all')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold cursor-pointer shrink-0 transition ${
              filterCat === 'all'
                ? 'bg-slate-900 text-white'
                : 'bg-slate-100 hover:bg-slate-200 text-slate-700'
            }`}
          >
            All Categories
          </button>

          <button
            onClick={() => setFilterCat('Google Drive')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold cursor-pointer shrink-0 transition ${
              filterCat === 'Google Drive'
                ? 'bg-emerald-700 text-white'
                : 'bg-emerald-50 text-emerald-800 hover:bg-emerald-100 border border-emerald-200'
            }`}
          >
            Google Drive
          </button>

          <button
            onClick={() => setFilterCat('Bank Form')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold cursor-pointer shrink-0 transition ${
              filterCat === 'Bank Form'
                ? 'bg-blue-700 text-white'
                : 'bg-blue-50 text-blue-800 hover:bg-blue-100 border border-blue-200'
            }`}
          >
            Bank & Forms
          </button>

          <button
            onClick={() => setFilterCat('Legal NDA')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold cursor-pointer shrink-0 transition ${
              filterCat === 'Legal NDA'
                ? 'bg-purple-700 text-white'
                : 'bg-purple-50 text-purple-800 hover:bg-purple-100 border border-purple-200'
            }`}
          >
            Legal NDAs
          </button>
        </div>
      </div>

      {/* TAB 1: Drive & Storage Links Hub */}
      {activeTab === 'links' && (
        <div className="space-y-4">
          <div className="bg-emerald-50/70 border border-emerald-200/80 rounded-2xl p-4 flex items-start gap-3">
            <Share2 className="w-5 h-5 text-emerald-700 shrink-0 mt-0.5" />
            <div className="text-xs text-emerald-950 leading-relaxed">
              <span className="font-bold">Copy Data & Form Links:</span> Click the <span className="font-semibold text-emerald-800">Copy Link</span> button on any card below to instantly copy the Google Drive, Dropbox, or OneDrive storage link to your clipboard.
            </div>
          </div>

          {filteredMasterLinks.length === 0 ? (
            <div className="bg-white rounded-2xl p-8 text-center border border-dashed border-slate-200 text-slate-400 space-y-2">
              <HardDrive className="w-8 h-8 mx-auto text-slate-300" />
              <p className="text-xs font-semibold">No storage links match your filter criteria.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {filteredMasterLinks.map((item) => (
                <div
                  key={item.id}
                  className="bg-white border border-slate-200/90 rounded-2xl p-5 shadow-2xs hover:border-emerald-300 hover:shadow-md transition-all flex flex-col justify-between gap-4 group"
                >
                  <div>
                    <div className="flex items-start justify-between gap-2 mb-2">
                      <div className="flex items-center gap-2.5">
                        <div className="w-8 h-8 rounded-xl bg-emerald-100 text-emerald-700 flex items-center justify-center shrink-0">
                          <LinkIcon className="w-4 h-4" />
                        </div>
                        <div>
                          <h3 className="text-xs font-bold text-slate-900 group-hover:text-emerald-800 transition line-clamp-1">
                            {item.title}
                          </h3>
                          <span className="inline-block text-[10px] font-extrabold uppercase tracking-wider px-2 py-0.5 rounded-md bg-emerald-50 text-emerald-800 border border-emerald-200 font-mono mt-0.5">
                            {item.category || 'Drive Storage'}
                          </span>
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={() => handleDeleteMasterLink(item.id)}
                        className="text-slate-400 hover:text-rose-600 p-1.5 rounded-lg hover:bg-rose-50 transition cursor-pointer"
                        title="Delete Link"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>

                    {item.description && (
                      <p className="text-xs text-slate-600 leading-relaxed line-clamp-2 mt-1">
                        {item.description}
                      </p>
                    )}

                    <div className="mt-3 p-2.5 rounded-xl bg-slate-50 border border-slate-200/80 font-mono text-[11px] text-slate-600 truncate flex items-center gap-1.5">
                      <span className="truncate flex-1">{item.url}</span>
                    </div>
                  </div>

                  <div className="flex items-center justify-between pt-3 border-t border-slate-100 text-xs">
                    <span className="text-[11px] text-slate-400 font-mono">
                      Added: {item.addedAt || '2026-08-01'}
                    </span>

                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => handleCopyLink(item.url, item.id)}
                        className={`px-3 py-1.5 rounded-xl font-bold text-xs flex items-center gap-1.5 transition cursor-pointer border ${
                          copiedLinkId === item.id
                            ? 'bg-emerald-600 text-white border-emerald-600 shadow-2xs'
                            : 'bg-white hover:bg-slate-100 text-slate-700 border-slate-200'
                        }`}
                      >
                        {copiedLinkId === item.id ? (
                          <>
                            <Check className="w-3.5 h-3.5" />
                            <span>Copied!</span>
                          </>
                        ) : (
                          <>
                            <Copy className="w-3.5 h-3.5 text-slate-500" />
                            <span>Copy Link</span>
                          </>
                        )}
                      </button>

                      <a
                        href={item.url}
                        target="_blank"
                        rel="noreferrer"
                        className="p-2 rounded-xl bg-slate-900 hover:bg-black text-white flex items-center justify-center transition cursor-pointer"
                        title="Open Link in New Tab"
                      >
                        <ExternalLink className="w-3.5 h-3.5" />
                      </a>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* TAB 2: Custom Storage Sections */}
      {activeTab === 'sections' && (
        <div className="space-y-6">
          {customSections.length === 0 ? (
            <div className="bg-white rounded-2xl p-10 text-center border border-dashed border-slate-200 space-y-3">
              <FolderPlus className="w-10 h-10 mx-auto text-emerald-600" />
              <h3 className="text-sm font-bold text-slate-800">No Custom Storage Sections Created</h3>
              <p className="text-xs text-slate-500 max-w-md mx-auto">
                Create custom sections for Candidate Proofs, Onboarding Forms, or Departmental Drive Storage.
              </p>
              <button
                type="button"
                onClick={() => setShowAddSectionModal(true)}
                className="px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer shadow-xs"
              >
                <FolderPlus className="w-4 h-4 text-emerald-400" />
                <span>Create First Section</span>
              </button>
            </div>
          ) : (
            customSections.map((sec) => (
              <div key={sec.id} className="bg-white rounded-2xl border border-slate-200/90 p-5 shadow-2xs space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-3">
                  <div>
                    <div className="flex items-center gap-2">
                      <Folder className="w-5 h-5 text-amber-500 fill-amber-100 shrink-0" />
                      <h3 className="text-sm font-bold text-slate-900">{sec.sectionTitle}</h3>
                      <span className="px-2 py-0.5 rounded-full bg-amber-50 text-amber-800 border border-amber-200 font-mono text-[10px] font-bold">
                        {sec.links.length} Link(s)
                      </span>
                    </div>
                    {sec.description && (
                      <p className="text-xs text-slate-500 mt-1">{sec.description}</p>
                    )}
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => {
                        setTargetSectionId(sec.id);
                        setShowAddLinkModal(true);
                      }}
                      className="px-3 py-1.5 rounded-xl bg-emerald-50 hover:bg-emerald-100 text-emerald-800 text-xs font-bold border border-emerald-200 flex items-center gap-1.5 transition cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5 text-emerald-600" />
                      <span>Attach Link to Section</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => handleDeleteCustomSection(sec.id)}
                      className="p-1.5 rounded-xl text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition cursor-pointer"
                      title="Delete Section"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                {sec.links.length === 0 ? (
                  <div className="p-6 text-center border border-dashed border-slate-200 rounded-xl text-xs text-slate-400">
                    No links attached to this section yet. Click "+ Attach Link to Section" above.
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                    {sec.links.map((link) => (
                      <div
                        key={link.id}
                        className="p-4 rounded-xl border border-slate-200 bg-slate-50/50 hover:bg-white hover:border-emerald-300 transition flex flex-col justify-between gap-3 shadow-2xs"
                      >
                        <div>
                          <div className="flex items-start justify-between gap-2">
                            <div>
                              <h4 className="text-xs font-bold text-slate-900">{link.title}</h4>
                              {link.category && (
                                <span className="inline-block text-[10px] font-bold px-2 py-0.5 rounded-md bg-slate-200/80 text-slate-700 font-mono mt-1">
                                  {link.category}
                                </span>
                              )}
                            </div>
                            <button
                              type="button"
                              onClick={() => handleDeleteSectionLink(sec.id, link.id)}
                              className="text-slate-400 hover:text-rose-600 p-1 rounded-lg hover:bg-rose-50 transition cursor-pointer"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>

                          <div className="mt-2 p-2 rounded-lg bg-white border border-slate-200 font-mono text-[11px] text-slate-600 truncate">
                            {link.url}
                          </div>
                        </div>

                        <div className="flex items-center justify-between pt-2 border-t border-slate-200/60 text-xs">
                          <span className="text-[10px] text-slate-400 font-mono">
                            {link.addedAt || '2026-08-01'}
                          </span>

                          <div className="flex items-center gap-2">
                            <button
                              type="button"
                              onClick={() => handleCopyLink(link.url, link.id)}
                              className={`px-2.5 py-1 rounded-lg font-bold text-[11px] flex items-center gap-1 transition cursor-pointer border ${
                                copiedLinkId === link.id
                                  ? 'bg-emerald-600 text-white border-emerald-600'
                                  : 'bg-white hover:bg-slate-100 text-slate-700 border-slate-200'
                              }`}
                            >
                              {copiedLinkId === link.id ? (
                                <>
                                  <Check className="w-3 h-3" />
                                  <span>Copied</span>
                                </>
                              ) : (
                                <>
                                  <Copy className="w-3 h-3 text-slate-500" />
                                  <span>Copy</span>
                                </>
                              )}
                            </button>

                            <a
                              href={link.url}
                              target="_blank"
                              rel="noreferrer"
                              className="p-1.5 rounded-lg bg-slate-900 hover:bg-black text-white transition cursor-pointer"
                              title="Open Link"
                            >
                              <ExternalLink className="w-3.5 h-3.5" />
                            </a>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            ))
          )}
        </div>
      )}

      {/* TAB 3: Official Document Files */}
      {activeTab === 'files' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between bg-white p-4 rounded-2xl border border-slate-200/90 shadow-2xs">
            <div>
              <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider">
                Official HR Templates & Policy Files
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                Download verified policy handbooks, NDAs, and Form 16 tax templates.
              </p>
            </div>

            <button
              onClick={() => setShowUploadDocModal(true)}
              className="px-3.5 py-2 rounded-xl bg-emerald-800 hover:bg-emerald-900 text-white text-xs font-bold transition flex items-center gap-1.5 cursor-pointer shadow-xs"
            >
              <Upload className="w-4 h-4" />
              <span>Upload Document File</span>
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredDocFiles.map((doc) => (
              <div
                key={doc.id}
                className="bg-white border border-slate-200/90 rounded-2xl p-5 shadow-2xs hover:shadow-md transition flex flex-col justify-between space-y-4"
              >
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <span className="px-2.5 py-0.5 rounded-full text-[10px] font-extrabold uppercase bg-emerald-50 text-emerald-800 border border-emerald-200">
                      {doc.category}
                    </span>
                    <span className="px-2 py-0.5 rounded-md text-[10px] font-extrabold bg-slate-100 text-slate-700 uppercase">
                      {doc.format}
                    </span>
                  </div>

                  <h3 className="font-extrabold text-slate-900 text-sm leading-snug">{doc.title}</h3>
                  {doc.empName && (
                    <p className="text-xs text-slate-500 font-medium mt-1">
                      Uploaded for: <strong className="text-slate-800">{doc.empName}</strong>
                    </p>
                  )}
                </div>

                <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
                  <span>
                    {doc.fileSize} • {doc.uploadedDate}
                  </span>
                  <button
                    onClick={() => handleDownloadDoc(doc)}
                    className="px-3 py-1.5 rounded-lg bg-slate-900 hover:bg-black text-white font-bold text-xs flex items-center gap-1 transition cursor-pointer"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>Download</span>
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* MODAL 1: Attach Storage / Drive Link */}
      {showAddLinkModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl border border-slate-200 animate-in fade-in zoom-in-95 duration-150">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 mb-4">
              <div className="flex items-center gap-2 text-slate-900 font-bold text-sm">
                <LinkIcon className="w-4 h-4 text-emerald-600" />
                <span>Attach Storage / Drive Link</span>
              </div>
              <button
                type="button"
                onClick={() => setShowAddLinkModal(false)}
                className="text-slate-400 hover:text-slate-700 p-1 rounded-lg cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleAddLinkSubmit} className="space-y-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Document / Drive Title *
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Google Drive Employee Onboarding Folder"
                  value={newLink.title}
                  onChange={(e) => setNewLink({ ...newLink, title: e.target.value })}
                  className="w-full text-xs p-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Storage Link URL *
                </label>
                <input
                  type="url"
                  required
                  placeholder="https://drive.google.com/..."
                  value={newLink.url}
                  onChange={(e) => setNewLink({ ...newLink, url: e.target.value })}
                  className="w-full text-xs p-2.5 rounded-xl border border-slate-200 font-mono focus:outline-none focus:ring-2 focus:ring-emerald-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Category / Provider</label>
                  <select
                    value={newLink.category}
                    onChange={(e) => setNewLink({ ...newLink, category: e.target.value })}
                    className="w-full text-xs p-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  >
                    <option value="Google Drive">Google Drive</option>
                    <option value="Dropbox">Dropbox</option>
                    <option value="OneDrive">OneDrive</option>
                    <option value="AWS S3">AWS S3</option>
                    <option value="ID Proofs">ID Proofs</option>
                    <option value="Legal NDA">Legal NDA</option>
                    <option value="Bank Form">Bank Form</option>
                    <option value="EPF Form">EPF Form</option>
                    <option value="Handbook">Handbook</option>
                    <option value="Other">Other Drive Link</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Target Section</label>
                  <select
                    value={targetSectionId}
                    onChange={(e) => setTargetSectionId(e.target.value)}
                    className="w-full text-xs p-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  >
                    <option value="master">Master Storage Links Hub</option>
                    {customSections.map((sec) => (
                      <option key={sec.id} value={sec.id}>
                        {sec.sectionTitle}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Description / Notes (Optional)
                </label>
                <textarea
                  rows={2}
                  placeholder="e.g. Scanned copies of degree certificates & marksheets"
                  value={newLink.description}
                  onChange={(e) => setNewLink({ ...newLink, description: e.target.value })}
                  className="w-full text-xs p-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-500 resize-none"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setShowAddLinkModal(false)}
                  className="px-4 py-2 rounded-xl border border-slate-200 text-xs font-semibold text-slate-600 hover:bg-slate-50 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-bold cursor-pointer flex items-center gap-1.5 shadow-xs"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Attach Link</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL 2: Create Custom Section */}
      {showAddSectionModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl border border-slate-200 animate-in fade-in zoom-in-95 duration-150">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 mb-4">
              <div className="flex items-center gap-2 text-slate-900 font-bold text-sm">
                <FolderPlus className="w-4 h-4 text-emerald-600" />
                <span>Create Custom Storage Section</span>
              </div>
              <button
                type="button"
                onClick={() => setShowAddSectionModal(false)}
                className="text-slate-400 hover:text-slate-700 p-1 rounded-lg cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleCreateSectionSubmit} className="space-y-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Section Title *
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Legal & Compliance Documents Storage"
                  value={newSection.sectionTitle}
                  onChange={(e) => setNewSection({ ...newSection, sectionTitle: e.target.value })}
                  className="w-full text-xs p-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Section Description (Optional)
                </label>
                <textarea
                  rows={2}
                  placeholder="e.g. Storage links for agreements, background checks, and NDAs"
                  value={newSection.description}
                  onChange={(e) => setNewSection({ ...newSection, description: e.target.value })}
                  className="w-full text-xs p-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-500 resize-none"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setShowAddSectionModal(false)}
                  className="px-4 py-2 rounded-xl border border-slate-200 text-xs font-semibold text-slate-600 hover:bg-slate-50 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold cursor-pointer flex items-center gap-1.5 shadow-xs"
                >
                  <FolderPlus className="w-3.5 h-3.5 text-emerald-400" />
                  <span>Create Section</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL 3: Upload Local Document File */}
      {showUploadDocModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl border border-slate-200 animate-in fade-in zoom-in-95 duration-150">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 mb-4">
              <div className="flex items-center gap-2 text-slate-900 font-bold text-sm">
                <Upload className="w-4 h-4 text-emerald-600" />
                <span>Upload Official Document File</span>
              </div>
              <button
                type="button"
                onClick={() => setShowUploadDocModal(false)}
                className="text-slate-400 hover:text-slate-700 p-1 rounded-lg cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleUploadFileSubmit} className="space-y-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Document Title *
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Employee Code of Conduct Handbook"
                  value={newFile.title}
                  onChange={(e) => setNewFile({ ...newFile, title: e.target.value })}
                  className="w-full text-xs p-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Category</label>
                  <select
                    value={newFile.category}
                    onChange={(e) => setNewFile({ ...newFile, category: e.target.value })}
                    className="w-full text-xs p-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  >
                    <option value="Company Policy">Company Policy</option>
                    <option value="NDA">NDA</option>
                    <option value="Tax Form">Tax Form</option>
                    <option value="Offer Letter">Offer Letter</option>
                    <option value="Employee Upload">Employee Upload</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Format</label>
                  <select
                    value={newFile.format}
                    onChange={(e) => setNewFile({ ...newFile, format: e.target.value })}
                    className="w-full text-xs p-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  >
                    <option value="PDF">PDF</option>
                    <option value="DOCX">DOCX</option>
                    <option value="XLSX">XLSX</option>
                    <option value="ZIP">ZIP</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Employee Name (Optional)
                </label>
                <input
                  type="text"
                  placeholder="Leave blank for general company document"
                  value={newFile.empName}
                  onChange={(e) => setNewFile({ ...newFile, empName: e.target.value })}
                  className="w-full text-xs p-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                />
              </div>

              <div className="p-3 bg-slate-50 border border-dashed border-slate-200 rounded-xl text-center">
                <FileText className="w-6 h-6 mx-auto text-emerald-600 mb-1" />
                <span className="text-[11px] font-semibold text-slate-600 block">Select document file from computer</span>
                <span className="text-[10px] text-slate-400">PDF, DOCX, XLSX, ZIP up to 25MB</span>
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setShowUploadDocModal(false)}
                  className="px-4 py-2 rounded-xl border border-slate-200 text-xs font-semibold text-slate-600 hover:bg-slate-50 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-emerald-800 hover:bg-emerald-900 text-white text-xs font-bold cursor-pointer flex items-center gap-1.5 shadow-xs"
                >
                  <Upload className="w-3.5 h-3.5" />
                  <span>Upload File</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
