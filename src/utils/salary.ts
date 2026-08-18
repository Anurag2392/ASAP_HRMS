import { Employee, SalaryRules, CalculatedSalary, CustomHoliday, MonthlyAttendanceMap, LeaveLedgerItem, EmployeeAttendance } from '../types';
import { MONTHS } from '../data/seedData';

export function daysInMonth(y: number, m: number): number {
  return new Date(y, m + 1, 0).getDate();
}

export function isWeekendDay(y: number, m: number, d: number): boolean {
  const dow = new Date(y, m, d).getDay();
  return dow === 0 || dow === 6;
}

export function weeklyOffs(y: number, m: number, rules?: SalaryRules): Set<number> {
  const offs = new Set<number>();
  let saturdayCount = 0;
  const totalDays = daysInMonth(y, m);

  for (let d = 1; d <= totalDays; d++) {
    const dow = new Date(y, m, d).getDay();
    if (dow === 0) {
      offs.add(d); // Sunday
    }
    if (dow === 6) {
      saturdayCount++;
      const sat2 = rules ? rules.sat2off : true;
      const sat4 = rules ? rules.sat4off : true;
      if ((saturdayCount === 2 && sat2) || (saturdayCount === 4 && sat4)) {
        offs.add(d);
      }
    }
  }
  return offs;
}

export function getMasterHols(y: number, m: number, customHolidays: CustomHoliday[]): number[] {
  return customHolidays
    .filter(h => {
      if (!h.date) return false;
      const d = new Date(h.date);
      return d.getFullYear() === y && d.getMonth() === m;
    })
    .map(h => new Date(h.date).getDate());
}

export function getMasterHolName(y: number, m: number, day: number, customHolidays: CustomHoliday[]): string {
  const h = customHolidays.find(h => {
    if (!h.date) return false;
    const d = new Date(h.date);
    return d.getFullYear() === y && d.getMonth() === m && d.getDate() === day;
  });
  return h ? h.name : '';
}

export function getMergedHols(
  y: number,
  m: number,
  manualHolidaysMap: Record<string, number[]>,
  customHolidays: CustomHoliday[]
): number[] {
  const mk = `${y}-${m}`;
  const manual = manualHolidaysMap[mk] || [];
  const master = getMasterHols(y, m, customHolidays);
  return Array.from(new Set([...master, ...manual])).sort((a, b) => a - b);
}

export function workingDays(
  _y?: number,
  _m?: number,
  _manualHolidaysMap: Record<string, number[]> = {},
  _customHolidays: CustomHoliday[] = [],
  _rules?: SalaryRules
): number {
  return 30;
}

export function calculateSalary(
  emp: Employee,
  emd: Partial<EmployeeAttendance> | Record<string, any>,
  _wd: number,
  rules: SalaryRules
): CalculatedSalary {
  const gross = parseFloat(String(emp.ctc || 0));
  const lop = emd.lop || 0;

  // Standard month has 30 days for salary calculations regardless of actual month days (28, 29, 30, or 31)
  const effectiveWd = 30;
  const perDay = gross / effectiveWd;

  const lopAmt = rules.lopDeduct ? Math.round(perDay * lop) : 0;

  const bPct = rules.basicPct / 100;
  const hPct = rules.hraPct / 100;
  const dPct = rules.daPct / 100;
  const sPct = rules.specialPct / 100;

  const bM = Math.round(gross * bPct);
  const hM = Math.round(gross * hPct);
  const dM = Math.round(gross * dPct);
  const sM = Math.round(gross * sPct);

  // Additional allowances (user-wise monthly or default from employee)
  const eData = emd as any;
  const conM = eData?.conAllowance !== undefined ? Number(eData.conAllowance) : 0;
  const childM = eData?.childAllowance !== undefined ? Number(eData.childAllowance) : Number(emp.childAllowance || 0);
  const ncM = eData?.nonCompeteAllowance !== undefined ? Number(eData.nonCompeteAllowance) : Number(emp.nonCompeteAllowance || 0);
  const fcM = eData?.foodCoupons !== undefined ? Number(eData.foodCoupons) : Number(emp.foodCoupons || 0);
  const pbM = eData?.performanceBonus !== undefined ? Number(eData.performanceBonus) : Number(emp.performanceBonus || 0);
  const saM = eData?.shiftAllowance !== undefined ? Number(eData.shiftAllowance) : Number(emp.shiftAllowance || 0);

  // Ratio based on paid days (all days minus LOP)
  const baseEarned = Math.max(0, Math.round(gross - lopAmt));
  const ratio = gross > 0 ? baseEarned / gross : 1;

  const bA = Math.round(bM * ratio);
  const hA = Math.round(hM * ratio);
  const dA = Math.round(dM * ratio);
  const sA = Math.round(sM * ratio);
  const conA = Math.round(conM * ratio);
  const childA = Math.round(childM * ratio);
  const ncA = Math.round(ncM * ratio);
  const fcA = Math.round(fcM * ratio);
  const pbA = Math.round(pbM * ratio);
  const saA = Math.round(saM * ratio);

  // Total gross earned including user-wise allowances
  const ge = bA + hA + dA + sA + conA + childA + ncA + fcA + pbA + saA;

  const pfOpt = emp?.pfOption || rules?.pfOption || '12_PERCENT';
  const pf = pfOpt === 'FIXED_1800'
    ? Math.round(1800 * ratio)
    : Math.round(bA * ((rules?.pfPct || 12) / 100));
  const esi = gross <= rules.esiLimit ? Math.round(ge * (rules.esiPct / 100)) : 0;
  const pt = rules.pt || 0;

  const defaultReimb = {
    booksAndPeriodicals: { eligibility: 0, billsSubmitted: 0, amountPaid: 0 },
    leaveTravelAllowance: { eligibility: 0, billsSubmitted: 0, amountPaid: 0 },
    personalAssistant: { eligibility: 0, billsSubmitted: 0, amountPaid: 0 },
    professionalAttire: { eligibility: 0, billsSubmitted: 0, amountPaid: 0 },
    fuelReimbursement: { eligibility: 0, billsSubmitted: 0, amountPaid: 0 },
    telephoneReimbursement: { eligibility: 0, billsSubmitted: 0, amountPaid: 0 },
  };

  const monthReimb = eData?.reimbursements || emp?.reimbursements || {};
  const reimbursements = {
    booksAndPeriodicals: { ...defaultReimb.booksAndPeriodicals, ...(monthReimb.booksAndPeriodicals || {}) },
    leaveTravelAllowance: { ...defaultReimb.leaveTravelAllowance, ...(monthReimb.leaveTravelAllowance || {}) },
    personalAssistant: { ...defaultReimb.personalAssistant, ...(monthReimb.personalAssistant || {}) },
    professionalAttire: { ...defaultReimb.professionalAttire, ...(monthReimb.professionalAttire || {}) },
    fuelReimbursement: { ...defaultReimb.fuelReimbursement, ...(monthReimb.fuelReimbursement || {}) },
    telephoneReimbursement: { ...defaultReimb.telephoneReimbursement, ...(monthReimb.telephoneReimbursement || {}) },
  };

  const totalReimbPaid = Object.values(reimbursements).reduce(
    (sum, item) => sum + (Number(item?.amountPaid) || 0),
    0
  );

  const td = pf + esi + pt + lopAmt;
  const net = Math.max(0, ge - (pf + esi + pt));
  const present = emd.present !== undefined ? emd.present : Math.max(0, effectiveWd - lop);

  return {
    gross,
    ge,
    bM,
    hM,
    dM,
    sM,
    conM,
    childM,
    ncM,
    fcM,
    pbM,
    saM,
    bA,
    hA,
    dA,
    sA,
    conA,
    childA,
    ncA,
    fcA,
    pbA,
    saA,
    pf,
    esi,
    pt,
    lopAmt,
    td,
    net,
    present,
    lop,
    wd: effectiveWd,
    prevArrearDays: 0,
    prevAdjDays: 0,
    newJoineeArrearDays: 0,
    reimbursements,
    totalReimbPaid,
  };
}

export function calcSalary(
  emp: Employee,
  selYear: number,
  selMonth: number,
  attendanceMap: MonthlyAttendanceMap,
  rules: SalaryRules,
  manualHolidaysMap: Record<string, number[]> = {},
  customHolidays: CustomHoliday[] = []
): CalculatedSalary {
  const wd = workingDays(selYear, selMonth, manualHolidaysMap, customHolidays, rules);
  const mk = `${selYear}-${selMonth}`;
  const ed = (attendanceMap[mk] || {})[emp.id] || {};
  return calculateSalary(emp, ed, wd, rules);
}

export function getAutoAttendanceForEmp(
  selYear: number,
  selMonth: number,
  empId: string,
  existingRecord?: any,
  manualHolidaysMap: Record<string, number[]> = {},
  customHolidays: CustomHoliday[] = [],
  rules?: SalaryRules
): any {
  const numDays = daysInMonth(selYear, selMonth);
  const offs = weeklyOffs(selYear, selMonth, rules);
  const hols = new Set(getMergedHols(selYear, selMonth, manualHolidaysMap, customHolidays));

  const today = new Date();
  const currentYear = today.getFullYear();
  const currentMonth = today.getMonth();
  const currentDate = today.getDate();

  const isPastMonth = selYear < currentYear || (selYear === currentYear && selMonth < currentMonth);
  const isCurrentMonth = selYear === currentYear && selMonth === currentMonth;

  const days: Record<number, any> = { ...existingRecord?.days };
  const halfDays: Record<number, any> = { ...existingRecord?.halfDays };

  for (let d = 1; d <= numDays; d++) {
    const hasManualHalf = !!halfDays[d];
    const hasManualDay = !!days[d];

    if (!hasManualHalf && !hasManualDay) {
      if (offs.has(d)) {
        halfDays[d] = { h1: 'WO', h2: 'WO' };
        days[d] = 'WO';
      } else if (hols.has(d)) {
        halfDays[d] = { h1: 'HOL', h2: 'HOL' };
        days[d] = 'HOL';
      } else if (isPastMonth || (isCurrentMonth && d <= currentDate)) {
        halfDays[d] = { h1: 'P', h2: 'P' };
        days[d] = 'P';
      } else {
        halfDays[d] = { h1: '', h2: '' };
        days[d] = '';
      }
    } else if (hasManualHalf && !hasManualDay) {
      const h1 = halfDays[d].h1;
      const h2 = halfDays[d].h2;
      if (h1 === h2) days[d] = h1;
      else if (h1 === 'CL' || h2 === 'CL') days[d] = '0.5CL';
      else if (h1 === 'SL' || h2 === 'SL') days[d] = '0.5SL';
      else if (h1 === 'LOP' || h2 === 'LOP' || h1 === 'A' || h2 === 'A') days[d] = '0.5LOP';
      else days[d] = h1 || h2 || 'P';
    } else if (hasManualDay && !hasManualHalf) {
      const st = days[d];
      if (st === '0.5CL') halfDays[d] = { h1: 'P', h2: 'CL' };
      else if (st === '0.5SL') halfDays[d] = { h1: 'P', h2: 'SL' };
      else if (st === '0.5LOP') halfDays[d] = { h1: 'P', h2: 'LOP' };
      else halfDays[d] = { h1: st, h2: st };
    }
  }

  let p = 0, cl = 0, sl = 0, el = 0, lop = 0, wfh = 0, off = 0, hol = 0;

  for (let d = 1; d <= numDays; d++) {
    const hd = halfDays[d] || { h1: days[d] || '', h2: days[d] || '' };
    [hd.h1, hd.h2].forEach((st) => {
      if (st === 'P') p += 0.5;
      else if (st === 'CL') cl += 0.5;
      else if (st === '0.5CL') cl += 0.25;
      else if (st === 'SL') sl += 0.5;
      else if (st === '0.5SL') sl += 0.25;
      else if (st === 'EL') el += 0.5;
      else if (st === 'LOP' || st === 'A') lop += 0.5;
      else if (st === '0.5LOP') lop += 0.25;
      else if (st === 'WFH') wfh += 0.5;
      else if (st === 'WO' || st === 'OFF') off += 0.5;
      else if (st === 'HOL') hol += 0.5;
    });
  }

  return {
    ...existingRecord,
    days,
    halfDays,
    present: Math.max(0, numDays - lop),
    cl,
    sl,
    el,
    lop,
    wfh,
    off,
    hol,
    lopAmt: 0,
  };
}

export function numWords(n: number): string {
  if (isNaN(n) || n === 0) return "Rupees Zero Only";
  const a = [
    "", "One", "Two", "Three", "Four", "Five", "Six", "Seven", "Eight", "Nine", "Ten",
    "Eleven", "Twelve", "Thirteen", "Fourteen", "Fifteen", "Sixteen", "Seventeen", "Eighteen", "Nineteen"
  ];
  const b = ["", "", "Twenty", "Thirty", "Forty", "Fifty", "Sixty", "Seventy", "Eighty", "Ninety"];

  const iW = (num: number): string => {
    if (num < 20) return a[num];
    if (num < 100) return b[Math.floor(num / 10)] + (num % 10 ? " " + a[num % 10] : "");
    if (num < 1000) return a[Math.floor(num / 100)] + " Hundred" + (num % 100 ? " " + iW(num % 100) : "");
    if (num < 100000) return iW(Math.floor(num / 1000)) + " Thousand" + (num % 1000 ? " " + iW(num % 1000) : "");
    if (num < 10000000) return iW(Math.floor(num / 100000)) + " Lakh" + (num % 100000 ? " " + iW(num % 100000) : "");
    return iW(Math.floor(num / 10000000)) + " Crore" + (num % 10000000 ? " " + iW(num % 10000000) : "");
  };

  return "Rupees " + iW(Math.round(n)) + " Only";
}

export function getDynamicLedger(
  empId: string,
  attendanceMap: MonthlyAttendanceMap,
  ledgerMap?: Record<string, LeaveLedgerItem>,
  rules?: SalaryRules
): LeaveLedgerItem {
  let totalCLUsed = 0;
  let totalSLUsed = 0;
  let totalELUsed = 0;
  let totalPresentDays = 0;

  Object.values(attendanceMap).forEach((monthData) => {
    const empAtt = monthData[empId];
    if (empAtt) {
      totalCLUsed += empAtt.cl || 0;
      totalSLUsed += empAtt.sl || 0;
      totalELUsed += empAtt.el || 0;
      totalPresentDays += empAtt.present || 0;
    }
  });

  const baseLedger = ledgerMap ? ledgerMap[empId] : undefined;
  const initialPresent = baseLedger ? baseLedger.totalPresent : 0;
  const effectivePresent = Math.max(totalPresentDays, initialPresent);

  const threshold = rules?.elThreshold ?? 180;
  const isEligible = effectivePresent >= threshold;
  const eligibility = isEligible ? 'Eligible' : 'Not Eligible';

  const clEarned = rules?.clPerYear ?? 6;
  const slEarned = rules?.slPerYear ?? 6;
  const elEarned = isEligible ? Math.floor(effectivePresent / (rules?.elAccrualDays ?? 20)) : (baseLedger?.elEarned || 0);

  const clBal = Math.max(0, clEarned - totalCLUsed);
  const slBal = Math.max(0, slEarned - totalSLUsed);
  const elBal = Math.max(0, elEarned - totalELUsed);

  return {
    elEarned,
    elUsed: totalELUsed,
    elBal,
    clEarned,
    clUsed: totalCLUsed,
    clBal,
    slEarned,
    slUsed: totalSLUsed,
    slBal,
    eligibility,
    totalPresent: effectivePresent,
  };
}

export interface TenureInfo {
  tenureText: string;
  totalYears: number;
  completedYears: number;
}

export function calcTenureFormatted(jDate?: string, lwd?: string): TenureInfo {
  if (!jDate || !lwd) {
    return { tenureText: '0 Months', totalYears: 0, completedYears: 0 };
  }

  const d1 = new Date(jDate);
  const d2 = new Date(lwd);

  if (isNaN(d1.getTime()) || isNaN(d2.getTime()) || d2 < d1) {
    return { tenureText: '0 Months', totalYears: 0, completedYears: 0 };
  }

  let years = d2.getFullYear() - d1.getFullYear();
  let months = d2.getMonth() - d1.getMonth();
  let days = d2.getDate() - d1.getDate();

  if (days < 0) {
    months -= 1;
    const prevMonthLastDay = new Date(d2.getFullYear(), d2.getMonth(), 0).getDate();
    days += prevMonthLastDay;
  }

  if (months < 0) {
    years -= 1;
    months += 12;
  }

  const totalDays = Math.max(0, (d2.getTime() - d1.getTime()) / (1000 * 60 * 60 * 24));
  const totalYears = totalDays / 365.25;

  let textParts: string[] = [];
  if (years > 0) {
    textParts.push(`${years} ${years === 1 ? 'Year' : 'Years'}`);
    if (months > 0) {
      textParts.push(`${months} ${months === 1 ? 'Month' : 'Months'}`);
    }
  } else {
    // Year is 0 (not completed 1 year)
    if (months > 0) {
      textParts.push(`${months} ${months === 1 ? 'Month' : 'Months'}`);
      if (days > 0) {
        textParts.push(`${days} ${days === 1 ? 'Day' : 'Days'}`);
      }
    } else if (days > 0) {
      textParts.push(`${days} ${days === 1 ? 'Day' : 'Days'}`);
    } else {
      textParts.push('0 Months');
    }
  }

  return {
    tenureText: textParts.join(' '),
    totalYears: Math.max(0, Number(totalYears.toFixed(1))),
    completedYears: Math.max(0, years),
  };
}

