import React, { useState } from 'react';
import { CompanyInfo, SalaryRules, SlipConfig, CustomHoliday } from '../types';
import { Save, Building2, Calculator, FileCheck, Calendar, Check, Upload, Hash, ShieldCheck, Clock, X, Image as ImageIcon, Palette } from 'lucide-react';
import { extractColorFromImage } from '../utils/colorExtractor';

interface SettingsProps {
  company: CompanyInfo;
  setCompany: React.Dispatch<React.SetStateAction<CompanyInfo>>;
  rules: SalaryRules;
  setRules: React.Dispatch<React.SetStateAction<SalaryRules>>;
  slipConfig: SlipConfig;
  setSlipConfig: React.Dispatch<React.SetStateAction<SlipConfig>>;
  customHolidays: CustomHoliday[];
  setCustomHolidays: React.Dispatch<React.SetStateAction<CustomHoliday[]>>;
}

export const Settings: React.FC<SettingsProps> = ({
  company,
  setCompany,
  rules,
  setRules,
  slipConfig,
  setSlipConfig,
  customHolidays,
  setCustomHolidays,
}) => {
  const [activeSub, setActiveSub] = useState<'company' | 'rules' | 'slip' | 'holidays'>('company');
  const [savedBanner, setSavedBanner] = useState(false);

  const [newHolName, setNewHolName] = useState('');
  const [newHolDate, setNewHolDate] = useState('');
  const [isDraggingLogo, setIsDraggingLogo] = useState(false);

  const handleExtractLogoColors = (logoUrl: string) => {
    if (!logoUrl) return;
    extractColorFromImage(logoUrl).then((colors) => {
      setCompany((prev) => ({
        ...prev,
        primaryColor: colors.primaryColor,
        accentColor: colors.accentColor
      }));
    });
  };

  const handleLogoFile = (file: File) => {
    if (file && file.type.startsWith('image/')) {
      const reader = new FileReader();
      reader.onload = (evt) => {
        if (evt.target?.result) {
          const logoDataUrl = evt.target.result as string;
          setCompany((prev) => ({ ...prev, logoUrl: logoDataUrl }));
          handleExtractLogoColors(logoDataUrl);
          triggerSaveAlert();
        }
      };
      reader.readAsDataURL(file);
    }
  };

  const triggerSaveAlert = () => {
    setSavedBanner(true);
    setTimeout(() => setSavedBanner(false), 2500);
  };

  const handleAddHoliday = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newHolName || !newHolDate) return;
    setCustomHolidays((prev) => [...prev, { name: newHolName, date: newHolDate }]);
    setNewHolName('');
    setNewHolDate('');
    triggerSaveAlert();
  };

  const handleRemoveHoliday = (idx: number) => {
    setCustomHolidays((prev) => prev.filter((_, i) => i !== idx));
    triggerSaveAlert();
  };

  return (
    <div className="space-y-6">
      {savedBanner && (
        <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-xl text-emerald-800 text-xs font-bold flex items-center gap-2 shadow-xs">
          <Check className="w-4 h-4 text-emerald-600" />
          <span>System configuration saved successfully!</span>
        </div>
      )}

      {/* Sub Tabs */}
      <div className="bg-white border border-slate-200/80 rounded-2xl p-2 flex flex-wrap gap-2 shadow-sm">
        <button
          onClick={() => setActiveSub('company')}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition ${
            activeSub === 'company'
              ? 'bg-emerald-700 text-white shadow-md shadow-emerald-700/20'
              : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
          }`}
        >
          <Building2 className="w-4 h-4" />
          <span>Company Profile</span>
        </button>

        <button
          onClick={() => setActiveSub('rules')}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition ${
            activeSub === 'rules'
              ? 'bg-emerald-700 text-white shadow-md shadow-emerald-700/20'
              : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
          }`}
        >
          <Calculator className="w-4 h-4" />
          <span>Salary Breakup Rules</span>
        </button>

        <button
          onClick={() => setActiveSub('slip')}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition ${
            activeSub === 'slip'
              ? 'bg-emerald-700 text-white shadow-md shadow-emerald-700/20'
              : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
          }`}
        >
          <FileCheck className="w-4 h-4" />
          <span>Payslip Template Styling</span>
        </button>

        <button
          onClick={() => setActiveSub('holidays')}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition ${
            activeSub === 'holidays'
              ? 'bg-emerald-700 text-white shadow-md shadow-emerald-700/20'
              : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
          }`}
        >
          <Calendar className="w-4 h-4" />
          <span>Holiday Calendar ({customHolidays.length})</span>
        </button>
      </div>

      {/* Company Profile Form */}
      {activeSub === 'company' && (
        <div className="bg-white border border-slate-200/80 rounded-2xl p-6 shadow-sm space-y-4">
          <h3 className="font-bold text-slate-900 text-sm">🏢 Organization & Business Details</h3>

          {/* Logo Branding Manager */}
          <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 space-y-3">
            <div className="flex items-center justify-between">
              <div>
                <h4 className="font-bold text-slate-900 text-xs">Company Brand & Logo Asset</h4>
                <p className="text-[11px] text-slate-500">Select or upload official logo for payslips, headers, and exports</p>
              </div>
              <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-emerald-100 text-emerald-800 border border-emerald-200 uppercase">
                Active Brand
              </span>
            </div>

            <div className="flex flex-col sm:flex-row items-center gap-4 pt-1">
              {/* Live Preview Box */}
              <div className="flex items-center gap-3">
                <div className="bg-white p-2 rounded-xl border border-slate-200 shadow-sm flex items-center justify-center w-24 h-24 relative group">
                  {company.logoUrl ? (
                    <>
                      <img src={company.logoUrl} alt="Company Logo" className="max-w-full max-h-full object-contain" />
                      <button
                        type="button"
                        onClick={() => {
                          setCompany({ ...company, logoUrl: '' });
                          triggerSaveAlert();
                        }}
                        className="absolute top-1 right-1 p-1 bg-red-600 text-white rounded-full opacity-0 group-hover:opacity-100 transition shadow-xs cursor-pointer"
                        title="Remove logo"
                      >
                        <X className="w-3 h-3" />
                      </button>
                    </>
                  ) : (
                    <span className="text-[10px] text-slate-400 font-bold">No Logo</span>
                  )}
                </div>
                <div className="bg-slate-900 p-2.5 rounded-xl border border-slate-800 shadow-sm flex flex-col justify-center w-28 h-24 text-[10px] text-slate-300">
                  <span className="text-[9px] text-slate-400 font-bold uppercase mb-1">Dark Preview</span>
                  {company.logoUrl && (
                    <img src={company.logoUrl} alt="Logo" className="w-10 h-10 object-contain rounded bg-white p-0.5" />
                  )}
                  <span className="font-extrabold text-white truncate mt-1">{company.name || 'ASAP'}</span>
                </div>
              </div>

              {/* Direct File Upload Dropzone & Brand Presets */}
              <div className="flex-1 space-y-3 w-full">
                <div className="flex items-center justify-between">
                  <label className="block text-slate-800 font-extrabold text-xs flex items-center gap-1.5">
                    <Upload className="w-4 h-4 text-emerald-700" />
                    <span>Upload Official Company Logo Image</span>
                  </label>
                  {company.logoUrl && (
                    <button
                      type="button"
                      onClick={() => {
                        setCompany({ ...company, logoUrl: '' });
                        triggerSaveAlert();
                      }}
                      className="text-xs font-bold text-red-600 hover:text-red-700 hover:underline flex items-center gap-1"
                    >
                      <X className="w-3.5 h-3.5" />
                      <span>Remove Logo</span>
                    </button>
                  )}
                </div>

                {/* File Upload Box */}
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
                      <span className="text-[10px] text-slate-500 font-normal">Upload PNG, JPG, WEBP, or SVG (Auto-compressed)</span>
                    </div>
                    <span className="px-3 py-1.5 bg-emerald-700 text-white rounded-lg text-xs font-bold shadow-xs group-hover:bg-emerald-800 transition shrink-0">
                      Browse File
                    </span>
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

                {/* Presets Row */}
                <div className="flex items-center gap-2 pt-1 border-t border-slate-100">
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider shrink-0">Default Presets:</span>
                  <div className="flex flex-wrap gap-1.5">
                    <button
                      type="button"
                      onClick={() => {
                        const url = '/src/assets/images/hr_firm_logo_1785934200992.jpg';
                        setCompany((prev) => ({ ...prev, logoUrl: url }));
                        handleExtractLogoColors(url);
                        triggerSaveAlert();
                      }}
                      className={`px-2.5 py-1 rounded-lg text-[11px] font-bold border transition flex items-center gap-1 ${
                        company.logoUrl === '/src/assets/images/hr_firm_logo_1785934200992.jpg'
                          ? 'bg-emerald-700 text-white border-emerald-800 shadow-2xs'
                          : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-100'
                      }`}
                    >
                      <span>🎨 ASAP HR Firm Logo</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        const url = '/src/assets/images/asap_learning_logo_1785933324081.jpg';
                        setCompany((prev) => ({ ...prev, logoUrl: url }));
                        handleExtractLogoColors(url);
                        triggerSaveAlert();
                      }}
                      className={`px-2.5 py-1 rounded-lg text-[11px] font-bold border transition flex items-center gap-1 ${
                        company.logoUrl === '/src/assets/images/asap_learning_logo_1785933324081.jpg'
                          ? 'bg-emerald-700 text-white border-emerald-800 shadow-2xs'
                          : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-100'
                      }`}
                    >
                      <span>🎓 ASAP Learning Logo</span>
                    </button>
                  </div>
                </div>

                {/* Brand Colors Row */}
                <div className="pt-2 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-4">
                    <div className="flex items-center gap-2">
                      <label className="text-[11px] font-extrabold text-slate-700">Primary Brand Color:</label>
                      <div className="flex items-center gap-1.5">
                        <input
                          type="color"
                          value={company.primaryColor || '#0f2b5c'}
                          onChange={(e) => setCompany({ ...company, primaryColor: e.target.value })}
                          className="w-8 h-8 rounded-lg cursor-pointer border border-slate-300 p-0.5 bg-white"
                        />
                        <span className="text-xs font-mono font-bold text-slate-800 uppercase">
                          {company.primaryColor || '#0f2b5c'}
                        </span>
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      <label className="text-[11px] font-extrabold text-slate-700">Accent Color:</label>
                      <div className="flex items-center gap-1.5">
                        <input
                          type="color"
                          value={company.accentColor || '#2563eb'}
                          onChange={(e) => setCompany({ ...company, accentColor: e.target.value })}
                          className="w-8 h-8 rounded-lg cursor-pointer border border-slate-300 p-0.5 bg-white"
                        />
                        <span className="text-xs font-mono font-bold text-slate-800 uppercase">
                          {company.accentColor || '#2563eb'}
                        </span>
                      </div>
                    </div>
                  </div>

                  {company.logoUrl && (
                    <button
                      type="button"
                      onClick={() => handleExtractLogoColors(company.logoUrl!)}
                      className="px-3 py-1.5 rounded-lg bg-blue-700 hover:bg-blue-800 text-white text-xs font-bold transition shadow-2xs flex items-center gap-1.5 cursor-pointer"
                    >
                      <Palette className="w-3.5 h-3.5" />
                      <span>Auto-Pick Color from Logo</span>
                    </button>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* Company Basic Information */}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
            <div>
              <label className="block text-slate-700 mb-1 font-medium">Company Legal Name</label>
              <input
                type="text"
                value={company.name}
                onChange={(e) => {
                  setCompany({ ...company, name: e.target.value });
                  triggerSaveAlert();
                }}
                className="w-full bg-slate-50 border border-slate-200 text-slate-800 rounded-xl p-2.5 focus:outline-none focus:border-emerald-600"
              />
            </div>

            <div>
              <label className="block text-slate-700 mb-1 font-medium">Official HR Email</label>
              <input
                type="email"
                value={company.email}
                onChange={(e) => {
                  setCompany({ ...company, email: e.target.value });
                  triggerSaveAlert();
                }}
                className="w-full bg-slate-50 border border-slate-200 text-slate-800 rounded-xl p-2.5 focus:outline-none focus:border-emerald-600"
              />
            </div>

            <div>
              <label className="block text-slate-700 mb-1 font-medium">Contact Number</label>
              <input
                type="text"
                value={company.phone}
                onChange={(e) => {
                  setCompany({ ...company, phone: e.target.value });
                  triggerSaveAlert();
                }}
                className="w-full bg-slate-50 border border-slate-200 text-slate-800 rounded-xl p-2.5 focus:outline-none focus:border-emerald-600"
              />
            </div>

            <div>
              <label className="block text-slate-700 mb-1 font-medium">GSTIN Number</label>
              <input
                type="text"
                value={company.gst}
                onChange={(e) => {
                  setCompany({ ...company, gst: e.target.value });
                  triggerSaveAlert();
                }}
                className="w-full bg-slate-50 border border-slate-200 text-slate-800 rounded-xl p-2.5 focus:outline-none focus:border-emerald-600"
              />
            </div>

            <div>
              <label className="block text-slate-700 mb-1 font-medium">Company Website URL</label>
              <input
                type="text"
                value={company.website || ''}
                placeholder="e.g. https://www.way2class.com"
                onChange={(e) => {
                  setCompany({ ...company, website: e.target.value });
                  triggerSaveAlert();
                }}
                className="w-full bg-slate-50 border border-slate-200 text-slate-800 rounded-xl p-2.5 focus:outline-none focus:border-emerald-600"
              />
            </div>

            <div>
              <label className="block text-slate-700 mb-1 font-medium">Registered Address</label>
              <input
                type="text"
                value={company.address}
                onChange={(e) => {
                  setCompany({ ...company, address: e.target.value });
                  triggerSaveAlert();
                }}
                className="w-full bg-slate-50 border border-slate-200 text-slate-800 rounded-xl p-2.5 focus:outline-none focus:border-emerald-600"
              />
            </div>
          </div>
        </div>
      )}

      {/* Salary Breakup Rules */}
      {activeSub === 'rules' && (
        <div className="bg-white border border-slate-200/80 rounded-2xl p-6 shadow-sm space-y-4">
          <h3 className="font-bold text-slate-900 text-sm">⚙ Payroll % Formulas & Statutory Rules</h3>
          
          {/* Organization Demand: Probation Confirmation & Notice Period Policy Settings */}
          <div className="bg-emerald-50/80 border border-emerald-200 rounded-xl p-4 space-y-3 shadow-2xs">
            <div className="flex items-center justify-between">
              <div>
                <h4 className="font-extrabold text-slate-900 text-xs flex items-center gap-1.5">
                  <ShieldCheck className="w-4 h-4 text-emerald-700" />
                  <span>Probation Confirmation Days & Notice Period Policy (Manual Setup)</span>
                </h4>
                <p className="text-[11px] text-slate-600 mt-0.5">
                  Set organization-wide required present days for candidate confirmation and standard employee resignation notice period.
                </p>
              </div>
              <span className="text-[10px] font-extrabold px-2.5 py-1 rounded-md bg-emerald-700 text-white shadow-2xs">
                Organization Demand
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs pt-1">
              <div className="bg-white border border-emerald-200/80 rounded-xl p-3 shadow-2xs space-y-1.5">
                <div className="flex items-center justify-between">
                  <label className="text-slate-800 font-extrabold text-xs">
                    Confirmation Period (Days)
                  </label>
                  <span className="text-[10px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
                    Present Days - LOP
                  </span>
                </div>
                <input
                  type="number"
                  value={rules.confirmationDaysRequired ?? 180}
                  onChange={(e) => {
                    const val = parseInt(e.target.value, 10) || 0;
                    setRules({ ...rules, confirmationDaysRequired: val });
                    triggerSaveAlert();
                  }}
                  className="w-full bg-slate-50 border border-slate-200 text-slate-900 font-extrabold rounded-lg p-2.5 text-sm focus:outline-none focus:border-emerald-600 focus:bg-white transition"
                  placeholder="e.g. 180 or 160"
                />
                <p className="text-[10px] text-slate-500 italic">
                  Default 180 (or 160) days required present days before employee is eligible for confirmation.
                </p>
              </div>

              <div className="bg-white border border-emerald-200/80 rounded-xl p-3.5 shadow-2xs space-y-2">
                <div className="flex items-center justify-between">
                  <label className="text-slate-800 font-extrabold text-xs">
                    Notice Period Duration (Days)
                  </label>
                  <span className="text-[10px] font-bold text-emerald-800 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
                    Day-Wise Manual Entry
                  </span>
                </div>
                <div className="relative">
                  <input
                    type="number"
                    value={rules.noticePeriodDays ?? 60}
                    onChange={(e) => {
                      const val = Math.max(0, parseInt(e.target.value, 10) || 0);
                      setRules({ ...rules, noticePeriodDays: val });
                      triggerSaveAlert();
                    }}
                    className="w-full bg-slate-50 border border-slate-200 text-slate-900 font-extrabold rounded-lg p-2.5 text-sm focus:outline-none focus:border-emerald-600 focus:bg-white transition pr-16"
                    placeholder="e.g. 15, 30, 45, 60, 90"
                    min="0"
                  />
                  <div className="absolute right-3 top-1/2 -translate-y-1/2 text-xs font-bold text-slate-500 pointer-events-none">
                    Days
                  </div>
                </div>
                <div className="flex flex-wrap items-center gap-1.5 pt-0.5">
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider shrink-0">Quick Presets:</span>
                  {[15, 30, 45, 60, 90, 120].map((days) => (
                    <button
                      key={days}
                      type="button"
                      onClick={() => {
                        setRules({ ...rules, noticePeriodDays: days });
                        triggerSaveAlert();
                      }}
                      className={`text-[10px] font-bold px-2 py-0.5 rounded border transition cursor-pointer ${
                        (rules.noticePeriodDays ?? 60) === days
                          ? 'bg-emerald-800 text-white border-emerald-800 shadow-2xs'
                          : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-100'
                      }`}
                    >
                      {days} Days
                    </button>
                  ))}
                </div>
                <p className="text-[10px] text-slate-500 italic">
                  Enter exact notice period duration in days manually or select a quick preset for F&F countdown calculation.
                </p>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
            <div>
              <label className="block text-slate-700 mb-1 font-medium">Basic % of CTC</label>
              <input
                type="number"
                value={rules.basicPct}
                onChange={(e) => {
                  setRules({ ...rules, basicPct: parseFloat(e.target.value) || 0 });
                  triggerSaveAlert();
                }}
                className="w-full bg-slate-50 border border-slate-200 text-slate-800 rounded-xl p-2.5 focus:outline-none focus:border-emerald-600 font-bold"
              />
            </div>

            <div>
              <label className="block text-slate-700 mb-1 font-medium">HRA % of CTC</label>
              <input
                type="number"
                value={rules.hraPct}
                onChange={(e) => {
                  setRules({ ...rules, hraPct: parseFloat(e.target.value) || 0 });
                  triggerSaveAlert();
                }}
                className="w-full bg-slate-50 border border-slate-200 text-slate-800 rounded-xl p-2.5 focus:outline-none focus:border-emerald-600 font-bold"
              />
            </div>

            <div>
              <label className="block text-slate-700 mb-1 font-medium">Special Allowance %</label>
              <input
                type="number"
                value={rules.specialPct}
                onChange={(e) => {
                  setRules({ ...rules, specialPct: parseFloat(e.target.value) || 0 });
                  triggerSaveAlert();
                }}
                className="w-full bg-slate-50 border border-slate-200 text-slate-800 rounded-xl p-2.5 focus:outline-none focus:border-emerald-600 font-bold"
              />
            </div>

            <div className="md:col-span-2 bg-emerald-50/60 p-3.5 rounded-xl border border-emerald-200">
              <label className="block text-slate-800 mb-1.5 font-bold text-xs uppercase tracking-wide">
                Provident Fund (PF) Calculation Mode
              </label>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setRules({ ...rules, pfOption: '12_PERCENT' });
                    triggerSaveAlert();
                  }}
                  className={`p-2.5 rounded-lg text-xs font-bold transition-all border text-left flex items-center justify-between ${
                    (rules.pfOption || '12_PERCENT') === '12_PERCENT'
                      ? 'bg-emerald-700 text-white border-emerald-800 shadow-sm'
                      : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                  }`}
                >
                  <div>
                    <div className="font-extrabold">12% of Basic Salary</div>
                    <div className="text-[10px] opacity-80 font-normal">Calculated dynamically as 12% of Basic Pay</div>
                  </div>
                  {(rules.pfOption || '12_PERCENT') === '12_PERCENT' && <span className="text-amber-300 font-bold">✓</span>}
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setRules({ ...rules, pfOption: 'FIXED_1800' });
                    triggerSaveAlert();
                  }}
                  className={`p-2.5 rounded-lg text-xs font-bold transition-all border text-left flex items-center justify-between ${
                    rules.pfOption === 'FIXED_1800'
                      ? 'bg-emerald-700 text-white border-emerald-800 shadow-sm'
                      : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                  }`}
                >
                  <div>
                    <div className="font-extrabold">₹1800 Fixed PF</div>
                    <div className="text-[10px] opacity-80 font-normal">Statutory Capped PF (₹1,800/mo)</div>
                  </div>
                  {rules.pfOption === 'FIXED_1800' && <span className="text-amber-300 font-bold">✓</span>}
                </button>
              </div>
            </div>

            <div>
              <label className="block text-slate-700 mb-1 font-medium">PF % (Employee)</label>
              <input
                type="number"
                value={rules.pfPct}
                onChange={(e) => {
                  setRules({ ...rules, pfPct: parseFloat(e.target.value) || 0 });
                  triggerSaveAlert();
                }}
                disabled={rules.pfOption === 'FIXED_1800'}
                className="w-full bg-slate-50 border border-slate-200 text-slate-800 rounded-xl p-2.5 focus:outline-none focus:border-emerald-600 font-bold disabled:opacity-50 disabled:bg-slate-100"
              />
              {rules.pfOption === 'FIXED_1800' && (
                <span className="text-[10px] text-amber-700 font-semibold block mt-1">Fixed ₹1,800 active</span>
              )}
            </div>

            <div>
              <label className="block text-slate-700 mb-1 font-medium">ESI % (Employee)</label>
              <input
                type="number"
                value={rules.esiPct}
                onChange={(e) => {
                  setRules({ ...rules, esiPct: parseFloat(e.target.value) || 0 });
                  triggerSaveAlert();
                }}
                className="w-full bg-slate-50 border border-slate-200 text-slate-800 rounded-xl p-2.5 focus:outline-none focus:border-emerald-600 font-bold"
              />
            </div>

            <div>
              <label className="block text-slate-700 mb-1 font-medium">Professional Tax (₹/Mo)</label>
              <input
                type="number"
                value={rules.pt}
                onChange={(e) => {
                  setRules({ ...rules, pt: parseFloat(e.target.value) || 0 });
                  triggerSaveAlert();
                }}
                className="w-full bg-slate-50 border border-slate-200 text-slate-800 rounded-xl p-2.5 focus:outline-none focus:border-emerald-600 font-bold"
              />
            </div>

            <div>
              <label className="block text-slate-700 mb-1 font-medium">EL Unlock Threshold (Present Days)</label>
              <input
                type="number"
                value={rules.elThreshold}
                onChange={(e) => {
                  setRules({ ...rules, elThreshold: parseInt(e.target.value) || 180 });
                  triggerSaveAlert();
                }}
                className="w-full bg-slate-50 border border-slate-200 text-emerald-800 rounded-xl p-2.5 focus:outline-none focus:border-emerald-600 font-bold"
              />
            </div>
          </div>
        </div>
      )}

      {/* Payslip Config */}
      {activeSub === 'slip' && (
        <div className="bg-white border border-slate-200/80 rounded-2xl p-6 shadow-sm space-y-4">
          <h3 className="font-bold text-slate-900 text-sm">📄 Salary PDF Header & Footer Customization</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
            <div>
              <label className="block text-slate-700 mb-1 font-medium">Tagline / Subheader</label>
              <input
                type="text"
                value={slipConfig.tagline}
                onChange={(e) => {
                  setSlipConfig({ ...slipConfig, tagline: e.target.value });
                  triggerSaveAlert();
                }}
                className="w-full bg-slate-50 border border-slate-200 text-slate-800 rounded-xl p-2.5 focus:outline-none focus:border-emerald-600"
              />
            </div>

            <div>
              <label className="block text-slate-700 mb-1 font-medium">Footer Note</label>
              <input
                type="text"
                value={slipConfig.footerNote}
                onChange={(e) => {
                  setSlipConfig({ ...slipConfig, footerNote: e.target.value });
                  triggerSaveAlert();
                }}
                className="w-full bg-slate-50 border border-slate-200 text-slate-800 rounded-xl p-2.5 focus:outline-none focus:border-emerald-600"
              />
            </div>
          </div>
        </div>
      )}

      {/* Holiday Calendar */}
      {activeSub === 'holidays' && (
        <div className="bg-white border border-slate-200/80 rounded-2xl p-6 shadow-sm space-y-4">
          <h3 className="font-bold text-slate-900 text-sm">🎉 Annual Holiday Master Calendar</h3>
          
          <form onSubmit={handleAddHoliday} className="flex gap-2 items-end">
            <div className="flex-1">
              <label className="block text-slate-700 mb-1 text-xs font-medium">Holiday Name</label>
              <input
                type="text"
                required
                value={newHolName}
                onChange={(e) => setNewHolName(e.target.value)}
                placeholder="e.g. Diwali / New Year"
                className="w-full bg-slate-50 border border-slate-200 text-slate-800 rounded-xl px-3 py-2 text-xs focus:outline-none focus:border-emerald-600"
              />
            </div>
            <div>
              <label className="block text-slate-700 mb-1 text-xs font-medium">Date</label>
              <input
                type="date"
                required
                value={newHolDate}
                onChange={(e) => setNewHolDate(e.target.value)}
                className="bg-slate-50 border border-slate-200 text-slate-800 rounded-xl px-3 py-2 text-xs focus:outline-none focus:border-emerald-600"
              />
            </div>
            <button
              type="submit"
              className="px-4 py-2 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-bold transition shadow-md shadow-emerald-700/20"
            >
              + Add Holiday
            </button>
          </form>

          <div className="divide-y divide-slate-100 border border-slate-200 rounded-xl overflow-hidden mt-4">
            {customHolidays.map((h, idx) => (
              <div key={idx} className="p-3 bg-slate-50 flex items-center justify-between text-xs">
                <span className="font-bold text-slate-900">{h.name}</span>
                <div className="flex items-center gap-3">
                  <span className="text-emerald-800 font-mono font-bold">{h.date}</span>
                  <button
                    onClick={() => handleRemoveHoliday(idx)}
                    className="text-rose-600 hover:text-rose-700 font-bold text-xs"
                  >
                    Remove
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
