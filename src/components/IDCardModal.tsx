import React, { useEffect, useState } from 'react';
import { X, Printer, Download, Building2, Globe, Mail, Phone, MapPin, ShieldCheck, CreditCard } from 'lucide-react';
import { Employee, CompanyInfo } from '../types';
import { generateEmployeeIDCardPDF } from '../utils/pdfGenerator';
import { extractColorFromImage } from '../utils/colorExtractor';

interface IDCardModalProps {
  employee: Employee;
  company: CompanyInfo;
  onClose: () => void;
}

export const IDCardModal: React.FC<IDCardModalProps> = ({ employee, company, onClose }) => {
  const [brandColor, setBrandColor] = useState<string>(company?.primaryColor || '#0f2b5c');
  const [brandAccent, setBrandAccent] = useState<string>(company?.accentColor || '#2563eb');
  const [tintBg, setTintBg] = useState<string>('#eff6ff');

  useEffect(() => {
    if (company?.logoUrl) {
      extractColorFromImage(company.logoUrl).then((res) => {
        setBrandColor(company?.primaryColor || res.primaryColor);
        setBrandAccent(company?.accentColor || res.accentColor);
        setTintBg(res.tintBg);
      });
    } else {
      setBrandColor(company?.primaryColor || '#0f2b5c');
      setBrandAccent(company?.accentColor || '#2563eb');
    }
  }, [company?.logoUrl, company?.primaryColor, company?.accentColor]);

  const website = company?.website || 'www.asaplearning.in';
  const companyName = (company?.name || 'WAY2CLASS PRIVATE LIMITED').toUpperCase();
  const address = company?.address || '100 Feet Road, ECR Road, Pakkamudiyanpet, Pondicherry - 605008';
  const officialEmail = employee.email || company?.email || 'hr@way2class.com';
  const emergencyName = employee.emergencyContact?.name || employee.name;
  const emergencyPhone = employee.emergencyContact?.phone || employee.phone || company?.phone || '+91 81260 92162';

  const handlePrint = () => {
    window.print();
  };

  const handleDownloadPDF = () => {
    generateEmployeeIDCardPDF(employee, company);
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/80 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto no-print-backdrop">
      <div className="bg-white rounded-3xl shadow-2xl border border-slate-200 w-full max-w-3xl overflow-hidden animate-in fade-in zoom-in-95 duration-200">
        {/* Header Bar */}
        <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between bg-slate-50 no-print">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-emerald-100 text-emerald-800 flex items-center justify-center font-bold shadow-xs">
              <CreditCard className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-extrabold text-slate-900 text-base flex items-center gap-2">
                <span>Employee Smart Access ID Card</span>
                <span className="text-[10px] font-extrabold px-2 py-0.5 rounded-md bg-emerald-100 text-emerald-800 uppercase tracking-wider border border-emerald-200">
                  CR80 Physical Badge
                </span>
              </h3>
              <p className="text-xs text-slate-500">
                Preview & physical card printing with dynamic watermark and brand color styling.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={handlePrint}
              className="px-4 py-2 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white font-bold text-xs transition shadow-xs flex items-center gap-1.5 cursor-pointer"
            >
              <Printer className="w-4 h-4" />
              <span>Print Card</span>
            </button>

            <button
              onClick={handleDownloadPDF}
              className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-900 text-white font-bold text-xs transition shadow-xs flex items-center gap-1.5 cursor-pointer"
            >
              <Download className="w-4 h-4" />
              <span>Export PDF</span>
            </button>

            <button
              onClick={onClose}
              className="p-2 rounded-xl hover:bg-slate-200 text-slate-500 transition cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Modal Body / Printable ID Card Container */}
        <div className="p-8 bg-slate-100 flex flex-col items-center justify-center gap-8 no-print-wrapper">
          <p className="text-xs font-semibold text-slate-500 no-print">
            Standard ISO/IEC 7810 CR80 Dimensions: <span className="font-mono font-bold text-slate-700">54mm × 85.6mm</span> (Vertical Orientation)
          </p>

          {/* Both ID Cards side by side or stacked */}
          <div className="flex flex-wrap items-center justify-center gap-8 id-card-print-area">
            {/* FRONT SIDE CARD */}
            <div
              className="id-card-element id-card-front relative bg-white overflow-hidden shadow-xl rounded-2xl flex flex-col justify-between print:shadow-none"
              style={{
                width: '216px', // ~54mm in pixels at 96dpi display (scaled nicely)
                height: '342px', // ~85.6mm
                borderWidth: '2px',
                borderStyle: 'solid',
                borderColor: brandColor,
                boxSizing: 'border-box'
              }}
            >
              {/* Inner Decorative Accent Border */}
              <div
                className="absolute inset-1 pointer-events-none rounded-xl"
                style={{
                  borderWidth: '1px',
                  borderStyle: 'solid',
                  borderColor: brandAccent,
                  opacity: 0.8
                }}
              />

              {/* Background Watermark */}
              {company?.logoUrl && (
                <div className="absolute inset-0 flex items-center justify-center pointer-events-none z-0 overflow-hidden">
                  <img
                    src={company.logoUrl}
                    alt="Watermark"
                    className="w-36 h-36 object-contain opacity-10 filter grayscale select-none id-card-watermark"
                  />
                </div>
              )}

              {/* Card Header */}
              <div
                className="relative z-10 px-2 py-2.5 text-white flex items-center gap-2 border-b"
                style={{
                  backgroundColor: brandColor,
                  borderBottomColor: brandAccent
                }}
              >
                {company?.logoUrl ? (
                  <img src={company.logoUrl} alt="Logo" className="w-6 h-6 object-contain bg-white/90 p-0.5 rounded-md shrink-0" />
                ) : (
                  <Building2 className="w-5 h-5 shrink-0 text-emerald-200" />
                )}
                <div className="leading-tight overflow-hidden">
                  <h4 className="font-extrabold text-[10px] tracking-tight uppercase truncate">{companyName}</h4>
                  <p className="text-[7.5px] font-bold text-emerald-200 uppercase tracking-wider">IDENTITY CARD</p>
                </div>
              </div>

              {/* Photo & Identity Section */}
              <div className="relative z-10 px-3 py-2 flex flex-col items-center text-center space-y-1.5 flex-1 justify-center">
                {/* Photo */}
                <div
                  className="w-20 h-24 rounded-lg overflow-hidden border-2 bg-emerald-50 flex items-center justify-center shadow-xs shrink-0"
                  style={{ borderColor: brandColor }}
                >
                  {employee.photoUrl ? (
                    <img src={employee.photoUrl} alt={employee.name} className="w-full h-full object-cover" />
                  ) : (
                    <span className="font-extrabold text-xl tracking-wider text-emerald-800">
                      {(employee.name || 'EM').substring(0, 2).toUpperCase()}
                    </span>
                  )}
                </div>

                {/* Name & Designation */}
                <div className="w-full">
                  <h3 className="font-black text-slate-900 text-xs leading-tight line-clamp-2 uppercase">
                    {employee.name}
                  </h3>
                  <p className="font-extrabold text-[10px] leading-tight mt-0.5 truncate" style={{ color: brandColor }}>
                    {employee.designation || 'Associate'}
                  </p>
                </div>

                {/* Employee ID Badge Pill */}
                <div
                  className="px-3 py-0.5 rounded-full font-mono font-black text-[10px] border tracking-wider shadow-2xs"
                  style={{
                    backgroundColor: tintBg,
                    borderColor: brandColor,
                    color: brandColor
                  }}
                >
                  ID: {employee.empCode || employee.id}
                </div>

                {/* Details Table */}
                <div className="w-full text-[9px] font-semibold text-slate-700 space-y-0.5 pt-1 border-t border-slate-100">
                  <div className="flex justify-between items-center px-1">
                    <span className="text-slate-500 font-bold">Dept:</span>
                    <span className="font-extrabold text-slate-900 truncate max-w-[110px]">{employee.department || 'Production'}</span>
                  </div>
                  <div className="flex justify-between items-center px-1">
                    <span className="text-slate-500 font-bold">DOJ:</span>
                    <span className="font-bold text-slate-900">{employee.joiningDate || '—'}</span>
                  </div>
                  <div className="flex justify-between items-center px-1">
                    <span className="text-slate-500 font-bold">Blood Grp:</span>
                    <span className="font-extrabold text-red-700">{employee.bloodGroup || '—'}</span>
                  </div>
                  <div className="flex justify-between items-center px-1">
                    <span className="text-slate-500 font-bold">Category:</span>
                    <span className="font-bold text-slate-900">{employee.category || 'General'}</span>
                  </div>
                </div>
              </div>

              {/* Card Footer Bar */}
              <div
                className="relative z-10 py-1 text-center text-white text-[8px] font-bold tracking-wide"
                style={{ backgroundColor: brandColor }}
              >
                {website}
              </div>
            </div>

            {/* BACK SIDE CARD */}
            <div
              className="id-card-element id-card-back relative bg-white overflow-hidden shadow-xl rounded-2xl flex flex-col justify-between print:shadow-none"
              style={{
                width: '216px',
                height: '342px',
                borderWidth: '2px',
                borderStyle: 'solid',
                borderColor: brandColor,
                boxSizing: 'border-box'
              }}
            >
              {/* Inner Decorative Accent Border */}
              <div
                className="absolute inset-1 pointer-events-none rounded-xl"
                style={{
                  borderWidth: '1px',
                  borderStyle: 'solid',
                  borderColor: brandAccent,
                  opacity: 0.8
                }}
              />

              {/* Background Watermark */}
              {company?.logoUrl && (
                <div className="absolute inset-0 flex items-center justify-center pointer-events-none z-0 overflow-hidden">
                  <img
                    src={company.logoUrl}
                    alt="Watermark"
                    className="w-36 h-36 object-contain opacity-10 filter grayscale select-none id-card-watermark"
                  />
                </div>
              )}

              {/* Header Bar */}
              <div
                className="relative z-10 py-2 text-center text-white font-extrabold text-[9px] tracking-wider uppercase border-b"
                style={{
                  backgroundColor: brandColor,
                  borderBottomColor: brandAccent
                }}
              >
                TERMS & EMERGENCY CONTACT
              </div>

              {/* Details Content */}
              <div className="relative z-10 px-3 py-2 flex flex-col justify-between flex-1 text-[8.5px] space-y-2">
                <div className="space-y-1.5">
                  <div>
                    <span className="text-slate-500 font-bold block text-[8px]">Official Email:</span>
                    <span className="font-bold text-slate-900 break-all">{officialEmail}</span>
                  </div>

                  <div>
                    <span className="text-slate-500 font-bold block text-[8px]">Emergency Contact:</span>
                    <span className="font-extrabold text-slate-900 leading-tight block">
                      {emergencyName} — <span className="font-mono text-emerald-800">{emergencyPhone}</span>
                    </span>
                  </div>

                  <div>
                    <span className="text-slate-500 font-bold block text-[8px]">Company Address:</span>
                    <span className="font-semibold text-slate-800 leading-tight block text-[8px]">
                      {address}
                    </span>
                  </div>
                </div>

                {/* Disclaimer Box */}
                <div className="p-2 bg-slate-50 border border-slate-200 rounded-lg text-[7.5px] italic text-slate-600 text-center leading-tight">
                  This card is non-transferable property of company. If found, please return to the address mentioned above.
                </div>

                {/* Barcode Code Strip */}
                <div
                  className="py-1 px-2 text-center font-mono font-bold text-[9px] text-white rounded-md"
                  style={{ backgroundColor: brandColor }}
                >
                  *{employee.empCode || employee.id}*
                </div>

                {/* Authorized Signatory Line */}
                <div className="pt-2 text-center">
                  <div className="w-24 h-0.5 bg-slate-900 mx-auto mb-0.5" />
                  <span className="text-[7.5px] font-extrabold text-slate-700 uppercase">Authorized Signatory</span>
                </div>
              </div>

              {/* Card Footer Bar */}
              <div
                className="relative z-10 py-1 text-center text-white text-[7.5px] font-bold tracking-tight uppercase truncate px-1"
                style={{ backgroundColor: brandColor }}
              >
                PROPERTY OF {companyName}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
