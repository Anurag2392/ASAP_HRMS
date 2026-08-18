import { Employee, LeaveLedgerItem, SalaryRules, SlipConfig, CustomHoliday, CompanyInfo, Candidate, DepartmentItem, DesignationItem, BranchItem } from '../types';

export const SEED_DEPARTMENT_ITEMS: DepartmentItem[] = [
  { id: 'dept_1', name: 'Production', code: 'DEP-PRD', headName: 'Anurag Dubey', headEmail: 'anurag.dubey@way2class.com', budget: 1200000, description: 'Book publishing & composition workflows' },
  { id: 'dept_2', name: 'Editorial', code: 'DEP-EDT', headName: 'Gopal Banerjee', headEmail: 'gopal.banerjee@way2class.com', budget: 900000, description: 'Copyediting, proofreading, and XML ePub formatting' },
  { id: 'dept_3', name: 'Management', code: 'DEP-MGT', headName: 'Jaiveer Poonia', headEmail: 'jaiveer@way2class.com', budget: 1500000, description: 'Executive leadership, project leads, and strategy' },
  { id: 'dept_4', name: 'HR', code: 'DEP-HRM', headName: 'Sunita Sinha', headEmail: 'sunita.sinha@way2class.com', budget: 500000, description: 'Personnel management, talent acquisition & payroll' },
  { id: 'dept_5', name: 'IT', code: 'DEP-IT', headName: 'Astik Sheoran', headEmail: 'astik.sheoran@way2class.com', budget: 800000, description: 'Software development, cloud infrastructure & IT security' },
  { id: 'dept_6', name: 'Accounts', code: 'DEP-ACC', headName: 'Sunita Sinha', headEmail: 'accounts@way2class.com', budget: 400000, description: 'Financial auditing, tax compliance & billing' }
];

export const SEED_DESIGNATION_ITEMS: DesignationItem[] = [
  { id: 'desg_1', title: 'Project Manager', department: 'Management', level: 'L4', minCtc: 50000, maxCtc: 90000, description: 'Project lead and delivery management' },
  { id: 'desg_2', title: 'InDesign Compositor', department: 'Production', level: 'L2', minCtc: 22000, maxCtc: 35000, description: 'InDesign typesetting & page layout' },
  { id: 'desg_3', title: 'Sr. InDesign Compositor', department: 'Production', level: 'L3', minCtc: 35000, maxCtc: 50000, description: 'Complex composition & junior mentoring' },
  { id: 'desg_4', title: 'InDesign QC', department: 'Production', level: 'L3', minCtc: 28000, maxCtc: 45000, description: 'Quality audit of compositor output' },
  { id: 'desg_5', title: 'Copy Editor', department: 'Editorial', level: 'L2', minCtc: 25000, maxCtc: 38000, description: 'Grammar and editorial proofing' },
  { id: 'desg_6', title: 'Sr. HR Manager', department: 'HR', level: 'L4', minCtc: 55000, maxCtc: 95000, description: 'HR policy and personnel operations head' },
  { id: 'desg_7', title: 'Full Stack Developer', department: 'IT', level: 'L3', minCtc: 45000, maxCtc: 85000, description: 'React, Node, and database architecture' }
];

export const SEED_BRANCH_ITEMS: BranchItem[] = [
  {
    id: 'br_1',
    name: 'Dehradun Corporate Hub',
    city: 'Dehradun',
    state: 'Uttarakhand',
    address: 'Rajpur Road, Near Clock Tower',
    phone: '+91 81260 92162',
    isHeadquarters: true,
    workDaysPerWeek: 6,
    startTime: '09:30',
    endTime: '18:30'
  },
  {
    id: 'br_2',
    name: 'Delhi NCR Editorial Office',
    city: 'Noida',
    state: 'Uttar Pradesh',
    address: 'Sector 62, Innovation Tower',
    phone: '+91 93505 19736',
    isHeadquarters: false,
    workDaysPerWeek: 5,
    startTime: '09:00',
    endTime: '18:00'
  },
  {
    id: 'br_3',
    name: 'Remote Distributed Center',
    city: 'Remote / Virtual',
    state: 'India',
    address: 'Virtual Remote Operations',
    phone: '+91 81260 92162',
    isHeadquarters: false,
    workDaysPerWeek: 6,
    startTime: '09:30',
    endTime: '18:30'
  }
];

export const SEED_EMPLOYEES: Employee[] = [
  { id: "W2C-060", name: "Anurag Dubey", gender: "Male", department: "Management", designation: "Project Manager", role: "Project Manager", manager: "Jaiveer Poonia", joiningDate: "2025-02-24", dob: "1990-08-14", status: "active", employmentStatus: "Confirmed", location: "Dehradun/Remote", email: "anurag.dubey@way2class.com", phone: "8126092162", bankName: "HDFC Bank", bankAccount: "50100234123", ifsc: "HDFC0001234", pan: "ABCDE1234F", uan: "100987654321", ctc: 55000 }
];

export const SEED_LEDGER: Record<string, LeaveLedgerItem> = {
  "W2C-060": { elEarned: 21, elUsed: 0, elBal: 21, clEarned: 6, clUsed: 1, clBal: 5, slEarned: 6, slUsed: 1, slBal: 5, eligibility: "Eligible", totalPresent: 421 }
};

// Rich Dummy Test Dataset for Instant Testing & Demonstrations
export const SAMPLE_DUMMY_EMPLOYEES: Employee[] = [
  {
    id: "W2C-060",
    empCode: "W2C-060",
    name: "Anurag Dubey",
    gender: "Male",
    department: "Management",
    designation: "Project Manager",
    role: "Project Manager",
    manager: "Jaiveer Poonia",
    joiningDate: "2024-02-15",
    dob: "1990-08-14",
    status: "active",
    employmentStatus: "Confirmed",
    location: "Dehradun/Remote",
    email: "anurag.dubey@way2class.com",
    personalEmail: "anurag.dubey90@gmail.com",
    phone: "8126092162",
    bankName: "HDFC Bank",
    bankAccount: "50100234123",
    ifsc: "HDFC0001234",
    pan: "ABCDE1234F",
    aadhaar: "4532-8921-7643",
    uan: "100987654321",
    ctc: 660000,
    skills: "Agile, Project Delivery, Client Management, InDesign Workflows",
    certifications: "PMP Certified, Scrum Master",
    totalExperience: "8 Years 4 Months",
    bloodGroup: "O+",
    category: "General",
    correspondenceAddress: { street: "12/B Rajpur Road", city: "Dehradun", state: "Uttarakhand", pincode: "248001" },
    permanentAddress: { street: "12/B Rajpur Road", city: "Dehradun", state: "Uttarakhand", pincode: "248001" },
    emergencyContact: { name: "Renu Dubey", relation: "Spouse", phone: "8126092163" },
    education: { qualification: "B.Tech in CS", institute: "Dehradun Institute of Tech", passingYear: "2012", grade: "First Class" }
  },
  {
    id: "W2C-061",
    empCode: "W2C-061",
    name: "Rohan Sharma",
    gender: "Male",
    department: "Production",
    designation: "Sr. InDesign Compositor",
    role: "Senior Book Compositor",
    manager: "Anurag Dubey",
    joiningDate: "2024-06-01",
    dob: "1994-05-18",
    status: "active",
    employmentStatus: "Confirmed",
    location: "Noida/Office",
    email: "rohan.sharma@way2class.com",
    personalEmail: "rohan.sharma94@gmail.com",
    phone: "9876543210",
    bankName: "State Bank of India",
    bankAccount: "30291827364",
    ifsc: "SBIN0004521",
    pan: "ABCPS1234D",
    aadhaar: "5412-8921-3049",
    uan: "100876543210",
    ctc: 420000,
    skills: "Adobe InDesign, XML Workflows, MathML, Typesetting",
    certifications: "Adobe Certified Expert (InDesign)",
    totalExperience: "5 Years",
    bloodGroup: "B+",
    category: "General",
    correspondenceAddress: { street: "Flat 402, Lotus Greens", city: "Noida", state: "Uttar Pradesh", pincode: "201301" },
    permanentAddress: { street: "Flat 402, Lotus Greens", city: "Noida", state: "Uttar Pradesh", pincode: "201301" },
    emergencyContact: { name: "Sunita Sharma", relation: "Mother", phone: "9876543211" },
    education: { qualification: "B.A. in Graphic Design", institute: "Delhi University", passingYear: "2016", grade: "7.8 CGPA" }
  },
  {
    id: "W2C-062",
    empCode: "W2C-062",
    name: "Priya Mukherjee",
    gender: "Female",
    department: "Editorial",
    designation: "Copy Editor",
    role: "Senior Copyeditor & Proofreader",
    manager: "Gopal Banerjee",
    joiningDate: "2024-09-10",
    dob: "1996-11-22",
    status: "active",
    employmentStatus: "Confirmed",
    location: "Dehradun/Remote",
    email: "priya.mukherjee@way2class.com",
    personalEmail: "priya.mukh96@gmail.com",
    phone: "9812345678",
    bankName: "ICICI Bank",
    bankAccount: "002301549872",
    ifsc: "ICIC0000023",
    pan: "BPMPS9876E",
    aadhaar: "7821-4321-9876",
    uan: "100912345678",
    ctc: 360000,
    skills: "Copyediting, Proofreading, CMOS 17th, APA 7th Edition",
    certifications: "CIEP Certified Proofreader",
    totalExperience: "3.5 Years",
    bloodGroup: "A+",
    category: "General",
    correspondenceAddress: { street: "House 14, Rajpur Road", city: "Dehradun", state: "Uttarakhand", pincode: "248001" },
    permanentAddress: { street: "House 14, Rajpur Road", city: "Dehradun", state: "Uttarakhand", pincode: "248001" },
    emergencyContact: { name: "Debashis Mukherjee", relation: "Father", phone: "9812345670" },
    education: { qualification: "M.A. in English Literature", institute: "Jadavpur University", passingYear: "2018", grade: "First Class" }
  },
  {
    id: "W2C-063",
    empCode: "W2C-063",
    name: "Astik Sheoran",
    gender: "Male",
    department: "IT",
    designation: "Full Stack Developer",
    role: "Core Platform Architect",
    manager: "Jaiveer Poonia",
    joiningDate: "2024-01-08",
    dob: "1992-03-25",
    status: "active",
    employmentStatus: "Confirmed",
    location: "Remote",
    email: "astik.sheoran@way2class.com",
    personalEmail: "astik.tech@gmail.com",
    phone: "9899001122",
    bankName: "Axis Bank",
    bankAccount: "912010045678",
    ifsc: "UTIB0000120",
    pan: "ASTPS4567K",
    aadhaar: "9012-3456-7890",
    uan: "100789012345",
    ctc: 720000,
    skills: "React, TypeScript, Node.js, Cloud Firestore, Tailwind CSS",
    certifications: "AWS Certified Solutions Architect",
    totalExperience: "6 Years",
    bloodGroup: "O+",
    category: "General",
    correspondenceAddress: { street: "Tech Park Residences, Sector 48", city: "Gurugram", state: "Haryana", pincode: "122018" },
    permanentAddress: { street: "Tech Park Residences, Sector 48", city: "Gurugram", state: "Haryana", pincode: "122018" },
    emergencyContact: { name: "Sunita Sheoran", relation: "Mother", phone: "9899001120" },
    education: { qualification: "B.Tech in IT", institute: "NIT Kurukshetra", passingYear: "2014", grade: "8.6 CGPA" }
  }
];

export const SAMPLE_DUMMY_LEDGER: Record<string, LeaveLedgerItem> = {
  "W2C-060": { elEarned: 18, elUsed: 2, elBal: 16, clEarned: 6, clUsed: 1, clBal: 5, slEarned: 6, slUsed: 1, slBal: 5, eligibility: "Eligible", totalPresent: 380 },
  "W2C-061": { elEarned: 12, elUsed: 1, elBal: 11, clEarned: 6, clUsed: 2, clBal: 4, slEarned: 6, slUsed: 0, slBal: 6, eligibility: "Eligible", totalPresent: 240 },
  "W2C-062": { elEarned: 8, elUsed: 0, elBal: 8, clEarned: 6, clUsed: 1, clBal: 5, slEarned: 6, slUsed: 1, slBal: 5, eligibility: "Eligible", totalPresent: 160 },
  "W2C-063": { elEarned: 20, elUsed: 3, elBal: 17, clEarned: 6, clUsed: 0, clBal: 6, slEarned: 6, slUsed: 2, slBal: 4, eligibility: "Eligible", totalPresent: 410 }
};

export const SAMPLE_DUMMY_CANDIDATES: Candidate[] = [
  {
    id: "CND-1001",
    name: "Vikram Malhotra",
    gender: "Male",
    department: "Production",
    designation: "InDesign QC",
    status: "Screening",
    expectedCTC: 35000,
    offerCTC: 32000,
    email: "vikram.malhotra@testmail.com",
    phone: "9823019283",
    skills: "InDesign Quality Check, XML Validation, Pre-flighting",
    appliedDate: "2026-08-10",
    r1date: "2026-08-20",
    address: { street: "Model Town", city: "Dehradun", state: "Uttarakhand", pincode: "248001" },
    workHistory: [{ companyName: "Macmillan India", designation: "QC Executive", duration: "2 Years", lastCtc: "₹2,80,000", leavingReason: "Growth" }]
  },
  {
    id: "CND-1002",
    name: "Kavita Rao",
    gender: "Female",
    department: "Editorial",
    designation: "Lead - Copy Editor",
    status: "Round 1",
    expectedCTC: 50000,
    offerCTC: 48000,
    email: "kavita.rao@testmail.com",
    phone: "9871029384",
    skills: "Academic Copyediting, STM Journals, LaTeX Editing",
    appliedDate: "2026-08-12",
    r1date: "2026-08-22",
    address: { street: "Indirapuram", city: "Ghaziabad", state: "Uttar Pradesh", pincode: "201014" }
  }
];

export const DEFAULT_RULES: SalaryRules = {
  basicPct: 30,
  hraPct: 40,
  daPct: 5.5,
  specialPct: 24.5,
  pfPct: 12,
  pfOption: '12_PERCENT',
  esiPct: 0.75,
  esiLimit: 21000,
  pt: 200,
  elThreshold: 180,
  elAccrualDays: 20,
  slPerYear: 6,
  clPerYear: 6,
  leaveAccrualDays: 15,
  sat2off: true,
  sat4off: true,
  lopDeduct: true,
  confirmationDaysRequired: 180,
  noticePeriodDays: 60,
};

export const DEFAULT_SLIP_CONFIG: SlipConfig = {
  headerColor: '#1B3A6B',
  accentColor: '#C9A84C',
  tagline: 'Book Composition & DTP Services',
  footerNote: 'Reimbursement Payment will be done 05th of the subsequent month.',
  showReimb: true,
  showLogo: true,
  reimbItems: [
    'BOOKS & PERIODICALS REIMBURSEMENT',
    'LEAVE TRAVEL ALLOWANCE',
    'PERSONAL ASSISTANT ALLOWANCES',
    'PROFESSIONAL ATTIRE ALLOWANCES',
    'FUEL REIMBURSEMENT',
    'TELEPHONE REIMBURSEMENT',
  ],
};

export const DEFAULT_CUSTOM_HOLIDAYS: CustomHoliday[] = [
  { name: 'Republic Day', date: '2026-01-26' },
  { name: 'Holi', date: '2026-03-04' },
  { name: 'Eid-ul-Fitr', date: '2026-03-21' },
  { name: 'Independence Day', date: '2026-08-15' },
  { name: 'Janmashtami', date: '2026-09-04' },
  { name: 'Gandhi Jayanti', date: '2026-10-02' },
  { name: 'Dussehra', date: '2026-10-20' },
  { name: 'Deepavali', date: '2026-11-08' },
  { name: 'Bhai Dooj', date: '2026-11-11' },
  { name: 'Christmas', date: '2026-12-25' },
];

export const DEFAULT_COMPANY: CompanyInfo = {
  name: "ASAP HRMS",
  email: "hr@asaplearning.in",
  phone: "+91 81260 92162",
  gst: "05AAACW1234F1Z1",
  location: "Pondicherry / Dehradun",
  website: "https://www.asaplearning.in",
  address: "100 feet road, ECR road, Pakkamudiyanpet, Pondicherry - 605008",
  logoUrl: "/src/assets/images/asap_learning_logo_1785933324081.jpg",
  primaryColor: "#0f2b5c",
  accentColor: "#2563eb",
  empCodeConfig: {
    prefix: "W2C",
    separator: "-",
    nextNumber: 162,
    digits: 3,
  },
};

export const SEED_CANDIDATES: Candidate[] = [];

export const DEPARTMENTS = [
  "Production",
  "Editorial",
  "Management",
  "HR",
  "IT",
  "Accounts",
  "Admin",
  "Sales",
];

export const DESIGNATIONS = [
  "Associate",
  "Executive",
  "Senior",
  "Team Lead",
  "Manager",
  "Sr. Manager",
  "Project Manager",
  "Deputy Manager",
  "Founder",
  "Co-Founder",
  "InDesign Compositor",
  "Sr. InDesign Compositor",
  "InDesign QC",
  "XML ePub",
  "Copy Editor",
  "Sr. Copy Editor",
  "Lead - Copy Editor",
  "Sr. HR Manager",
  "HR Executive",
  "Full Stack Developer",
  "Deputy General Manager",
  "Accounts Manager",
  "Admin Executive",
];

export const MONTHS = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December"
];
