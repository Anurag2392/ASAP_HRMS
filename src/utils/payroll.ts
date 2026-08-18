import { Employee, SalaryRules } from '../types';

export interface FFInput {
  monthlyGross?: number;
  basic?: number;
  calendarDaysInExitMonth?: number;
  workedDaysInExitMonth?: number;
  configurableDayBasis?: number;
  elBalance?: number;
  noticeRequiredDays?: number;
  noticeServedDays?: number;
  tenureYears?: number;
  gratuityPercent?: number;
  gratuityEligibleTenureYears?: number;
  bonus?: number;
  arrears?: number;
  overtime?: number;
  reimbursement?: number;
  loanRecovery?: number;
  advanceRecovery?: number;
  assetRecovery?: number;
  otherRecovery?: number;
  pfDeduction?: number;
  esiDeduction?: number;
  ptDeduction?: number;
  tdsDeduction?: number;
}

export interface FnFCalculationInput {
  emp?: Employee;
  lastWorkingDay?: string; // YYYY-MM-DD
  resignationDate?: string;
  servedNoticeDays?: number;
  requiredNoticeDays?: number; // fallback to rules.noticePeriodDays or 60
  unpaidWorkedDaysInFinalMonth?: number;
  totalWorkingDaysInMonth?: number; // 26 or 30 or actual month days
  encashableLeaveBalance?: number; // EL balance
  assetDeductions?: number;
  otherDeductions?: number;
  bonusOrIncentive?: number;
  reimbursementsPending?: number;
  rules?: Partial<SalaryRules>;
}

export interface FnFCalculationResult {
  empId: string;
  empName: string;
  joiningDate: string;
  lastWorkingDay: string;
  tenureYears: number;
  completedYears: number;
  isGratuityEligible: boolean;
  gratuityEligible: boolean;

  // Day Basis
  dayBasis: number;

  // Earnings
  proratedBasic: number;
  proratedGross: number;
  leaveEncashmentAmt: number;
  leaveEncashment: number;
  gratuityAmt: number;
  gratuity: number;
  noticePayAmt: number; // If company owes notice pay to employee
  bonusAmt: number;
  reimbursementAmt: number;
  totalEarnings: number;

  // Deductions
  noticeShortfallDays: number;
  noticeShortfallDeduction: number;
  noticeRecovery: number;
  statutoryPF: number;
  statutoryESI: number;
  statutoryPT: number;
  otherDeductions: number;
  totalDeductions: number;

  // Final Settlement
  netSettlement: number;
  settlementType: 'Payable to Employee' | 'Recoverable from Employee';
  resultType: 'PAYABLE' | 'RECOVERABLE';
  status: 'Pending' | 'In Progress' | 'Settled';
}

/**
 * Calculates Full & Final (F&F) settlement for a departing employee.
 * Handles prorated salary, leave encashment, notice period shortfall recovery,
 * gratuity (5+ years tenure), statutory deductions, and net payable/recoverable result.
 */
export function calculateFullAndFinal(input: FnFCalculationInput | FFInput): FnFCalculationResult {
  // Check if input is FFInput or FnFCalculationInput
  const ffInput = input as FFInput;
  const fnfInput = input as FnFCalculationInput;

  const emp = fnfInput.emp || {
    id: 'EMP-FNF',
    name: 'Departing Employee',
    department: 'General',
    designation: 'Staff',
    joiningDate: '2021-01-01',
    status: 'active',
    ctc: ffInput.monthlyGross || 50000,
  };

  const grossSalary = ffInput.monthlyGross ?? parseFloat(String(emp.ctc || 50000));
  const rules = fnfInput.rules || {};

  const dayBasis = ffInput.configurableDayBasis ?? fnfInput.totalWorkingDaysInMonth ?? rules.configurableDayBasis ?? 30;

  // Basic monthly salary
  const basicPct = rules.basicPct ? rules.basicPct / 100 : 0.5;
  const monthlyBasic = ffInput.basic ?? Math.round(grossSalary * basicPct);

  // Worked Days in final month
  const unpaidWorkedDays = ffInput.workedDaysInExitMonth ?? fnfInput.unpaidWorkedDaysInFinalMonth ?? dayBasis;

  // 1. Tenure Calculation for Gratuity
  let tenureYears = ffInput.tenureYears ?? 0;
  if (!ffInput.tenureYears) {
    const joinDate = new Date(emp.joiningDate || '2021-01-01');
    const exitDate = new Date(fnfInput.lastWorkingDay || new Date().toISOString().split('T')[0]);
    const diffTime = Math.max(0, exitDate.getTime() - joinDate.getTime());
    tenureYears = parseFloat((diffTime / (1000 * 60 * 60 * 24 * 365.25)).toFixed(2));
  }

  const fullYears = Math.floor(tenureYears);
  const remainingMonths = (tenureYears - fullYears) * 12;
  const completedYears = remainingMonths >= 6 ? fullYears + 1 : fullYears;
  const minGratuityTenure = ffInput.gratuityEligibleTenureYears ?? rules.gratuityEligibleTenureYears ?? 5;
  const isGratuityEligible = tenureYears >= minGratuityTenure || completedYears >= minGratuityTenure;

  let gratuityAmt = 0;
  if (isGratuityEligible) {
    if (ffInput.gratuityPercent) {
      gratuityAmt = Math.round(monthlyBasic * (ffInput.gratuityPercent / 100));
    } else {
      const customGratuityPct = rules.gratuityPercent ? rules.gratuityPercent / 100 : 15 / 26;
      gratuityAmt = Math.round(customGratuityPct * monthlyBasic * (completedYears || 1));
    }
  }

  // 2. Prorated Salary in Final Month
  const dailyGross = grossSalary / dayBasis;
  const dailyBasic = monthlyBasic / dayBasis;
  const proratedGross = Math.round(dailyGross * Math.max(0, unpaidWorkedDays));
  const proratedBasic = Math.round(dailyBasic * Math.max(0, unpaidWorkedDays));

  // 3. Leave Encashment
  const elBalance = ffInput.elBalance ?? fnfInput.encashableLeaveBalance ?? 0;
  const leaveEncashmentAmt = Math.round(Math.max(0, elBalance) * dailyBasic);

  // 4. Notice Period Shortfall Recovery
  const requiredNoticeDays = ffInput.noticeRequiredDays ?? fnfInput.requiredNoticeDays ?? rules.noticePeriodDays ?? 60;
  const servedNoticeDays = ffInput.noticeServedDays ?? fnfInput.servedNoticeDays ?? 60;
  const noticeShortfallDays = Math.max(0, requiredNoticeDays - Math.max(0, servedNoticeDays));
  const noticeShortfallDeduction = Math.round(noticeShortfallDays * dailyGross);

  // 5. Statutory & Other Deductions
  const pfOpt = emp.pfOption || rules.pfOption || '12_PERCENT';
  const pfRate = rules.pfPct ? rules.pfPct / 100 : 0.12;
  const defaultPf = pfOpt === 'FIXED_1800'
    ? Math.round(1800 * (Math.max(0, unpaidWorkedDays) / dayBasis))
    : Math.round(proratedBasic * pfRate);
  const statutoryPF = ffInput.pfDeduction ?? defaultPf;

  const esiRate = rules.esiPct ? rules.esiPct / 100 : 0.0075;
  const esiLimit = rules.esiLimit ?? 21000;
  const statutoryESI = ffInput.esiDeduction ?? (grossSalary <= esiLimit ? Math.round(proratedGross * esiRate) : 0);

  const statutoryPT = ffInput.ptDeduction ?? rules.pt ?? 200;

  const extraRecoveries =
    (ffInput.loanRecovery || 0) +
    (ffInput.advanceRecovery || 0) +
    (ffInput.assetRecovery || 0) +
    (ffInput.otherRecovery || 0) +
    (ffInput.tdsDeduction || 0) +
    (fnfInput.assetDeductions || 0) +
    (fnfInput.otherDeductions || 0);

  const bonusAmt = ffInput.bonus || fnfInput.bonusOrIncentive || 0;
  const reimbursementAmt = ffInput.reimbursement || fnfInput.reimbursementsPending || 0;

  // 6. Totals & Net Settlement
  const totalEarnings = proratedGross + leaveEncashmentAmt + gratuityAmt + bonusAmt + reimbursementAmt;
  const totalDeductions = noticeShortfallDeduction + statutoryPF + statutoryESI + statutoryPT + extraRecoveries;

  const netSettlement = totalEarnings - totalDeductions;
  const settlementType = netSettlement >= 0 ? 'Payable to Employee' : 'Recoverable from Employee';
  const resultType = netSettlement >= 0 ? 'PAYABLE' : 'RECOVERABLE';

  return {
    empId: emp.id,
    empName: emp.name,
    joiningDate: emp.joiningDate,
    lastWorkingDay: fnfInput.lastWorkingDay || new Date().toISOString().split('T')[0],
    tenureYears,
    completedYears,
    isGratuityEligible,
    gratuityEligible: isGratuityEligible,
    dayBasis,
    proratedBasic,
    proratedGross,
    leaveEncashmentAmt,
    leaveEncashment: leaveEncashmentAmt,
    gratuityAmt,
    gratuity: gratuityAmt,
    noticePayAmt: 0,
    bonusAmt,
    reimbursementAmt,
    totalEarnings,
    noticeShortfallDays,
    noticeShortfallDeduction,
    noticeRecovery: noticeShortfallDeduction,
    statutoryPF,
    statutoryESI,
    statutoryPT,
    otherDeductions: extraRecoveries,
    totalDeductions,
    netSettlement,
    settlementType,
    resultType,
    status: 'Pending',
  };
}

export interface PayrollTestCaseResult {
  testName: string;
  passed: boolean;
  expected: string;
  actual: string;
  details?: string;
}

export function runPayrollUnitTests(): { allPassed: boolean; results: PayrollTestCaseResult[] } {
  const dummyRules: SalaryRules = {
    basicPct: 50,
    hraPct: 20,
    daPct: 10,
    specialPct: 20,
    pfPct: 12,
    esiPct: 0.75,
    esiLimit: 21000,
    pt: 200,
    elThreshold: 24,
    elAccrualDays: 1,
    slPerYear: 7,
    clPerYear: 7,
    leaveAccrualDays: 1,
    sat2off: true,
    sat4off: true,
    lopDeduct: true,
    noticePeriodDays: 60,
    gratuityEligibleTenureYears: 5,
    configurableDayBasis: 30,
  };

  const dummyEmpIneligible: Employee = {
    id: 'TEST-001',
    name: 'Ineligible Test User',
    department: 'Engineering',
    designation: 'Developer',
    joiningDate: '2023-01-01',
    status: 'active',
    ctc: 60000,
  };

  const dummyEmpEligible: Employee = {
    id: 'TEST-002',
    name: 'Eligible Test User',
    department: 'Production',
    designation: 'Manager',
    joiningDate: '2020-01-01',
    status: 'active',
    ctc: 60000,
  };

  const results: PayrollTestCaseResult[] = [];

  const res1 = calculateFullAndFinal({
    emp: dummyEmpIneligible,
    lastWorkingDay: '2026-08-01',
    servedNoticeDays: 60,
    unpaidWorkedDaysInFinalMonth: 30,
    encashableLeaveBalance: 10,
    rules: dummyRules,
  });

  const test1Passed = !res1.isGratuityEligible && res1.gratuityAmt === 0;
  results.push({
    testName: 'Gratuity Eligibility - Ineligible (< 5 Years)',
    passed: test1Passed,
    expected: 'isGratuityEligible: false, gratuityAmt: 0',
    actual: `isGratuityEligible: ${res1.isGratuityEligible}, gratuityAmt: ${res1.gratuityAmt}`,
  });

  const res2 = calculateFullAndFinal({
    emp: dummyEmpEligible,
    lastWorkingDay: '2026-08-01',
    servedNoticeDays: 60,
    unpaidWorkedDaysInFinalMonth: 30,
    encashableLeaveBalance: 10,
    rules: dummyRules,
  });

  const expectedGratuityApprox = Math.round((15 / 26) * 30000 * res2.completedYears);
  const test2Passed = res2.isGratuityEligible && Math.abs(res2.gratuityAmt - expectedGratuityApprox) < 1000;
  results.push({
    testName: 'Gratuity Eligibility - Eligible (>= 5 Years)',
    passed: test2Passed,
    expected: `isGratuityEligible: true, gratuityAmt: ~${expectedGratuityApprox}`,
    actual: `isGratuityEligible: ${res2.isGratuityEligible}, gratuityAmt: ${res2.gratuityAmt}`,
  });

  const res3 = calculateFullAndFinal({
    emp: dummyEmpIneligible,
    lastWorkingDay: '2026-08-01',
    servedNoticeDays: 20,
    requiredNoticeDays: 60,
    unpaidWorkedDaysInFinalMonth: 10,
    encashableLeaveBalance: 0,
    rules: dummyRules,
  });

  const expectedShortfallDays = 40;
  const expectedDeduction = Math.round(40 * (60000 / 30));
  const test3Passed = res3.noticeShortfallDays === expectedShortfallDays && res3.noticeShortfallDeduction === expectedDeduction;
  results.push({
    testName: 'Notice Shortfall Calculation (40 Days Shortfall)',
    passed: test3Passed,
    expected: `noticeShortfallDays: 40, noticeShortfallDeduction: ${expectedDeduction}`,
    actual: `noticeShortfallDays: ${res3.noticeShortfallDays}, noticeShortfallDeduction: ${res3.noticeShortfallDeduction}`,
  });

  const test4Passed = res3.netSettlement < 0 && res3.settlementType === 'Recoverable from Employee';
  results.push({
    testName: 'Net Settlement - Recoverable from Employee (Negative Net)',
    passed: test4Passed,
    expected: 'settlementType: Recoverable from Employee, netSettlement < 0',
    actual: `settlementType: ${res3.settlementType}, netSettlement: ₹${res3.netSettlement}`,
  });

  const test5Passed = res2.netSettlement > 0 && res2.settlementType === 'Payable to Employee';
  results.push({
    testName: 'Net Settlement - Payable to Employee (Positive Net)',
    passed: test5Passed,
    expected: 'settlementType: Payable to Employee, netSettlement > 0',
    actual: `settlementType: ${res2.settlementType}, netSettlement: ₹${res2.netSettlement}`,
  });

  const allPassed = results.every(r => r.passed);
  return { allPassed, results };
}
