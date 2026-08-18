export type TabType = 
  | 'dashboard'
  | 'employees'
  | 'create-profile'
  | 'attendance'
  | 'salary'
  | 'fnf'
  | 'leaves'
  | 'hiring'
  | 'performance'
  | 'pnl'
  | 'cfo-pnl'
  | 'timesheet'
  | 'requests'
  | 'documents'
  | 'reports'
  | 'settings'
  | 'org-chart'
  | 'ai-tools'
  | 'departments'
  | 'designations'
  | 'branches'
  | 'roles'
  | 'integrations'
  | 'audit-logs';

export interface TimesheetEntry {
  id: string;
  date: string; // YYYY-MM-DD
  shift: 'Morning (09:00 AM - 05:30 PM)' | 'Evening (05:30 PM - 02:00 AM)';
  empId: string;
  empName: string;
  department: string;
  projectName: string;
  pagesCompleted: number;
  targetPages: number;
  qualityScore: number; // e.g. 99.5%
  errorCount: number;
  loginTime: string; // e.g. "09:02 AM"
  logoutTime: string; // e.g. "05:35 PM"
  status: 'On-Time' | 'Late Login' | 'Early Out' | 'Uninformed Leave' | 'Overtime';
  remarks?: string;
  autoSyncedFromGoogleSheet?: boolean;
}

export interface ProjectMetrics {
  projectName: string;
  clientName: string;
  totalPagesCompleted: number;
  targetPages: number;
  avgQualityScore: number;
  totalErrors: number;
  activeContributorsCount: number;
  completionRatePct: number;
}

export interface DepartmentItem {
  id: string;
  name: string;
  code: string;
  headName?: string;
  headEmail?: string;
  budget?: number;
  description?: string;
  employeeCount?: number;
}

export interface DesignationItem {
  id: string;
  title: string;
  department: string;
  level: string;
  minCtc?: number;
  maxCtc?: number;
  description?: string;
}

export interface BranchItem {
  id: string;
  name: string;
  city: string;
  state: string;
  address: string;
  phone?: string;
  isHeadquarters?: boolean;
  workDaysPerWeek?: number;
  startTime?: string;
  endTime?: string;
}

export interface RoleItem {
  id: string;
  roleName: string;
  description: string;
  permissions: {
    employeesRead: boolean;
    employeesWrite: boolean;
    payrollRead: boolean;
    payrollWrite: boolean;
    attendanceWrite: boolean;
    settingsWrite: boolean;
  };
  userCount: number;
}

export interface IntegrationItem {
  id: string;
  name: string;
  category: 'Communication' | 'Biometric' | 'Accounting' | 'Workspace' | 'Payment';
  status: 'Connected' | 'Disconnected' | 'Beta';
  description: string;
  iconName: string;
  lastSync?: string;
}

export interface AuditLogItem {
  id: string;
  timestamp: string;
  user: string;
  action: string;
  module: string;
  details: string;
  severity: 'info' | 'warning' | 'critical';
}

export interface EscalationItem {
  id: string;
  date: string;
  category: 'Client Escalation' | 'Uninformed Leave' | 'Quality Defect' | 'Code of Conduct' | 'SLA Breach' | 'Other';
  severity: 'Minor' | 'Moderate' | 'Critical';
  title: string;
  description: string;
  status: 'Open' | 'Under Investigation' | 'Resolved' | 'Closed';
  loggedBy: string;
}

export interface EmployeePerformanceRecord {
  empId: string;
  monthYear: string; // YYYY-MM e.g. "2026-08"
  overallScore: number; // 0 to 100
  ratingBand: 'Outstanding' | 'Exceeds Expectations' | 'Meets Expectations' | 'Needs Improvement';
  // Attendance Report (Autofilled)
  attendancePct: number;
  presentDays: number;
  workingDays: number;
  lateArrivals: number;
  uninformedLeaves: number; // Leaves without information
  // Production Report
  tasksCompleted: number;
  targetTasks: number;
  productionSpeedIndex: number; // e.g., 112%
  onTimeDeliveryRate: number; // e.g. 98.5%
  // Quality Audit
  qualityScore: number; // e.g. 98.5%
  errorRatePct: number; // e.g. 0.5%
  qcAuditsPassed: number;
  // Code of Conduct
  codeOfConductScore: number; // 0 to 100
  complianceGrade: 'Exemplary' | 'Compliant' | 'Needs Caution' | 'Warning Issued';
  warningCount: number;
  // Escalations & Issues
  escalations: EscalationItem[];
  // Manager Comments
  managerComments: string;
  lastUpdated: string;
}

export interface PerformanceGoal {
  id: string;
  empId: string;
  empName: string;
  title: string;
  category: 'OKR' | 'KPI' | 'Skill';
  progress: number;
  targetDate: string;
  rating: 'Outstanding' | 'Exceeds Expectations' | 'Meets Expectations' | 'Needs Improvement';
  reviewer: string;
  status: 'In Progress' | 'Completed' | 'Under Review';
}

export interface HRRequest {
  id: string;
  empId: string;
  empName: string;
  department?: string;
  type: 'Salary Slip' | 'Document Request' | 'ID Replacement' | 'Asset & Hardware' | 'Expense Reimbursement' | 'Shift Swap' | 'General HR' | string;
  category?: string; // e.g., "Payslip - July 2026", "Experience Letter", "Lost ID Card", "Form 16", etc.
  priority?: 'Low' | 'Medium' | 'High' | 'Urgent';
  title: string;
  dateSubmitted: string;
  targetMonthYear?: string; // For salary slips/payroll requests e.g. "2026-07"
  documentType?: string; // For doc requests
  amount?: number; // For reimbursements
  status: 'Pending' | 'In Processing' | 'Approved' | 'Completed' | 'Rejected';
  approver?: string;
  comments?: string;
  resolutionNote?: string;
  attachmentName?: string;
}

export interface DocumentItem {
  id: string;
  title: string;
  category: 'Company Policy' | 'Offer Letter' | 'NDA' | 'Handbook' | 'Tax Form' | 'Employee Upload';
  empName?: string;
  uploadedDate: string;
  fileSize: string;
  format: 'PDF' | 'DOCX' | 'ZIP';
  verified: boolean;
}

export enum LifecycleStageEnum {
  ONBOARDING = 'Onboarding',
  PROBATION = 'Probation',
  CONFIRMATION = 'Confirmation',
  ACTIVE = 'Active',
  EXIT_INITIATED = 'Exit Initiated',
  CLEARANCE = 'Clearance',
  FNF_PENDING = 'F&F Pending',
  RELIEVED = 'Relieved',
}

export type LifecycleStage =
  | 'Onboarding'
  | 'Probation'
  | 'Confirmation'
  | 'Active'
  | 'Exit Initiated'
  | 'Clearance'
  | 'F&F Pending'
  | 'Relieved';

export type DocSubmissionStatus = 'Pending' | 'Submitted' | 'Verified';

export interface OnboardingDocs {
  idProof: DocSubmissionStatus;
  bankDetails: DocSubmissionStatus;
  offerLetter: DocSubmissionStatus;
  panAadhaar: DocSubmissionStatus;
  educationCert: DocSubmissionStatus;
}

export interface EmployeeOnboarding {
  empId: string;
  docs: OnboardingDocs;
  status: 'In Progress' | 'Completed' | 'Action Needed';
  notes?: string;
}

export interface AddressInfo {
  street?: string;
  city?: string;
  state?: string;
  pincode?: string;
}

export interface EmergencyContact {
  name?: string;
  relation?: string;
  phone?: string;
}

export interface EducationDetail {
  qualification?: string;
  institute?: string;
  passingYear?: string;
  grade?: string;
}

export interface PreviousEmployerDetail {
  companyName?: string;
  designation?: string;
  experienceYears?: string;
  lastCtc?: string;
  leavingReason?: string;
}

export interface ReferenceDetail {
  name?: string;
  designation?: string;
  company?: string;
  phone?: string;
}

export interface Employee {
  id: string;
  empCode?: string;
  name: string;
  gender?: string;
  department: string;
  designation: string;
  role?: string;
  manager?: string;
  joiningDate: string;
  probationPeriod?: number; // in months (e.g. 6)
  confirmationDate?: string; // auto calculated YYYY-MM-DD
  dob?: string;
  lifecycleStage?: LifecycleStage;
  status: 'active' | 'inactive';
  isArchived?: boolean;
  archivedAt?: string;
  employmentStatus?: 'Probation' | 'Confirmed' | 'Onboarded' | 'Notice Period' | 'Resigned' | 'Full & Final';
  location?: string;
  email?: string;
  personalEmail?: string;
  phone?: string;
  photoUrl?: string;
  nationality?: string;
  category?: 'General' | 'ST' | 'SC' | 'OBC' | 'EWS' | string;
  bloodGroup?: string;
  habitsSmoker?: string;
  medicalHistory?: string;
  totalExperience?: string;
  skills?: string;
  certifications?: string;
  education?: EducationDetail;
  previousEmployer?: PreviousEmployerDetail;
  referenceDetails?: ReferenceDetail;
  emergencyContact?: EmergencyContact;
  correspondenceAddress?: AddressInfo;
  permanentAddress?: AddressInfo;
  bankName?: string;
  bankAccount?: string;
  ifsc?: string;
  pan?: string;
  aadhaar?: string;
  uan?: string;
  pfOption?: '12_PERCENT' | 'FIXED_1800';
  ctc: string | number;
  resignationDate?: string;
  lastWorkingDay?: string;
  fnfDate?: string;
  fnfStatus?: 'Pending' | 'In Progress' | 'Settled';
  fnfNotes?: string;
  confirmationDaysTotal?: number;
  noticePeriodDays?: number;
  noticeCategoryNote?: string;
  childAllowance?: number;
  nonCompeteAllowance?: number;
  foodCoupons?: number;
  performanceBonus?: number;
  shiftAllowance?: number;
  shiftCode?: 'SC:001' | 'SC:002' | 'SC:003' | 'SC:004' | 'SC:005' | 'SC:FLX' | string;
  shiftTiming?: string;
  shiftType?: 'Morning' | 'General' | 'Noon' | 'Night' | 'Flexi Shift' | string;
  shiftHoursRequired?: number;
  reimbursements?: ReimbursementsData;
  documentStorageLinks?: DocumentStorageLink[];
  customDocumentSections?: CustomDocumentSection[];
}

export interface DocumentStorageLink {
  id: string;
  title: string;
  url: string;
  category?: string;
  description?: string;
  addedAt?: string;
}

export interface CustomDocumentSection {
  id: string;
  sectionTitle: string;
  description?: string;
  links: DocumentStorageLink[];
}

export type AttendanceStatus = 
  | 'P' 
  | 'A' 
  | 'SL' 
  | '0.5SL' 
  | 'CL' 
  | '0.5CL' 
  | 'EL' 
  | 'LOP' 
  | '0.5LOP' 
  | 'WFH' 
  | 'WO'
  | 'OFF' 
  | 'HOL' 
  | '';

export interface HalfDayAttendance {
  h1: AttendanceStatus;
  h2: AttendanceStatus;
}

export interface ReimbursementDetail {
  eligibility: number;
  billsSubmitted: number;
  amountPaid: number;
}

export interface ReimbursementsData {
  booksAndPeriodicals?: ReimbursementDetail;
  leaveTravelAllowance?: ReimbursementDetail;
  personalAssistant?: ReimbursementDetail;
  professionalAttire?: ReimbursementDetail;
  fuelReimbursement?: ReimbursementDetail;
  telephoneReimbursement?: ReimbursementDetail;
}

export interface EmployeeAttendance {
  days: Record<number, AttendanceStatus>;
  halfDays?: Record<number, HalfDayAttendance>;
  present: number;
  sl: number;
  cl: number;
  el: number;
  lop: number;
  wfh: number;
  off?: number;
  hol?: number;
  lopAmt: number;
  childAllowance?: number;
  nonCompeteAllowance?: number;
  foodCoupons?: number;
  performanceBonus?: number;
  shiftAllowance?: number;
  reimbursements?: ReimbursementsData;
}

// Key is `year-monthIndex` e.g. "2026-7"
export type MonthlyAttendanceMap = Record<string, Record<string, EmployeeAttendance>>;

export interface LeaveLedgerItem {
  elEarned: number;
  elUsed: number;
  elBal: number;
  clEarned: number;
  clUsed: number;
  clBal: number;
  slEarned: number;
  slUsed: number;
  slBal: number;
  eligibility: 'Eligible' | 'Not Eligible';
  totalPresent: number;
}

export interface LeaveRequestItem {
  id: string;
  empId: string;
  empName: string;
  department: string;
  leaveType: string;
  startDate: string; // YYYY-MM-DD
  endDate: string; // YYYY-MM-DD
  totalDays: number;
  reason: string;
  status: 'Pending' | 'Approved' | 'Rejected' | 'Approved with Overlap Warning';
  requestedAt: string;
  overlapDetected?: boolean;
  overlappingEmployees?: string[];
}

export interface WorkHistoryItem {
  companyName: string;
  designation: string;
  duration: string;
  lastCtc: string;
  leavingReason: string;
}

export interface EducationHistoryItem {
  qualification: string;
  institute: string;
  passingYear: string;
  grade: string;
}

export interface Candidate {
  id: string;
  name: string;
  gender?: string;
  dob?: string;
  designation?: string;
  role?: string;
  department?: string;
  source?: string;
  appliedDate?: string;
  email?: string;
  phone?: string;
  experience?: string | number;
  currentCTC?: string | number;
  expectedCTC?: string | number;
  status: 'Applied' | 'Screening' | 'Round 1' | 'Round 2' | 'HR Round' | 'Offer Sent' | 'Joined' | 'Rejected' | 'On Hold' | 'Archived';
  isArchived?: boolean;
  skills?: string;
  r1type?: string;
  r1date?: string;
  r1result?: string;
  r2type?: string;
  r2date?: string;
  r2result?: string;
  hrdate?: string;
  hrresult?: string;
  offerCTC?: string | number;
  offerDate?: string;
  joiningDate?: string;
  notes?: string;
  
  // Onboarding & Pipeline Details
  address?: AddressInfo;
  emergencyContact?: EmergencyContact;
  pan?: string;
  aadhaar?: string;
  uan?: string;
  bankName?: string;
  bankAccount?: string;
  ifsc?: string;
  workHistory?: WorkHistoryItem[];
  educationHistory?: EducationHistoryItem[];
}

export interface ComplianceRule {
  id: string;
  ruleType: 'PF' | 'ESI' | 'PT' | 'GRATUITY' | 'TDS_SLAB';
  state?: string;
  effectiveFrom: string;
  effectiveTo?: string;
  rate?: number;
  threshold?: number;
  calculationBasis?: string;
  version: number;
  source?: string;
}

export interface FnFSettlementRecord {
  id: string; // e.g. fnf-EMP101
  empId: string;
  empCode: string;
  empName: string;
  department: string;
  designation: string;
  joiningDate: string; // YYYY-MM-DD
  resignationDate: string; // YYYY-MM-DD
  lastWorkingDate: string; // YYYY-MM-DD
  
  // Notice Period parameters
  requiredNoticeDays: number; // e.g. 60
  servedNoticeDays: number; // e.g. 60 or 45
  unservedNoticeDays: number; // required - served
  noticeShortfallRatePerDay: number; // e.g. Gross / 30
  noticeShortfallDeduction: number; // unserved * rate
  noticePeriodCompleted: boolean;

  // Pending Earned Leave (EL)
  pendingElDays: number; // e.g. 12
  elDailyRateBasis: 'BASIC' | 'GROSS'; // default 'BASIC'
  elEncashmentAmount: number; // (Basic / 26) * pendingElDays

  // Worked Days in Final Month
  finalMonthWorkedDays: number; // e.g. 12 days in current month
  finalMonthTotalDays: number; // e.g. 30
  grossSalaryMonthly: number;
  basicSalaryMonthly: number;
  workedDaysSalary: number; // (Gross / 30) * finalMonthWorkedDays

  // Gratuity & Benefits
  completedYearsOfService: number;
  tenureText?: string;
  gratuityEligible: boolean;
  gratuityAmount: number; // (15 / 26) * Basic * completedYears

  // Other Earnings / Additions
  pendingBonus: number;
  reimbursements: number;
  otherAdditions: number;
  otherAdditionsRemark?: string;

  // Other Deductions
  loanOutstanding: number;
  assetDamageDeduction: number;
  statutoryDeductions: number; // PF + ESI + PT + TDS
  otherDeductions: number;
  otherDeductionsRemark?: string;

  // Net Calculation
  totalAdditions: number;
  totalDeductions: number;
  netSettlementAmount: number; // totalAdditions - totalDeductions
  isPositivePayable: boolean; // netSettlementAmount >= 0

  // Status & Metadata
  status: 'Draft' | 'In Review' | 'Approved' | 'Paid & Settled' | 'Recovered' | 'Archived';
  remarks?: string;
  updatedAt: string;
  settledDate?: string;
  paymentMode?: 'Bank Transfer' | 'Cheque' | 'Demand Draft' | 'Pending Recovery';
  paymentReference?: string;
}

export interface SalaryRules {
  basicPct: number;
  hraPct: number;
  daPct: number;
  specialPct: number;
  pfPct: number;
  pfOption?: '12_PERCENT' | 'FIXED_1800';
  esiPct: number;
  esiLimit: number;
  pt: number;
  elThreshold: number;
  elAccrualDays: number;
  slPerYear: number;
  clPerYear: number;
  leaveAccrualDays: number;
  sat2off: boolean;
  sat4off: boolean;
  lopDeduct: boolean;
  confirmationDaysRequired?: number; // Manual org policy e.g. 180 or 160 days
  noticePeriodDays?: number; // Manual org policy e.g. 60 or 90 days
  gratuityPercent?: number; // e.g. 4.81%
  gratuityEligibleTenureYears?: number; // e.g. 5
  configurableDayBasis?: 26 | 30 | 31;
  complianceRules?: ComplianceRule[];
}

export interface SlipConfig {
  headerColor: string;
  accentColor: string;
  tagline: string;
  footerNote: string;
  showReimb: boolean;
  showLogo: boolean;
  reimbItems: string[];
}

export interface CustomHoliday {
  name: string;
  date: string; // YYYY-MM-DD
}

export interface EmpCodeConfig {
  prefix: string;
  separator: string;
  nextNumber: number;
  digits: number;
}

export interface CompanyInfo {
  name: string;
  email: string;
  phone: string;
  gst: string;
  location: string;
  website: string;
  address: string;
  logoUrl?: string;
  primaryColor?: string;
  accentColor?: string;
  empCodeConfig?: EmpCodeConfig;
}

export interface CalculatedSalary {
  gross: number;
  ge: number; // Gross earned
  bM: number; // Basic Master
  hM: number; // HRA Master
  dM: number; // DA Master
  sM: number; // Special Master
  conM: number; // Conveyance Master
  childM: number; // Child Education Master
  ncM: number; // Non Compete Master
  fcM: number; // Food Coupons Master
  pbM: number; // Performance Bonus Master
  saM: number; // Shift Allowance Master

  bA: number; // Basic Actual
  hA: number; // HRA Actual
  dA: number; // DA Actual
  sA: number; // Special Actual
  conA: number; // Conveyance Actual
  childA: number; // Child Edu Actual
  ncA: number; // Non Compete Actual
  fcA: number; // Food Coupons Actual
  pbA: number; // Performance Bonus Actual
  saA: number; // Shift Allowance Actual

  pf: number;
  esi: number;
  pt: number;
  lopAmt: number;
  td: number; // Total Deduction
  net: number; // Net Pay
  present: number;
  lop: number;
  wd: number; // Working Days

  prevArrearDays?: number;
  prevAdjDays?: number;
  newJoineeArrearDays?: number;
  reimbursements?: ReimbursementsData;
  totalReimbPaid?: number;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: string;
}
