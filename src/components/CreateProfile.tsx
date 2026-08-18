import React, { useState, useMemo } from 'react';
import { Employee, CompanyInfo, DocumentStorageLink, CustomDocumentSection } from '../types';
import { DEPARTMENTS, DESIGNATIONS } from '../data/seedData';
import { generateEmployeeProfilePDF, generateEmployeeIDCardPDF } from '../utils/pdfGenerator';
import { exportFormCSV, toTitleCase, calcConfirmationDate } from '../utils/export';
import { IDCardModal } from './IDCardModal';
import { 
  UserPlus, 
  Camera, 
  Upload, 
  X, 
  CheckCircle2, 
  Building2, 
  Briefcase, 
  MapPin, 
  CreditCard, 
  Phone, 
  Mail, 
  Calendar, 
  ShieldCheck, 
  ArrowLeft, 
  Sparkles, 
  User,
  HeartHandshake,
  Download,
  FileText,
  Calculator,
  Sliders,
  Award,
  GraduationCap,
  Activity,
  Heart,
  UserCheck,
  Stethoscope,
  Clock,
  Layers,
  PhoneCall,
  Link as LinkIcon,
  Copy,
  ExternalLink,
  FolderPlus,
  Plus,
  Trash2,
  Folder,
  Edit2,
  Check,
  Share2,
  HardDrive,
  FileSpreadsheet
} from 'lucide-react';

const DEFAULT_DOC_LINKS: DocumentStorageLink[] = [];

const DEFAULT_CUSTOM_SECTIONS: CustomDocumentSection[] = [];

export const SHIFT_MASTER = [
  {
    code: 'SC:001',
    name: 'Morning Shift',
    timing: '6:00 AM - 3:00 PM',
    type: 'Morning',
    hoursRequired: 9,
    description: '6:00 AM - 3:00 PM (Morning)',
  },
  {
    code: 'SC:002',
    name: 'General Shift',
    timing: '9:00 AM - 6:00 PM',
    type: 'General',
    hoursRequired: 9,
    description: '9:00 AM - 6:00 PM (General)',
  },
  {
    code: 'SC:003',
    name: 'Noon Shift (Early)',
    timing: '11:00 AM - 8:00 PM',
    type: 'Noon',
    hoursRequired: 9,
    description: '11:00 AM - 8:00 PM (Noon)',
  },
  {
    code: 'SC:004',
    name: 'Noon Shift (Late)',
    timing: '2:00 PM - 11:00 PM',
    type: 'Noon',
    hoursRequired: 9,
    description: '2:00 PM - 11:00 PM (Noon)',
  },
  {
    code: 'SC:005',
    name: 'Night Shift',
    timing: '09:00 PM - 6:00 AM',
    type: 'Night',
    hoursRequired: 9,
    description: '09:00 PM - 6:00 AM (Night)',
  },
  {
    code: 'SC:FLX',
    name: 'Flexi Shift (Anytime Login)',
    timing: 'Flexible Check-In (Min 9 Hours Required)',
    type: 'Flexi Shift',
    hoursRequired: 9,
    description: 'Flexible Check-In Time • Minimum 9 Hours Login Required',
  },
];

interface CreateProfileProps {
  company?: CompanyInfo;
  setCompany?: React.Dispatch<React.SetStateAction<CompanyInfo>>;
  onSaveEmployee: (empData: Partial<Employee>, id?: string) => void;
  onNavigateToEmployees?: () => void;
  editingEmployee?: Employee | null;
  onCloseModal?: () => void;
  isModal?: boolean;
}

export const CreateProfile: React.FC<CreateProfileProps> = ({
  company,
  setCompany,
  onSaveEmployee,
  onNavigateToEmployees,
  editingEmployee,
  onCloseModal,
  isModal,
}) => {
  const initialCfg = company?.empCodeConfig || { prefix: 'W2C', separator: '-', nextNumber: 162, digits: 3 };
  const [codeCfg, setCodeCfg] = useState(initialCfg);
  const [isAutoSequence, setIsAutoSequence] = useState(true);

  const currentAutoEmpCode = useMemo(() => {
    return `${codeCfg.prefix}${codeCfg.separator}${String(codeCfg.nextNumber).padStart(codeCfg.digits, '0')}`;
  }, [codeCfg]);

  const handleUpdateCodeCfg = (newCfg: typeof codeCfg) => {
    setCodeCfg(newCfg);
    if (isAutoSequence) {
      const generatedCode = `${newCfg.prefix}${newCfg.separator}${String(newCfg.nextNumber).padStart(newCfg.digits, '0')}`;
      setForm((prev) => ({ ...prev, empCode: generatedCode }));
    }
    if (setCompany && company) {
      setCompany({
        ...company,
        empCodeConfig: newCfg
      });
    }
  };

  const autoEmpCode = currentAutoEmpCode;

  const [form, setForm] = useState<Partial<Employee>>({
    empCode: autoEmpCode,
    name: '',
    gender: 'Male',
    nationality: 'Indian',
    category: 'General',
    bloodGroup: 'O+',
    habitsSmoker: 'Non-Smoker / Non-Drinker',
    medicalHistory: 'None (Fit & Normal)',
    department: 'Production',
    designation: 'Associate',
    role: '',
    shiftCode: 'SC:002',
    shiftTiming: '9:00 AM - 6:00 PM',
    shiftType: 'General',
    shiftHoursRequired: 9,
    manager: 'Jaiveer Poonia',
    joiningDate: new Date().toISOString().split('T')[0],
    probationPeriod: 6,
    noticePeriodDays: 60,
    noticeCategoryNote: 'Core Production / Standard Staff Policy (60 Days)',
    dob: '',
    status: 'active',
    employmentStatus: 'Onboarded',
    location: 'Dehradun/Remote',
    email: '',
    personalEmail: '',
    phone: '',
    ctc: 360000,
    photoUrl: '',
    totalExperience: '0 Years (Fresher)',
    skills: 'InDesign, MS Office, Team Communication',
    certifications: '',
    education: {
      qualification: 'Bachelor Degree (B.A / B.Sc / B.Tech)',
      institute: '',
      passingYear: '2022',
      grade: 'First Class / 75%',
    },
    previousEmployer: {
      companyName: '',
      designation: '',
      experienceYears: '',
      lastCtc: '',
      leavingReason: 'Career Progression / Growth Opportunity',
    },
    referenceDetails: {
      name: '',
      designation: '',
      company: '',
      phone: '',
    },
    emergencyContact: { name: '', relation: '', phone: '' },
    correspondenceAddress: { street: '', city: '', state: '', pincode: '' },
    permanentAddress: { street: '', city: '', state: '', pincode: '' },
    bankName: '',
    bankAccount: '',
    ifsc: '',
    pan: '',
    aadhaar: '',
    uan: '',
    documentStorageLinks: DEFAULT_DOC_LINKS,
    customDocumentSections: DEFAULT_CUSTOM_SECTIONS,
  });

  // Real-time Field Validation Logic
  const [showIDCardModal, setShowIDCardModal] = useState(false);
  const [validationErrors, setValidationErrors] = useState<Record<string, string>>({});
  const [touchedFields, setTouchedFields] = useState<Record<string, boolean>>({});
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 4000);
  };

  const validateField = (name: string, value: any): string => {
    let err = '';
    if (name === 'empCode') {
      if (value && String(value).trim() !== '' && !/^[A-Za-z0-9\/\-_]+$/.test(String(value).trim())) {
        err = 'Code format invalid. Use letters, numbers, "-", "/", or "_"';
      }
    } else if (name === 'name') {
      if (!value || String(value).trim() === '') {
        err = 'Full Name is mandatory';
      } else if (String(value).trim().length < 2) {
        err = 'Full Name must be at least 2 characters long';
      }
    } else if (name === 'joiningDate') {
      if (!value || String(value).trim() === '') {
        err = 'Joining Date is mandatory';
      } else if (isNaN(Date.parse(String(value)))) {
        err = 'Invalid Joining Date format (YYYY-MM-DD required)';
      }
    } else if (name === 'department') {
      if (!value || String(value).trim() === '') err = 'Department is mandatory';
    } else if (name === 'designation') {
      if (!value || String(value).trim() === '') err = 'Designation is mandatory';
    } else if (name === 'email' && value && String(value).trim() !== '') {
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(value).trim())) {
        err = 'Invalid official email address format';
      }
    } else if (name === 'personalEmail' && value && String(value).trim() !== '') {
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(value).trim())) {
        err = 'Invalid personal email address format';
      }
    } else if (name === 'phone' && value && String(value).trim() !== '') {
      const digitsOnly = String(value).replace(/[^0-9]/g, '');
      if (digitsOnly.length < 10) {
        err = 'Phone number must contain at least 10 digits';
      }
    } else if (name === 'pan' && value && String(value).trim() !== '') {
      if (!/^[A-Z]{5}[0-9]{4}[A-Z]{1}$/i.test(String(value).trim())) {
        err = 'Invalid PAN format (e.g. ABCDE1234F)';
      }
    } else if (name === 'aadhaar' && value && String(value).trim() !== '') {
      const cleanAadhaar = String(value).replace(/[\s-]/g, '');
      if (!/^[0-9]{12}$/.test(cleanAadhaar)) {
        err = 'Aadhaar must be exactly 12 numeric digits';
      }
    }
    return err;
  };

  const handleInputChange = (field: string, value: any) => {
    setForm((prev) => ({ ...prev, [field]: value }));
    const errorMsg = validateField(field, value);
    setValidationErrors((prev) => ({ ...prev, [field]: errorMsg }));
  };

  const handleInputBlur = (field: string) => {
    setTouchedFields((prev) => ({ ...prev, [field]: true }));
    const value = (form as any)[field];
    const errorMsg = validateField(field, value);
    setValidationErrors((prev) => ({ ...prev, [field]: errorMsg }));
  };

  const validateAllFields = (): boolean => {
    const fieldsToValidate = [
      'name',
      'joiningDate',
      'department',
      'designation',
      'email',
      'personalEmail',
      'phone',
      'pan',
      'aadhaar'
    ];
    const newErrors: Record<string, string> = {};
    let isValid = true;

    fieldsToValidate.forEach((field) => {
      const err = validateField(field, (form as any)[field]);
      if (err) {
        newErrors[field] = err;
        isValid = false;
      }
    });

    setValidationErrors(newErrors);
    const allTouched: Record<string, boolean> = {};
    fieldsToValidate.forEach((f) => { allTouched[f] = true; });
    setTouchedFields(allTouched);

    return isValid;
  };

  // State for Document & Storage Links Section
  const [copiedLinkId, setCopiedLinkId] = useState<string | null>(null);
  const [showAddLinkModal, setShowAddLinkModal] = useState(false);
  const [showAddSectionModal, setShowAddSectionModal] = useState(false);
  const [targetSectionIdForLink, setTargetSectionIdForLink] = useState<string>('general');

  const [newLink, setNewLink] = useState<{
    title: string;
    url: string;
    category: string;
    description: string;
  }>({
    title: '',
    url: '',
    category: 'Google Drive',
    description: '',
  });

  const [newSection, setNewSection] = useState<{
    sectionTitle: string;
    description: string;
  }>({
    sectionTitle: '',
    description: '',
  });

  const handleCopyLink = (url: string, id: string) => {
    navigator.clipboard.writeText(url);
    setCopiedLinkId(id);
    setTimeout(() => {
      setCopiedLinkId(null);
    }, 2500);
  };

  const handleAddLink = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newLink.title || !newLink.url) {
      setSuccessToast('⚠️ Please enter a document title and URL');
      setTimeout(() => setSuccessToast(null), 3500);
      return;
    }

    const createdLink: DocumentStorageLink = {
      id: `link-${Date.now()}`,
      title: newLink.title,
      url: newLink.url.startsWith('http') ? newLink.url : `https://${newLink.url}`,
      category: newLink.category || 'Drive Storage',
      description: newLink.description || '',
      addedAt: new Date().toISOString().split('T')[0],
    };

    if (targetSectionIdForLink === 'general') {
      const currentLinks = form.documentStorageLinks || [];
      setForm((prev) => ({
        ...prev,
        documentStorageLinks: [...currentLinks, createdLink],
      }));
    } else {
      const currentSections = form.customDocumentSections || [];
      const updatedSections = currentSections.map((sec) => {
        if (sec.id === targetSectionIdForLink) {
          return {
            ...sec,
            links: [...sec.links, createdLink],
          };
        }
        return sec;
      });
      setForm((prev) => ({
        ...prev,
        customDocumentSections: updatedSections,
      }));
    }

    setNewLink({ title: '', url: '', category: 'Google Drive', description: '' });
    setShowAddLinkModal(false);
  };

  const handleCreateCustomSection = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newSection.sectionTitle) {
      setSuccessToast('⚠️ Please enter a section title');
      setTimeout(() => setSuccessToast(null), 3500);
      return;
    }

    const createdSec: CustomDocumentSection = {
      id: `sec-${Date.now()}`,
      sectionTitle: newSection.sectionTitle,
      description: newSection.description || '',
      links: [],
    };

    const currentSections = form.customDocumentSections || [];
    setForm((prev) => ({
      ...prev,
      customDocumentSections: [...currentSections, createdSec],
    }));

    setNewSection({ sectionTitle: '', description: '' });
    setShowAddSectionModal(false);
  };

  const handleDeleteGeneralLink = (id: string) => {
    const currentLinks = form.documentStorageLinks || [];
    setForm((prev) => ({
      ...prev,
      documentStorageLinks: currentLinks.filter((l) => l.id !== id),
    }));
  };

  const handleDeleteCustomSectionLink = (secId: string, linkId: string) => {
    const currentSections = form.customDocumentSections || [];
    const updatedSections = currentSections.map((sec) => {
      if (sec.id === secId) {
        return {
          ...sec,
          links: sec.links.filter((l) => l.id !== linkId),
        };
      }
      return sec;
    });
    setForm((prev) => ({
      ...prev,
      customDocumentSections: updatedSections,
    }));
  };

  const handleDeleteCustomSection = (secId: string) => {
    const currentSections = form.customDocumentSections || [];
    setForm((prev) => ({
      ...prev,
      customDocumentSections: currentSections.filter((sec) => sec.id !== secId),
    }));
  };

  // Auto calculated confirmation date based on joining date and probation period
  const calculatedConfirmationDate = useMemo(() => {
    const probM = form.probationPeriod !== undefined ? Number(form.probationPeriod) : 6;
    return calcConfirmationDate(form.joiningDate, probM);
  }, [form.joiningDate, form.probationPeriod]);

  // Salary Configuration Sliders & Amounts State
  const [basicPct, setBasicPct] = useState<number>(50);
  const [hraPct, setHraPct] = useState<number>(20);
  const [daPct, setDaPct] = useState<number>(0);
  const [specialPct, setSpecialPct] = useState<number>(30);

  const [conveyance, setConveyance] = useState<number>(0);
  const [childAllowance, setChildAllowance] = useState<number>(0);
  const [nonCompeteAllowance, setNonCompeteAllowance] = useState<number>(0);
  const [foodCoupons, setFoodCoupons] = useState<number>(0);
  const [shiftAllowance, setShiftAllowance] = useState<number>(0);
  const [performanceBonus, setPerformanceBonus] = useState<number>(0);

  const [pfPct, setPfPct] = useState<number>(12);
  const [pfOption, setPfOption] = useState<'12_PERCENT' | 'FIXED_1800'>('12_PERCENT');
  const [esiPct, setEsiPct] = useState<number>(0.75);
  const [esiLimit] = useState<number>(21000);
  const [pt, setPt] = useState<number>(200);
  const [tds, setTds] = useState<number>(0);

  const [sameAsCorrespondence, setSameAsCorrespondence] = useState(false);
  const [successToast, setSuccessToast] = useState<string | null>(null);
  const [dragActive, setDragActive] = useState(false);
  const [profileLogoUrl, setProfileLogoUrl] = useState<string>(company?.logoUrl || '/src/assets/images/hr_firm_logo_1785934200992.jpg');

  React.useEffect(() => {
    if (editingEmployee) {
      setForm({
        ...editingEmployee,
        empCode: editingEmployee.empCode || editingEmployee.id,
        name: editingEmployee.name || '',
        gender: editingEmployee.gender || 'Male',
        nationality: editingEmployee.nationality || 'Indian',
        category: editingEmployee.category || 'General',
        bloodGroup: editingEmployee.bloodGroup || 'O+',
        habitsSmoker: editingEmployee.habitsSmoker || 'Non-Smoker / Non-Drinker',
        medicalHistory: editingEmployee.medicalHistory || 'None (Fit & Normal)',
        department: editingEmployee.department || DEPARTMENTS[0],
        designation: editingEmployee.designation || DESIGNATIONS[0],
        role: editingEmployee.role || '',
        shiftCode: editingEmployee.shiftCode || 'SC:002',
        shiftTiming: editingEmployee.shiftTiming || '9:00 AM - 6:00 PM',
        shiftType: editingEmployee.shiftType || 'General',
        shiftHoursRequired: editingEmployee.shiftHoursRequired || 9,
        manager: editingEmployee.manager || '',
        joiningDate: editingEmployee.joiningDate || new Date().toISOString().split('T')[0],
        probationPeriod: editingEmployee.probationPeriod !== undefined ? editingEmployee.probationPeriod : 6,
        noticePeriodDays: editingEmployee.noticePeriodDays !== undefined ? editingEmployee.noticePeriodDays : 60,
        noticeCategoryNote: editingEmployee.noticeCategoryNote || 'Core Production / Standard Staff Policy (60 Days)',
        dob: editingEmployee.dob || '',
        status: editingEmployee.status || 'active',
        employmentStatus: editingEmployee.employmentStatus || 'Onboarded',
        location: editingEmployee.location || 'Dehradun/Remote',
        email: editingEmployee.email || '',
        personalEmail: editingEmployee.personalEmail || '',
        phone: editingEmployee.phone || '',
        ctc: editingEmployee.ctc || 360000,
        photoUrl: editingEmployee.photoUrl || '',
        totalExperience: editingEmployee.totalExperience || '0 Years (Fresher)',
        skills: editingEmployee.skills || '',
        certifications: editingEmployee.certifications || '',
        fatherSpouseName: editingEmployee.fatherSpouseName || '',
        maritalStatus: editingEmployee.maritalStatus || 'Single',
        education: editingEmployee.education || {
          qualification: 'Bachelor Degree (B.A / B.Sc / B.Tech)',
          institute: '',
          passingYear: '2022',
          grade: 'First Class / 75%',
        },
        previousEmployer: editingEmployee.previousEmployer || {
          companyName: '',
          designation: '',
          experienceYears: '',
          lastCtc: '',
          leavingReason: 'Career Progression / Growth Opportunity',
        },
        referenceDetails: editingEmployee.referenceDetails || {
          name: '',
          designation: '',
          company: '',
          phone: '',
        },
        emergencyContact: editingEmployee.emergencyContact || { name: '', relation: '', phone: '' },
        correspondenceAddress: editingEmployee.correspondenceAddress || { street: '', city: '', state: '', pincode: '' },
        permanentAddress: editingEmployee.permanentAddress || { street: '', city: '', state: '', pincode: '' },
        bankName: editingEmployee.bankName || '',
        bankAccount: editingEmployee.bankAccount || '',
        ifsc: editingEmployee.ifsc || '',
        pan: editingEmployee.pan || '',
        aadhaar: editingEmployee.aadhaar || '',
        uan: editingEmployee.uan || '',
        documentStorageLinks: editingEmployee.documentStorageLinks || DEFAULT_DOC_LINKS,
        customDocumentSections: editingEmployee.customDocumentSections || DEFAULT_CUSTOM_SECTIONS,
      });

      if (editingEmployee.childAllowance !== undefined) setChildAllowance(Number(editingEmployee.childAllowance));
      if (editingEmployee.nonCompeteAllowance !== undefined) setNonCompeteAllowance(Number(editingEmployee.nonCompeteAllowance));
      if (editingEmployee.foodCoupons !== undefined) setFoodCoupons(Number(editingEmployee.foodCoupons));
      if (editingEmployee.performanceBonus !== undefined) setPerformanceBonus(Number(editingEmployee.performanceBonus));
      if (editingEmployee.shiftAllowance !== undefined) setShiftAllowance(Number(editingEmployee.shiftAllowance));
      if (editingEmployee.pfOption) setPfOption(editingEmployee.pfOption);
    }
  }, [editingEmployee]);

  const handleApplyPercentagePreset = (bPct: number, hPct: number, dPct: number, sPct: number) => {
    setBasicPct(bPct);
    setHraPct(hPct);
    setDaPct(dPct);
    setSpecialPct(sPct);
  };

  const handleApplyMonthlySalaryPreset = (monthlyVal: number) => {
    setForm((prev) => ({ ...prev, ctc: monthlyVal * 12 }));
  };

  // Live Computed Salary Breakdown
  const salaryBreakdown = useMemo(() => {
    const annualCtc = Number(form.ctc || 0);
    const monthlyGross = Math.round(annualCtc / 12);

    const basicPay = Math.round(monthlyGross * (basicPct / 100));
    const hra = Math.round(monthlyGross * (hraPct / 100));
    const da = Math.round(monthlyGross * (daPct / 100));
    const specialAllowance = Math.round(monthlyGross * (specialPct / 100));

    const additionalAllowances = conveyance + childAllowance + nonCompeteAllowance + foodCoupons + shiftAllowance + performanceBonus;
    const grossEarnings = basicPay + hra + da + specialAllowance + additionalAllowances;

    // Statutory Deductions
    const pf = pfOption === 'FIXED_1800' ? 1800 : Math.round(basicPay * (pfPct / 100));
    const esi = monthlyGross <= esiLimit ? Math.round(grossEarnings * (esiPct / 100)) : 0;
    const ptVal = Number(pt || 0);
    const tdsVal = Number(tds || 0);

    const totalDeductions = pf + esi + ptVal + tdsVal;
    const netTakeHome = Math.max(0, grossEarnings - totalDeductions);

    // Employer Overhead
    const employerPf = pfOption === 'FIXED_1800' ? 1800 : Math.round(basicPay * 0.13); // 12% PF + 1% admin or 1800 fixed
    const employerEsi = monthlyGross <= esiLimit ? Math.round(grossEarnings * 0.0325) : 0;
    const employerCost = employerPf + employerEsi;

    return {
      monthlyGross,
      annualCtc,
      basicPay,
      basicPct,
      hra,
      hraPct,
      da,
      daPct,
      specialAllowance,
      specialPct,
      conveyance,
      childAllowance,
      nonCompeteAllowance,
      foodCoupons,
      shiftAllowance,
      performanceBonus,
      grossEarnings,
      pf,
      pfPct,
      pfOption,
      esi,
      esiPct,
      pt: ptVal,
      tds: tdsVal,
      totalDeductions,
      netTakeHome,
      employerPf,
      employerEsi,
      employerCost,
    };
  }, [
    form.ctc,
    basicPct,
    hraPct,
    daPct,
    specialPct,
    conveyance,
    childAllowance,
    nonCompeteAllowance,
    foodCoupons,
    shiftAllowance,
    performanceBonus,
    pfPct,
    pfOption,
    esiPct,
    esiLimit,
    pt,
    tds,
  ]);

  const handlePhotoUpload = (file: File) => {
    if (!file || !file.type.startsWith('image/')) return;
    const reader = new FileReader();
    reader.onload = (e) => {
      const result = e.target?.result as string;
      setForm((prev) => ({ ...prev, photoUrl: result }));
    };
    reader.readAsDataURL(file);
  };

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setDragActive(true);
    } else if (e.type === 'dragleave') {
      setDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handlePhotoUpload(e.dataTransfer.files[0]);
    }
  };

  const handleExportIDCard = () => {
    if (!form.name || form.name.trim() === '') {
      setSuccessToast('⚠️ Please fill in employee Full Name before generating ID Card.');
      setTimeout(() => setSuccessToast(null), 3500);
      return;
    }
    generateEmployeeIDCardPDF(
      {
        ...form,
        name: toTitleCase(form.name),
        department: toTitleCase(form.department),
        designation: toTitleCase(form.designation),
      },
      company
    );
  };

  const handleExportCsv = () => {
    if (!form.name || form.name.trim() === '') {
      setSuccessToast('⚠️ Please fill in employee Full Name before exporting CSV.');
      setTimeout(() => setSuccessToast(null), 3500);
      return;
    }
    const probM = form.probationPeriod !== undefined ? Number(form.probationPeriod) : 6;
    exportFormCSV(
      {
        ...form,
        name: toTitleCase(form.name),
        department: toTitleCase(form.department),
        designation: toTitleCase(form.designation),
        location: toTitleCase(form.location),
        probationPeriod: probM,
        confirmationDate: calculatedConfirmationDate,
        empCode: form.empCode || autoEmpCode,
        permanentAddress: sameAsCorrespondence ? form.correspondenceAddress : form.permanentAddress,
        childAllowance,
        nonCompeteAllowance,
        foodCoupons,
        shiftAllowance,
        performanceBonus,
      },
      `Employee_Form_${(form.empCode || autoEmpCode || 'Data').replace(/[^a-zA-Z0-9]/g, '_')}.csv`
    );
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateAllFields()) {
      setSuccessToast('⚠️ Validation Failed: Please correct errors in mandatory fields before saving.');
      setTimeout(() => setSuccessToast(null), 4500);
      return;
    }

    const titleCasedName = toTitleCase(form.name);
    const probM = form.probationPeriod !== undefined ? Number(form.probationPeriod) : 6;

    const payload: Partial<Employee> = {
      ...form,
      id: editingEmployee ? editingEmployee.id : (form.empCode || autoEmpCode),
      empCode: form.empCode || autoEmpCode,
      name: titleCasedName,
      department: toTitleCase(form.department || 'Production'),
      designation: toTitleCase(form.designation || 'Associate'),
      role: toTitleCase(form.role || ''),
      manager: toTitleCase(form.manager || ''),
      location: toTitleCase(form.location || ''),
      fatherSpouseName: toTitleCase(form.fatherSpouseName || ''),
      nationality: toTitleCase(form.nationality || 'Indian'),
      bankName: toTitleCase(form.bankName || ''),
      probationPeriod: probM,
      confirmationDate: calculatedConfirmationDate,
      childAllowance,
      nonCompeteAllowance,
      foodCoupons,
      shiftAllowance,
      performanceBonus,
      pfOption,
      permanentAddress: sameAsCorrespondence ? form.correspondenceAddress : form.permanentAddress,
    };

    onSaveEmployee(payload, editingEmployee?.id);
    if (editingEmployee) {
      setSuccessToast(`🎉 Employee profile for "${titleCasedName}" updated successfully!`);
    } else {
      setSuccessToast(`🎉 Employee profile for "${titleCasedName}" created successfully!`);
    }

    setTimeout(() => {
      setSuccessToast(null);
      if (onCloseModal) {
        onCloseModal();
      } else if (onNavigateToEmployees) {
        onNavigateToEmployees();
      }
    }, 1200);
  };

  const handleFillDummyTestData = () => {
    const dummySamples = [
      {
        name: 'Rohan Sharma',
        gender: 'Male',
        dob: '1994-05-18',
        email: 'rohan.sharma@way2class.com',
        personalEmail: 'rohan.sharma94@gmail.com',
        phone: '9876543210',
        department: 'Production',
        designation: 'Sr. InDesign Compositor',
        ctc: 480000,
        joiningDate: '2025-01-10',
        pan: 'ABCPS1234D',
        aadhaar: '5412-8921-3049',
        uan: '100876543210',
        bankName: 'HDFC Bank',
        bankAccount: '501004598213',
        ifsc: 'HDFC0001234',
        correspondenceAddress: { street: 'Flat 402, Lotus Greens', city: 'Noida', state: 'Uttar Pradesh', pincode: '201301' },
        permanentAddress: { street: 'Flat 402, Lotus Greens', city: 'Noida', state: 'Uttar Pradesh', pincode: '201301' },
        emergencyContact: { name: 'Sunita Sharma', relation: 'Mother', phone: '9876543211' },
        referenceDetails: { name: 'Amit Verma', designation: 'Production Lead', company: 'Oxford Book Press', phone: '9811223344' },
        education: { qualification: 'B.Tech in Computer Science', institute: 'Delhi Technological University', passingYear: '2016', grade: '8.4 CGPA' },
        previousEmployer: { companyName: 'Thomson Reuters Ltd', designation: 'Compositor Specialist', experienceYears: '4.5 Years', lastCtc: '₹4,20,000 / Year', leavingReason: 'Career Growth & Better Opportunities' },
        skills: 'Adobe InDesign, XML Workflow, Page Composition, Quality Check',
        certifications: 'Adobe Certified Expert (InDesign CC)',
        totalExperience: '5 Years 2 Months',
        bloodGroup: 'B+',
        category: 'General',
        habitsSmoker: 'Non-Smoker / Non-Drinker',
        medicalHistory: 'None (Fit & Normal)',
      },
      {
        name: 'Priya Mukherjee',
        gender: 'Female',
        dob: '1996-11-22',
        email: 'priya.mukherjee@way2class.com',
        personalEmail: 'priya.mukh96@gmail.com',
        phone: '9812345678',
        department: 'Editorial',
        designation: 'Copy Editor',
        ctc: 420000,
        joiningDate: '2025-03-01',
        pan: 'BPMPS9876E',
        aadhaar: '7821-4321-9876',
        uan: '100912345678',
        bankName: 'ICICI Bank',
        bankAccount: '002301549872',
        ifsc: 'ICIC0000023',
        correspondenceAddress: { street: 'House 14, Rajpur Road', city: 'Dehradun', state: 'Uttarakhand', pincode: '248001' },
        permanentAddress: { street: 'House 14, Rajpur Road', city: 'Dehradun', state: 'Uttarakhand', pincode: '248001' },
        emergencyContact: { name: 'Debashis Mukherjee', relation: 'Father', phone: '9812345670' },
        referenceDetails: { name: 'Dr. S. K. Sen', designation: 'Senior Editor', company: 'Cambridge University Press', phone: '9833445566' },
        education: { qualification: 'M.A. in English Literature', institute: 'Jadavpur University', passingYear: '2018', grade: 'First Class' },
        previousEmployer: { companyName: 'Pearson India Education', designation: 'Associate Editor', experienceYears: '3 Years', lastCtc: '₹3,60,000 / Year', leavingReason: 'Higher responsibility & editorial scope' },
        skills: 'Copyediting, Proofreading, Chicago Manual of Style, APA Formatting',
        certifications: 'CIEP Certified Proofreader',
        totalExperience: '4 Years',
        bloodGroup: 'A+',
        category: 'General',
        habitsSmoker: 'Non-Smoker / Non-Drinker',
        medicalHistory: 'None (Fit & Normal)',
      }
    ];

    const sample = dummySamples[Math.floor(Math.random() * dummySamples.length)];
    setForm((prev) => ({
      ...prev,
      ...sample,
      ctc: sample.ctc
    }));
    setValidationErrors({});
    setSuccessToast(`✨ Dummy sample profile filled for ${sample.name}! Test form is ready to submit.`);
    setTimeout(() => setSuccessToast(null), 3000);
  };

  return (
    <div className="space-y-6 pb-12 max-w-6xl mx-auto">
      {/* Toast Banner */}
      {successToast && (
        <div className="p-4 rounded-2xl bg-emerald-900 text-white shadow-xl flex items-center justify-between animate-bounce">
          <div className="flex items-center gap-3">
            <CheckCircle2 className="w-6 h-6 text-emerald-300 shrink-0" />
            <span className="font-semibold text-sm">{successToast}</span>
          </div>
          <button 
            type="button"
            onClick={() => setSuccessToast(null)}
            className="p-1 rounded-lg hover:bg-emerald-800 text-emerald-200 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
      )}

      {/* Main Page Card Header */}
      <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-emerald-50 border border-emerald-100 flex items-center justify-center text-emerald-700 shadow-xs shrink-0">
            <UserPlus className="w-6 h-6" />
          </div>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="text-xl font-bold text-slate-800">
                {editingEmployee ? `✏ Edit Employee Profile: ${editingEmployee.name}` : 'Create Employee Profile'}
              </h2>
            </div>
            <p className="text-xs text-slate-500 mt-0.5">
              {editingEmployee 
                ? `Editing record for ${form.empCode || editingEmployee.id}. Update all personal, job, salary, education & document details.`
                : 'Fill in complete personal, medical, experience, education, previous employer & statutory details.'}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleFillDummyTestData}
            className="px-3.5 py-2 rounded-xl bg-amber-500 hover:bg-amber-600 text-slate-950 text-xs font-black whitespace-nowrap transition shadow-xs cursor-pointer flex items-center gap-1.5"
            title="Fill Dummy Sample Data for Quick Profile Testing"
          >
            <Sparkles className="w-3.5 h-3.5 text-slate-950" />
            <span>⚡ Fill Dummy Test Data</span>
          </button>

          <button
            type="button"
            onClick={() => {
              if (!form.name || form.name.trim() === '') {
                setSuccessToast('⚠️ Please fill in employee Full Name before previewing ID Card.');
                setTimeout(() => setSuccessToast(null), 3500);
                return;
              }
              setShowIDCardModal(true);
            }}
            className="px-3.5 py-2 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-bold whitespace-nowrap transition shadow-xs cursor-pointer flex items-center gap-1.5"
            title="Preview & Print Physical Employee ID Card Badge"
          >
            <CreditCard className="w-3.5 h-3.5" />
            <span>Preview & Print Card</span>
          </button>

          <button
            type="button"
            onClick={handleExportIDCard}
            className="px-3.5 py-2 rounded-xl bg-teal-700 hover:bg-teal-800 text-white text-xs font-semibold whitespace-nowrap transition shadow-xs cursor-pointer flex items-center gap-1.5"
            title="Download Printable Employee ID Card PDF"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Export ID Card (PDF)</span>
          </button>

          <button
            type="button"
            onClick={handleExportCsv}
            className="px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-900 text-white text-xs font-semibold whitespace-nowrap transition shadow-xs cursor-pointer"
            title="Export Employee Form Data as CSV File"
          >
            Export Form (CSV)
          </button>

          {onNavigateToEmployees && (
            <button
              type="button"
              onClick={onNavigateToEmployees}
              className="px-3.5 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold whitespace-nowrap transition cursor-pointer"
            >
              Directory
            </button>
          )}

          {onCloseModal && (
            <button
              type="button"
              onClick={onCloseModal}
              className="p-2 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-600 hover:text-rose-800 border border-rose-200 transition cursor-pointer"
              title="Close Modal"
            >
              <X className="w-5 h-5" />
            </button>
          )}
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">

        {/* Section 1: Photo Upload, Personal & Health Identity */}
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs space-y-6">
          <div className="flex items-center gap-2 border-b border-slate-100 pb-3 text-emerald-800 font-bold text-sm">
            <User className="w-4 h-4 text-emerald-600" />
            <span>1. PROFILE PHOTO & PERSONAL IDENTIFICATION</span>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 items-center">
            {/* Employee Photo Upload Zone */}
            <div className="lg:col-span-1 flex flex-col items-center justify-center">
              <div className="w-full flex flex-col items-center">
                <span className="text-[11px] font-bold text-slate-700 mb-1 flex items-center gap-1">
                  <Camera className="w-3.5 h-3.5 text-emerald-600" /> Employee Photo
                </span>
                <div 
                  onDragEnter={handleDrag}
                  onDragLeave={handleDrag}
                  onDragOver={handleDrag}
                  onDrop={handleDrop}
                  className={`relative group w-36 h-36 rounded-2xl border-2 border-dashed transition flex flex-col items-center justify-center p-2 text-center bg-slate-50 overflow-hidden cursor-pointer ${
                    dragActive ? 'border-emerald-500 bg-emerald-50' : 'border-slate-300 hover:border-emerald-500'
                  }`}
                >
                  {form.photoUrl ? (
                    <>
                      <img 
                        src={form.photoUrl} 
                        alt="Employee Avatar" 
                        className="w-full h-full object-cover rounded-xl"
                      />
                      <div className="absolute inset-0 bg-slate-900/60 opacity-0 group-hover:opacity-100 transition flex items-center justify-center gap-2">
                        <label className="p-2 rounded-full bg-white text-slate-800 hover:bg-slate-100 cursor-pointer shadow-md">
                          <Camera className="w-4 h-4" />
                          <input 
                            type="file" 
                            accept="image/*" 
                            onChange={(e) => e.target.files?.[0] && handlePhotoUpload(e.target.files[0])}
                            className="hidden" 
                          />
                        </label>
                        <button
                          type="button"
                          onClick={() => setForm((prev) => ({ ...prev, photoUrl: '' }))}
                          className="p-2 rounded-full bg-red-600 text-white hover:bg-red-700 shadow-md cursor-pointer"
                        >
                          <X className="w-4 h-4" />
                        </button>
                      </div>
                    </>
                  ) : (
                    <label className="w-full h-full flex flex-col items-center justify-center cursor-pointer p-2">
                      <div className="w-8 h-8 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center mb-1">
                        <Upload className="w-4 h-4" />
                      </div>
                      <span className="text-[11px] font-bold text-slate-700">Add Photo</span>
                      <span className="text-[9px] text-slate-400 mt-0.5">Drag & drop</span>
                      <input 
                        type="file" 
                        accept="image/*" 
                        onChange={(e) => e.target.files?.[0] && handlePhotoUpload(e.target.files[0])}
                        className="hidden" 
                      />
                    </label>
                  )}
                </div>
              </div>
            </div>

            {/* Basic Identification Fields */}
            <div className="lg:col-span-3 grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Full Name <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Anurag Dubey"
                  value={form.name || ''}
                  onChange={(e) => handleInputChange('name', e.target.value)}
                  onBlur={(e) => {
                    handleInputBlur('name');
                    setForm((prev) => ({ ...prev, name: toTitleCase(e.target.value) }));
                  }}
                  className={`w-full text-xs p-2.5 rounded-xl border transition ${
                    validationErrors.name
                      ? 'border-red-400 bg-red-50/50 text-red-900 focus:outline-none focus:ring-2 focus:ring-red-400'
                      : 'border-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-500'
                  }`}
                />
                {validationErrors.name && (
                  <p className="text-[10px] font-bold text-red-600 mt-1 flex items-center gap-1">
                    <X className="w-3 h-3" /> {validationErrors.name}
                  </p>
                )}
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Gender</label>
                <select
                  value={form.gender || 'Male'}
                  onChange={(e) => setForm({ ...form, gender: e.target.value })}
                  className="w-full text-xs p-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-500 bg-white"
                >
                  <option value="Male">Male</option>
                  <option value="Female">Female</option>
                  <option value="Other">Other</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Date of Birth (DOB)</label>
                <input
                  type="date"
                  value={form.dob || ''}
                  onChange={(e) => setForm({ ...form, dob: e.target.value })}
                  className="w-full text-xs p-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Category</label>
                <select
                  value={form.category || 'General'}
                  onChange={(e) => setForm({ ...form, category: e.target.value as any })}
                  className="w-full text-xs p-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-500 bg-white"
                >
                  <option value="General">General</option>
                  <option value="OBC">OBC (Other Backward Class)</option>
                  <option value="SC">SC (Scheduled Caste)</option>
                  <option value="ST">ST (Scheduled Tribe)</option>
                  <option value="EWS">EWS (Economically Weaker Section)</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Nationality</label>
                <input
                  type="text"
                  placeholder="e.g. Indian"
                  value={form.nationality || 'Indian'}
                  onChange={(e) => setForm({ ...form, nationality: e.target.value })}
                  onBlur={(e) => setForm((prev) => ({ ...prev, nationality: toTitleCase(e.target.value) }))}
                  className="w-full text-xs p-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Blood Group</label>
                <select
                  value={form.bloodGroup || 'O+'}
                  onChange={(e) => setForm({ ...form, bloodGroup: e.target.value })}
                  className="w-full text-xs p-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-500 bg-white font-semibold"
                >
                  <option value="O+">O+</option>
                  <option value="O-">O-</option>
                  <option value="A+">A+</option>
                  <option value="A-">A-</option>
                  <option value="B+">B+</option>
                  <option value="B-">B-</option>
                  <option value="AB+">AB+</option>
                  <option value="AB-">AB-</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Official Email</label>
                <input
                  type="email"
                  placeholder="name@way2class.com"
                  value={form.email || ''}
                  onChange={(e) => handleInputChange('email', e.target.value)}
                  onBlur={() => handleInputBlur('email')}
                  className={`w-full text-xs p-2.5 rounded-xl border transition ${
                    validationErrors.email
                      ? 'border-red-400 bg-red-50/50 text-red-900 focus:outline-none focus:ring-2 focus:ring-red-400'
                      : 'border-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-500'
                  }`}
                />
                {validationErrors.email && (
                  <p className="text-[10px] font-bold text-red-600 mt-1 flex items-center gap-1">
                    <X className="w-3 h-3" /> {validationErrors.email}
                  </p>
                )}
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Personal Email</label>
                <input
                  type="email"
                  placeholder="candidate@gmail.com"
                  value={form.personalEmail || ''}
                  onChange={(e) => handleInputChange('personalEmail', e.target.value)}
                  onBlur={() => handleInputBlur('personalEmail')}
                  className={`w-full text-xs p-2.5 rounded-xl border transition ${
                    validationErrors.personalEmail
                      ? 'border-red-400 bg-red-50/50 text-red-900 focus:outline-none focus:ring-2 focus:ring-red-400'
                      : 'border-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-500'
                  }`}
                />
                {validationErrors.personalEmail && (
                  <p className="text-[10px] font-bold text-red-600 mt-1 flex items-center gap-1">
                    <X className="w-3 h-3" /> {validationErrors.personalEmail}
                  </p>
                )}
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Mobile Phone Number</label>
                <input
                  type="tel"
                  placeholder="e.g. +91 9812345678"
                  value={form.phone || ''}
                  onChange={(e) => handleInputChange('phone', e.target.value)}
                  onBlur={() => handleInputBlur('phone')}
                  className={`w-full text-xs p-2.5 rounded-xl border transition ${
                    validationErrors.phone
                      ? 'border-red-400 bg-red-50/50 text-red-900 focus:outline-none focus:ring-2 focus:ring-red-400'
                      : 'border-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-500'
                  }`}
                />
                {validationErrors.phone && (
                  <p className="text-[10px] font-bold text-red-600 mt-1 flex items-center gap-1">
                    <X className="w-3 h-3" /> {validationErrors.phone}
                  </p>
                )}
              </div>
            </div>
          </div>

          {/* Health & Habits Sub-Card */}
          <div className="bg-rose-50/40 p-4 rounded-xl border border-rose-100 grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-rose-900 mb-1 flex items-center gap-1.5">
                <Heart className="w-3.5 h-3.5 text-rose-600" />
                Smoker & Alcohol Habits Declaration
              </label>
              <select
                value={form.habitsSmoker || 'Non-Smoker / Non-Drinker'}
                onChange={(e) => setForm({ ...form, habitsSmoker: e.target.value })}
                className="w-full text-xs p-2.5 rounded-xl border border-rose-200 bg-white focus:outline-none focus:ring-2 focus:ring-rose-400"
              >
                <option value="Non-Smoker / Non-Drinker">Non-Smoker / Non-Drinker</option>
                <option value="Non-Smoker / Social Drinker">Non-Smoker / Social Drinker</option>
                <option value="Occasional Smoker / Non-Drinker">Occasional Smoker / Non-Drinker</option>
                <option value="Smoker & Drinker">Smoker & Drinker</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-rose-900 mb-1 flex items-center gap-1.5">
                <Stethoscope className="w-3.5 h-3.5 text-rose-600" />
                Major Diseases / Chronic Medical Conditions
              </label>
              <input
                type="text"
                placeholder="e.g. None / Asthma / Hypertension / Diabetes"
                value={form.medicalHistory || ''}
                onChange={(e) => setForm({ ...form, medicalHistory: e.target.value })}
                onBlur={(e) => setForm((prev) => ({ ...prev, medicalHistory: toTitleCase(e.target.value) }))}
                className="w-full text-xs p-2.5 rounded-xl border border-rose-200 bg-white focus:outline-none focus:ring-2 focus:ring-rose-400"
              />
            </div>
          </div>
        </div>

        {/* Section 2: Employment Role & Assignment */}
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs space-y-4">
          <div className="flex items-center gap-2 border-b border-slate-100 pb-3 text-emerald-800 font-bold text-sm">
            <Building2 className="w-4 h-4 text-emerald-600" />
            <span>2. EMPLOYMENT ROLE & DEPARTMENT ASSIGNMENT</span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Department <span className="text-red-500">*</span>
              </label>
              <select
                required
                value={form.department || 'Production'}
                onChange={(e) => handleInputChange('department', e.target.value)}
                onBlur={() => handleInputBlur('department')}
                className={`w-full text-xs p-2.5 rounded-xl border transition bg-white ${
                  validationErrors.department
                    ? 'border-red-400 text-red-900 focus:outline-none focus:ring-2 focus:ring-red-400'
                    : 'border-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-500'
                }`}
              >
                {DEPARTMENTS.map((dept) => (
                  <option key={dept} value={dept}>{dept}</option>
                ))}
              </select>
              {validationErrors.department && (
                <p className="text-[10px] font-bold text-red-600 mt-1 flex items-center gap-1">
                  <X className="w-3 h-3" /> {validationErrors.department}
                </p>
              )}
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Designation <span className="text-red-500">*</span>
              </label>
              <select
                required
                value={form.designation || 'Associate'}
                onChange={(e) => handleInputChange('designation', e.target.value)}
                onBlur={() => handleInputBlur('designation')}
                className={`w-full text-xs p-2.5 rounded-xl border transition bg-white ${
                  validationErrors.designation
                    ? 'border-red-400 text-red-900 focus:outline-none focus:ring-2 focus:ring-red-400'
                    : 'border-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-500'
                }`}
              >
                {DESIGNATIONS.map((desig) => (
                  <option key={desig} value={desig}>{desig}</option>
                ))}
              </select>
              {validationErrors.designation && (
                <p className="text-[10px] font-bold text-red-600 mt-1 flex items-center gap-1">
                  <X className="w-3 h-3" /> {validationErrors.designation}
                </p>
              )}
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Specific Role / Title</label>
              <input
                type="text"
                placeholder="e.g. InDesign Compositor"
                value={form.role || ''}
                onChange={(e) => setForm({ ...form, role: e.target.value })}
                onBlur={(e) => setForm((prev) => ({ ...prev, role: toTitleCase(e.target.value) }))}
                className="w-full text-xs p-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-500"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Date of Joining <span className="text-red-500">*</span>
              </label>
              <input
                type="date"
                required
                value={form.joiningDate || ''}
                onChange={(e) => handleInputChange('joiningDate', e.target.value)}
                onBlur={() => handleInputBlur('joiningDate')}
                className={`w-full text-xs p-2.5 rounded-xl border font-medium transition ${
                  validationErrors.joiningDate
                    ? 'border-red-400 bg-red-50/50 text-red-900 focus:outline-none focus:ring-2 focus:ring-red-400'
                    : 'border-slate-200 text-slate-800 focus:outline-none focus:ring-2 focus:ring-emerald-500'
                }`}
              />
              {validationErrors.joiningDate && (
                <p className="text-[10px] font-bold text-red-600 mt-1 flex items-center gap-1">
                  <X className="w-3 h-3" /> {validationErrors.joiningDate}
                </p>
              )}
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Probation Period
              </label>
              <select
                value={form.probationPeriod !== undefined ? form.probationPeriod : 6}
                onChange={(e) => setForm({ ...form, probationPeriod: Number(e.target.value) })}
                className="w-full text-xs p-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-500 bg-white font-medium text-slate-800"
              >
                <option value={3}>3 Months</option>
                <option value={6}>6 Months (Company Norm)</option>
                <option value={9}>9 Months</option>
                <option value={12}>12 Months</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Confirmation Period Date
              </label>
              <div className="w-full text-xs p-2.5 rounded-xl border border-emerald-300 bg-emerald-50/70 font-bold text-emerald-900 flex items-center justify-between shadow-2xs">
                <span>{calculatedConfirmationDate}</span>
                <span className="text-[10px] font-semibold text-emerald-800 bg-emerald-200/80 px-2 py-0.5 rounded-md border border-emerald-300">
                  Auto Calculated ({form.probationPeriod || 6}M Norm)
                </span>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Reporting Manager</label>
              <input
                type="text"
                placeholder="e.g. Jaiveer Poonia"
                value={form.manager || ''}
                onChange={(e) => setForm({ ...form, manager: e.target.value })}
                onBlur={(e) => setForm((prev) => ({ ...prev, manager: toTitleCase(e.target.value) }))}
                className="w-full text-xs p-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-500"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Location / Office</label>
              <input
                type="text"
                placeholder="e.g. Dehradun/Remote"
                value={form.location || ''}
                onChange={(e) => setForm({ ...form, location: e.target.value })}
                onBlur={(e) => setForm((prev) => ({ ...prev, location: toTitleCase(e.target.value) }))}
                className="w-full text-xs p-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-500"
              />
            </div>
          </div>

          {/* Shift Details Sub-Card */}
          <div className="bg-slate-50/80 p-5 rounded-2xl border border-slate-200/90 space-y-4 mt-2">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-200/80 pb-3">
              <div className="flex items-center gap-2">
                <Clock className="w-4 h-4 text-emerald-600" />
                <h4 className="text-xs font-black text-slate-900 uppercase tracking-wider">
                  Shift Assignment & Shift Details (Shift Code Master)
                </h4>
              </div>
              <span className="px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800 text-[10px] font-extrabold border border-emerald-200">
                9-Hour Mandatory Work Shift Standard
              </span>
            </div>

            {/* Shift Grid Selector */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {SHIFT_MASTER.map((shift) => {
                const isSelected = form.shiftCode === shift.code;
                const isFlexi = shift.code === 'SC:FLX';

                return (
                  <button
                    key={shift.code}
                    type="button"
                    onClick={() => setForm({
                      ...form,
                      shiftCode: shift.code,
                      shiftTiming: shift.timing,
                      shiftType: shift.type,
                      shiftHoursRequired: shift.hoursRequired
                    })}
                    className={`p-3.5 rounded-xl text-left border transition relative cursor-pointer flex flex-col justify-between space-y-2 ${
                      isSelected
                        ? 'bg-slate-900 text-white border-slate-900 shadow-md ring-2 ring-emerald-500/50'
                        : 'bg-white text-slate-800 border-slate-200 hover:border-emerald-500 hover:bg-emerald-50/20'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <span className={`px-2 py-0.5 rounded-md font-mono text-[11px] font-black tracking-wide ${
                        isSelected ? 'bg-emerald-500 text-slate-950' : 'bg-slate-100 text-slate-700'
                      }`}>
                        {shift.code}
                      </span>
                      <span className={`text-[10px] font-extrabold px-2 py-0.5 rounded-full ${
                        isFlexi
                          ? (isSelected ? 'bg-teal-500/30 text-teal-200' : 'bg-teal-50 text-teal-800 border border-teal-200')
                          : (isSelected ? 'bg-slate-800 text-slate-300' : 'bg-slate-100 text-slate-600')
                      }`}>
                        {shift.type}
                      </span>
                    </div>

                    <div>
                      <div className="font-extrabold text-xs tracking-tight">{shift.name}</div>
                      <div className={`text-[11px] font-mono mt-0.5 font-bold ${isSelected ? 'text-amber-300' : 'text-emerald-700'}`}>
                        {shift.timing}
                      </div>
                    </div>

                    <p className={`text-[10px] leading-tight ${isSelected ? 'text-slate-300' : 'text-slate-500'}`}>
                      {shift.description}
                    </p>
                  </button>
                );
              })}
            </div>

            {/* Selected Shift Details Banner & Flexi Explanation */}
            {form.shiftCode === 'SC:FLX' ? (
              <div className="p-3.5 rounded-xl bg-teal-50 border border-teal-200 text-teal-950 text-xs space-y-1">
                <div className="font-extrabold flex items-center gap-1.5 text-teal-900">
                  <CheckCircle2 className="w-4 h-4 text-teal-600 shrink-0" />
                  <span>Flexi Shift Policy (SC:FLX - Minimum 9-Hour Mandatory Login)</span>
                </div>
                <p className="text-[11px] text-teal-800 leading-relaxed">
                  Employees assigned to Flexi Shift can check in at any time during the day or night. However, completing the shift mandatory requirement strictly requires a minimum of <strong>9 active login hours</strong> before logging out.
                </p>
              </div>
            ) : (
              <div className="p-3 rounded-xl bg-slate-100 border border-slate-200 text-slate-800 text-xs flex items-center justify-between">
                <span className="font-bold">Active Selected Shift:</span>
                <span className="font-mono font-black text-emerald-800 bg-white px-3 py-1 rounded-lg border border-slate-200">
                  {form.shiftCode} • {form.shiftTiming} ({form.shiftHoursRequired || 9} Hours Mandatory)
                </span>
              </div>
            )}
          </div>

          {/* Notice Period Duration & Employee Category Policy Sub-Card */}
          <div className="bg-slate-50/80 p-5 rounded-2xl border border-slate-200/90 space-y-4 mt-2">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-200/80 pb-3">
              <div className="flex items-center gap-2">
                <Clock className="w-4 h-4 text-emerald-600" />
                <h4 className="text-xs font-black text-slate-900 uppercase tracking-wider">
                  Notice Period Duration & Category Notice Policy
                </h4>
              </div>
              <span className="px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800 text-[10px] font-extrabold border border-emerald-200">
                Day-Wise Manual Entry & Category Rules
              </span>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              {/* Day-Wise Manual Entry */}
              <div className="space-y-2 bg-white p-3.5 rounded-xl border border-slate-200 shadow-2xs">
                <div className="flex items-center justify-between">
                  <label className="block text-xs font-bold text-slate-800">
                    Notice Period Duration (Days)
                  </label>
                  <span className="text-[10px] font-bold text-emerald-800 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
                    Manual Entry
                  </span>
                </div>
                <div className="relative">
                  <input
                    type="number"
                    min="0"
                    value={form.noticePeriodDays !== undefined ? form.noticePeriodDays : 60}
                    onChange={(e) => setForm({ ...form, noticePeriodDays: Math.max(0, parseInt(e.target.value, 10) || 0) })}
                    className="w-full text-xs p-2.5 rounded-xl border border-slate-200 bg-slate-50 font-extrabold text-slate-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500 pr-16"
                    placeholder="e.g. 15, 30, 45, 60, 90"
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
                      onClick={() => setForm({ ...form, noticePeriodDays: days })}
                      className={`text-[10px] font-bold px-2 py-0.5 rounded-lg border transition cursor-pointer ${
                        (form.noticePeriodDays ?? 60) === days
                          ? 'bg-emerald-800 text-white border-emerald-800 shadow-2xs'
                          : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-100'
                      }`}
                    >
                      {days} Days
                    </button>
                  ))}
                </div>
              </div>

              {/* Category Presets & Custom Note Form */}
              <div className="space-y-2 bg-white p-3.5 rounded-xl border border-slate-200 shadow-2xs">
                <label className="block text-xs font-bold text-slate-800">
                  Employee Category Policy Presets & Custom Remarks
                </label>
                <div className="flex flex-wrap gap-1.5 pb-1">
                  {[
                    { label: 'Executive (90 Days)', days: 90, note: 'Executive Leadership Category Policy (90 Days Notice)' },
                    { label: 'Technical (60 Days)', days: 60, note: 'Core Technical Staff Policy (60 Days Notice)' },
                    { label: 'Operations (45 Days)', days: 45, note: 'Operations & Support Staff Policy (45 Days Notice)' },
                    { label: 'Trainee (15 Days)', days: 15, note: 'Probationer / Trainee Policy (15 Days Notice)' },
                  ].map((cat) => (
                    <button
                      key={cat.label}
                      type="button"
                      onClick={() => setForm({ ...form, noticePeriodDays: cat.days, noticeCategoryNote: cat.note })}
                      className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-slate-100 hover:bg-emerald-100 text-slate-700 hover:text-emerald-900 border border-slate-200 transition cursor-pointer"
                    >
                      {cat.label}
                    </button>
                  ))}
                </div>
                <input
                  type="text"
                  placeholder="Custom notice policy notes or category description (e.g. 60 Days Notice or 1 month pay in lieu)"
                  value={form.noticeCategoryNote || ''}
                  onChange={(e) => setForm({ ...form, noticeCategoryNote: e.target.value })}
                  className="w-full text-xs p-2 rounded-lg border border-slate-200 bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
                />
              </div>
            </div>
          </div>
        </div>

        {/* Section 3: Academic Qualifications, Certifications, Skills & Experience */}
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs space-y-6">
          <div className="flex items-center gap-2 border-b border-slate-100 pb-3 text-emerald-800 font-bold text-sm">
            <GraduationCap className="w-4 h-4 text-emerald-600" />
            <span>3. ACADEMIC QUALIFICATIONS, SKILLS & EXPERIENCE</span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Total Work Experience</label>
              <input
                type="text"
                placeholder="e.g. 3 Years 6 Months or Fresher"
                value={form.totalExperience || ''}
                onChange={(e) => setForm({ ...form, totalExperience: e.target.value })}
                onBlur={(e) => setForm((prev) => ({ ...prev, totalExperience: toTitleCase(e.target.value) }))}
                className="w-full text-xs p-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-500"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Major Technical / Core Skills</label>
              <input
                type="text"
                placeholder="e.g. InDesign, Photoshop, React, Communication"
                value={form.skills || ''}
                onChange={(e) => setForm({ ...form, skills: e.target.value })}
                onBlur={(e) => setForm((prev) => ({ ...prev, skills: toTitleCase(e.target.value) }))}
                className="w-full text-xs p-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-500"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Certifications / Professional Courses</label>
              <input
                type="text"
                placeholder="e.g. Adobe Certified Expert, PMP, AWS"
                value={form.certifications || ''}
                onChange={(e) => setForm({ ...form, certifications: e.target.value })}
                onBlur={(e) => setForm((prev) => ({ ...prev, certifications: toTitleCase(e.target.value) }))}
                className="w-full text-xs p-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-500"
              />
            </div>
          </div>

          {/* Education Details Sub-Box */}
          <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 space-y-3">
            <h4 className="text-xs font-bold text-slate-800 uppercase tracking-wider flex items-center gap-1.5">
              <Award className="w-4 h-4 text-slate-600" />
              Highest Educational Degree Details
            </h4>
            <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
              <div>
                <label className="block text-[11px] font-medium text-slate-600 mb-1">Qualification / Degree</label>
                <input
                  type="text"
                  placeholder="e.g. B.Tech / MBA / B.Sc"
                  value={form.education?.qualification || ''}
                  onChange={(e) => setForm({
                    ...form,
                    education: { ...form.education, qualification: e.target.value }
                  })}
                  onBlur={(e) => setForm((prev) => ({
                    ...prev,
                    education: { ...prev.education, qualification: toTitleCase(e.target.value) }
                  }))}
                  className="w-full text-xs p-2 rounded-xl border border-slate-200 bg-white"
                />
              </div>

              <div>
                <label className="block text-[11px] font-medium text-slate-600 mb-1">University / Institute</label>
                <input
                  type="text"
                  placeholder="e.g. Delhi University / AKTU"
                  value={form.education?.institute || ''}
                  onChange={(e) => setForm({
                    ...form,
                    education: { ...form.education, institute: e.target.value }
                  })}
                  onBlur={(e) => setForm((prev) => ({
                    ...prev,
                    education: { ...prev.education, institute: toTitleCase(e.target.value) }
                  }))}
                  className="w-full text-xs p-2 rounded-xl border border-slate-200 bg-white"
                />
              </div>

              <div>
                <label className="block text-[11px] font-medium text-slate-600 mb-1">Year of Passing</label>
                <input
                  type="text"
                  placeholder="e.g. 2022"
                  value={form.education?.passingYear || ''}
                  onChange={(e) => setForm({
                    ...form,
                    education: { ...form.education, passingYear: e.target.value }
                  })}
                  className="w-full text-xs p-2 rounded-xl border border-slate-200 bg-white"
                />
              </div>

              <div>
                <label className="block text-[11px] font-medium text-slate-600 mb-1">Grade / Percentage / CGPA</label>
                <input
                  type="text"
                  placeholder="e.g. 8.2 CGPA / 82%"
                  value={form.education?.grade || ''}
                  onChange={(e) => setForm({
                    ...form,
                    education: { ...form.education, grade: e.target.value }
                  })}
                  className="w-full text-xs p-2 rounded-xl border border-slate-200 bg-white"
                />
              </div>
            </div>
          </div>

          {/* Previous Employer Sub-Box */}
          <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 space-y-3">
            <h4 className="text-xs font-bold text-slate-800 uppercase tracking-wider flex items-center gap-1.5">
              <Briefcase className="w-4 h-4 text-slate-600" />
              Previous Employer Details
            </h4>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              <div>
                <label className="block text-[11px] font-medium text-slate-600 mb-1">Previous Company Name</label>
                <input
                  type="text"
                  placeholder="e.g. TechCorp Solutions Ltd"
                  value={form.previousEmployer?.companyName || ''}
                  onChange={(e) => setForm({
                    ...form,
                    previousEmployer: { ...form.previousEmployer, companyName: e.target.value }
                  })}
                  onBlur={(e) => setForm((prev) => ({
                    ...prev,
                    previousEmployer: { ...prev.previousEmployer, companyName: toTitleCase(e.target.value) }
                  }))}
                  className="w-full text-xs p-2 rounded-xl border border-slate-200 bg-white"
                />
              </div>

              <div>
                <label className="block text-[11px] font-medium text-slate-600 mb-1">Last Designation</label>
                <input
                  type="text"
                  placeholder="e.g. Graphic Designer"
                  value={form.previousEmployer?.designation || ''}
                  onChange={(e) => setForm({
                    ...form,
                    previousEmployer: { ...form.previousEmployer, designation: e.target.value }
                  })}
                  onBlur={(e) => setForm((prev) => ({
                    ...prev,
                    previousEmployer: { ...prev.previousEmployer, designation: toTitleCase(e.target.value) }
                  }))}
                  className="w-full text-xs p-2 rounded-xl border border-slate-200 bg-white"
                />
              </div>

              <div>
                <label className="block text-[11px] font-medium text-slate-600 mb-1">Tenure / Experience (Years)</label>
                <input
                  type="text"
                  placeholder="e.g. 2 Years 3 Months"
                  value={form.previousEmployer?.experienceYears || ''}
                  onChange={(e) => setForm({
                    ...form,
                    previousEmployer: { ...form.previousEmployer, experienceYears: e.target.value }
                  })}
                  className="w-full text-xs p-2 rounded-xl border border-slate-200 bg-white"
                />
              </div>

              <div>
                <label className="block text-[11px] font-medium text-slate-600 mb-1">Last Drawn CTC (Annual ₹)</label>
                <input
                  type="text"
                  placeholder="e.g. ₹3,20,000 / Year"
                  value={form.previousEmployer?.lastCtc || ''}
                  onChange={(e) => setForm({
                    ...form,
                    previousEmployer: { ...form.previousEmployer, lastCtc: e.target.value }
                  })}
                  className="w-full text-xs p-2 rounded-xl border border-slate-200 bg-white"
                />
              </div>

              <div className="md:col-span-2">
                <label className="block text-[11px] font-medium text-slate-600 mb-1">Reason for Leaving</label>
                <input
                  type="text"
                  placeholder="e.g. Career Growth & Better Opportunities"
                  value={form.previousEmployer?.leavingReason || ''}
                  onChange={(e) => setForm({
                    ...form,
                    previousEmployer: { ...form.previousEmployer, leavingReason: e.target.value }
                  })}
                  className="w-full text-xs p-2 rounded-xl border border-slate-200 bg-white"
                />
              </div>
            </div>
          </div>
        </div>

        {/* Section 4: Addresses, Emergency Contact & Reference Details */}
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs space-y-6">
          <div className="flex items-center gap-2 border-b border-slate-100 pb-3 text-emerald-800 font-bold text-sm">
            <MapPin className="w-4 h-4 text-emerald-600" />
            <span>4. ADDRESSES, EMERGENCY CONTACT & PROFESSIONAL REFERRAL</span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Correspondence Address */}
            <div className="space-y-3 bg-slate-50 p-4 rounded-xl border border-slate-200">
              <h4 className="text-xs font-bold text-slate-800 uppercase tracking-wider">Correspondence Address</h4>
              <input
                type="text"
                placeholder="Street / House / Flat No."
                value={form.correspondenceAddress?.street || ''}
                onChange={(e) =>
                  setForm({
                    ...form,
                    correspondenceAddress: { ...form.correspondenceAddress, street: e.target.value },
                  })
                }
                className="w-full text-xs p-2.5 rounded-xl border border-slate-200 bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
              />
              <div className="grid grid-cols-3 gap-2">
                <input
                  type="text"
                  placeholder="City"
                  value={form.correspondenceAddress?.city || ''}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      correspondenceAddress: { ...form.correspondenceAddress, city: e.target.value },
                    })
                  }
                  className="w-full text-xs p-2 rounded-xl border border-slate-200 bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
                />
                <input
                  type="text"
                  placeholder="State"
                  value={form.correspondenceAddress?.state || ''}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      correspondenceAddress: { ...form.correspondenceAddress, state: e.target.value },
                    })
                  }
                  className="w-full text-xs p-2 rounded-xl border border-slate-200 bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
                />
                <input
                  type="text"
                  placeholder="Pincode"
                  value={form.correspondenceAddress?.pincode || ''}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      correspondenceAddress: { ...form.correspondenceAddress, pincode: e.target.value },
                    })
                  }
                  className="w-full text-xs p-2 rounded-xl border border-slate-200 bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
                />
              </div>
            </div>

            {/* Permanent Address */}
            <div className="space-y-3 bg-slate-50 p-4 rounded-xl border border-slate-200">
              <div className="flex items-center justify-between">
                <h4 className="text-xs font-bold text-slate-800 uppercase tracking-wider">Permanent Address</h4>
                <label className="flex items-center gap-1.5 text-[11px] text-slate-600 font-semibold cursor-pointer">
                  <input
                    type="checkbox"
                    checked={sameAsCorrespondence}
                    onChange={(e) => setSameAsCorrespondence(e.target.checked)}
                    className="rounded text-emerald-600 focus:ring-emerald-500"
                  />
                  <span>Same as Correspondence</span>
                </label>
              </div>

              {!sameAsCorrespondence ? (
                <>
                  <input
                    type="text"
                    placeholder="Street / House / Flat No."
                    value={form.permanentAddress?.street || ''}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        permanentAddress: { ...form.permanentAddress, street: e.target.value },
                      })
                    }
                    className="w-full text-xs p-2.5 rounded-xl border border-slate-200 bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  />
                  <div className="grid grid-cols-3 gap-2">
                    <input
                      type="text"
                      placeholder="City"
                      value={form.permanentAddress?.city || ''}
                      onChange={(e) =>
                        setForm({
                          ...form,
                          permanentAddress: { ...form.permanentAddress, city: e.target.value },
                        })
                      }
                      className="w-full text-xs p-2 rounded-xl border border-slate-200 bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
                    />
                    <input
                      type="text"
                      placeholder="State"
                      value={form.permanentAddress?.state || ''}
                      onChange={(e) =>
                        setForm({
                          ...form,
                          permanentAddress: { ...form.permanentAddress, state: e.target.value },
                        })
                      }
                      className="w-full text-xs p-2 rounded-xl border border-slate-200 bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
                    />
                    <input
                      type="text"
                      placeholder="Pincode"
                      value={form.permanentAddress?.pincode || ''}
                      onChange={(e) =>
                        setForm({
                          ...form,
                          permanentAddress: { ...form.permanentAddress, pincode: e.target.value },
                        })
                      }
                      className="w-full text-xs p-2 rounded-xl border border-slate-200 bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
                    />
                  </div>
                </>
              ) : (
                <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-medium">
                  ✓ Permanent address linked directly to Correspondence Address.
                </div>
              )}
            </div>
          </div>

          {/* Emergency Contact & Referral Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Emergency Contact */}
            <div className="bg-amber-50/60 border border-amber-200 p-4 rounded-xl space-y-2">
              <div className="flex items-center gap-1.5 text-amber-900 font-bold text-xs">
                <Phone className="w-3.5 h-3.5 text-amber-700" />
                <span>Emergency Contact Details</span>
              </div>
              <div className="grid grid-cols-1 gap-2">
                <input
                  type="text"
                  placeholder="Contact Person Name"
                  value={form.emergencyContact?.name || ''}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      emergencyContact: { ...form.emergencyContact, name: e.target.value },
                    })
                  }
                  className="text-xs p-2 rounded-xl border border-amber-200 bg-white focus:outline-none focus:ring-2 focus:ring-amber-500"
                />
                <div className="grid grid-cols-2 gap-2">
                  <input
                    type="text"
                    placeholder="Relation (e.g. Father/Spouse)"
                    value={form.emergencyContact?.relation || ''}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        emergencyContact: { ...form.emergencyContact, relation: e.target.value },
                      })
                    }
                    className="text-xs p-2 rounded-xl border border-amber-200 bg-white focus:outline-none focus:ring-2 focus:ring-amber-500"
                  />
                  <input
                    type="tel"
                    placeholder="Emergency Mobile Phone"
                    value={form.emergencyContact?.phone || ''}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        emergencyContact: { ...form.emergencyContact, phone: e.target.value },
                      })
                    }
                    className="text-xs p-2 rounded-xl border border-amber-200 bg-white focus:outline-none focus:ring-2 focus:ring-amber-500"
                  />
                </div>
              </div>
            </div>

            {/* Reference Details */}
            <div className="bg-blue-50/60 border border-blue-200 p-4 rounded-xl space-y-2">
              <div className="flex items-center gap-1.5 text-blue-900 font-bold text-xs">
                <UserCheck className="w-3.5 h-3.5 text-blue-700" />
                <span>Professional Reference Person Details</span>
              </div>
              <div className="grid grid-cols-1 gap-2">
                <input
                  type="text"
                  placeholder="Reference Person Name"
                  value={form.referenceDetails?.name || ''}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      referenceDetails: { ...form.referenceDetails, name: e.target.value },
                    })
                  }
                  className="text-xs p-2 rounded-xl border border-blue-200 bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
                <div className="grid grid-cols-3 gap-2">
                  <input
                    type="text"
                    placeholder="Designation"
                    value={form.referenceDetails?.designation || ''}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        referenceDetails: { ...form.referenceDetails, designation: e.target.value },
                      })
                    }
                    className="text-xs p-2 rounded-xl border border-blue-200 bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                  <input
                    type="text"
                    placeholder="Organization"
                    value={form.referenceDetails?.company || ''}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        referenceDetails: { ...form.referenceDetails, company: e.target.value },
                      })
                    }
                    className="text-xs p-2 rounded-xl border border-blue-200 bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                  <input
                    type="tel"
                    placeholder="Contact Phone"
                    value={form.referenceDetails?.phone || ''}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        referenceDetails: { ...form.referenceDetails, phone: e.target.value },
                      })
                    }
                    className="text-xs p-2 rounded-xl border border-blue-200 bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Section 5: COMPREHENSIVE SALARY BREAKDOWN & WISEVARSHA PERCENTAGE ENGINE */}
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs space-y-6">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 border-b border-slate-100 pb-4">
            <div className="flex items-center gap-2 text-emerald-800 font-bold text-sm">
              <Calculator className="w-5 h-5 text-emerald-600" />
              <span>5. WISEVARSHA WISE SALARY STRUCTURE & PERCENTAGE DISTRIBUTION ENGINE</span>
            </div>
            <span className="text-xs font-bold px-3 py-1 rounded-full bg-emerald-100 text-emerald-900 border border-emerald-300 flex items-center gap-1 shadow-xs">
              <Sparkles className="w-3.5 h-3.5 text-emerald-700" /> Wisevarsha Live View (INR ₹)
            </span>
          </div>

          {/* Top Wisevarsha Primary Salary & Preset Selector Bar */}
          <div className="bg-gradient-to-r from-slate-900 via-emerald-950 to-teal-950 text-white p-6 rounded-2xl shadow-md space-y-5">
            <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-5">
              <div className="flex-1 w-full">
                <div className="flex items-center justify-between mb-1.5">
                  <label className="block text-xs font-bold text-emerald-300">
                    Monthly Salary Amount / Package (₹) <span className="text-red-400">*</span>
                  </label>
                  <span className="text-xs text-emerald-200 font-mono font-semibold">
                    Annual CTC: ₹{(salaryBreakdown.monthlyGross * 12).toLocaleString('en-IN')}
                  </span>
                </div>
                <div className="relative">
                  <span className="absolute left-4 top-1/2 -translate-y-1/2 text-emerald-400 font-extrabold text-lg pointer-events-none">₹</span>
                  <input
                    type="number"
                    required
                    step="500"
                    placeholder="e.g. 30000"
                    value={salaryBreakdown.monthlyGross || ''}
                    onChange={(e) => {
                      const mVal = Number(e.target.value);
                      setForm({ ...form, ctc: mVal * 12 });
                    }}
                    className="w-full text-lg font-extrabold font-mono pl-9 pr-4 py-2.5 rounded-xl bg-white/10 border border-emerald-700/80 text-white focus:outline-none focus:ring-2 focus:ring-emerald-400 placeholder:text-slate-500 transition"
                  />
                </div>
              </div>

              {/* Quick Salary Amount Presets */}
              <div className="w-full lg:w-auto space-y-1.5">
                <span className="block text-[10px] font-bold text-emerald-300 uppercase tracking-wider">Quick Salary Presets</span>
                <div className="flex flex-wrap gap-1.5">
                  {[25000, 30000, 45000, 50000, 65000, 75000].map((amt) => (
                    <button
                      key={amt}
                      type="button"
                      onClick={() => handleApplyMonthlySalaryPreset(amt)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-extrabold border transition shadow-xs cursor-pointer ${
                        salaryBreakdown.monthlyGross === amt
                          ? 'bg-emerald-400 text-slate-950 border-emerald-300 font-black ring-2 ring-emerald-300/50'
                          : 'bg-white/10 text-white border-white/20 hover:bg-white/20'
                      }`}
                    >
                      ₹{(amt / 1000).toLocaleString('en-IN')}k/mo
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Wisevarsha Live Distribution Summary Row */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2 border-t border-emerald-800/50">
              <div className="bg-white/10 p-3 rounded-xl border border-emerald-700/40">
                <span className="text-[10px] font-bold text-emerald-200 uppercase tracking-wider block">Entered Monthly Gross</span>
                <span className="text-lg font-extrabold font-mono text-white mt-0.5 block">
                  ₹{salaryBreakdown.monthlyGross.toLocaleString('en-IN')} <span className="text-xs font-normal text-emerald-300">/ mo</span>
                </span>
              </div>

              <div className="bg-white/10 p-3 rounded-xl border border-emerald-700/40">
                <span className="text-[10px] font-bold text-emerald-200 uppercase tracking-wider block">Total Deductions (PF+ESI+PT)</span>
                <span className="text-lg font-extrabold font-mono text-rose-300 mt-0.5 block">
                  -₹{salaryBreakdown.totalDeductions.toLocaleString('en-IN')} <span className="text-xs font-normal text-rose-200">/ mo</span>
                </span>
              </div>

              <div className="bg-emerald-500/25 p-3 rounded-xl border border-emerald-400/50">
                <span className="text-[10px] font-bold text-emerald-200 uppercase tracking-wider block">Net Take-Home Salary</span>
                <span className="text-xl font-black font-mono text-emerald-300 mt-0.5 block">
                  ₹{salaryBreakdown.netTakeHome.toLocaleString('en-IN')} <span className="text-xs font-normal text-emerald-200">/ mo</span>
                </span>
              </div>
            </div>
          </div>

          {/* Wisevarsha Percentage Allocation Sliders & Presets */}
          <div className="bg-slate-50 p-5 rounded-2xl border border-slate-200 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <h4 className="text-xs font-extrabold text-slate-800 uppercase tracking-wider flex items-center gap-1.5">
                <Sliders className="w-4 h-4 text-emerald-700" />
                Wisevarsha Percentage Allocation Sliders (%)
              </h4>
              <div className="flex flex-wrap gap-1.5">
                <span className="text-[10px] font-bold text-slate-500 self-center">Presets:</span>
                <button
                  type="button"
                  onClick={() => handleApplyPercentagePreset(50, 20, 0, 30)}
                  className="px-2.5 py-1 bg-white hover:bg-slate-100 border border-slate-200 rounded-lg text-[10px] font-bold text-slate-700 shadow-2xs"
                >
                  Standard 50/20/30
                </button>
                <button
                  type="button"
                  onClick={() => handleApplyPercentagePreset(60, 20, 10, 10)}
                  className="px-2.5 py-1 bg-white hover:bg-slate-100 border border-slate-200 rounded-lg text-[10px] font-bold text-slate-700 shadow-2xs"
                >
                  Executive 60/20/10/10
                </button>
                <button
                  type="button"
                  onClick={() => handleApplyPercentagePreset(40, 30, 10, 20)}
                  className="px-2.5 py-1 bg-white hover:bg-slate-100 border border-slate-200 rounded-lg text-[10px] font-bold text-slate-700 shadow-2xs"
                >
                  Flexi 40/30/10/20
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              {/* Basic Pay */}
              <div className="bg-white p-3.5 rounded-xl border border-emerald-200/80 shadow-2xs space-y-2">
                <div className="flex justify-between items-center text-xs font-bold text-slate-800">
                  <span>Basic Pay</span>
                  <span className="font-mono text-emerald-800 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">{basicPct}%</span>
                </div>
                <input
                  type="range"
                  min="30"
                  max="70"
                  value={basicPct}
                  onChange={(e) => setBasicPct(Number(e.target.value))}
                  className="w-full accent-emerald-600 h-2 bg-slate-200 rounded-lg cursor-pointer"
                />
                <div className="flex justify-between items-center text-[11px] font-extrabold font-mono text-slate-900 pt-1 border-t border-slate-100">
                  <span className="text-slate-500 font-normal">Amount:</span>
                  <span className="text-emerald-700">₹{salaryBreakdown.basicPay.toLocaleString('en-IN')} / mo</span>
                </div>
              </div>

              {/* HRA */}
              <div className="bg-white p-3.5 rounded-xl border border-blue-200/80 shadow-2xs space-y-2">
                <div className="flex justify-between items-center text-xs font-bold text-slate-800">
                  <span>HRA (House Rent)</span>
                  <span className="font-mono text-blue-800 bg-blue-50 px-2 py-0.5 rounded border border-blue-200">{hraPct}%</span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="50"
                  value={hraPct}
                  onChange={(e) => setHraPct(Number(e.target.value))}
                  className="w-full accent-blue-600 h-2 bg-slate-200 rounded-lg cursor-pointer"
                />
                <div className="flex justify-between items-center text-[11px] font-extrabold font-mono text-slate-900 pt-1 border-t border-slate-100">
                  <span className="text-slate-500 font-normal">Amount:</span>
                  <span className="text-blue-700">₹{salaryBreakdown.hra.toLocaleString('en-IN')} / mo</span>
                </div>
              </div>

              {/* DA */}
              <div className="bg-white p-3.5 rounded-xl border border-amber-200/80 shadow-2xs space-y-2">
                <div className="flex justify-between items-center text-xs font-bold text-slate-800">
                  <span>DA (Dearness)</span>
                  <span className="font-mono text-amber-800 bg-amber-50 px-2 py-0.5 rounded border border-amber-200">{daPct}%</span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="30"
                  value={daPct}
                  onChange={(e) => setDaPct(Number(e.target.value))}
                  className="w-full accent-amber-600 h-2 bg-slate-200 rounded-lg cursor-pointer"
                />
                <div className="flex justify-between items-center text-[11px] font-extrabold font-mono text-slate-900 pt-1 border-t border-slate-100">
                  <span className="text-slate-500 font-normal">Amount:</span>
                  <span className="text-amber-700">₹{salaryBreakdown.da.toLocaleString('en-IN')} / mo</span>
                </div>
              </div>

              {/* Special Allowance */}
              <div className="bg-white p-3.5 rounded-xl border border-purple-200/80 shadow-2xs space-y-2">
                <div className="flex justify-between items-center text-xs font-bold text-slate-800">
                  <span>Special Allowance</span>
                  <span className="font-mono text-purple-800 bg-purple-50 px-2 py-0.5 rounded border border-purple-200">{specialPct}%</span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="50"
                  value={specialPct}
                  onChange={(e) => setSpecialPct(Number(e.target.value))}
                  className="w-full accent-purple-600 h-2 bg-slate-200 rounded-lg cursor-pointer"
                />
                <div className="flex justify-between items-center text-[11px] font-extrabold font-mono text-slate-900 pt-1 border-t border-slate-100">
                  <span className="text-slate-500 font-normal">Amount:</span>
                  <span className="text-purple-700">₹{salaryBreakdown.specialAllowance.toLocaleString('en-IN')} / mo</span>
                </div>
              </div>
            </div>

            {/* Wisevarsha Live Color Distribution Visual Bar */}
            <div className="bg-white p-4 rounded-xl border border-slate-200 space-y-2">
              <div className="flex justify-between items-center text-[11px] font-bold text-slate-700">
                <span>Wisevarsha Live Distribution Proportions for ₹{salaryBreakdown.monthlyGross.toLocaleString('en-IN')}</span>
                <span className="font-mono text-emerald-800">Total: {basicPct + hraPct + daPct + specialPct}%</span>
              </div>
              <div className="w-full h-4 bg-slate-100 rounded-full overflow-hidden flex shadow-inner">
                <div style={{ width: `${basicPct}%` }} className="bg-emerald-600 h-full flex items-center justify-center text-[9px] font-bold text-white transition-all">Basic</div>
                <div style={{ width: `${hraPct}%` }} className="bg-blue-600 h-full flex items-center justify-center text-[9px] font-bold text-white transition-all">HRA</div>
                <div style={{ width: `${daPct}%` }} className="bg-amber-500 h-full flex items-center justify-center text-[9px] font-bold text-white transition-all">DA</div>
                <div style={{ width: `${specialPct}%` }} className="bg-purple-600 h-full flex items-center justify-center text-[9px] font-bold text-white transition-all">Special</div>
              </div>
            </div>
          </div>

          {/* Additional Monthly Allowances Inputs */}
          <div className="bg-slate-50 p-5 rounded-2xl border border-slate-200 space-y-3">
            <h4 className="text-xs font-bold text-slate-800 uppercase tracking-wider">
              Additional Fixed Monthly Allowances & Perks (₹)
            </h4>
            <div className="grid grid-cols-2 md:grid-cols-6 gap-3">
              <div>
                <label className="block text-[11px] font-medium text-slate-600 mb-1">Conveyance</label>
                <input
                  type="number"
                  value={conveyance || ''}
                  onChange={(e) => setConveyance(Number(e.target.value))}
                  placeholder="0"
                  className="w-full text-xs p-2 rounded-xl border border-slate-200 bg-white font-mono"
                />
              </div>

              <div>
                <label className="block text-[11px] font-medium text-slate-600 mb-1">Child Allowance</label>
                <input
                  type="number"
                  value={childAllowance || ''}
                  onChange={(e) => setChildAllowance(Number(e.target.value))}
                  placeholder="0"
                  className="w-full text-xs p-2 rounded-xl border border-slate-200 bg-white font-mono"
                />
              </div>

              <div>
                <label className="block text-[11px] font-medium text-slate-600 mb-1">Non-Compete</label>
                <input
                  type="number"
                  value={nonCompeteAllowance || ''}
                  onChange={(e) => setNonCompeteAllowance(Number(e.target.value))}
                  placeholder="0"
                  className="w-full text-xs p-2 rounded-xl border border-slate-200 bg-white font-mono"
                />
              </div>

              <div>
                <label className="block text-[11px] font-medium text-slate-600 mb-1">Food Coupons</label>
                <input
                  type="number"
                  value={foodCoupons || ''}
                  onChange={(e) => setFoodCoupons(Number(e.target.value))}
                  placeholder="0"
                  className="w-full text-xs p-2 rounded-xl border border-slate-200 bg-white font-mono"
                />
              </div>

              <div>
                <label className="block text-[11px] font-medium text-slate-600 mb-1">Shift Allowance</label>
                <input
                  type="number"
                  value={shiftAllowance || ''}
                  onChange={(e) => setShiftAllowance(Number(e.target.value))}
                  placeholder="0"
                  className="w-full text-xs p-2 rounded-xl border border-slate-200 bg-white font-mono"
                />
              </div>

              <div>
                <label className="block text-[11px] font-medium text-slate-600 mb-1">Monthly Bonus</label>
                <input
                  type="number"
                  value={performanceBonus || ''}
                  onChange={(e) => setPerformanceBonus(Number(e.target.value))}
                  placeholder="0"
                  className="w-full text-xs p-2 rounded-xl border border-slate-200 bg-white font-mono"
                />
              </div>
            </div>
          </div>

          {/* Statutory Deductions Config */}
          <div className="bg-rose-50/50 p-5 rounded-2xl border border-rose-200/80 space-y-3">
            <h4 className="text-xs font-bold text-rose-900 uppercase tracking-wider flex items-center gap-1.5">
              <ShieldCheck className="w-4 h-4 text-rose-700" />
              Statutory Deduction Settings (PF, ESIC, PT, TDS)
            </h4>
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <div className="md:col-span-2">
                <label className="block text-[11px] font-bold text-rose-900 mb-1">
                  Provident Fund (PF) Mode
                </label>
                <div className="flex items-center gap-2 mb-2">
                  <button
                    type="button"
                    onClick={() => setPfOption('12_PERCENT')}
                    className={`flex-1 py-1.5 px-2.5 rounded-lg text-xs font-bold transition-all border text-center ${
                      pfOption === '12_PERCENT'
                        ? 'bg-rose-800 text-white border-rose-900 shadow-sm'
                        : 'bg-white text-rose-900 border-rose-200 hover:bg-rose-50'
                    }`}
                  >
                    12% of Basic Pay
                  </button>
                  <button
                    type="button"
                    onClick={() => setPfOption('FIXED_1800')}
                    className={`flex-1 py-1.5 px-2.5 rounded-lg text-xs font-bold transition-all border text-center ${
                      pfOption === 'FIXED_1800'
                        ? 'bg-rose-800 text-white border-rose-900 shadow-sm'
                        : 'bg-white text-rose-900 border-rose-200 hover:bg-rose-50'
                    }`}
                  >
                    ₹1800 Fixed PF
                  </button>
                </div>

                {pfOption === '12_PERCENT' ? (
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-[10px] font-semibold text-rose-800">PF %:</span>
                      <input
                        type="number"
                        value={pfPct}
                        onChange={(e) => setPfPct(Number(e.target.value))}
                        className="w-20 text-xs p-1 rounded-lg border border-rose-200 bg-white font-mono font-bold text-rose-900"
                      />
                    </div>
                    <span className="text-[10px] text-rose-600 block mt-1 font-mono">
                      Calculated as {pfPct}% of Basic Pay (₹{salaryBreakdown.pf.toLocaleString('en-IN')}/mo)
                    </span>
                  </div>
                ) : (
                  <span className="text-[10px] text-rose-700 block mt-1 font-mono font-bold">
                    Fixed Capped PF Amount: ₹1,800/mo
                  </span>
                )}
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-rose-800 mb-1">
                  ESIC Employee Rate (%)
                </label>
                <input
                  type="number"
                  step="0.05"
                  value={esiPct}
                  onChange={(e) => setEsiPct(Number(e.target.value))}
                  className="w-full text-xs p-2 rounded-xl border border-rose-200 bg-white font-mono font-bold text-rose-900"
                />
                <span className="text-[10px] text-rose-600 block mt-0.5 font-mono">
                  {salaryBreakdown.monthlyGross <= esiLimit ? `Applicable: ₹${salaryBreakdown.esi}/mo` : 'Exempt (Gross > ₹21,000)'}
                </span>
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-rose-800 mb-1">
                  Professional Tax PT (₹)
                </label>
                <input
                  type="number"
                  value={pt}
                  onChange={(e) => setPt(Number(e.target.value))}
                  className="w-full text-xs p-2 rounded-xl border border-rose-200 bg-white font-mono font-bold text-rose-900"
                />
                <span className="text-[10px] text-rose-600 block mt-0.5 font-mono">
                  Standard state tax deduction
                </span>
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-rose-800 mb-1">
                  Income Tax / TDS (₹)
                </label>
                <input
                  type="number"
                  value={tds}
                  onChange={(e) => setTds(Number(e.target.value))}
                  placeholder="0"
                  className="w-full text-xs p-2 rounded-xl border border-rose-200 bg-white font-mono font-bold text-rose-900"
                />
                <span className="text-[10px] text-rose-600 block mt-0.5 font-mono">
                  Monthly TDS deduction if applicable
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Section 6: Banking & Statutory IDs */}
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs space-y-4">
          <div className="flex items-center gap-2 border-b border-slate-100 pb-3 text-emerald-800 font-bold text-sm">
            <CreditCard className="w-4 h-4 text-emerald-600" />
            <span>6. BANKING ACCOUNT & STATUTORY IDENTIFICATIONS</span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Bank Name</label>
              <input
                type="text"
                placeholder="e.g. HDFC Bank / SBI"
                value={form.bankName || ''}
                onChange={(e) => setForm({ ...form, bankName: e.target.value })}
                className="w-full text-xs p-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-500"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Account Number</label>
              <input
                type="text"
                placeholder="Bank Account Number"
                value={form.bankAccount || ''}
                onChange={(e) => setForm({ ...form, bankAccount: e.target.value })}
                className="w-full text-xs p-2.5 rounded-xl border border-slate-200 font-mono focus:outline-none focus:ring-2 focus:ring-emerald-500"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">IFSC Code</label>
              <input
                type="text"
                placeholder="e.g. HDFC0001234"
                value={form.ifsc || ''}
                onChange={(e) => setForm({ ...form, ifsc: e.target.value.toUpperCase() })}
                className="w-full text-xs p-2.5 rounded-xl border border-slate-200 font-mono uppercase focus:outline-none focus:ring-2 focus:ring-emerald-500"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">PAN Card Number</label>
              <input
                type="text"
                placeholder="e.g. ABCDE1234F"
                value={form.pan || ''}
                onChange={(e) => handleInputChange('pan', e.target.value.toUpperCase())}
                onBlur={() => handleInputBlur('pan')}
                className={`w-full text-xs p-2.5 rounded-xl border font-mono uppercase transition ${
                  validationErrors.pan
                    ? 'border-red-400 bg-red-50/50 text-red-900 focus:outline-none focus:ring-2 focus:ring-red-400'
                    : 'border-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-500'
                }`}
              />
              {validationErrors.pan && (
                <p className="text-[10px] font-bold text-red-600 mt-1 flex items-center gap-1">
                  <X className="w-3 h-3" /> {validationErrors.pan}
                </p>
              )}
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Aadhaar Card Number</label>
              <input
                type="text"
                placeholder="12 Digit Aadhaar No."
                value={form.aadhaar || ''}
                onChange={(e) => handleInputChange('aadhaar', e.target.value)}
                onBlur={() => handleInputBlur('aadhaar')}
                className={`w-full text-xs p-2.5 rounded-xl border font-mono transition ${
                  validationErrors.aadhaar
                    ? 'border-red-400 bg-red-50/50 text-red-900 focus:outline-none focus:ring-2 focus:ring-red-400'
                    : 'border-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-500'
                }`}
              />
              {validationErrors.aadhaar && (
                <p className="text-[10px] font-bold text-red-600 mt-1 flex items-center gap-1">
                  <X className="w-3 h-3" /> {validationErrors.aadhaar}
                </p>
              )}
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">UAN Number (PF)</label>
              <input
                type="text"
                placeholder="12 Digit PF UAN"
                value={form.uan || ''}
                onChange={(e) => setForm({ ...form, uan: e.target.value })}
                className="w-full text-xs p-2.5 rounded-xl border border-slate-200 font-mono focus:outline-none focus:ring-2 focus:ring-emerald-500"
              />
            </div>
          </div>
        </div>

        {/* Section 7: Import Required Documents & Storage Links Hub */}
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs space-y-5">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 border-b border-slate-100 pb-4">
            <div>
              <div className="flex items-center gap-2 text-emerald-800 font-bold text-sm">
                <HardDrive className="w-4 h-4 text-emerald-600" />
                <span>7. IMPORT REQUIRED DOCUMENTS & DRIVE STORAGE LINKS</span>
              </div>
              <p className="text-xs text-slate-500 mt-0.5">
                Attach and manage Google Drive, OneDrive, Dropbox, or Cloud storage links for required onboarding forms, agreements, and employee records.
              </p>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => {
                  setTargetSectionIdForLink('general');
                  setShowAddLinkModal(true);
                }}
                className="px-3 py-2 rounded-xl bg-emerald-50 hover:bg-emerald-100 text-emerald-800 text-xs font-semibold border border-emerald-200 flex items-center gap-1.5 transition cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5 text-emerald-600" />
                <span>+ Attach Drive Link</span>
              </button>

              <button
                type="button"
                onClick={() => setShowAddSectionModal(true)}
                className="px-3 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold flex items-center gap-1.5 transition cursor-pointer shadow-xs"
              >
                <FolderPlus className="w-3.5 h-3.5 text-emerald-400" />
                <span>+ Create Custom Section</span>
              </button>
            </div>
          </div>

          {/* Quick Info Notification Banner */}
          <div className="bg-emerald-50/60 border border-emerald-200/80 rounded-xl p-3.5 flex items-start gap-3">
            <Share2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
            <div className="text-xs text-emerald-950 leading-relaxed">
              <span className="font-bold">Drive & Form Links Integration:</span> You can paste any external drive link (Google Forms, Google Drive Folders, Dropbox, OneDrive, or AWS S3 links). Use the <span className="font-semibold text-emerald-800">Copy Link</span> option next to any document to instantly copy its URL to your clipboard for sharing or verification.
            </div>
          </div>

          {/* General Attached Documents Grid */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <h4 className="text-xs font-bold text-slate-800 uppercase tracking-wider flex items-center gap-1.5">
                <FileSpreadsheet className="w-3.5 h-3.5 text-emerald-600" />
                Master Required Forms & Onboarding Drive Storage
              </h4>
              <span className="text-[11px] font-semibold text-slate-500 font-mono">
                {(form.documentStorageLinks || []).length} Attached Link(s)
              </span>
            </div>

            {(form.documentStorageLinks || []).length === 0 ? (
              <div className="p-6 text-center border border-dashed border-slate-200 rounded-2xl bg-slate-50/50 flex flex-col items-center justify-center gap-1.5">
                <HardDrive className="w-8 h-8 text-slate-300" />
                <p className="text-xs font-bold text-slate-600">No Document or Storage Links Attached</p>
                <p className="text-[11px] text-slate-400">Click "+ Attach Drive Link" or "+ Create Custom Section" above if document storage is required for this profile.</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                {(form.documentStorageLinks || []).map((item) => (
                  <div
                    key={item.id}
                    className="p-4 rounded-xl border border-slate-200 bg-slate-50/50 hover:bg-slate-50 hover:border-emerald-300 transition-all flex flex-col justify-between gap-3 group shadow-2xs"
                  >
                    <div>
                      <div className="flex items-start justify-between gap-2 mb-1.5">
                        <div className="flex items-center gap-2">
                          <div className="w-7 h-7 rounded-lg bg-emerald-100/80 text-emerald-700 flex items-center justify-center shrink-0">
                            <LinkIcon className="w-3.5 h-3.5" />
                          </div>
                          <div>
                            <h5 className="text-xs font-bold text-slate-900 group-hover:text-emerald-800 transition line-clamp-1">
                              {item.title}
                            </h5>
                            <span className="inline-block text-[10px] font-bold px-2 py-0.5 rounded-md bg-emerald-100/60 text-emerald-800 font-mono mt-0.5">
                              {item.category || 'Storage Link'}
                            </span>
                          </div>
                        </div>

                        <button
                          type="button"
                          onClick={() => handleDeleteGeneralLink(item.id)}
                          className="text-slate-400 hover:text-rose-600 p-1 rounded-lg hover:bg-rose-50 transition cursor-pointer"
                          title="Delete Link"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>

                      {item.description && (
                        <p className="text-[11px] text-slate-600 line-clamp-2 mt-1">
                          {item.description}
                        </p>
                      )}

                      <div className="mt-2.5 p-2 rounded-lg bg-white border border-slate-200/80 font-mono text-[11px] text-slate-500 truncate flex items-center gap-1">
                        <span className="truncate flex-1">{item.url}</span>
                      </div>
                    </div>

                    <div className="flex items-center justify-between pt-2 border-t border-slate-200/60 text-[11px]">
                      <span className="text-[10px] text-slate-400 font-mono">
                        Added: {item.addedAt || '2026-08-01'}
                      </span>

                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => handleCopyLink(item.url, item.id)}
                          className={`px-2.5 py-1 rounded-lg font-semibold flex items-center gap-1 transition cursor-pointer border ${
                            copiedLinkId === item.id
                              ? 'bg-emerald-600 text-white border-emerald-600 shadow-2xs'
                              : 'bg-white hover:bg-slate-100 text-slate-700 border-slate-200'
                          }`}
                        >
                          {copiedLinkId === item.id ? (
                            <>
                              <Check className="w-3 h-3" />
                              <span>Copied!</span>
                            </>
                          ) : (
                            <>
                              <Copy className="w-3 h-3 text-slate-500" />
                              <span>Copy Link</span>
                            </>
                          )}
                        </button>

                        <a
                          href={item.url}
                          target="_blank"
                          rel="noreferrer"
                          className="p-1.5 rounded-lg bg-white hover:bg-slate-100 text-emerald-700 border border-slate-200 flex items-center justify-center transition"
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

          {/* Custom Storage Sections */}
          {(form.customDocumentSections || []).length > 0 && (
            <div className="space-y-4 pt-2 border-t border-slate-100">
              <div className="flex items-center justify-between">
                <h4 className="text-xs font-bold text-slate-800 uppercase tracking-wider flex items-center gap-1.5">
                  <Folder className="w-3.5 h-3.5 text-amber-600" />
                  Custom Created Storage Sections
                </h4>
                <span className="text-[11px] font-semibold text-slate-500 font-mono">
                  {(form.customDocumentSections || []).length} Section(s)
                </span>
              </div>

              {(form.customDocumentSections || []).map((sec) => (
                <div key={sec.id} className="p-4 rounded-2xl border border-slate-200 bg-slate-50/30 space-y-3">
                  <div className="flex items-start justify-between gap-2 border-b border-slate-200/80 pb-2.5">
                    <div>
                      <div className="flex items-center gap-2">
                        <Folder className="w-4 h-4 text-amber-500" />
                        <h5 className="text-xs font-bold text-slate-900">{sec.sectionTitle}</h5>
                        <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-amber-50 text-amber-800 border border-amber-200 font-mono">
                          {sec.links.length} Link(s)
                        </span>
                      </div>
                      {sec.description && (
                        <p className="text-[11px] text-slate-500 mt-1">{sec.description}</p>
                      )}
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => {
                          setTargetSectionIdForLink(sec.id);
                          setShowAddLinkModal(true);
                        }}
                        className="px-2.5 py-1 rounded-lg bg-emerald-50 hover:bg-emerald-100 text-emerald-800 text-[11px] font-semibold border border-emerald-200 flex items-center gap-1 transition cursor-pointer"
                      >
                        <Plus className="w-3 h-3 text-emerald-600" />
                        <span>Add Link</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => handleDeleteCustomSection(sec.id)}
                        className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition cursor-pointer"
                        title="Delete Section"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>

                  {sec.links.length === 0 ? (
                    <div className="p-4 text-center border border-dashed border-slate-200 rounded-xl text-xs text-slate-400">
                      No document links attached to this section yet. Click "+ Add Link" above to attach drive links.
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                      {sec.links.map((link) => (
                        <div
                          key={link.id}
                          className="p-3.5 rounded-xl border border-slate-200 bg-white hover:border-emerald-300 transition flex flex-col justify-between gap-2 shadow-2xs"
                        >
                          <div>
                            <div className="flex items-start justify-between gap-2">
                              <div>
                                <h6 className="text-xs font-bold text-slate-900">{link.title}</h6>
                                {link.category && (
                                  <span className="inline-block text-[10px] font-bold px-1.5 py-0.5 rounded-md bg-slate-100 text-slate-700 font-mono mt-0.5">
                                    {link.category}
                                  </span>
                                )}
                              </div>
                              <button
                                type="button"
                                onClick={() => handleDeleteCustomSectionLink(sec.id, link.id)}
                                className="text-slate-400 hover:text-rose-600 p-1 rounded-lg hover:bg-rose-50 transition cursor-pointer"
                              >
                                <Trash2 className="w-3 h-3" />
                              </button>
                            </div>
                            <div className="mt-1.5 p-1.5 rounded-lg bg-slate-50 border border-slate-100 font-mono text-[10px] text-slate-500 truncate">
                              {link.url}
                            </div>
                          </div>

                          <div className="flex items-center justify-between pt-2 border-t border-slate-100 text-[11px]">
                            <span className="text-[10px] text-slate-400 font-mono">
                              {link.addedAt || '2026-08-01'}
                            </span>
                            <div className="flex items-center gap-1.5">
                              <button
                                type="button"
                                onClick={() => handleCopyLink(link.url, link.id)}
                                className={`px-2 py-0.5 rounded-md font-semibold text-[10px] flex items-center gap-1 transition cursor-pointer border ${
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
                                className="p-1 rounded-md bg-white hover:bg-slate-100 text-emerald-700 border border-slate-200 transition"
                                title="Open Link"
                              >
                                <ExternalLink className="w-3 h-3" />
                              </a>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Action Buttons Footer */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4 bg-slate-900 text-white p-6 rounded-2xl shadow-lg">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-emerald-500/20 text-emerald-400 flex items-center justify-center font-bold">
              ✓
            </div>
            <div>
              <h4 className="text-sm font-bold">Ready to Save & Onboard</h4>
              <p className="text-xs text-slate-400">All data will be saved to employee directory & formatted in official PDF records.</p>
            </div>
          </div>

          <div className="flex items-center gap-3 w-full sm:w-auto justify-end">
            <button
              type="button"
              onClick={handleExportCsv}
              className="px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-bold transition flex items-center gap-2 border border-slate-700 cursor-pointer"
            >
              <span>Export Form (CSV)</span>
            </button>

            <button
              type="submit"
              className="px-6 py-2.5 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-bold transition flex items-center gap-2 shadow-md cursor-pointer"
            >
              <CheckCircle2 className="w-4 h-4" />
              <span>Save & Onboard Employee</span>
            </button>
          </div>
        </div>
      </form>

      {/* Modal: Attach New Storage Link */}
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

            <form onSubmit={handleAddLink} className="space-y-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Document / Drive Title *
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Google Drive Joining Kit Folder"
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
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Category</label>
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
                    <option value="Medical">Medical</option>
                    <option value="Other">Other Link</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Target Section</label>
                  <select
                    value={targetSectionIdForLink}
                    onChange={(e) => setTargetSectionIdForLink(e.target.value)}
                    className="w-full text-xs p-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  >
                    <option value="general">Master Required Storage</option>
                    {(form.customDocumentSections || []).map((sec) => (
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

      {/* Modal: Create Custom Section */}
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

            <form onSubmit={handleCreateCustomSection} className="space-y-3">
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

      {showIDCardModal && (
        <IDCardModal
          employee={{
            ...form,
            id: form.id || 'EMP-NEW',
            empCode: form.empCode || 'SC:002-001',
            name: toTitleCase(form.name || 'New Employee'),
            department: toTitleCase(form.department || 'Production'),
            designation: toTitleCase(form.designation || 'Associate'),
          } as Employee}
          company={company || { name: 'WAY2CLASS PRIVATE LIMITED', logoUrl: '', address: '', phone: '', email: '', website: '' }}
          onClose={() => setShowIDCardModal(false)}
        />
      )}
    </div>
  );
};
