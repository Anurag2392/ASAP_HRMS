import { calculateFullAndFinal, FFInput } from './payroll';

// Simple lightweight test suite for F&F Calculation Engine
export function runFFUnitTests(): { passed: number; failed: number; logs: string[] } {
  const logs: string[] = [];
  let passed = 0;
  let failed = 0;

  const assert = (condition: boolean, testName: string) => {
    if (condition) {
      passed++;
      logs.push(`✅ PASS: ${testName}`);
    } else {
      failed++;
      logs.push(`❌ FAIL: ${testName}`);
    }
  };

  // Test 1: Full Gratuity Eligibility (Tenure >= 5 Years)
  const test1Input: FFInput = {
    monthlyGross: 50000,
    basic: 25000,
    calendarDaysInExitMonth: 30,
    workedDaysInExitMonth: 30,
    configurableDayBasis: 26,
    elBalance: 10,
    noticeRequiredDays: 60,
    noticeServedDays: 60,
    tenureYears: 5.5,
    gratuityPercent: 4.81,
    gratuityEligibleTenureYears: 5,
    bonus: 5000,
    arrears: 0,
    overtime: 0,
    reimbursement: 1000,
    loanRecovery: 0,
    advanceRecovery: 0,
    assetRecovery: 0,
    otherRecovery: 0,
    pfDeduction: 1800,
    esiDeduction: 0,
    ptDeduction: 200,
    tdsDeduction: 1000,
  };
  const res1 = calculateFullAndFinal(test1Input);
  assert(res1.gratuityEligible === true, 'Gratuity eligibility for 5.5 years tenure');
  assert(res1.gratuity === Math.round(25000 * 0.0481), 'Gratuity calculation amount');
  assert(res1.noticeShortfallDays === 0, 'Zero notice shortfall when notice fully served');
  assert(res1.noticeRecovery === 0, 'Zero notice recovery when notice fully served');
  assert(res1.resultType === 'PAYABLE', 'Result type PAYABLE for normal exit');

  // Test 2: Ineligible Gratuity (Tenure < 5 Years)
  const test2Input: FFInput = {
    ...test1Input,
    tenureYears: 3.2,
  };
  const res2 = calculateFullAndFinal(test2Input);
  assert(res2.gratuityEligible === false, 'Ineligible for gratuity when tenure < 5 years');
  assert(res2.gratuity === 0, 'Gratuity amount is 0 when ineligible');

  // Test 3: Notice Shortfall & Recoverable Net Settlement
  const test3Input: FFInput = {
    monthlyGross: 60000,
    basic: 30000,
    calendarDaysInExitMonth: 30,
    workedDaysInExitMonth: 5,
    configurableDayBasis: 26,
    elBalance: 0,
    noticeRequiredDays: 90,
    noticeServedDays: 10, // 80 days shortfall!
    tenureYears: 1.5,
    bonus: 0,
    arrears: 0,
    overtime: 0,
    reimbursement: 0,
    loanRecovery: 20000,
    advanceRecovery: 10000,
    assetRecovery: 5000,
    otherRecovery: 0,
    pfDeduction: 1800,
    esiDeduction: 0,
    ptDeduction: 200,
    tdsDeduction: 0,
  };
  const res3 = calculateFullAndFinal(test3Input);
  assert(res3.noticeShortfallDays === 80, 'Notice shortfall of 80 days');
  assert(res3.noticeRecovery > 0, 'Notice recovery calculated');
  assert(res3.resultType === 'RECOVERABLE', 'Result type RECOVERABLE when recoveries exceed gross');
  assert(res3.netSettlement < 0, 'Net settlement is negative for recoverable result');

  // Test 4: Leave Encashment Precision
  const test4Input: FFInput = {
    ...test1Input,
    basic: 26000,
    configurableDayBasis: 26,
    elBalance: 13,
  };
  const res4 = calculateFullAndFinal(test4Input);
  assert(res4.leaveEncashment === 13000, 'Leave encashment calculation exact match');

  return { passed, failed, logs };
}
