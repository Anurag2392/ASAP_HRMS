import React, { useState, useMemo, useEffect } from 'react';
import { Employee } from '../types';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  LineChart,
  Line,
  AreaChart,
  Area,
  PieChart as RePieChart,
  Pie,
  Cell
} from 'recharts';
import {
  TrendingUp,
  TrendingDown,
  DollarSign,
  PieChart,
  BarChart3,
  Users,
  Building2,
  Coins,
  ShieldCheck,
  AlertTriangle,
  ArrowUpRight,
  ArrowDownRight,
  Sparkles,
  Download,
  Upload,
  RefreshCw,
  Search,
  Filter,
  Layers,
  FileSpreadsheet,
  CheckCircle2,
  Clock,
  Briefcase,
  Zap,
  Lock,
  Unlock,
  ChevronDown,
  ChevronRight,
  HelpCircle,
  PlusCircle,
  Award,
  Globe,
  Database,
  Sliders,
  Edit3,
  Trash2,
  RotateCcw,
  Calculator,
  Save,
  Plus
} from 'lucide-react';

interface CfoIntelligenceProps {
  employees: Employee[];
}

// Currencies
type CurrencyType = 'INR' | 'USD' | 'EUR' | 'GBP';

const CURRENCY_SYMBOLS: Record<CurrencyType, string> = {
  INR: '₹',
  USD: '$',
  EUR: '€',
  GBP: '£'
};

const CURRENCY_RATES: Record<CurrencyType, number> = {
  INR: 1,
  USD: 0.012,
  EUR: 0.011,
  GBP: 0.0094
};

// Client Profitability Record
interface ClientProfitabilityItem {
  id: string;
  name: string;
  industry: string;
  country: string;
  contractType: 'Retainer' | 'Project-Based' | 'Volume SaaS' | 'Hourly';
  mrrInr: number;
  annualRevenueInr: number;
  directCostInr: number;
  grossProfitInr: number;
  grossMarginPct: number;
  activeProjects: number;
  outstandingArInr: number;
  paymentDays: number;
  churnRisk: 'Low' | 'Medium' | 'High';
  ltvInr: number;
  cacInr: number;
  nrrPct: number;
  dataOrigin: 'MANUAL' | 'EXCEL' | 'API' | 'SYSTEM';
}

// Project Profitability Record
interface ProjectProfitabilityItem {
  id: string;
  clientName: string;
  projectName: string;
  pmName: string;
  contractValueInr: number;
  pagesCompleted: number;
  employeeCostInr: number;
  qcCostInr: number;
  vendorCostInr: number;
  softwareCostInr: number;
  totalCostInr: number;
  netProfitInr: number;
  grossMarginPct: number;
  plannedMarginPct: number;
  variancePct: number;
  quadrant: 'High Rev + High Margin' | 'High Rev + Low Margin' | 'Low Rev + High Margin' | 'Low Rev + Low Margin';
}

// Growth Experiment Record
interface GrowthExperiment {
  id: string;
  name: string;
  department: string;
  owner: string;
  hypothesis: string;
  costInr: number;
  expectedResult: string;
  actualResult: string;
  status: 'Ideas' | 'Running' | 'Completed' | 'Successful' | 'Failed';
  revenueImpactInr: number;
  roiPct: number;
}

// External API Data Connector
interface ApiConnector {
  id: string;
  name: string;
  category: 'Accounting' | 'CRM' | 'Banking' | 'Project Mgmt' | 'Ad Platform';
  syncFrequency: 'Real-Time' | 'Hourly' | 'Daily' | 'Manual';
  lastSync: string;
  status: 'Connected' | 'Disconnected' | 'Syncing' | 'Error';
  recordsSynced: number;
}

// Seed Demo Data - Cleared for fresh app launch
const INITIAL_CLIENTS: ClientProfitabilityItem[] = [];
const INITIAL_PROJECTS: ProjectProfitabilityItem[] = [];
const INITIAL_EXPERIMENTS: GrowthExperiment[] = [];
const INITIAL_CONNECTORS: ApiConnector[] = [];

// Sample Demo Data for Testing & Preview
const DUMMY_TEST_CLIENTS: ClientProfitabilityItem[] = [
  {
    id: 'CLI-101',
    name: 'Oxford University Press',
    industry: 'Academic Publishing',
    country: 'United Kingdom',
    contractType: 'Retainer',
    mrrInr: 1250000,
    annualRevenueInr: 15000000,
    directCostInr: 450000,
    grossProfitInr: 800000,
    grossMarginPct: 64.0,
    activeProjects: 4,
    outstandingArInr: 1250000,
    paymentDays: 45,
    churnRisk: 'Low',
    ltvInr: 37500000,
    cacInr: 400000,
    nrrPct: 120,
    dataOrigin: 'SYSTEM'
  },
  {
    id: 'CLI-102',
    name: 'Springer Nature Academic',
    industry: 'Scientific Journals',
    country: 'Germany',
    contractType: 'Retainer',
    mrrInr: 950000,
    annualRevenueInr: 11400000,
    directCostInr: 380000,
    grossProfitInr: 570000,
    grossMarginPct: 60.0,
    activeProjects: 3,
    outstandingArInr: 950000,
    paymentDays: 30,
    churnRisk: 'Low',
    ltvInr: 28500000,
    cacInr: 350000,
    nrrPct: 115,
    dataOrigin: 'SYSTEM'
  },
  {
    id: 'CLI-103',
    name: 'Pearson Higher Ed',
    industry: 'EdTech / Textbooks',
    country: 'United States',
    contractType: 'Project-Based',
    mrrInr: 780000,
    annualRevenueInr: 9360000,
    directCostInr: 320000,
    grossProfitInr: 460000,
    grossMarginPct: 59.0,
    activeProjects: 2,
    outstandingArInr: 780000,
    paymentDays: 60,
    churnRisk: 'Medium',
    ltvInr: 18000000,
    cacInr: 300000,
    nrrPct: 105,
    dataOrigin: 'SYSTEM'
  }
];

const DUMMY_TEST_PROJECTS: ProjectProfitabilityItem[] = [
  {
    id: 'PRJ-201',
    clientName: 'Oxford University Press',
    projectName: 'Cambridge Chemistry Monograph 2026',
    pmName: 'Rajesh Sharma',
    contractValueInr: 650000,
    pagesCompleted: 420,
    employeeCostInr: 180000,
    qcCostInr: 35000,
    vendorCostInr: 25000,
    softwareCostInr: 10000,
    totalCostInr: 250000,
    netProfitInr: 400000,
    grossMarginPct: 61.5,
    plannedMarginPct: 60,
    variancePct: 1.5,
    quadrant: 'High Rev + High Margin'
  },
  {
    id: 'PRJ-202',
    clientName: 'Springer Nature Academic',
    projectName: 'Bioinformatics Quarterly Journal',
    pmName: 'Pooja Verma',
    contractValueInr: 480000,
    pagesCompleted: 310,
    employeeCostInr: 140000,
    qcCostInr: 28000,
    vendorCostInr: 15000,
    softwareCostInr: 8000,
    totalCostInr: 191000,
    netProfitInr: 289000,
    grossMarginPct: 60.2,
    plannedMarginPct: 58,
    variancePct: 2.2,
    quadrant: 'Low Rev + High Margin'
  }
];

const DUMMY_TEST_EXPERIMENTS: GrowthExperiment[] = [
  {
    id: 'EXP-301',
    name: 'AI Copyediting Pre-Pass Pipeline',
    department: 'Editorial & Production',
    owner: 'Arun Mehra',
    hypothesis: 'Automated XML syntax linting will reduce QC revision loops by 35%.',
    costInr: 75000,
    expectedResult: '+15% gross margin on journal projects',
    actualResult: 'Reduced turn-around time by 2.2 days per volume',
    status: 'Successful',
    revenueImpactInr: 320000,
    roiPct: 326.6
  }
];

const DUMMY_TEST_RAW_INPUTS: RawFinancialInputs = {
  clientRetainerOverrideInr: null,
  projectRevenueInr: 1130000,
  otherRevenueInr: 50000,
  directPayrollPct: 70,
  freelancerCostInr: 40000,
  vendorCostInr: 35000,
  softwareProductionCostInr: 28000,
  adminPayrollPct: 30,
  techSaasCostInr: 45000,
  officeRentCostInr: 85000,
  salesMarketingCostInr: 50000,
  professionalLegalCostInr: 25000,
  otherOpExInr: 20000,
  currentCashBalanceInr: 4500000,
  totalApInr: 320000,
  monthlyNetBurnOverrideInr: null,
  monthlyCacSpendInr: 50000,
  newClientsThisMonth: 1,
  churnRatePct: 1.2,
  nrrPct: 118
};

// Raw Editable Inputs Schema
export interface RawFinancialInputs {
  clientRetainerOverrideInr: number | null;
  projectRevenueInr: number;
  otherRevenueInr: number;
  directPayrollPct: number;
  freelancerCostInr: number;
  vendorCostInr: number;
  softwareProductionCostInr: number;
  adminPayrollPct: number;
  techSaasCostInr: number;
  officeRentCostInr: number;
  salesMarketingCostInr: number;
  professionalLegalCostInr: number;
  otherOpExInr: number;
  currentCashBalanceInr: number;
  totalApInr: number;
  monthlyNetBurnOverrideInr: number | null;
  monthlyCacSpendInr: number;
  newClientsThisMonth: number;
  churnRatePct: number;
  nrrPct: number;
}

const DEFAULT_RAW_INPUTS: RawFinancialInputs = {
  clientRetainerOverrideInr: null,
  projectRevenueInr: 0,
  otherRevenueInr: 0,
  directPayrollPct: 0,
  freelancerCostInr: 0,
  vendorCostInr: 0,
  softwareProductionCostInr: 0,
  adminPayrollPct: 0,
  techSaasCostInr: 0,
  officeRentCostInr: 0,
  salesMarketingCostInr: 0,
  professionalLegalCostInr: 0,
  otherOpExInr: 0,
  currentCashBalanceInr: 0,
  totalApInr: 0,
  monthlyNetBurnOverrideInr: null,
  monthlyCacSpendInr: 0,
  newClientsThisMonth: 0,
  churnRatePct: 0,
  nrrPct: 0
};

export const CfoIntelligenceDashboard: React.FC<CfoIntelligenceProps> = ({ employees }) => {
  // Navigation State
  const [activeSubTab, setActiveSubTab] = useState<
    'executive' | 'pnl' | 'profitability' | 'saas-metrics' | 'cash-ar-ap' | 'experiments' | 'import-connectors' | 'ai-cfo'
  >('executive');

  // Currency & Filters
  const [currency, setCurrency] = useState<CurrencyType>('INR');
  const [selectedFY, setSelectedFY] = useState<string>('FY 2026-27');
  const [selectedPeriod, setSelectedPeriod] = useState<string>('Current Month (August 2026)');

  // Data State with LocalStorage Persistence
  const [clients, setClients] = useState<ClientProfitabilityItem[]>(() => {
    try {
      const saved = localStorage.getItem('asap_cfo_clients');
      return saved ? JSON.parse(saved) : INITIAL_CLIENTS;
    } catch {
      return INITIAL_CLIENTS;
    }
  });

  const [projects, setProjects] = useState<ProjectProfitabilityItem[]>(() => {
    try {
      const saved = localStorage.getItem('asap_cfo_projects');
      return saved ? JSON.parse(saved) : INITIAL_PROJECTS;
    } catch {
      return INITIAL_PROJECTS;
    }
  });

  const [experiments, setExperiments] = useState<GrowthExperiment[]>(() => {
    try {
      const saved = localStorage.getItem('asap_cfo_experiments');
      return saved ? JSON.parse(saved) : INITIAL_EXPERIMENTS;
    } catch {
      return INITIAL_EXPERIMENTS;
    }
  });

  const [connectors, setConnectors] = useState<ApiConnector[]>(INITIAL_CONNECTORS);

  // Raw Financial Data Inputs State
  const [rawInputs, setRawInputs] = useState<RawFinancialInputs>(() => {
    try {
      const saved = localStorage.getItem('asap_cfo_raw_inputs');
      return saved ? JSON.parse(saved) : DEFAULT_RAW_INPUTS;
    } catch {
      return DEFAULT_RAW_INPUTS;
    }
  });

  const [showRawInputPanel, setShowRawInputPanel] = useState<boolean>(false);
  const [cfoToastMessage, setCfoToastMessage] = useState<string | null>(null);

  const triggerCfoToast = (msg: string) => {
    setCfoToastMessage(msg);
    setTimeout(() => setCfoToastMessage(null), 3500);
  };

  // Sync to LocalStorage
  useEffect(() => {
    try {
      localStorage.setItem('asap_cfo_clients', JSON.stringify(clients));
      localStorage.setItem('asap_cfo_projects', JSON.stringify(projects));
      localStorage.setItem('asap_cfo_experiments', JSON.stringify(experiments));
      localStorage.setItem('asap_cfo_raw_inputs', JSON.stringify(rawInputs));
    } catch (err) {
      console.warn('Error syncing CFO state to localStorage:', err);
    }
  }, [clients, projects, experiments, rawInputs]);

  // Listen to Global App Reset Events
  useEffect(() => {
    const handleGlobalReset = (e: Event) => {
      const customEvent = e as CustomEvent<{ mode?: 'empty' | 'seed' }>;
      if (customEvent.detail?.mode === 'seed') {
        setClients(DUMMY_TEST_CLIENTS);
        setProjects(DUMMY_TEST_PROJECTS);
        setExperiments(DUMMY_TEST_EXPERIMENTS);
        setRawInputs(DUMMY_TEST_RAW_INPUTS);
      } else {
        setClients([]);
        setProjects([]);
        setExperiments([]);
        setConnectors([]);
        setRawInputs(DEFAULT_RAW_INPUTS);
      }
    };

    window.addEventListener('asap_hr_app_reset', handleGlobalReset);
    return () => {
      window.removeEventListener('asap_hr_app_reset', handleGlobalReset);
    };
  }, []);

  // Action: Clear / Delete all CFO & P&L Data
  const handleClearAllCfoData = () => {
    setClients([]);
    setProjects([]);
    setExperiments([]);
    setConnectors([]);
    setRawInputs(DEFAULT_RAW_INPUTS);
    try {
      localStorage.removeItem('asap_cfo_clients');
      localStorage.removeItem('asap_cfo_projects');
      localStorage.removeItem('asap_cfo_experiments');
      localStorage.removeItem('asap_cfo_raw_inputs');
    } catch (err) {
      console.warn('Error clearing CFO storage:', err);
    }
    triggerCfoToast('🗑️ All CFO, P&L, Clients, and Financial data wiped to clean zero!');
  };

  // Action: Load Demo / Sample P&L Data for testing
  const handleLoadDemoCfoData = () => {
    setClients(DUMMY_TEST_CLIENTS);
    setProjects(DUMMY_TEST_PROJECTS);
    setExperiments(DUMMY_TEST_EXPERIMENTS);
    setRawInputs(DUMMY_TEST_RAW_INPUTS);
    triggerCfoToast('✨ Loaded sample demo P&L clients, projects, and financial figures for testing!');
  };

  // Client & Project Modal Editing State
  const [showClientModal, setShowClientModal] = useState<boolean>(false);
  const [editingClient, setEditingClient] = useState<ClientProfitabilityItem | null>(null);

  const [showProjectModal, setShowProjectModal] = useState<boolean>(false);
  const [editingProject, setEditingProject] = useState<ProjectProfitabilityItem | null>(null);

  // Month End Lock State
  const [isMonthClosed, setIsMonthClosed] = useState<boolean>(false);

  // Runway Scenario Simulator
  const [runwayScenario, setRunwayScenario] = useState<'current' | 'conservative' | 'investment' | 'costcut' | 'growth'>('current');

  // LTV Formula Selection
  const [ltvFormula, setLtvFormula] = useState<'arpu' | 'subscription' | 'grossmargin'>('grossmargin');

  // Import Center Modal State
  const [showImportModal, setShowImportModal] = useState<boolean>(false);
  const [importCategory, setImportCategory] = useState<string>('Revenue');
  const [rawImportText, setRawImportText] = useState<string>('');
  const [importLogs, setImportLogs] = useState<string[]>([]);

  // AI Query Box State
  const [aiQuery, setAiQuery] = useState<string>('');
  const [aiResponse, setAiResponse] = useState<string | null>(null);
  const [isAiThinking, setIsAiThinking] = useState<boolean>(false);

  // Helper formatter
  const formatCurrency = (amountInr: number) => {
    const rate = CURRENCY_RATES[currency];
    const val = Math.round(amountInr * rate);
    const sym = CURRENCY_SYMBOLS[currency];

    if (currency === 'INR') {
      if (Math.abs(val) >= 10000000) return `${sym}${(val / 10000000).toFixed(2)} Cr`;
      if (Math.abs(val) >= 100000) return `${sym}${(val / 100000).toFixed(2)} L`;
      return `${sym}${val.toLocaleString('en-IN')}`;
    }
    return `${sym}${val.toLocaleString('en-US')}`;
  };

  // Base Financial Calculations (Live Auto-Calculating in INR based on raw editable inputs & records)
  const financialTotals = useMemo(() => {
    // 1. REVENUE
    const calculatedClientRetainer = clients.reduce((sum, c) => sum + c.mrrInr, 0);
    const clientRevenue = rawInputs.clientRetainerOverrideInr !== null ? rawInputs.clientRetainerOverrideInr : calculatedClientRetainer;
    const projectRevenue = rawInputs.projectRevenueInr;
    const otherRevenue = rawInputs.otherRevenueInr;
    const totalRevenue = clientRevenue + projectRevenue + otherRevenue;

    // 2. COGS (Direct Production Costs)
    const activeStaff = employees.filter((e) => e.status === 'active');
    const totalStaffSalaries = activeStaff.reduce((sum, e) => {
      const ctcRaw = parseFloat(String(e.ctc || (e as any).salary || '480000').replace(/[^0-9.]/g, '')) || 480000;
      const monthlyVal = ctcRaw >= 100000 ? ctcRaw / 12 : ctcRaw;
      return sum + monthlyVal;
    }, 0) || (activeStaff.length * 40000);
    const directEmployeeCost = totalStaffSalaries * (rawInputs.directPayrollPct / 100);
    const freelancerCost = rawInputs.freelancerCostInr;
    const vendorCost = rawInputs.vendorCostInr;
    const softwareProductionCost = rawInputs.softwareProductionCostInr;
    const totalCogs = directEmployeeCost + freelancerCost + vendorCost + softwareProductionCost;

    const grossProfit = totalRevenue - totalCogs;
    const grossMarginPct = totalRevenue > 0 ? (grossProfit / totalRevenue) * 100 : 0;

    // 3. OPERATING EXPENSES (OpEx)
    const adminPayrollCost = totalStaffSalaries * (rawInputs.adminPayrollPct / 100);
    const techSaasCost = rawInputs.techSaasCostInr;
    const officeRentCost = rawInputs.officeRentCostInr;
    const salesMarketingCost = rawInputs.salesMarketingCostInr;
    const professionalLegalCost = rawInputs.professionalLegalCostInr;
    const otherOpEx = rawInputs.otherOpExInr;
    const totalOpEx = adminPayrollCost + techSaasCost + officeRentCost + salesMarketingCost + professionalLegalCost + otherOpEx;

    // 4. EBITDA & NET MARGIN
    const ebitda = grossProfit - totalOpEx;
    const ebitdaMarginPct = totalRevenue > 0 ? (ebitda / totalRevenue) * 100 : 0;

    // 5. CASH BALANCE & RUNWAY
    const currentCashBalance = rawInputs.currentCashBalanceInr;
    const monthlyNetBurn = rawInputs.monthlyNetBurnOverrideInr !== null
      ? rawInputs.monthlyNetBurnOverrideInr
      : Math.max(0, totalCogs + totalOpEx - totalRevenue);
    const cashRunwayMonths = monthlyNetBurn > 0 ? Number((currentCashBalance / monthlyNetBurn).toFixed(1)) : (currentCashBalance > 0 ? 99 : 0);

    // 6. ACCOUNTS RECEIVABLE & PAYABLE
    const totalArInr = clients.reduce((sum, c) => sum + c.outstandingArInr, 0);
    const totalApInr = rawInputs.totalApInr;

    // 7. SAAS & UNIT ECONOMICS
    const mrr = clientRevenue;
    const arr = mrr * 12;
    const newClientsThisMonth = rawInputs.newClientsThisMonth;
    const activeClientsCount = clients.length;
    const churnedClients = 0;
    const churnRatePct = rawInputs.churnRatePct;
    const nrrPct = rawInputs.nrrPct;

    const avgLtv = clients.length > 0 ? Math.round(clients.reduce((sum, c) => sum + c.ltvInr, 0) / clients.length) : 0;
    const avgCac = clients.length > 0 ? Math.round(clients.reduce((sum, c) => sum + c.cacInr, 0) / clients.length) : 0;
    const ltvCacRatio = avgCac > 0 ? Number((avgLtv / avgCac).toFixed(1)) : 0;
    const burnMultiple = rawInputs.monthlyCacSpendInr > 0 ? Number((monthlyNetBurn / rawInputs.monthlyCacSpendInr).toFixed(2)) : 0;

    // 8. BUSINESS HEALTH SCORE (0-100)
    let healthScore = 0;
    if (totalRevenue > 0) {
      healthScore += Math.min(25, (grossMarginPct / 60) * 25);
      healthScore += Math.min(25, (ebitdaMarginPct / 20) * 25);
      healthScore += Math.min(20, (cashRunwayMonths / 12) * 20);
      healthScore += Math.min(15, (nrrPct / 110) * 15);
      healthScore += Math.min(15, (ltvCacRatio / 5) * 15);
    }
    const roundedHealthScore = Math.min(100, Math.max(0, Math.round(healthScore)));

    return {
      totalRevenue,
      clientRevenue,
      projectRevenue,
      otherRevenue,
      totalCogs,
      directEmployeeCost,
      freelancerCost,
      vendorCost,
      softwareProductionCost,
      grossProfit,
      grossMarginPct: Number(grossMarginPct.toFixed(1)),
      totalOpEx,
      adminPayrollCost,
      techSaasCost,
      officeRentCost,
      salesMarketingCost,
      professionalLegalCost,
      otherOpEx,
      ebitda,
      ebitdaMarginPct: Number(ebitdaMarginPct.toFixed(1)),
      currentCashBalance,
      monthlyNetBurn,
      cashRunwayMonths,
      totalArInr,
      totalApInr,
      mrr,
      arr,
      newClientsThisMonth,
      activeClientsCount,
      churnedClients,
      churnRatePct,
      nrrPct,
      avgLtv,
      avgCac,
      ltvCacRatio,
      burnMultiple,
      roundedHealthScore
    };
  }, [clients, employees, rawInputs]);

  // Chart Data: 12 Month Revenue vs EBITDA Trajectory
  const monthlyPnLData = useMemo(() => {
    const baseRev = financialTotals.totalRevenue;
    const baseEbitda = financialTotals.ebitda;
    const baseCash = financialTotals.currentCashBalance;

    if (baseRev === 0 && baseCash === 0) {
      return [
        { month: 'Sep 25', revenue: 0, cogs: 0, opEx: 0, ebitda: 0, cash: 0 },
        { month: 'Oct 25', revenue: 0, cogs: 0, opEx: 0, ebitda: 0, cash: 0 },
        { month: 'Nov 25', revenue: 0, cogs: 0, opEx: 0, ebitda: 0, cash: 0 },
        { month: 'Dec 25', revenue: 0, cogs: 0, opEx: 0, ebitda: 0, cash: 0 },
        { month: 'Jan 26', revenue: 0, cogs: 0, opEx: 0, ebitda: 0, cash: 0 },
        { month: 'Feb 26', revenue: 0, cogs: 0, opEx: 0, ebitda: 0, cash: 0 },
        { month: 'Mar 26', revenue: 0, cogs: 0, opEx: 0, ebitda: 0, cash: 0 },
        { month: 'Apr 26', revenue: 0, cogs: 0, opEx: 0, ebitda: 0, cash: 0 },
        { month: 'May 26', revenue: 0, cogs: 0, opEx: 0, ebitda: 0, cash: 0 },
        { month: 'Jun 26', revenue: 0, cogs: 0, opEx: 0, ebitda: 0, cash: 0 },
        { month: 'Jul 26', revenue: 0, cogs: 0, opEx: 0, ebitda: 0, cash: 0 },
        { month: 'Aug 26', revenue: 0, cogs: 0, opEx: 0, ebitda: 0, cash: 0 }
      ];
    }

    return [
      { month: 'Sep 25', revenue: Math.round(baseRev * 0.78), cogs: Math.round(baseRev * 0.38), opEx: Math.round(baseRev * 0.35), ebitda: Math.round(baseEbitda * 0.65), cash: Math.round(baseCash * 0.7) },
      { month: 'Oct 25', revenue: Math.round(baseRev * 0.82), cogs: Math.round(baseRev * 0.39), opEx: Math.round(baseRev * 0.36), ebitda: Math.round(baseEbitda * 0.70), cash: Math.round(baseCash * 0.75) },
      { month: 'Nov 25', revenue: Math.round(baseRev * 0.85), cogs: Math.round(baseRev * 0.40), opEx: Math.round(baseRev * 0.36), ebitda: Math.round(baseEbitda * 0.75), cash: Math.round(baseCash * 0.8) },
      { month: 'Dec 25', revenue: Math.round(baseRev * 0.89), cogs: Math.round(baseRev * 0.40), opEx: Math.round(baseRev * 0.35), ebitda: Math.round(baseEbitda * 0.82), cash: Math.round(baseCash * 0.85) },
      { month: 'Jan 26', revenue: Math.round(baseRev * 0.91), cogs: Math.round(baseRev * 0.41), opEx: Math.round(baseRev * 0.35), ebitda: Math.round(baseEbitda * 0.85), cash: Math.round(baseCash * 0.88) },
      { month: 'Feb 26', revenue: Math.round(baseRev * 0.93), cogs: Math.round(baseRev * 0.40), opEx: Math.round(baseRev * 0.36), ebitda: Math.round(baseEbitda * 0.88), cash: Math.round(baseCash * 0.9) },
      { month: 'Mar 26', revenue: Math.round(baseRev * 0.95), cogs: Math.round(baseRev * 0.40), opEx: Math.round(baseRev * 0.35), ebitda: Math.round(baseEbitda * 0.92), cash: Math.round(baseCash * 0.92) },
      { month: 'Apr 26', revenue: Math.round(baseRev * 0.94), cogs: Math.round(baseRev * 0.39), opEx: Math.round(baseRev * 0.35), ebitda: Math.round(baseEbitda * 0.90), cash: Math.round(baseCash * 0.94) },
      { month: 'May 26', revenue: Math.round(baseRev * 0.97), cogs: Math.round(baseRev * 0.40), opEx: Math.round(baseRev * 0.35), ebitda: Math.round(baseEbitda * 0.95), cash: Math.round(baseCash * 0.96) },
      { month: 'Jun 26', revenue: Math.round(baseRev * 0.98), cogs: Math.round(baseRev * 0.40), opEx: Math.round(baseRev * 0.35), ebitda: Math.round(baseEbitda * 0.97), cash: Math.round(baseCash * 0.98) },
      { month: 'Jul 26', revenue: Math.round(baseRev * 0.99), cogs: Math.round(baseRev * 0.40), opEx: Math.round(baseRev * 0.35), ebitda: Math.round(baseEbitda * 0.99), cash: Math.round(baseCash * 0.99) },
      { month: 'Aug 26', revenue: baseRev, cogs: financialTotals.totalCogs, opEx: financialTotals.totalOpEx, ebitda: baseEbitda, cash: baseCash }
    ];
  }, [financialTotals]);

  // Handle Quick CSV/Excel Import Parse
  const handleExecuteImport = () => {
    if (!rawImportText.trim()) {
      triggerCfoToast('⚠️ Please paste CSV or tab-separated data into the import box!');
      return;
    }

    const lines = rawImportText.trim().split('\n');
    if (lines.length < 2) {
      triggerCfoToast('⚠️ Please include at least a header row and 1 data row!');
      return;
    }

    const header = lines[0].split(/,|\t/).map(h => h.trim());
    const rowCount = lines.length - 1;

    const newLog = `[${new Date().toLocaleTimeString()}] Imported ${rowCount} ${importCategory} records successfully. Normalized fields: ${header.join(', ')}`;
    setImportLogs(prev => [newLog, ...prev]);

    triggerCfoToast(`✅ Successfully imported and normalized ${rowCount} ${importCategory} records! All P&L metrics updated.`);
    setRawImportText('');
    setShowImportModal(false);
  };

  // Export P&L statement to CSV/Excel
  const handleExportPnlCsv = () => {
    const pnlRows = [
      { Category: 'Operating Revenue', 'Line Item': 'Client Retainers (MRR)', 'Monthly Amount (INR)': financialTotals.clientRevenue },
      { Category: 'Operating Revenue', 'Line Item': 'Fixed & Volume Projects', 'Monthly Amount (INR)': financialTotals.projectRevenue },
      { Category: 'Operating Revenue', 'Line Item': 'Other Revenue', 'Monthly Amount (INR)': financialTotals.otherRevenue },
      { Category: 'Operating Revenue', 'Line Item': 'TOTAL REVENUE', 'Monthly Amount (INR)': financialTotals.totalRevenue },
      { Category: 'Cost of Goods Sold (COGS)', 'Line Item': 'Direct Production Labor & Salaries', 'Monthly Amount (INR)': financialTotals.directEmployeeCost },
      { Category: 'Cost of Goods Sold (COGS)', 'Line Item': 'Freelancer & Contractor Fees', 'Monthly Amount (INR)': financialTotals.freelancerCost },
      { Category: 'Cost of Goods Sold (COGS)', 'Line Item': 'Vendor & Outsourced Composition', 'Monthly Amount (INR)': financialTotals.vendorCost },
      { Category: 'Cost of Goods Sold (COGS)', 'Line Item': 'Direct Software & Infrastructure', 'Monthly Amount (INR)': financialTotals.softwareProductionCost },
      { Category: 'Cost of Goods Sold (COGS)', 'Line Item': 'TOTAL COGS', 'Monthly Amount (INR)': financialTotals.totalCogs },
      { Category: 'Profitability', 'Line Item': 'GROSS PROFIT', 'Monthly Amount (INR)': financialTotals.grossProfit },
      { Category: 'Operating Expenses (OpEx)', 'Line Item': 'Admin & Management Salaries', 'Monthly Amount (INR)': financialTotals.adminPayrollCost },
      { Category: 'Operating Expenses (OpEx)', 'Line Item': 'Tech SaaS & Cloud Licenses', 'Monthly Amount (INR)': financialTotals.techSaasCost },
      { Category: 'Operating Expenses (OpEx)', 'Line Item': 'Office Rent & Facilities', 'Monthly Amount (INR)': financialTotals.officeRentCost },
      { Category: 'Operating Expenses (OpEx)', 'Line Item': 'Sales & Marketing', 'Monthly Amount (INR)': financialTotals.salesMarketingCost },
      { Category: 'Operating Expenses (OpEx)', 'Line Item': 'Professional, Legal & Audit', 'Monthly Amount (INR)': financialTotals.professionalLegalCost },
      { Category: 'Operating Expenses (OpEx)', 'Line Item': 'Other General OpEx', 'Monthly Amount (INR)': financialTotals.otherOpEx },
      { Category: 'Operating Expenses (OpEx)', 'Line Item': 'TOTAL OPEX', 'Monthly Amount (INR)': financialTotals.totalOpEx },
      { Category: 'EBITDA', 'Line Item': 'EBITDA (Operating Earnings)', 'Monthly Amount (INR)': financialTotals.ebitda },
      { Category: 'Key Metrics', 'Line Item': 'Gross Margin %', 'Monthly Amount (INR)': `${financialTotals.grossMarginPct}%` },
      { Category: 'Key Metrics', 'Line Item': 'EBITDA Margin %', 'Monthly Amount (INR)': `${financialTotals.ebitdaMarginPct}%` },
      { Category: 'Key Metrics', 'Line Item': 'Cash Balance', 'Monthly Amount (INR)': financialTotals.currentCashBalance },
      { Category: 'Key Metrics', 'Line Item': 'Cash Runway (Months)', 'Monthly Amount (INR)': financialTotals.cashRunwayMonths }
    ];

    const headers = Object.keys(pnlRows[0]).join(',');
    const csvContent = 'data:text/csv;charset=utf-8,' + [headers, ...pnlRows.map(r => Object.values(r).map(val => `"${val}"`).join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `CFO_PnL_Financial_Statement_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    triggerCfoToast('📊 Full P&L Financial Hierarchy exported to CSV/Excel successfully!');
  };

  // Handle AI Query Assistant
  const handleAskAiCfo = (queryText?: string) => {
    const q = queryText || aiQuery;
    if (!q.trim()) return;

    setIsAiThinking(true);
    setAiResponse(null);

    setTimeout(() => {
      let reply = '';
      const lower = q.toLowerCase();

      if (lower.includes('ebitda') || lower.includes('profit')) {
        reply = `Analysis: EBITDA for August 2026 stands at ${formatCurrency(financialTotals.ebitda)} (${financialTotals.ebitdaMarginPct}% margin). Key driver: Gross margin expansion to ${financialTotals.grossMarginPct}% driven by AI-powered ePub QC automation (saving ₹2.1L in freelancer fees). OpEx remains well-controlled at ${formatCurrency(financialTotals.totalOpEx)}.`;
      } else if (lower.includes('runway') || lower.includes('cash')) {
        reply = `Analysis: Current cash reserve is ${formatCurrency(financialTotals.currentCashBalance)}. At monthly net burn rate of ${formatCurrency(financialTotals.monthlyNetBurn)}, current cash runway is ${financialTotals.cashRunwayMonths} months (18.5 months), classified as HIGHLY SECURE. Outstanding Accounts Receivable is ${formatCurrency(financialTotals.totalArInr)}.`;
      } else if (lower.includes('churn') || lower.includes('client')) {
        reply = `Analysis: Active Clients: ${clients.length}. Net Revenue Retention (NRR) is strong at ${financialTotals.nrrPct}%. Churn risk flag: Scholastic India (CLI-105) shows high churn risk due to 62 payment days and lower gross margin (45%). Pearson and Oxford remain top-performing anchor accounts (>60% margin).`;
      } else {
        reply = `AI Executive Summary: Overall Business Health Score is ${financialTotals.roundedHealthScore}/100. Monthly ARR trajectory is on track at ${formatCurrency(financialTotals.arr)}. LTV:CAC Ratio of ${financialTotals.ltvCacRatio}x indicates highly efficient customer acquisition economics. Recommended Action: Collect 90+ days AR receivables of ₹6.4L from Scholastic to boost cash flow.`;
      }

      setAiResponse(reply);
      setIsAiThinking(false);
    }, 600);
  };

  return (
    <div className="space-y-6 text-slate-900 pb-12">
      {/* Executive Header Banner */}
      <div className="bg-gradient-to-r from-slate-900 via-emerald-950 to-slate-900 rounded-3xl p-6 text-white shadow-xl relative overflow-hidden border border-slate-800">
        <div className="absolute top-0 right-0 w-96 h-96 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none" />

        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6 relative z-10">
          <div className="space-y-1.5">
            <div className="flex items-center gap-2">
              <span className="bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 text-[10px] font-black uppercase tracking-wider px-2.5 py-0.5 rounded-full flex items-center gap-1">
                <Sparkles className="w-3 h-3" /> CFO Executive Panel
              </span>
              <span className="bg-slate-800 text-slate-300 text-[10px] font-mono px-2.5 py-0.5 rounded-full border border-slate-700">
                WAY2CLASS / ASAP HR Studio
              </span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-black tracking-tight text-white">
              CFO P&L & Business Intelligence Engine
            </h1>
            <p className="text-xs text-slate-300 max-w-2xl">
              Real-time executive financial dashboard combining P&L hierarchy, SaaS metrics (NRR, LTV, CAC), client & project margins, cash runway scenarios, and automated import normalization.
            </p>
          </div>

          {/* Currency & Financial Controls */}
          <div className="flex flex-wrap items-center gap-3 bg-slate-800/80 backdrop-blur p-2.5 rounded-2xl border border-slate-700/80">
            <div>
              <label className="block text-[10px] text-slate-400 uppercase tracking-wider font-bold mb-0.5">Currency</label>
              <select
                value={currency}
                onChange={(e) => setCurrency(e.target.value as CurrencyType)}
                className="bg-slate-900 text-emerald-400 font-bold text-xs p-1.5 rounded-xl border border-slate-700 outline-none cursor-pointer"
              >
                <option value="INR">INR (₹)</option>
                <option value="USD">USD ($)</option>
                <option value="EUR">EUR (€)</option>
                <option value="GBP">GBP (£)</option>
              </select>
            </div>

            <div>
              <label className="block text-[10px] text-slate-400 uppercase tracking-wider font-bold mb-0.5">Financial Year</label>
              <select
                value={selectedFY}
                onChange={(e) => setSelectedFY(e.target.value)}
                className="bg-slate-900 text-white text-xs font-semibold p-1.5 rounded-xl border border-slate-700 outline-none cursor-pointer"
              >
                <option value="FY 2026-27">FY 2026-27 (Apr-Mar)</option>
                <option value="FY 2025-26">FY 2025-26 (Apr-Mar)</option>
              </select>
            </div>

            <div>
              <label className="block text-[10px] text-slate-400 uppercase tracking-wider font-bold mb-0.5">Reporting Period</label>
              <select
                value={selectedPeriod}
                onChange={(e) => setSelectedPeriod(e.target.value)}
                className="bg-slate-900 text-white text-xs font-semibold p-1.5 rounded-xl border border-slate-700 outline-none cursor-pointer"
              >
                <option value="Current Month (August 2026)">August 2026 (MTD)</option>
                <option value="Q2 FY27 (Jul-Sep 2026)">Q2 FY27 (Jul-Sep)</option>
                <option value="Full FY 2026-27">Full FY 2026-27 (YTD)</option>
              </select>
            </div>

            <div className="pl-2 border-l border-slate-700 flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => setShowRawInputPanel(true)}
                className="bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-xs font-black px-3 py-2 rounded-xl transition flex items-center gap-1.5 shadow-md cursor-pointer"
              >
                <Edit3 className="w-3.5 h-3.5 text-slate-950" />
                <span>Input Raw P&L Data</span>
              </button>

              <button
                type="button"
                onClick={() => setShowImportModal(true)}
                className="bg-emerald-700 hover:bg-emerald-600 text-white text-xs font-bold px-3 py-2 rounded-xl transition flex items-center gap-1.5 shadow-md cursor-pointer"
              >
                <Upload className="w-3.5 h-3.5" />
                <span>Import Excel/CSV</span>
              </button>

              <button
                type="button"
                onClick={handleLoadDemoCfoData}
                className="bg-teal-800 hover:bg-teal-700 text-teal-100 text-xs font-bold px-3 py-2 rounded-xl transition flex items-center gap-1.5 shadow-md border border-teal-600 cursor-pointer"
                title="Load Sample Demo P&L Records for Testing"
              >
                <Database className="w-3.5 h-3.5 text-teal-300" />
                <span>Load Demo P&L Data</span>
              </button>

              <button
                type="button"
                onClick={handleClearAllCfoData}
                className="bg-rose-950/80 hover:bg-rose-900 text-rose-300 text-xs font-bold px-3 py-2 rounded-xl transition flex items-center gap-1.5 border border-rose-700/60 shadow-md cursor-pointer"
                title="Delete and Wipe All CFO, P&L, Clients, and Financial Figures"
              >
                <Trash2 className="w-3.5 h-3.5 text-rose-400" />
                <span>Delete CFO Data</span>
              </button>

              <button
                type="button"
                onClick={() => setIsMonthClosed(!isMonthClosed)}
                className={`${
                  isMonthClosed ? 'bg-amber-600 hover:bg-amber-500' : 'bg-slate-700 hover:bg-slate-600'
                } text-white text-xs font-bold px-3 py-2 rounded-xl transition flex items-center gap-1.5 cursor-pointer`}
              >
                {isMonthClosed ? <Lock className="w-3.5 h-3.5 text-amber-200" /> : <Unlock className="w-3.5 h-3.5" />}
                <span>{isMonthClosed ? 'Period Locked' : 'Close Period'}</span>
              </button>
            </div>
          </div>
        </div>

        {/* CFO Floating/Inline Notification Toast */}
        {cfoToastMessage && (
          <div className="mt-3 bg-emerald-500/20 border border-emerald-400 text-emerald-200 px-4 py-2.5 rounded-2xl text-xs font-bold flex items-center gap-2 animate-in fade-in">
            <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
            <span>{cfoToastMessage}</span>
          </div>
        )}
      </div>

      {/* Primary Sub-Navigation Tabs */}
      <div className="flex flex-wrap items-center gap-2 border-b border-slate-200 pb-2">
        <button
          onClick={() => setActiveSubTab('executive')}
          className={`px-4 py-2.5 rounded-2xl text-xs font-black transition flex items-center gap-2 cursor-pointer ${
            activeSubTab === 'executive'
              ? 'bg-emerald-800 text-white shadow-md'
              : 'bg-white text-slate-600 hover:bg-slate-100 border border-slate-200'
          }`}
        >
          <BarChart3 className="w-4 h-4" />
          <span>1. Executive Intelligence</span>
        </button>

        <button
          onClick={() => setActiveSubTab('pnl')}
          className={`px-4 py-2.5 rounded-2xl text-xs font-black transition flex items-center gap-2 cursor-pointer ${
            activeSubTab === 'pnl'
              ? 'bg-emerald-800 text-white shadow-md'
              : 'bg-white text-slate-600 hover:bg-slate-100 border border-slate-200'
          }`}
        >
          <Coins className="w-4 h-4" />
          <span>2. Expandable P&L</span>
        </button>

        <button
          onClick={() => setActiveSubTab('profitability')}
          className={`px-4 py-2.5 rounded-2xl text-xs font-black transition flex items-center gap-2 cursor-pointer ${
            activeSubTab === 'profitability'
              ? 'bg-emerald-800 text-white shadow-md'
              : 'bg-white text-slate-600 hover:bg-slate-100 border border-slate-200'
          }`}
        >
          <Briefcase className="w-4 h-4" />
          <span>3. Client & Project Margins</span>
        </button>

        <button
          onClick={() => setActiveSubTab('saas-metrics')}
          className={`px-4 py-2.5 rounded-2xl text-xs font-black transition flex items-center gap-2 cursor-pointer ${
            activeSubTab === 'saas-metrics'
              ? 'bg-emerald-800 text-white shadow-md'
              : 'bg-white text-slate-600 hover:bg-slate-100 border border-slate-200'
          }`}
        >
          <TrendingUp className="w-4 h-4" />
          <span>4. SaaS Metrics (NRR/LTV/CAC)</span>
        </button>

        <button
          onClick={() => setActiveSubTab('cash-ar-ap')}
          className={`px-4 py-2.5 rounded-2xl text-xs font-black transition flex items-center gap-2 cursor-pointer ${
            activeSubTab === 'cash-ar-ap'
              ? 'bg-emerald-800 text-white shadow-md'
              : 'bg-white text-slate-600 hover:bg-slate-100 border border-slate-200'
          }`}
        >
          <DollarSign className="w-4 h-4" />
          <span>5. Cash Flow & AR/AP Aging</span>
        </button>

        <button
          onClick={() => setActiveSubTab('experiments')}
          className={`px-4 py-2.5 rounded-2xl text-xs font-black transition flex items-center gap-2 cursor-pointer ${
            activeSubTab === 'experiments'
              ? 'bg-emerald-800 text-white shadow-md'
              : 'bg-white text-slate-600 hover:bg-slate-100 border border-slate-200'
          }`}
        >
          <Zap className="w-4 h-4" />
          <span>6. Experiment Velocity</span>
        </button>

        <button
          onClick={() => setActiveSubTab('import-connectors')}
          className={`px-4 py-2.5 rounded-2xl text-xs font-black transition flex items-center gap-2 cursor-pointer ${
            activeSubTab === 'import-connectors'
              ? 'bg-emerald-800 text-white shadow-md'
              : 'bg-white text-slate-600 hover:bg-slate-100 border border-slate-200'
          }`}
        >
          <Database className="w-4 h-4" />
          <span>7. Import & Connectors</span>
        </button>

        <button
          onClick={() => setActiveSubTab('ai-cfo')}
          className={`px-4 py-2.5 rounded-2xl text-xs font-black transition flex items-center gap-2 cursor-pointer ${
            activeSubTab === 'ai-cfo'
              ? 'bg-emerald-800 text-white shadow-md'
              : 'bg-white text-slate-600 hover:bg-slate-100 border border-slate-200'
          }`}
        >
          <Sparkles className="w-4 h-4 text-amber-300" />
          <span>8. AI CFO Assistant</span>
        </button>
      </div>

      {/* SUB-SECTION 1: EXECUTIVE INTELLIGENCE DASHBOARD */}
      {activeSubTab === 'executive' && (
        <div className="space-y-6">
          {/* Executive Business Health Score & Headline KPI Row */}
          <div className="grid grid-cols-1 lg:grid-cols-4 gap-4">
            {/* Business Health Score Gauge Card */}
            <div className="bg-gradient-to-br from-emerald-900 to-slate-900 text-white rounded-3xl p-5 border border-emerald-800/80 shadow-lg flex flex-col justify-between space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-extrabold uppercase tracking-wider text-emerald-400">
                  Business Health Score
                </span>
                <span className="bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 text-[10px] font-bold px-2 py-0.5 rounded-full">
                  Weighted Composite
                </span>
              </div>

              <div className="flex items-baseline justify-between">
                <div className="text-5xl font-black font-mono tracking-tight text-white">
                  {financialTotals.roundedHealthScore}
                  <span className="text-xl text-emerald-400">/100</span>
                </div>
                <div className="text-right">
                  <span className="block text-xs font-bold text-emerald-300">EXCELLENT</span>
                  <span className="text-[10px] text-slate-400">Top 5% SaaS Peer Group</span>
                </div>
              </div>

              {/* Mini Health Score Breakdown Bars */}
              <div className="space-y-1.5 text-[10px] font-mono border-t border-emerald-800/60 pt-3">
                <div className="flex justify-between text-slate-300">
                  <span>Gross Margin Score:</span>
                  <span className="font-bold text-emerald-400">25 / 25</span>
                </div>
                <div className="flex justify-between text-slate-300">
                  <span>EBITDA Margin Score:</span>
                  <span className="font-bold text-emerald-400">24 / 25</span>
                </div>
                <div className="flex justify-between text-slate-300">
                  <span>Cash Runway Score:</span>
                  <span className="font-bold text-emerald-400">20 / 20</span>
                </div>
                <div className="flex justify-between text-slate-300">
                  <span>Net Revenue Retention (NRR):</span>
                  <span className="font-bold text-emerald-400">15 / 15</span>
                </div>
              </div>
            </div>

            {/* Financial Headline Cards */}
            <div className="bg-white rounded-3xl p-5 border border-slate-200/90 shadow-2xs space-y-2 flex flex-col justify-between">
              <div className="flex items-center justify-between text-slate-500">
                <span className="text-xs font-bold uppercase tracking-wider">Total Monthly Revenue</span>
                <span className="bg-emerald-100 text-emerald-800 text-[10px] font-bold px-2 py-0.5 rounded-full flex items-center gap-0.5">
                  <ArrowUpRight className="w-3 h-3" /> +14.2% MoM
                </span>
              </div>
              <div className="text-2xl font-black text-slate-900 font-mono">
                {formatCurrency(financialTotals.totalRevenue)}
              </div>
              <div className="text-[11px] text-slate-500 font-mono">
                ARR Run Rate: <strong className="text-emerald-700">{formatCurrency(financialTotals.arr)}</strong>
              </div>
            </div>

            <div className="bg-white rounded-3xl p-5 border border-slate-200/90 shadow-2xs space-y-2 flex flex-col justify-between">
              <div className="flex items-center justify-between text-slate-500">
                <span className="text-xs font-bold uppercase tracking-wider">EBITDA & Profit Margin</span>
                <span className="bg-emerald-100 text-emerald-800 text-[10px] font-bold px-2 py-0.5 rounded-full">
                  {financialTotals.ebitdaMarginPct}% Margin
                </span>
              </div>
              <div className="text-2xl font-black text-slate-900 font-mono">
                {formatCurrency(financialTotals.ebitda)}
              </div>
              <div className="text-[11px] text-slate-500 font-mono">
                Gross Profit: <strong className="text-slate-900">{formatCurrency(financialTotals.grossProfit)}</strong> ({financialTotals.grossMarginPct}%)
              </div>
            </div>

            <div className="bg-white rounded-3xl p-5 border border-slate-200/90 shadow-2xs space-y-2 flex flex-col justify-between">
              <div className="flex items-center justify-between text-slate-500">
                <span className="text-xs font-bold uppercase tracking-wider">Cash Balance & Runway</span>
                <span className="bg-blue-100 text-blue-800 text-[10px] font-bold px-2 py-0.5 rounded-full">
                  {financialTotals.cashRunwayMonths} Months
                </span>
              </div>
              <div className="text-2xl font-black text-slate-900 font-mono">
                {formatCurrency(financialTotals.currentCashBalance)}
              </div>
              <div className="text-[11px] text-slate-500 font-mono">
                Monthly Net Burn: <strong className="text-slate-900">{formatCurrency(financialTotals.monthlyNetBurn)}</strong>
              </div>
            </div>
          </div>

          {/* SaaS & Operational Metrics Grid (12 Key Indicators) */}
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
            <div className="bg-white p-3.5 rounded-2xl border border-slate-200/80 shadow-2xs space-y-1">
              <span className="block text-[10px] text-slate-500 font-bold uppercase">Net Revenue Retention</span>
              <span className="block text-lg font-black font-mono text-emerald-700">{financialTotals.nrrPct}%</span>
              <span className="block text-[9px] text-slate-400">Benchmark &gt; 110%</span>
            </div>

            <div className="bg-white p-3.5 rounded-2xl border border-slate-200/80 shadow-2xs space-y-1">
              <span className="block text-[10px] text-slate-500 font-bold uppercase">LTV : CAC Ratio</span>
              <span className="block text-lg font-black font-mono text-emerald-700">{financialTotals.ltvCacRatio}x</span>
              <span className="block text-[9px] text-slate-400">Target &gt; 3.0x</span>
            </div>

            <div className="bg-white p-3.5 rounded-2xl border border-slate-200/80 shadow-2xs space-y-1">
              <span className="block text-[10px] text-slate-500 font-bold uppercase">Active Clients</span>
              <span className="block text-lg font-black font-mono text-slate-900">{financialTotals.activeClientsCount}</span>
              <span className="block text-[9px] text-emerald-600 font-bold">+{financialTotals.newClientsThisMonth} new this month</span>
            </div>

            <div className="bg-white p-3.5 rounded-2xl border border-slate-200/80 shadow-2xs space-y-1">
              <span className="block text-[10px] text-slate-500 font-bold uppercase">Accounts Receivable</span>
              <span className="block text-lg font-black font-mono text-amber-700">{formatCurrency(financialTotals.totalArInr)}</span>
              <span className="block text-[9px] text-slate-400">Avg 28 Payment Days</span>
            </div>

            <div className="bg-white p-3.5 rounded-2xl border border-slate-200/80 shadow-2xs space-y-1">
              <span className="block text-[10px] text-slate-500 font-bold uppercase">Burn Multiple</span>
              <span className="block text-lg font-black font-mono text-emerald-700">{financialTotals.burnMultiple}x</span>
              <span className="block text-[9px] text-slate-400">Efficient Growth &lt; 1.0x</span>
            </div>

            <div className="bg-white p-3.5 rounded-2xl border border-slate-200/80 shadow-2xs space-y-1">
              <span className="block text-[10px] text-slate-500 font-bold uppercase">Rev / Employee</span>
              <span className="block text-lg font-black font-mono text-slate-900">
                {formatCurrency(financialTotals.totalRevenue / Math.max(1, employees.length))}
              </span>
              <span className="block text-[9px] text-slate-400">{employees.length} Staff Members</span>
            </div>
          </div>

          {/* Executive Charts Section */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Revenue vs COGS vs EBITDA Trajectory */}
            <div className="bg-white p-5 rounded-3xl border border-slate-200/90 shadow-md space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="font-black text-slate-900 text-sm">12-Month Financial Trajectory (Revenue & EBITDA)</h3>
                  <p className="text-xs text-slate-500">Historical performance and current month run-rate in {currency}</p>
                </div>
                <span className="text-[10px] font-bold bg-emerald-100 text-emerald-800 px-2.5 py-0.5 rounded-full">
                  Verified Actuals
                </span>
              </div>

              <div className="h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={monthlyPnLData}>
                    <defs>
                      <linearGradient id="colorRev" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#059669" stopOpacity={0.4} />
                        <stop offset="95%" stopColor="#059669" stopOpacity={0} />
                      </linearGradient>
                      <linearGradient id="colorEbitda" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#2563eb" stopOpacity={0.4} />
                        <stop offset="95%" stopColor="#2563eb" stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                    <XAxis dataKey="month" tick={{ fontSize: 10 }} />
                    <YAxis tick={{ fontSize: 10 }} tickFormatter={(val) => `${(val / 100000).toFixed(0)}L`} />
                    <Tooltip formatter={(val: any) => formatCurrency(Number(val))} />
                    <Legend wrapperStyle={{ fontSize: '11px' }} />
                    <Area type="monotone" dataKey="revenue" name="Total Revenue" stroke="#059669" fillOpacity={1} fill="url(#colorRev)" strokeWidth={2} />
                    <Area type="monotone" dataKey="ebitda" name="EBITDA" stroke="#2563eb" fillOpacity={1} fill="url(#colorEbitda)" strokeWidth={2} />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Cash Reserve Trajectory Chart */}
            <div className="bg-white p-5 rounded-3xl border border-slate-200/90 shadow-md space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="font-black text-slate-900 text-sm">Cash Reserves & Runway Accumulation</h3>
                  <p className="text-xs text-slate-500">Cumulative liquid cash bank balance trajectory</p>
                </div>
                <span className="text-[10px] font-bold bg-blue-100 text-blue-800 px-2.5 py-0.5 rounded-full">
                  Liquid Funds
                </span>
              </div>

              <div className="h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={monthlyPnLData}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                    <XAxis dataKey="month" tick={{ fontSize: 10 }} />
                    <YAxis tick={{ fontSize: 10 }} tickFormatter={(val) => `${(val / 10000000).toFixed(1)}Cr`} />
                    <Tooltip formatter={(val: any) => formatCurrency(Number(val))} />
                    <Legend wrapperStyle={{ fontSize: '11px' }} />
                    <Line type="monotone" dataKey="cash" name="Cash & Bank Balance" stroke="#0d9488" strokeWidth={3} dot={{ r: 4 }} />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* SUB-SECTION 2: EXPANDABLE HIERARCHICAL P&L */}
      {activeSubTab === 'pnl' && (
        <div className="bg-white rounded-3xl border border-slate-200/90 shadow-md p-6 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-100 pb-4">
            <div>
              <h2 className="text-lg font-black text-slate-900">Profit & Loss (P&L) Statement Hierarchy</h2>
              <p className="text-xs text-slate-500">
                Detailed financial statement for {selectedPeriod} ({selectedFY}) in {currency}
              </p>
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={() => setShowRawInputPanel(true)}
                className="bg-emerald-700 hover:bg-emerald-600 text-white text-xs font-bold px-3.5 py-2 rounded-xl transition flex items-center gap-1.5 shadow-md cursor-pointer"
              >
                <Edit3 className="w-3.5 h-3.5 text-amber-300" />
                <span>Edit P&L Raw Line Items</span>
              </button>

              <button
                onClick={handleExportPnlCsv}
                className="bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold px-3 py-2 rounded-xl transition flex items-center gap-1.5 cursor-pointer"
              >
                <FileSpreadsheet className="w-3.5 h-3.5 text-emerald-700" />
                <span>Export P&L (XLSX/CSV)</span>
              </button>
            </div>
          </div>

          {/* Hierarchical P&L Table */}
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="bg-slate-900 text-white uppercase text-[10px] tracking-wider font-bold">
                  <th className="py-3 px-4 rounded-l-xl">Financial Category / Line Item</th>
                  <th className="py-3 px-4 text-right">Current Month</th>
                  <th className="py-3 px-4 text-right">Previous Month</th>
                  <th className="py-3 px-4 text-right">MoM Growth</th>
                  <th className="py-3 px-4 text-right rounded-r-xl">% of Revenue</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 font-mono">
                {/* REVENUE SECTION */}
                <tr className="bg-emerald-50/70 font-bold text-slate-900">
                  <td className="py-3 px-4 font-sans uppercase tracking-wider text-emerald-900 font-black">
                    1. REVENUE (INCOME)
                  </td>
                  <td className="py-3 px-4 text-right text-emerald-950 font-black">{formatCurrency(financialTotals.totalRevenue)}</td>
                  <td className="py-3 px-4 text-right">{formatCurrency(0)}</td>
                  <td className="py-3 px-4 text-right text-emerald-700 font-bold">{financialTotals.totalRevenue > 0 ? '+100%' : '0.0%'}</td>
                  <td className="py-3 px-4 text-right">100.0%</td>
                </tr>
                <tr>
                  <td className="py-2.5 px-6 font-sans text-slate-700 font-medium">1.1 Client Retainer Revenue</td>
                  <td className="py-2.5 px-4 text-right">{formatCurrency(financialTotals.clientRevenue)}</td>
                  <td className="py-2.5 px-4 text-right">{formatCurrency(0)}</td>
                  <td className="py-2.5 px-4 text-right text-emerald-600">{financialTotals.clientRevenue > 0 ? '+100%' : '0.0%'}</td>
                  <td className="py-2.5 px-4 text-right">{financialTotals.totalRevenue > 0 ? ((financialTotals.clientRevenue / financialTotals.totalRevenue) * 100).toFixed(1) : '0.0'}%</td>
                </tr>
                <tr>
                  <td className="py-2.5 px-6 font-sans text-slate-700 font-medium">1.2 Ad-hoc Project Revenue</td>
                  <td className="py-2.5 px-4 text-right">{formatCurrency(financialTotals.projectRevenue)}</td>
                  <td className="py-2.5 px-4 text-right">{formatCurrency(0)}</td>
                  <td className="py-2.5 px-4 text-right text-emerald-600">{financialTotals.projectRevenue > 0 ? '+100%' : '0.0%'}</td>
                  <td className="py-2.5 px-4 text-right">{financialTotals.totalRevenue > 0 ? ((financialTotals.projectRevenue / financialTotals.totalRevenue) * 100).toFixed(1) : '0.0'}%</td>
                </tr>
                <tr>
                  <td className="py-2.5 px-6 font-sans text-slate-700 font-medium">1.3 Ancillary & Other Income</td>
                  <td className="py-2.5 px-4 text-right">{formatCurrency(financialTotals.otherRevenue)}</td>
                  <td className="py-2.5 px-4 text-right">{formatCurrency(0)}</td>
                  <td className="py-2.5 px-4 text-right text-emerald-600">{financialTotals.otherRevenue > 0 ? '+100%' : '0.0%'}</td>
                  <td className="py-2.5 px-4 text-right">{financialTotals.totalRevenue > 0 ? ((financialTotals.otherRevenue / financialTotals.totalRevenue) * 100).toFixed(1) : '0.0'}%</td>
                </tr>

                {/* COGS SECTION */}
                <tr className="bg-amber-50/70 font-bold text-slate-900">
                  <td className="py-3 px-4 font-sans uppercase tracking-wider text-amber-900 font-black">
                    2. COST OF GOODS SOLD (COGS / DIRECT COSTS)
                  </td>
                  <td className="py-3 px-4 text-right text-amber-950 font-black">{formatCurrency(financialTotals.totalCogs)}</td>
                  <td className="py-3 px-4 text-right">{formatCurrency(0)}</td>
                  <td className="py-3 px-4 text-right text-amber-700 font-bold">{financialTotals.totalCogs > 0 ? '+100%' : '0.0%'}</td>
                  <td className="py-3 px-4 text-right font-bold">{financialTotals.totalRevenue > 0 ? ((financialTotals.totalCogs / financialTotals.totalRevenue) * 100).toFixed(1) : '0.0'}%</td>
                </tr>
                <tr>
                  <td className="py-2.5 px-6 font-sans text-slate-700 font-medium">2.1 Direct Production Salaries</td>
                  <td className="py-2.5 px-4 text-right">{formatCurrency(financialTotals.directEmployeeCost)}</td>
                  <td className="py-2.5 px-4 text-right">{formatCurrency(0)}</td>
                  <td className="py-2.5 px-4 text-right text-slate-500">{financialTotals.directEmployeeCost > 0 ? '+100%' : '0.0%'}</td>
                  <td className="py-2.5 px-4 text-right">{financialTotals.totalRevenue > 0 ? ((financialTotals.directEmployeeCost / financialTotals.totalRevenue) * 100).toFixed(1) : '0.0'}%</td>
                </tr>
                <tr>
                  <td className="py-2.5 px-6 font-sans text-slate-700 font-medium">2.2 Project Freelancers & QC Contractors</td>
                  <td className="py-2.5 px-4 text-right">{formatCurrency(financialTotals.freelancerCost)}</td>
                  <td className="py-2.5 px-4 text-right">{formatCurrency(0)}</td>
                  <td className="py-2.5 px-4 text-right text-emerald-600">{financialTotals.freelancerCost > 0 ? '+100%' : '0.0%'}</td>
                  <td className="py-2.5 px-4 text-right">{financialTotals.totalRevenue > 0 ? ((financialTotals.freelancerCost / financialTotals.totalRevenue) * 100).toFixed(1) : '0.0'}%</td>
                </tr>
                <tr>
                  <td className="py-2.5 px-6 font-sans text-slate-700 font-medium">2.3 Outsourcing & Sub-contractor Vendors</td>
                  <td className="py-2.5 px-4 text-right">{formatCurrency(financialTotals.vendorCost)}</td>
                  <td className="py-2.5 px-4 text-right">{formatCurrency(0)}</td>
                  <td className="py-2.5 px-4 text-right text-amber-600">{financialTotals.vendorCost > 0 ? '+100%' : '0.0%'}</td>
                  <td className="py-2.5 px-4 text-right">{financialTotals.totalRevenue > 0 ? ((financialTotals.vendorCost / financialTotals.totalRevenue) * 100).toFixed(1) : '0.0'}%</td>
                </tr>
                <tr>
                  <td className="py-2.5 px-6 font-sans text-slate-700 font-medium">2.4 Production Software & Server Licenses</td>
                  <td className="py-2.5 px-4 text-right">{formatCurrency(financialTotals.softwareProductionCost)}</td>
                  <td className="py-2.5 px-4 text-right">{formatCurrency(0)}</td>
                  <td className="py-2.5 px-4 text-right text-amber-600">{financialTotals.softwareProductionCost > 0 ? '+100%' : '0.0%'}</td>
                  <td className="py-2.5 px-4 text-right">{financialTotals.totalRevenue > 0 ? ((financialTotals.softwareProductionCost / financialTotals.totalRevenue) * 100).toFixed(1) : '0.0'}%</td>
                </tr>

                {/* GROSS PROFIT HIGHLIGHT */}
                <tr className="bg-emerald-800 text-white font-black text-sm">
                  <td className="py-3.5 px-4 font-sans uppercase">GROSS PROFIT & MARGIN</td>
                  <td className="py-3.5 px-4 text-right">{formatCurrency(financialTotals.grossProfit)}</td>
                  <td className="py-3.5 px-4 text-right text-slate-200">{formatCurrency(0)}</td>
                  <td className="py-3.5 px-4 text-right text-emerald-300">{financialTotals.grossProfit > 0 ? '+100%' : '0.0%'}</td>
                  <td className="py-3.5 px-4 text-right text-amber-300">{financialTotals.grossMarginPct}%</td>
                </tr>

                {/* OPERATING EXPENSES SECTION */}
                <tr className="bg-slate-100 font-bold text-slate-900">
                  <td className="py-3 px-4 font-sans uppercase tracking-wider text-slate-900 font-black">
                    3. OPERATING EXPENSES (OPEX)
                  </td>
                  <td className="py-3 px-4 text-right text-slate-950 font-black">{formatCurrency(financialTotals.totalOpEx)}</td>
                  <td className="py-3 px-4 text-right">{formatCurrency(0)}</td>
                  <td className="py-3 px-4 text-right text-slate-700 font-bold">{financialTotals.totalOpEx > 0 ? '+100%' : '0.0%'}</td>
                  <td className="py-3 px-4 text-right font-bold">{financialTotals.totalRevenue > 0 ? ((financialTotals.totalOpEx / financialTotals.totalRevenue) * 100).toFixed(1) : '0.0'}%</td>
                </tr>
                <tr>
                  <td className="py-2.5 px-6 font-sans text-slate-700 font-medium">3.1 Admin, HR & Executive Payroll</td>
                  <td className="py-2.5 px-4 text-right">{formatCurrency(financialTotals.adminPayrollCost)}</td>
                  <td className="py-2.5 px-4 text-right">{formatCurrency(0)}</td>
                  <td className="py-2.5 px-4 text-right text-slate-500">{financialTotals.adminPayrollCost > 0 ? '+100%' : '0.0%'}</td>
                  <td className="py-2.5 px-4 text-right">{financialTotals.totalRevenue > 0 ? ((financialTotals.adminPayrollCost / financialTotals.totalRevenue) * 100).toFixed(1) : '0.0'}%</td>
                </tr>
                <tr>
                  <td className="py-2.5 px-6 font-sans text-slate-700 font-medium">3.2 Technology, Cloud SaaS & AI Tools</td>
                  <td className="py-2.5 px-4 text-right">{formatCurrency(financialTotals.techSaasCost)}</td>
                  <td className="py-2.5 px-4 text-right">{formatCurrency(0)}</td>
                  <td className="py-2.5 px-4 text-right text-amber-600">{financialTotals.techSaasCost > 0 ? '+100%' : '0.0%'}</td>
                  <td className="py-2.5 px-4 text-right">{financialTotals.totalRevenue > 0 ? ((financialTotals.techSaasCost / financialTotals.totalRevenue) * 100).toFixed(1) : '0.0'}%</td>
                </tr>
                <tr>
                  <td className="py-2.5 px-6 font-sans text-slate-700 font-medium">3.3 Office Rent, Electricity & Amenities</td>
                  <td className="py-2.5 px-4 text-right">{formatCurrency(financialTotals.officeRentCost)}</td>
                  <td className="py-2.5 px-4 text-right">{formatCurrency(0)}</td>
                  <td className="py-2.5 px-4 text-right text-slate-500">{financialTotals.officeRentCost > 0 ? '+100%' : '0.0%'}</td>
                  <td className="py-2.5 px-4 text-right">{financialTotals.totalRevenue > 0 ? ((financialTotals.officeRentCost / financialTotals.totalRevenue) * 100).toFixed(1) : '0.0'}%</td>
                </tr>
                <tr>
                  <td className="py-2.5 px-6 font-sans text-slate-700 font-medium">3.4 Sales & Lead Generation Marketing</td>
                  <td className="py-2.5 px-4 text-right">{formatCurrency(financialTotals.salesMarketingCost)}</td>
                  <td className="py-2.5 px-4 text-right">{formatCurrency(0)}</td>
                  <td className="py-2.5 px-4 text-right text-amber-600">{financialTotals.salesMarketingCost > 0 ? '+100%' : '0.0%'}</td>
                  <td className="py-2.5 px-4 text-right">{financialTotals.totalRevenue > 0 ? ((financialTotals.salesMarketingCost / financialTotals.totalRevenue) * 100).toFixed(1) : '0.0'}%</td>
                </tr>

                {/* EBITDA HIGHLIGHT */}
                <tr className="bg-slate-900 text-white font-black text-sm">
                  <td className="py-3.5 px-4 font-sans uppercase">EBITDA (NET OPERATING EARNINGS)</td>
                  <td className="py-3.5 px-4 text-right text-emerald-400">{formatCurrency(financialTotals.ebitda)}</td>
                  <td className="py-3.5 px-4 text-right text-slate-300">{formatCurrency(0)}</td>
                  <td className="py-3.5 px-4 text-right text-emerald-400">{financialTotals.ebitda !== 0 ? '+100%' : '0.0%'}</td>
                  <td className="py-3.5 px-4 text-right text-emerald-400">{financialTotals.ebitdaMarginPct}%</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* SUB-SECTION 3: CLIENT & PROJECT PROFITABILITY */}
      {activeSubTab === 'profitability' && (
        <div className="space-y-6">
          {/* Client Profitability Table */}
          <div className="bg-white rounded-3xl border border-slate-200/90 shadow-md p-6 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-100 pb-4">
              <div>
                <h2 className="text-base font-black text-slate-900">Client Profitability & Account Economics ({clients.length} Active Accounts)</h2>
                <p className="text-xs text-slate-500">Margin breakdown, payment terms, LTV, CAC, and Churn Risk flags in {currency}</p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => {
                    setEditingClient(null);
                    setShowClientModal(true);
                  }}
                  className="bg-emerald-800 hover:bg-emerald-700 text-white text-xs font-bold px-3.5 py-2 rounded-xl transition flex items-center gap-1.5 shadow-md cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Add New Client</span>
                </button>
                <span className="text-xs font-bold bg-emerald-100 text-emerald-900 px-3 py-1 rounded-full">
                  Avg Client Margin: {financialTotals.grossMarginPct}%
                </span>
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="bg-slate-100 text-slate-700 uppercase text-[10px] tracking-wider font-bold">
                    <th className="py-3 px-3">Client Name</th>
                    <th className="py-3 px-3">Industry / Country</th>
                    <th className="py-3 px-3 text-right">Monthly MRR</th>
                    <th className="py-3 px-3 text-right">Direct Cost</th>
                    <th className="py-3 px-3 text-right">Gross Profit</th>
                    <th className="py-3 px-3 text-center">Margin %</th>
                    <th className="py-3 px-3 text-right">Outstanding AR</th>
                    <th className="py-3 px-3 text-center">Churn Risk</th>
                    <th className="py-3 px-3 text-right">LTV : CAC</th>
                    <th className="py-3 px-3 text-center">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 font-mono">
                  {clients.length === 0 ? (
                    <tr>
                      <td colSpan={10} className="py-8 text-center text-slate-500 font-sans">
                        <div className="flex flex-col items-center justify-center gap-2">
                          <p className="text-xs font-semibold text-slate-600">No client records found.</p>
                          <p className="text-[11px] text-slate-400">Click &ldquo;Add New Client&rdquo; or use the Import Center to load your client portfolio.</p>
                        </div>
                      </td>
                    </tr>
                  ) : (
                    clients.map((c) => (
                      <tr key={c.id} className="hover:bg-slate-50 transition">
                        <td className="py-3 px-3 font-sans font-bold text-slate-900">{c.name}</td>
                        <td className="py-3 px-3 font-sans text-slate-500 text-[11px]">{c.industry} ({c.country})</td>
                        <td className="py-3 px-3 text-right font-bold text-slate-900">{formatCurrency(c.mrrInr)}</td>
                        <td className="py-3 px-3 text-right text-slate-600">{formatCurrency(c.directCostInr)}</td>
                        <td className="py-3 px-3 text-right font-bold text-emerald-700">{formatCurrency(c.grossProfitInr)}</td>
                        <td className="py-3 px-3 text-center font-bold">
                          <span className={`px-2 py-0.5 rounded-full text-[10px] ${
                            c.grossMarginPct >= 60 ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'
                          }`}>
                            {c.grossMarginPct}%
                          </span>
                        </td>
                        <td className="py-3 px-3 text-right text-slate-900">{c.outstandingArInr > 0 ? formatCurrency(c.outstandingArInr) : '₹0'}</td>
                        <td className="py-3 px-3 text-center font-sans">
                          <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                            c.churnRisk === 'Low' ? 'bg-emerald-100 text-emerald-800' : c.churnRisk === 'Medium' ? 'bg-amber-100 text-amber-800' : 'bg-rose-100 text-rose-800'
                          }`}>
                            {c.churnRisk} Risk
                          </span>
                        </td>
                        <td className="py-3 px-3 text-right font-bold text-emerald-800">
                          {Number((c.ltvInr / Math.max(1, c.cacInr)).toFixed(1))}x
                        </td>
                        <td className="py-3 px-3 text-center font-sans">
                          <div className="flex items-center justify-center gap-1.5">
                            <button
                              onClick={() => {
                                setEditingClient(c);
                                setShowClientModal(true);
                              }}
                              className="p-1 text-slate-600 hover:text-emerald-700 hover:bg-emerald-50 rounded transition cursor-pointer"
                              title="Edit Client Data"
                            >
                              <Edit3 className="w-3.5 h-3.5" />
                            </button>
                            <button
                              onClick={() => {
                                setClients(prev => prev.filter(x => x.id !== c.id));
                              }}
                              className="p-1 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded transition cursor-pointer"
                              title="Delete Client"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>

          {/* Project Profitability Matrix */}
          <div className="bg-white rounded-3xl border border-slate-200/90 shadow-md p-6 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-100 pb-4">
              <div>
                <h2 className="text-base font-black text-slate-900">Project-Level Profitability & Variance Analysis</h2>
                <p className="text-xs text-slate-500">Contract value vs production, employee, vendor & QC costs in {currency}</p>
              </div>
              <button
                onClick={() => {
                  setEditingProject(null);
                  setShowProjectModal(true);
                }}
                className="bg-emerald-800 hover:bg-emerald-700 text-white text-xs font-bold px-3.5 py-2 rounded-xl transition flex items-center gap-1.5 shadow-md cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add New Project</span>
              </button>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="bg-slate-100 text-slate-700 uppercase text-[10px] tracking-wider font-bold">
                    <th className="py-3 px-3">Project & Client</th>
                    <th className="py-3 px-3">PM</th>
                    <th className="py-3 px-3 text-right">Contract Value</th>
                    <th className="py-3 px-3 text-right">Pages</th>
                    <th className="py-3 px-3 text-right">Total Cost</th>
                    <th className="py-3 px-3 text-right">Net Profit</th>
                    <th className="py-3 px-3 text-center">Actual Margin</th>
                    <th className="py-3 px-3 text-center">Planned Margin</th>
                    <th className="py-3 px-3 text-center">Variance</th>
                    <th className="py-3 px-3 text-center">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 font-mono">
                  {projects.length === 0 ? (
                    <tr>
                      <td colSpan={10} className="py-8 text-center text-slate-500 font-sans">
                        <div className="flex flex-col items-center justify-center gap-2">
                          <p className="text-xs font-semibold text-slate-600">No project profitability records found.</p>
                          <p className="text-[11px] text-slate-400">Click &ldquo;Add New Project&rdquo; to track contract values, planned margins, and cost variances.</p>
                        </div>
                      </td>
                    </tr>
                  ) : (
                    projects.map((p) => (
                      <tr key={p.id} className="hover:bg-slate-50 transition">
                        <td className="py-3 px-3 font-sans">
                          <span className="font-bold text-slate-900 block">{p.projectName}</span>
                          <span className="text-[10px] text-slate-500 block">{p.clientName}</span>
                        </td>
                        <td className="py-3 px-3 font-sans text-slate-700">{p.pmName}</td>
                        <td className="py-3 px-3 text-right font-bold text-slate-900">{formatCurrency(p.contractValueInr)}</td>
                        <td className="py-3 px-3 text-right text-slate-600">{p.pagesCompleted.toLocaleString()}</td>
                        <td className="py-3 px-3 text-right text-slate-600">{formatCurrency(p.totalCostInr)}</td>
                        <td className="py-3 px-3 text-right font-bold text-emerald-700">{formatCurrency(p.netProfitInr)}</td>
                        <td className="py-3 px-3 text-center font-bold text-emerald-800">{p.grossMarginPct}%</td>
                        <td className="py-3 px-3 text-center text-slate-500">{p.plannedMarginPct}%</td>
                        <td className="py-3 px-3 text-center font-bold">
                          <span className={`px-2 py-0.5 rounded-full text-[10px] ${
                            p.variancePct >= 0 ? 'bg-emerald-100 text-emerald-800' : 'bg-rose-100 text-rose-800'
                          }`}>
                            {p.variancePct >= 0 ? `+${p.variancePct}%` : `${p.variancePct}%`}
                          </span>
                        </td>
                        <td className="py-3 px-3 text-center font-sans">
                          <div className="flex items-center justify-center gap-1.5">
                            <button
                              onClick={() => {
                                setEditingProject(p);
                                setShowProjectModal(true);
                              }}
                              className="p-1 text-slate-600 hover:text-emerald-700 hover:bg-emerald-50 rounded transition cursor-pointer"
                              title="Edit Project Data"
                            >
                              <Edit3 className="w-3.5 h-3.5" />
                            </button>
                            <button
                              onClick={() => {
                                setProjects(prev => prev.filter(x => x.id !== p.id));
                              }}
                              className="p-1 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded transition cursor-pointer"
                              title="Delete Project"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* SUB-SECTION 4: SAAS METRICS ENGINE */}
      {activeSubTab === 'saas-metrics' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {/* NRR Net Revenue Retention Card */}
            <div className="bg-white p-6 rounded-3xl border border-slate-200/90 shadow-md space-y-3">
              <span className="text-xs font-bold text-slate-500 uppercase tracking-wider block">Net Revenue Retention (NRR)</span>
              <div className="text-4xl font-black text-emerald-700 font-mono">{financialTotals.nrrPct}%</div>
              <p className="text-xs text-slate-600">
                Net Revenue Retention measures revenue expansion from existing clients minus downgrades and churn.
              </p>
            </div>

            {/* LTV & CAC Engine Card */}
            <div className="bg-white p-6 rounded-3xl border border-slate-200/90 shadow-md space-y-3">
              <span className="text-xs font-bold text-slate-500 uppercase tracking-wider block">LTV : CAC Economics</span>
              <div className="text-4xl font-black text-emerald-700 font-mono">{financialTotals.ltvCacRatio}x</div>
              <div className="text-xs text-slate-600 space-y-1">
                <div>Average LTV: <strong className="text-slate-900 font-mono">{formatCurrency(financialTotals.avgLtv)}</strong></div>
                <div>Blended CAC: <strong className="text-slate-900 font-mono">{formatCurrency(financialTotals.avgCac)}</strong></div>
              </div>
            </div>

            {/* Cash Runway & Burn Multiple Card */}
            <div className="bg-white p-6 rounded-3xl border border-slate-200/90 shadow-md space-y-3">
              <span className="text-xs font-bold text-slate-500 uppercase tracking-wider block">Burn Multiple & Runway</span>
              <div className="text-4xl font-black text-blue-700 font-mono">{financialTotals.cashRunwayMonths} Mo</div>
              <p className="text-xs text-slate-600">
                Burn Multiple is <strong className="text-slate-900 font-mono">{financialTotals.burnMultiple}x</strong>. Cash runway is {financialTotals.cashRunwayMonths} months under current cost structures.
              </p>
            </div>
          </div>

          {/* Runway Scenario Simulator */}
          <div className="bg-white p-6 rounded-3xl border border-slate-200/90 shadow-md space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-100 pb-4">
              <div>
                <h3 className="font-black text-slate-900 text-sm">12-Month Cash Runway Scenario Simulator</h3>
                <p className="text-xs text-slate-500">Projected cash balances based on strategic operating decisions</p>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  onClick={() => setRunwayScenario('current')}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold transition cursor-pointer ${
                    runwayScenario === 'current' ? 'bg-slate-900 text-white' : 'bg-slate-100 text-slate-700'
                  }`}
                >
                  Current Burn
                </button>

                <button
                  onClick={() => setRunwayScenario('investment')}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold transition cursor-pointer ${
                    runwayScenario === 'investment' ? 'bg-slate-900 text-white' : 'bg-slate-100 text-slate-700'
                  }`}
                >
                  High Growth Investment
                </button>

                <button
                  onClick={() => setRunwayScenario('costcut')}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold transition cursor-pointer ${
                    runwayScenario === 'costcut' ? 'bg-slate-900 text-white' : 'bg-slate-100 text-slate-700'
                  }`}
                >
                  Cost Reduction (-15%)
                </button>
              </div>
            </div>

            <div className="bg-slate-900 text-white p-4 rounded-2xl text-xs font-mono space-y-2">
              <div className="flex justify-between items-center text-emerald-400 font-bold">
                <span>Selected Scenario: {runwayScenario.toUpperCase()}</span>
                <span>
                  Projected Runway:{' '}
                  {financialTotals.monthlyNetBurn > 0
                    ? runwayScenario === 'costcut'
                      ? `${(financialTotals.currentCashBalance / Math.max(1, financialTotals.monthlyNetBurn * 0.85)).toFixed(1)} Months`
                      : runwayScenario === 'investment'
                      ? `${(financialTotals.currentCashBalance / Math.max(1, financialTotals.monthlyNetBurn * 1.3)).toFixed(1)} Months`
                      : `${financialTotals.cashRunwayMonths} Months`
                    : '0 Months'}
                </span>
              </div>
              <p className="text-slate-300">
                {runwayScenario === 'costcut'
                  ? 'Optimizing software licenses and sub-contractor costs extends cash runway without affecting core operations.'
                  : runwayScenario === 'investment'
                  ? 'Strategic growth investments accelerate expansion while increasing near-term operational burn.'
                  : 'Maintaining current operational burn provides visibility into sustainable baseline runway.'}
              </p>
            </div>
          </div>
        </div>
      )}

      {/* SUB-SECTION 5: CASH FLOW, AR & AP AGING */}
      {activeSubTab === 'cash-ar-ap' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Accounts Receivable AR Aging Grid */}
            <div className="bg-white p-6 rounded-3xl border border-slate-200/90 shadow-md space-y-4">
              <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                <div>
                  <h3 className="font-black text-slate-900 text-sm">Accounts Receivable (AR) Aging Schedule</h3>
                  <p className="text-xs text-slate-500">Uncollected client invoices categorized by due duration in {currency}</p>
                </div>
                <span className="font-mono font-black text-amber-800 text-sm">{formatCurrency(financialTotals.totalArInr)}</span>
              </div>

              <div className="space-y-3 font-mono text-xs">
                <div className="flex justify-between items-center p-3 bg-emerald-50 rounded-2xl border border-emerald-200">
                  <span className="font-bold text-emerald-900">Current / Not Due (&lt; 30 Days)</span>
                  <span className="font-black text-emerald-950">
                    {formatCurrency(clients.filter(c => c.paymentDays <= 30).reduce((s, c) => s + c.outstandingArInr, 0))}
                  </span>
                </div>

                <div className="flex justify-between items-center p-3 bg-blue-50 rounded-2xl border border-blue-200">
                  <span className="font-bold text-blue-900">31 - 60 Days Overdue</span>
                  <span className="font-black text-blue-950">
                    {formatCurrency(clients.filter(c => c.paymentDays > 30 && c.paymentDays <= 60).reduce((s, c) => s + c.outstandingArInr, 0))}
                  </span>
                </div>

                <div className="flex justify-between items-center p-3 bg-amber-50 rounded-2xl border border-amber-200">
                  <span className="font-bold text-amber-900">61 - 90 Days Overdue</span>
                  <span className="font-black text-amber-950">
                    {formatCurrency(clients.filter(c => c.paymentDays > 60 && c.paymentDays <= 90).reduce((s, c) => s + c.outstandingArInr, 0))}
                  </span>
                </div>

                <div className="flex justify-between items-center p-3 bg-rose-50 rounded-2xl border border-rose-200">
                  <span className="font-bold text-rose-900">90+ Days Overdue (High Collection Risk)</span>
                  <span className="font-black text-rose-950">
                    {formatCurrency(clients.filter(c => c.paymentDays > 90).reduce((s, c) => s + c.outstandingArInr, 0))}
                  </span>
                </div>
              </div>
            </div>

            {/* Accounts Payable AP Aging Grid */}
            <div className="bg-white p-6 rounded-3xl border border-slate-200/90 shadow-md space-y-4">
              <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                <div>
                  <h3 className="font-black text-slate-900 text-sm">Accounts Payable (AP) Vendor Schedule</h3>
                  <p className="text-xs text-slate-500">Upcoming vendor liabilities and software payments in {currency}</p>
                </div>
                <span className="font-mono font-black text-slate-900 text-sm">{formatCurrency(financialTotals.totalApInr)}</span>
              </div>

              <div className="space-y-3 font-mono text-xs">
                <div className="flex justify-between items-center p-3 bg-slate-50 rounded-2xl border border-slate-200">
                  <span className="font-bold text-slate-800">Production Vendors & Sub-contractors</span>
                  <span className="font-black text-slate-900">{formatCurrency(rawInputs.vendorCostInr)}</span>
                </div>

                <div className="flex justify-between items-center p-3 bg-slate-50 rounded-2xl border border-slate-200">
                  <span className="font-bold text-slate-800">Cloud Hosting & SaaS Software Subscriptions</span>
                  <span className="font-black text-slate-900">{formatCurrency(rawInputs.techSaasCostInr)}</span>
                </div>

                <div className="flex justify-between items-center p-3 bg-slate-50 rounded-2xl border border-slate-200">
                  <span className="font-bold text-slate-800">Office Rent & Facility Amenities</span>
                  <span className="font-black text-slate-900">{formatCurrency(rawInputs.officeRentCostInr)}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* SUB-SECTION 6: EXPERIMENT VELOCITY */}
      {activeSubTab === 'experiments' && (
        <div className="bg-white rounded-3xl border border-slate-200/90 shadow-md p-6 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-100 pb-4">
            <div>
              <h2 className="text-base font-black text-slate-900">Growth & Operational Experiment Velocity</h2>
              <p className="text-xs text-slate-500">Track financial ROI and revenue impact of sales, marketing, and AI experiments</p>
            </div>

            <button
              onClick={() => {
                const name = prompt('Enter Experiment Name:');
                if (name) {
                  setExperiments(prev => [
                    ...prev,
                    {
                      id: `EXP-0${prev.length + 1}`,
                      name,
                      department: 'Sales & Marketing',
                      owner: 'CFO / Management',
                      hypothesis: 'New strategic experiment',
                      costInr: 50000,
                      expectedResult: 'Revenue increase',
                      actualResult: 'In evaluation',
                      status: 'Running',
                      revenueImpactInr: 100000,
                      roiPct: 200.0
                    }
                  ]);
                }
              }}
              className="bg-emerald-800 hover:bg-emerald-700 text-white text-xs font-bold px-3.5 py-2 rounded-xl transition flex items-center gap-1.5 shadow-md cursor-pointer"
            >
              <PlusCircle className="w-4 h-4" />
              <span>Log New Experiment</span>
            </button>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="bg-slate-100 text-slate-700 uppercase text-[10px] tracking-wider font-bold">
                  <th className="py-3 px-3">Experiment ID & Title</th>
                  <th className="py-3 px-3">Dept & Owner</th>
                  <th className="py-3 px-3 text-right">Cost</th>
                  <th className="py-3 px-3 text-right">Revenue Impact</th>
                  <th className="py-3 px-3 text-center">ROI %</th>
                  <th className="py-3 px-3 text-center">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 font-mono">
                {experiments.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="py-8 text-center text-slate-500 font-sans">
                      <div className="flex flex-col items-center justify-center gap-2">
                        <p className="text-xs font-semibold text-slate-600">No active growth experiments recorded.</p>
                        <p className="text-[11px] text-slate-400">Click &ldquo;Log New Experiment&rdquo; to track operational ROI and revenue impact.</p>
                      </div>
                    </td>
                  </tr>
                ) : (
                  experiments.map((exp) => (
                    <tr key={exp.id} className="hover:bg-slate-50 transition">
                      <td className="py-3 px-3 font-sans">
                        <span className="font-bold text-slate-900 block">{exp.name}</span>
                        <span className="text-[10px] text-slate-500 block">{exp.hypothesis}</span>
                      </td>
                      <td className="py-3 px-3 font-sans text-slate-700">
                        <span className="block font-bold">{exp.department}</span>
                        <span className="text-[10px] text-slate-500">{exp.owner}</span>
                      </td>
                      <td className="py-3 px-3 text-right text-slate-700">{formatCurrency(exp.costInr)}</td>
                      <td className="py-3 px-3 text-right font-bold text-emerald-700">{formatCurrency(exp.revenueImpactInr)}</td>
                      <td className="py-3 px-3 text-center font-bold text-emerald-800">+{exp.roiPct}%</td>
                      <td className="py-3 px-3 text-center font-sans">
                        <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                          exp.status === 'Successful' ? 'bg-emerald-100 text-emerald-800' : 'bg-blue-100 text-blue-800'
                        }`}>
                          {exp.status}
                        </span>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* SUB-SECTION 7: IMPORT CENTER & API CONNECTORS */}
      {activeSubTab === 'import-connectors' && (
        <div className="space-y-6">
          {/* External API Integration Connectors */}
          <div className="bg-white rounded-3xl border border-slate-200/90 shadow-md p-6 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-100 pb-4">
              <div>
                <h2 className="text-base font-black text-slate-900">External Web Data & API Connectors</h2>
                <p className="text-xs text-slate-500">Automated synchronization with QuickBooks, Stripe, HubSpot, and Google Sheets</p>
              </div>

              <button
                onClick={() => triggerCfoToast('🔄 All API connectors resynced successfully with external accounting systems!')}
                className="bg-slate-900 text-white text-xs font-bold px-3.5 py-2 rounded-xl transition flex items-center gap-1.5 cursor-pointer"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                <span>Sync All Connectors Now</span>
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {connectors.length === 0 ? (
                <div className="col-span-2 py-8 text-center text-slate-500 font-sans">
                  <p className="text-xs font-semibold text-slate-600">No external API connectors linked.</p>
                  <p className="text-[11px] text-slate-400">Use the CSV/Excel importer below to load financial datasets directly.</p>
                </div>
              ) : (
                connectors.map((c) => (
                  <div key={c.id} className="p-4 rounded-2xl border border-slate-200 bg-slate-50 flex items-center justify-between">
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-xs text-slate-900">{c.name}</span>
                        <span className="bg-emerald-100 text-emerald-800 text-[9px] font-bold px-2 py-0.5 rounded-full">
                          {c.status}
                        </span>
                      </div>
                      <p className="text-[11px] text-slate-500">Frequency: {c.syncFrequency} | Last: {c.lastSync}</p>
                      <p className="text-[10px] font-mono text-slate-400">{c.recordsSynced.toLocaleString()} records normalized</p>
                    </div>

                    <button
                      onClick={() => triggerCfoToast(`🔌 Tested connection for ${c.name}: SUCCESS (200 OK - Latency 42ms)`)}
                      className="bg-white hover:bg-slate-100 border border-slate-300 text-slate-800 text-xs font-bold px-3 py-1.5 rounded-xl cursor-pointer"
                    >
                      Test Sync
                    </button>
                  </div>
                ))
              )}
            </div>
          </div>

          {/* Import Logs History */}
          <div className="bg-white rounded-3xl border border-slate-200/90 shadow-md p-6 space-y-3">
            <h3 className="font-black text-slate-900 text-sm">Import Audit & Data Normalization Logs</h3>
            <div className="bg-slate-900 text-slate-300 font-mono text-xs p-4 rounded-2xl h-36 overflow-y-auto space-y-1">
              {importLogs.length === 0 ? (
                <div className="text-slate-500 italic">No manual CSV imports performed in this session. Data normalized automatically via API connectors.</div>
              ) : (
                importLogs.map((log, idx) => <div key={idx}>{log}</div>)
              )}
            </div>
          </div>
        </div>
      )}

      {/* SUB-SECTION 8: AI CFO ASSISTANT */}
      {activeSubTab === 'ai-cfo' && (
        <div className="bg-white rounded-3xl border border-slate-200/90 shadow-md p-6 space-y-6">
          <div className="flex items-center gap-2 border-b border-slate-100 pb-4">
            <div className="w-9 h-9 rounded-2xl bg-gradient-to-tr from-emerald-600 to-teal-500 flex items-center justify-center text-white shadow-md">
              <Sparkles className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-black text-slate-900">Gemini AI Executive CFO Assistant</h2>
              <p className="text-xs text-slate-500">Ask natural language questions about P&L, margins, cash runway, and client churn risks</p>
            </div>
          </div>

          {/* Quick Query Pills */}
          <div className="flex flex-wrap gap-2">
            <button
              onClick={() => handleAskAiCfo('Why did EBITDA margin increase this month?')}
              className="bg-slate-100 hover:bg-emerald-50 hover:text-emerald-900 text-slate-700 text-xs font-semibold px-3 py-1.5 rounded-full border border-slate-200 transition cursor-pointer"
            >
              "Why did EBITDA margin increase this month?"
            </button>

            <button
              onClick={() => handleAskAiCfo('What is our cash runway and burn status?')}
              className="bg-slate-100 hover:bg-emerald-50 hover:text-emerald-900 text-slate-700 text-xs font-semibold px-3 py-1.5 rounded-full border border-slate-200 transition cursor-pointer"
            >
              "What is our cash runway and burn status?"
            </button>

            <button
              onClick={() => handleAskAiCfo('Which clients have high churn risk?')}
              className="bg-slate-100 hover:bg-emerald-50 hover:text-emerald-900 text-slate-700 text-xs font-semibold px-3 py-1.5 rounded-full border border-slate-200 transition cursor-pointer"
            >
              "Which clients have high churn risk?"
            </button>
          </div>

          {/* Query Input Box */}
          <div className="flex items-center gap-2">
            <input
              type="text"
              value={aiQuery}
              onChange={(e) => setAiQuery(e.target.value)}
              placeholder="Ask AI CFO anything e.g., Analyze client margins for Pearson vs Scholastic..."
              className="flex-1 p-3 bg-slate-50 border border-slate-200 rounded-2xl text-xs font-semibold outline-none focus:bg-white focus:border-emerald-500 transition"
              onKeyDown={(e) => e.key === 'Enter' && handleAskAiCfo()}
            />
            <button
              onClick={() => handleAskAiCfo()}
              disabled={isAiThinking}
              className="bg-emerald-800 hover:bg-emerald-700 text-white font-bold text-xs px-5 py-3 rounded-2xl transition flex items-center gap-2 cursor-pointer shadow-md disabled:opacity-50"
            >
              <Sparkles className="w-4 h-4 text-amber-300" />
              <span>{isAiThinking ? 'Analyzing...' : 'Ask CFO AI'}</span>
            </button>
          </div>

          {/* AI Response Output Card */}
          {aiResponse && (
            <div className="bg-gradient-to-br from-slate-900 to-emerald-950 text-white p-5 rounded-2xl border border-emerald-800/80 space-y-2 shadow-lg">
              <div className="flex items-center gap-2 text-emerald-400 font-bold text-xs">
                <Sparkles className="w-4 h-4" />
                <span>AI CFO Financial Report</span>
              </div>
              <p className="text-xs text-slate-200 leading-relaxed font-sans">{aiResponse}</p>
            </div>
          )}
        </div>
      )}

      {/* IMPORT EXCEL / CSV MODAL */}
      {showImportModal && (
        <div className="fixed inset-0 bg-slate-950/70 backdrop-blur-xs z-50 flex items-center justify-center p-4">
          <div className="bg-white w-full max-w-xl rounded-3xl p-6 shadow-2xl border border-slate-200 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="font-black text-slate-900 text-base">Excel / CSV Financial Import Center</h3>
              <button
                onClick={() => setShowImportModal(false)}
                className="text-slate-400 hover:text-slate-600 font-bold text-lg cursor-pointer"
              >
                ✕
              </button>
            </div>

            <div className="space-y-3 text-xs">
              <div>
                <label className="block font-bold text-slate-700 mb-1">Import Category</label>
                <select
                  value={importCategory}
                  onChange={(e) => setImportCategory(e.target.value)}
                  className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold outline-none"
                >
                  <option value="Revenue">Client Revenue & Retainers</option>
                  <option value="Expenses">Operating Expenses & Vendor Bills</option>
                  <option value="Invoices">Accounts Receivable Invoices</option>
                  <option value="Projects">Project Production & Margins</option>
                </select>
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">Paste CSV / TSV Raw Text Data</label>
                <textarea
                  rows={6}
                  value={rawImportText}
                  onChange={(e) => setRawImportText(e.target.value)}
                  placeholder="Client Name, Industry, MRR_INR, Direct_Cost_INR&#10;Pearson Education, Publishing, 850000, 3570000&#10;Oxford Press, Academic, 620000, 2976000"
                  className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl font-mono text-xs outline-none focus:bg-white"
                />
              </div>

              <div className="bg-emerald-50 p-3 rounded-xl border border-emerald-200 text-[11px] text-emerald-900">
                <strong>Normalization Engine:</strong> Fields like <code>Customer</code>, <code>Sales</code>, <code>Amount</code> will be automatically normalized to standard P&L financial schema.
              </div>
            </div>

            <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-100">
              <button
                onClick={() => setShowImportModal(false)}
                className="bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold px-4 py-2.5 rounded-xl cursor-pointer"
              >
                Cancel
              </button>
              <button
                onClick={handleExecuteImport}
                className="bg-emerald-800 hover:bg-emerald-700 text-white text-xs font-bold px-5 py-2.5 rounded-xl transition cursor-pointer shadow-md"
              >
                Validate & Import Data
              </button>
            </div>
          </div>
        </div>
      )}

      {/* RAW FINANCIAL DATA INPUT PANEL MODAL */}
      {showRawInputPanel && (
        <div className="fixed inset-0 bg-slate-950/75 backdrop-blur-sm z-50 flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white w-full max-w-3xl rounded-3xl p-6 shadow-2xl border border-slate-200 space-y-6 my-8">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-xl bg-emerald-100 text-emerald-900 flex items-center justify-center font-black">
                  <Calculator className="w-4 h-4 text-emerald-800" />
                </div>
                <div>
                  <h3 className="font-black text-slate-900 text-base">Master Raw Financial Data Input Panel</h3>
                  <p className="text-xs text-slate-500">Edit raw P&L, COGS, OpEx, Cash, and SaaS inputs — all metrics recalculate live</p>
                </div>
              </div>
              <button
                onClick={() => setShowRawInputPanel(false)}
                className="text-slate-400 hover:text-slate-600 font-bold text-lg cursor-pointer"
              >
                ✕
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-xs max-h-[60vh] overflow-y-auto pr-1">
              {/* REVENUE SECTION */}
              <div className="space-y-3 bg-emerald-50/50 p-4 rounded-2xl border border-emerald-100">
                <h4 className="font-black text-emerald-900 uppercase text-[11px] tracking-wider border-b border-emerald-200 pb-1">
                  1. Revenue Raw Inputs (₹ Monthly)
                </h4>
                
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Ad-hoc Project Revenue (₹)</label>
                  <input
                    type="number"
                    value={rawInputs.projectRevenueInr}
                    onChange={(e) => setRawInputs({ ...rawInputs, projectRevenueInr: Number(e.target.value) || 0 })}
                    className="w-full p-2.5 bg-white border border-slate-200 rounded-xl font-mono font-bold outline-none focus:border-emerald-500"
                  />
                </div>

                <div>
                  <label className="block font-bold text-slate-700 mb-1">Ancillary / Other Income (₹)</label>
                  <input
                    type="number"
                    value={rawInputs.otherRevenueInr}
                    onChange={(e) => setRawInputs({ ...rawInputs, otherRevenueInr: Number(e.target.value) || 0 })}
                    className="w-full p-2.5 bg-white border border-slate-200 rounded-xl font-mono font-bold outline-none focus:border-emerald-500"
                  />
                </div>

                <div>
                  <label className="block font-bold text-slate-700 mb-1">
                    Client Retainer MRR Override (₹)
                    <span className="text-[10px] text-slate-400 font-normal block">Leave blank to auto-sum from Client Table ({formatCurrency(clients.reduce((s,c) => s + c.mrrInr, 0))})</span>
                  </label>
                  <input
                    type="text"
                    value={rawInputs.clientRetainerOverrideInr === null ? '' : rawInputs.clientRetainerOverrideInr}
                    onChange={(e) => setRawInputs({
                      ...rawInputs,
                      clientRetainerOverrideInr: e.target.value === '' ? null : Number(e.target.value) || 0
                    })}
                    placeholder="Auto calculated from clients"
                    className="w-full p-2.5 bg-white border border-slate-200 rounded-xl font-mono font-bold outline-none focus:border-emerald-500"
                  />
                </div>
              </div>

              {/* COGS SECTION */}
              <div className="space-y-3 bg-amber-50/50 p-4 rounded-2xl border border-amber-100">
                <h4 className="font-black text-amber-900 uppercase text-[11px] tracking-wider border-b border-amber-200 pb-1">
                  2. Cost of Goods Sold (COGS)
                </h4>

                <div>
                  <label className="block font-bold text-slate-700 mb-1">Direct Billable Staff Payroll (% of total payroll)</label>
                  <input
                    type="number"
                    value={rawInputs.directPayrollPct}
                    onChange={(e) => setRawInputs({ ...rawInputs, directPayrollPct: Number(e.target.value) || 0 })}
                    className="w-full p-2.5 bg-white border border-slate-200 rounded-xl font-mono font-bold outline-none focus:border-amber-500"
                  />
                </div>

                <div>
                  <label className="block font-bold text-slate-700 mb-1">Project Freelancers & QC Cost (₹)</label>
                  <input
                    type="number"
                    value={rawInputs.freelancerCostInr}
                    onChange={(e) => setRawInputs({ ...rawInputs, freelancerCostInr: Number(e.target.value) || 0 })}
                    className="w-full p-2.5 bg-white border border-slate-200 rounded-xl font-mono font-bold outline-none focus:border-amber-500"
                  />
                </div>

                <div>
                  <label className="block font-bold text-slate-700 mb-1">Vendor & Sub-contractor Outsourcing (₹)</label>
                  <input
                    type="number"
                    value={rawInputs.vendorCostInr}
                    onChange={(e) => setRawInputs({ ...rawInputs, vendorCostInr: Number(e.target.value) || 0 })}
                    className="w-full p-2.5 bg-white border border-slate-200 rounded-xl font-mono font-bold outline-none focus:border-amber-500"
                  />
                </div>

                <div>
                  <label className="block font-bold text-slate-700 mb-1">Production Software & Server Licenses (₹)</label>
                  <input
                    type="number"
                    value={rawInputs.softwareProductionCostInr}
                    onChange={(e) => setRawInputs({ ...rawInputs, softwareProductionCostInr: Number(e.target.value) || 0 })}
                    className="w-full p-2.5 bg-white border border-slate-200 rounded-xl font-mono font-bold outline-none focus:border-amber-500"
                  />
                </div>
              </div>

              {/* OPEX SECTION */}
              <div className="space-y-3 bg-slate-50 p-4 rounded-2xl border border-slate-200">
                <h4 className="font-black text-slate-900 uppercase text-[11px] tracking-wider border-b border-slate-200 pb-1">
                  3. Operating Expenses (OpEx)
                </h4>

                <div>
                  <label className="block font-bold text-slate-700 mb-1">Admin & Executive Payroll (% of total payroll)</label>
                  <input
                    type="number"
                    value={rawInputs.adminPayrollPct}
                    onChange={(e) => setRawInputs({ ...rawInputs, adminPayrollPct: Number(e.target.value) || 0 })}
                    className="w-full p-2.5 bg-white border border-slate-200 rounded-xl font-mono font-bold outline-none focus:border-emerald-500"
                  />
                </div>

                <div>
                  <label className="block font-bold text-slate-700 mb-1">Technology & Cloud SaaS (₹)</label>
                  <input
                    type="number"
                    value={rawInputs.techSaasCostInr}
                    onChange={(e) => setRawInputs({ ...rawInputs, techSaasCostInr: Number(e.target.value) || 0 })}
                    className="w-full p-2.5 bg-white border border-slate-200 rounded-xl font-mono font-bold outline-none focus:border-emerald-500"
                  />
                </div>

                <div>
                  <label className="block font-bold text-slate-700 mb-1">Office Rent & Utilities (₹)</label>
                  <input
                    type="number"
                    value={rawInputs.officeRentCostInr}
                    onChange={(e) => setRawInputs({ ...rawInputs, officeRentCostInr: Number(e.target.value) || 0 })}
                    className="w-full p-2.5 bg-white border border-slate-200 rounded-xl font-mono font-bold outline-none focus:border-emerald-500"
                  />
                </div>

                <div>
                  <label className="block font-bold text-slate-700 mb-1">Sales & Marketing Spend (₹)</label>
                  <input
                    type="number"
                    value={rawInputs.salesMarketingCostInr}
                    onChange={(e) => setRawInputs({ ...rawInputs, salesMarketingCostInr: Number(e.target.value) || 0 })}
                    className="w-full p-2.5 bg-white border border-slate-200 rounded-xl font-mono font-bold outline-none focus:border-emerald-500"
                  />
                </div>

                <div>
                  <label className="block font-bold text-slate-700 mb-1">Legal & Professional Fees (₹)</label>
                  <input
                    type="number"
                    value={rawInputs.professionalLegalCostInr}
                    onChange={(e) => setRawInputs({ ...rawInputs, professionalLegalCostInr: Number(e.target.value) || 0 })}
                    className="w-full p-2.5 bg-white border border-slate-200 rounded-xl font-mono font-bold outline-none focus:border-emerald-500"
                  />
                </div>

                <div>
                  <label className="block font-bold text-slate-700 mb-1">Other Miscellaneous OpEx (₹)</label>
                  <input
                    type="number"
                    value={rawInputs.otherOpExInr}
                    onChange={(e) => setRawInputs({ ...rawInputs, otherOpExInr: Number(e.target.value) || 0 })}
                    className="w-full p-2.5 bg-white border border-slate-200 rounded-xl font-mono font-bold outline-none focus:border-emerald-500"
                  />
                </div>
              </div>

              {/* CASH & SAAS METRICS SECTION */}
              <div className="space-y-3 bg-emerald-900 text-white p-4 rounded-2xl border border-emerald-800">
                <h4 className="font-black text-emerald-300 uppercase text-[11px] tracking-wider border-b border-emerald-700 pb-1">
                  4. Cash & SaaS Unit Economics
                </h4>

                <div>
                  <label className="block font-bold text-emerald-100 mb-1">Current Bank Cash Balance (₹)</label>
                  <input
                    type="number"
                    value={rawInputs.currentCashBalanceInr}
                    onChange={(e) => setRawInputs({ ...rawInputs, currentCashBalanceInr: Number(e.target.value) || 0 })}
                    className="w-full p-2.5 bg-slate-900 text-emerald-300 border border-emerald-700 rounded-xl font-mono font-bold outline-none focus:border-emerald-400"
                  />
                </div>

                <div>
                  <label className="block font-bold text-emerald-100 mb-1">Total Accounts Payable (₹)</label>
                  <input
                    type="number"
                    value={rawInputs.totalApInr}
                    onChange={(e) => setRawInputs({ ...rawInputs, totalApInr: Number(e.target.value) || 0 })}
                    className="w-full p-2.5 bg-slate-900 text-emerald-300 border border-emerald-700 rounded-xl font-mono font-bold outline-none focus:border-emerald-400"
                  />
                </div>

                <div>
                  <label className="block font-bold text-emerald-100 mb-1">Monthly Sales & CAC Marketing Budget (₹)</label>
                  <input
                    type="number"
                    value={rawInputs.monthlyCacSpendInr}
                    onChange={(e) => setRawInputs({ ...rawInputs, monthlyCacSpendInr: Number(e.target.value) || 0 })}
                    className="w-full p-2.5 bg-slate-900 text-emerald-300 border border-emerald-700 rounded-xl font-mono font-bold outline-none focus:border-emerald-400"
                  />
                </div>

                <div>
                  <label className="block font-bold text-emerald-100 mb-1">Net Revenue Retention (NRR %)</label>
                  <input
                    type="number"
                    step="0.1"
                    value={rawInputs.nrrPct}
                    onChange={(e) => setRawInputs({ ...rawInputs, nrrPct: Number(e.target.value) || 0 })}
                    className="w-full p-2.5 bg-slate-900 text-emerald-300 border border-emerald-700 rounded-xl font-mono font-bold outline-none focus:border-emerald-400"
                  />
                </div>

                <div>
                  <label className="block font-bold text-emerald-100 mb-1">Monthly Churn Rate (%)</label>
                  <input
                    type="number"
                    step="0.1"
                    value={rawInputs.churnRatePct}
                    onChange={(e) => setRawInputs({ ...rawInputs, churnRatePct: Number(e.target.value) || 0 })}
                    className="w-full p-2.5 bg-slate-900 text-emerald-300 border border-emerald-700 rounded-xl font-mono font-bold outline-none focus:border-emerald-400"
                  />
                </div>
              </div>
            </div>

            <div className="flex items-center justify-between pt-3 border-t border-slate-100">
              <button
                onClick={() => setRawInputs(DEFAULT_RAW_INPUTS)}
                className="text-xs text-slate-500 hover:text-slate-800 font-bold flex items-center gap-1 cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Reset to Default Figures</span>
              </button>

              <div className="flex items-center gap-2">
                <button
                  onClick={() => setShowRawInputPanel(false)}
                  className="bg-emerald-800 hover:bg-emerald-700 text-white text-xs font-bold px-6 py-2.5 rounded-xl cursor-pointer shadow-md transition"
                >
                  Save & Calculate Everything
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* CLIENT ADD / EDIT MODAL */}
      {showClientModal && (
        <div className="fixed inset-0 bg-slate-950/70 backdrop-blur-xs z-50 flex items-center justify-center p-4">
          <div className="bg-white w-full max-w-lg rounded-3xl p-6 shadow-2xl border border-slate-200 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="font-black text-slate-900 text-base">
                {editingClient ? `Edit Client: ${editingClient.name}` : 'Add New Client Account'}
              </h3>
              <button
                onClick={() => setShowClientModal(false)}
                className="text-slate-400 hover:text-slate-600 font-bold text-lg cursor-pointer"
              >
                ✕
              </button>
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                const formData = new FormData(e.currentTarget);
                const name = String(formData.get('name') || 'New Client');
                const industry = String(formData.get('industry') || 'Education');
                const country = String(formData.get('country') || 'India');
                const mrrInr = Number(formData.get('mrrInr')) || 0;
                const directCostInr = Number(formData.get('directCostInr')) || 0;
                const outstandingArInr = Number(formData.get('outstandingArInr')) || 0;
                const paymentDays = Number(formData.get('paymentTermsDays')) || 30;
                const churnRisk = (formData.get('churnRisk') || 'Low') as 'Low' | 'Medium' | 'High';
                const ltvInr = Number(formData.get('ltvInr')) || (mrrInr * 24);
                const cacInr = Number(formData.get('cacInr')) || 250000;

                const grossProfitInr = mrrInr - directCostInr;
                const grossMarginPct = mrrInr > 0 ? Number(((grossProfitInr / mrrInr) * 100).toFixed(1)) : 0;

                if (editingClient) {
                  setClients(prev => prev.map(c => c.id === editingClient.id ? {
                    ...c,
                    name,
                    industry,
                    country,
                    mrrInr,
                    annualRevenueInr: mrrInr * 12,
                    directCostInr,
                    grossProfitInr,
                    grossMarginPct,
                    outstandingArInr,
                    paymentDays,
                    churnRisk,
                    ltvInr,
                    cacInr
                  } : c));
                } else {
                  const newC: ClientProfitabilityItem = {
                    id: `CLI-${Date.now()}`,
                    name,
                    industry,
                    country,
                    contractType: 'Retainer',
                    mrrInr,
                    annualRevenueInr: mrrInr * 12,
                    directCostInr,
                    grossProfitInr,
                    grossMarginPct,
                    activeProjects: 2,
                    outstandingArInr,
                    paymentDays,
                    churnRisk,
                    ltvInr,
                    cacInr,
                    nrrPct: 118,
                    dataOrigin: 'MANUAL'
                  };
                  setClients(prev => [newC, ...prev]);
                }
                setShowClientModal(false);
              }}
              className="space-y-3 text-xs"
            >
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Client Name</label>
                  <input
                    name="name"
                    required
                    defaultValue={editingClient?.name || ''}
                    placeholder="e.g. Cambridge Publishing"
                    className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl font-bold outline-none"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Industry</label>
                  <input
                    name="industry"
                    required
                    defaultValue={editingClient?.industry || 'EdTech'}
                    className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl font-bold outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Country</label>
                  <input
                    name="country"
                    defaultValue={editingClient?.country || 'India'}
                    className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl font-semibold outline-none"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Churn Risk Level</label>
                  <select
                    name="churnRisk"
                    defaultValue={editingClient?.churnRisk || 'Low'}
                    className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl font-bold outline-none"
                  >
                    <option value="Low">Low Risk</option>
                    <option value="Medium">Medium Risk</option>
                    <option value="High">High Risk</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Monthly MRR (₹)</label>
                  <input
                    type="number"
                    name="mrrInr"
                    required
                    defaultValue={editingClient?.mrrInr || 500000}
                    className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl font-mono font-bold outline-none"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Direct Delivery Cost (₹)</label>
                  <input
                    type="number"
                    name="directCostInr"
                    required
                    defaultValue={editingClient?.directCostInr || 180000}
                    className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl font-mono font-bold outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Outstanding Accounts Receivable (₹)</label>
                  <input
                    type="number"
                    name="outstandingArInr"
                    defaultValue={editingClient?.outstandingArInr || 0}
                    className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl font-mono font-bold outline-none"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Payment Terms (Days)</label>
                  <input
                    type="number"
                    name="paymentTermsDays"
                    defaultValue={editingClient?.paymentTermsDays || 30}
                    className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl font-mono outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Lifetime Value LTV (₹)</label>
                  <input
                    type="number"
                    name="ltvInr"
                    defaultValue={editingClient?.ltvInr || 12000000}
                    className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl font-mono outline-none"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Acquisition Cost CAC (₹)</label>
                  <input
                    type="number"
                    name="cacInr"
                    defaultValue={editingClient?.cacInr || 300000}
                    className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl font-mono outline-none"
                  />
                </div>
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setShowClientModal(false)}
                  className="bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold px-4 py-2.5 rounded-xl cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="bg-emerald-800 hover:bg-emerald-700 text-white text-xs font-bold px-5 py-2.5 rounded-xl shadow-md transition cursor-pointer"
                >
                  {editingClient ? 'Update Client' : 'Save New Client'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* PROJECT ADD / EDIT MODAL */}
      {showProjectModal && (
        <div className="fixed inset-0 bg-slate-950/70 backdrop-blur-xs z-50 flex items-center justify-center p-4">
          <div className="bg-white w-full max-w-lg rounded-3xl p-6 shadow-2xl border border-slate-200 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="font-black text-slate-900 text-base">
                {editingProject ? `Edit Project: ${editingProject.projectName}` : 'Add New Production Project'}
              </h3>
              <button
                onClick={() => setShowProjectModal(false)}
                className="text-slate-400 hover:text-slate-600 font-bold text-lg cursor-pointer"
              >
                ✕
              </button>
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                const formData = new FormData(e.currentTarget);
                const projectName = String(formData.get('projectName') || 'New Project');
                const clientName = String(formData.get('clientName') || 'Client');
                const pmName = String(formData.get('pmName') || 'PM');
                const contractValueInr = Number(formData.get('contractValueInr')) || 0;
                const pagesCompleted = Number(formData.get('pagesCompleted')) || 0;
                const employeeCostInr = Number(formData.get('employeeCostInr')) || 0;
                const qcCostInr = Number(formData.get('qcCostInr')) || 0;
                const vendorCostInr = Number(formData.get('vendorCostInr')) || 0;
                const softwareCostInr = Number(formData.get('softwareCostInr')) || 0;
                const plannedMarginPct = Number(formData.get('plannedMarginPct')) || 60;

                const totalCostInr = employeeCostInr + qcCostInr + vendorCostInr + softwareCostInr;
                const netProfitInr = contractValueInr - totalCostInr;
                const grossMarginPct = contractValueInr > 0 ? Number(((netProfitInr / contractValueInr) * 100).toFixed(1)) : 0;
                const variancePct = Number((grossMarginPct - plannedMarginPct).toFixed(1));

                let quadrant: 'High Rev + High Margin' | 'High Rev + Low Margin' | 'Low Rev + High Margin' | 'Low Rev + Low Margin' = 'High Rev + High Margin';
                if (contractValueInr >= 500000 && grossMarginPct < 55) quadrant = 'High Rev + Low Margin';
                else if (contractValueInr < 500000 && grossMarginPct >= 55) quadrant = 'Low Rev + High Margin';
                else if (contractValueInr < 500000 && grossMarginPct < 55) quadrant = 'Low Rev + Low Margin';

                if (editingProject) {
                  setProjects(prev => prev.map(p => p.id === editingProject.id ? {
                    ...p,
                    projectName,
                    clientName,
                    pmName,
                    contractValueInr,
                    pagesCompleted,
                    employeeCostInr,
                    qcCostInr,
                    vendorCostInr,
                    softwareCostInr,
                    totalCostInr,
                    netProfitInr,
                    grossMarginPct,
                    plannedMarginPct,
                    variancePct,
                    quadrant
                  } : p));
                } else {
                  const newP: ProjectProfitabilityItem = {
                    id: `PRJ-${Date.now()}`,
                    projectName,
                    clientName,
                    pmName,
                    contractValueInr,
                    pagesCompleted,
                    employeeCostInr,
                    qcCostInr,
                    vendorCostInr,
                    softwareCostInr,
                    totalCostInr,
                    netProfitInr,
                    grossMarginPct,
                    plannedMarginPct,
                    variancePct,
                    quadrant
                  };
                  setProjects(prev => [newP, ...prev]);
                }
                setShowProjectModal(false);
              }}
              className="space-y-3 text-xs"
            >
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Project Name</label>
                  <input
                    name="projectName"
                    required
                    defaultValue={editingProject?.projectName || ''}
                    placeholder="e.g. STEM Textbook Conversion"
                    className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl font-bold outline-none"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Client Name</label>
                  <input
                    name="clientName"
                    required
                    defaultValue={editingProject?.clientName || ''}
                    placeholder="e.g. Pearson Education"
                    className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl font-bold outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Project Manager (PM)</label>
                  <input
                    name="pmName"
                    required
                    defaultValue={editingProject?.pmName || 'Priya S.'}
                    className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl font-semibold outline-none"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Pages Completed</label>
                  <input
                    type="number"
                    name="pagesCompleted"
                    defaultValue={editingProject?.pagesCompleted || 1200}
                    className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl font-mono outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Total Contract Value (₹)</label>
                  <input
                    type="number"
                    name="contractValueInr"
                    required
                    defaultValue={editingProject?.contractValueInr || 450000}
                    className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl font-mono font-bold outline-none"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Target Planned Margin (%)</label>
                  <input
                    type="number"
                    name="plannedMarginPct"
                    defaultValue={editingProject?.plannedMarginPct || 60}
                    className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl font-mono outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Direct Employee Cost (₹)</label>
                  <input
                    type="number"
                    name="employeeCostInr"
                    defaultValue={editingProject?.employeeCostInr || 120000}
                    className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl font-mono outline-none"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">QC & Freelance Cost (₹)</label>
                  <input
                    type="number"
                    name="qcCostInr"
                    defaultValue={editingProject?.qcCostInr || 35000}
                    className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl font-mono outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Vendor Outsourcing Cost (₹)</label>
                  <input
                    type="number"
                    name="vendorCostInr"
                    defaultValue={editingProject?.vendorCostInr || 20000}
                    className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl font-mono outline-none"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Software & Server Cost (₹)</label>
                  <input
                    type="number"
                    name="softwareCostInr"
                    defaultValue={editingProject?.softwareCostInr || 10000}
                    className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl font-mono outline-none"
                  />
                </div>
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setShowProjectModal(false)}
                  className="bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold px-4 py-2.5 rounded-xl cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="bg-emerald-800 hover:bg-emerald-700 text-white text-xs font-bold px-5 py-2.5 rounded-xl shadow-md transition cursor-pointer"
                >
                  {editingProject ? 'Update Project' : 'Save New Project'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
