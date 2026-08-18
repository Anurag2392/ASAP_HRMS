import { jsPDF } from 'jspdf';
import { Employee, SalaryRules, SlipConfig, CompanyInfo, MonthlyAttendanceMap, CustomHoliday, CalculatedSalary, FnFSettlementRecord } from '../types';
import { calcSalary, numWords, calcTenureFormatted } from './salary';
import { MONTHS } from '../data/seedData';
import { toTitleCase, calcConfirmationDate } from './export';
import { extractColorFromImage } from './colorExtractor';

/**
 * Helper to add a company logo to the PDF document while preserving its original aspect ratio.
 */
function addFitLogo(doc: jsPDF, logoUrl: string | undefined, x: number, y: number, maxW: number, maxH: number) {
  if (!logoUrl) return;
  try {
    const format = logoUrl.toLowerCase().includes('png') ? 'PNG' : 'JPEG';
    const props = (doc as any).getImageProperties ? (doc as any).getImageProperties(logoUrl) : null;
    if (props && props.width && props.height) {
      const ratio = props.width / props.height;
      let w = maxW;
      let h = w / ratio;
      if (h > maxH) {
        h = maxH;
        w = h * ratio;
      }
      const offsetX = x + (maxW - w) / 2;
      const offsetY = y + (maxH - h) / 2;
      doc.addImage(logoUrl, format, offsetX, offsetY, w, h);
      return;
    }
  } catch (e) {
    // Fallback if getImageProperties fails
  }
  try {
    doc.addImage(logoUrl, 'JPEG', x, y, maxW, maxH);
  } catch (e) {
    console.warn('Logo insert warning', e);
  }
}

export function buildPayslipDoc(
  emp: Employee,
  sal: CalculatedSalary,
  monthName: string,
  year: number,
  company: CompanyInfo,
  slipConfig: SlipConfig,
  logoUrl?: string
): jsPDF {
  const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
  const W = 210, M = 10;
  let y = M;

  const sf = (st: 'bold' | 'normal' | 'italic', sz: number) => {
    doc.setFont('helvetica', st);
    doc.setFontSize(sz);
  };
  const tx = (t: string | number, x: number, yy: number, o: any = {}) => {
    doc.text(String(t), x, yy, o);
  };
  const fr = (x: number, yy: number, w: number, h: number, c: string) => {
    doc.setFillColor(c);
    doc.rect(x, yy, w, h, 'F');
  };

  const logo = logoUrl || company.logoUrl;

  // Header Section with Company Info & Logo (Pure Black & White styling)
  if (slipConfig.showLogo && logo) {
    addFitLogo(doc, logo, M, y, 26, 16);
    // Main Title
    doc.setTextColor('#000000');
    sf('bold', 14);
    tx(company.name || 'ASAP Learning Pvt. Ltd.', M + 28, y + 5);
    sf('normal', 8);
    doc.setTextColor('#333333');
    tx(company.address || '100 feet road, ECR road, Pakkamudiyanpet, Pondicherry - 605008.', M + 28, y + 10);
    sf('bold', 9);
    doc.setTextColor('#000000');
    tx(`Pay Slip for the Month of ${monthName} ${year}`, M + 28, y + 15);
    y += 18;
  } else {
    doc.setTextColor('#000000');
    sf('bold', 15);
    tx(company.name || 'ASAP Learning Pvt. Ltd.', W / 2, y + 5, { align: 'center' });
    sf('normal', 8.5);
    doc.setTextColor('#333333');
    tx(company.address || '100 feet road, ECR road, Pakkamudiyanpet, Pondicherry - 605008.', W / 2, y + 10, { align: 'center' });
    sf('bold', 9.5);
    doc.setTextColor('#000000');
    tx(`Pay Slip for the Month of ${monthName} ${year}`, W / 2, y + 15, { align: 'center' });
    y += 18;
  }

  // Accent Line (Slate Light Rule)
  doc.setDrawColor('#cbd5e1');
  doc.setLineWidth(0.25);
  doc.line(M, y, W - M, y);
  y += 3;

  // Employee Information Grid (Clean Light Rule Grid)
  doc.setTextColor('#000000');
  const c1 = M, c2 = M + 48, c3 = M + 97, c4 = M + 152;
  const rows = [
    ['EMPCODE', emp.id, 'DAYS WORKED', sal.present.toFixed(2)],
    ['EMPNAME', emp.name, 'WORKING DAYS', sal.wd.toFixed(2)],
    ['DESIGNATION', emp.designation, 'LOP DAYS', sal.lop.toFixed(2)],
    ['DOJ', emp.joiningDate, 'BANK NAME', emp.bankName || 'HDFC Bank'],
    ['BUSINESS UNIT', emp.department || 'Production', 'ACCOUNT NO', emp.bankAccount || '—'],
    ['PAN', emp.pan || '—', 'LOCATION', emp.location || company.location || 'Pondicherry'],
    ['UAN', emp.uan || '—', 'NEW JOINEE ARREAR DAYS', (sal.newJoineeArrearDays || 0).toFixed(2)],
    ['PREVIOUS ARREAR DAYS', (sal.prevArrearDays || 0).toFixed(4), 'PREVIOUS ADJUSTMENT DAYS', (sal.prevAdjDays || 0).toFixed(4)],
  ];

  rows.forEach((r, i) => {
    const ry = y + i * 5.5;
    if (i % 2 === 1) {
      doc.setFillColor('#f8fafc');
      doc.rect(M, ry, W - 2 * M, 5.5, 'F');
    }
    doc.setDrawColor('#cbd5e1');
    doc.setLineWidth(0.12);
    doc.rect(M, ry, W - 2 * M, 5.5, 'S');
    sf('bold', 6.8);
    doc.setTextColor('#1e293b');
    tx(r[0] + ' :', c1 + 1.5, ry + 3.8);
    sf('normal', 7.2);
    doc.setTextColor('#0f172a');
    tx(r[1] || '—', c2, ry + 3.8);
    sf('bold', 6.8);
    doc.setTextColor('#1e293b');
    tx(r[2] + ' :', c3, ry + 3.8);
    sf('normal', 7.2);
    doc.setTextColor('#0f172a');
    tx(r[3] || '—', c4, ry + 3.8);
  });
  y += rows.length * 5.5 + 2;

  // Earnings & Deductions Table
  const tH = 5.5;
  const cs = {
    e: M + 1.5,
    m: M + 55,
    am: M + 75,
    yt: M + 93,
    d: M + 107,
    da: M + 155,
    dy: M + 175
  };

  fr(M, y, W - 2 * M, tH, '#1e293b');
  doc.setDrawColor('#94a3b8');
  doc.setLineWidth(0.15);
  doc.rect(M, y, W - 2 * M, tH, 'S');
  doc.setTextColor('#ffffff');
  sf('bold', 8);
  tx('EARNINGS', cs.e, y + 3.8);
  tx('MASTER', cs.m, y + 3.8);
  tx('AMOUNT', cs.am, y + 3.8);
  tx('YTD', cs.yt, y + 3.8);
  tx('DEDUCTIONS', cs.d, y + 3.8);
  tx('AMOUNT', cs.da, y + 3.8);
  tx('YTD', cs.dy, y + 3.8);
  y += tH;

  doc.setTextColor('#0f172a');
  const earns: [string, number, number, string, number | string, number | string][] = [
    ['BASIC PAY', sal.bM, sal.bA, 'PROVIDENT FUND', sal.pf, sal.pf],
    ['HOUSE RENT ALLOWANCE', sal.hM, sal.hA, sal.esi > 0 ? 'ESI' : '', sal.esi > 0 ? sal.esi : '', sal.esi > 0 ? sal.esi : ''],
    ['CONVEYANCE TAXABLE', sal.conM, sal.conA, 'PROFESSIONAL TAX', sal.pt, sal.pt],
    ['CHILD EDUCATION ALLOWANCE', sal.childM, sal.childA, sal.lopAmt > 0 ? 'LOSS OF PAY' : '', sal.lopAmt > 0 ? sal.lopAmt : '', sal.lopAmt > 0 ? sal.lopAmt : ''],
    ['DEARNESS ALLOWANCE', sal.dM, sal.dA, '', '', ''],
    ['SPECIAL ALLOWANCE', sal.sM, sal.sA, '', '', ''],
    ['NON COMPETE ALLOWANCE', sal.ncM, sal.ncA, '', '', ''],
    ['FOOD COUPONS', sal.fcM, sal.fcA, '', '', ''],
    ['PERFORMANCE BONUS', sal.pbM, sal.pbA, '', '', ''],
    ['SHIFT ALLOWANCE', sal.saM, sal.saA, '', '', ''],
  ];

  earns.forEach((r, i) => {
    const ry = y + i * tH;
    if (i % 2 === 1) {
      doc.setFillColor('#f8fafc');
      doc.rect(M, ry, W - 2 * M, tH, 'F');
    }
    doc.setDrawColor('#e2e8f0');
    doc.setLineWidth(0.1);
    doc.rect(M, ry, W - 2 * M, tH, 'S');
    sf('normal', 7);
    tx(r[0], cs.e, ry + 3.6);
    tx(typeof r[1] === 'number' ? r[1].toFixed(2) : '0.00', cs.m, ry + 3.6);
    tx(typeof r[2] === 'number' ? r[2].toFixed(2) : '0.00', cs.am, ry + 3.6);
    tx(typeof r[2] === 'number' ? r[2].toFixed(2) : '0.00', cs.yt, ry + 3.6);

    if (r[3]) {
      tx(r[3], cs.d, ry + 3.6);
      tx(typeof r[4] === 'number' ? r[4].toFixed(2) : '0.00', cs.da, ry + 3.6);
      tx(typeof r[5] === 'number' ? r[5].toFixed(2) : '0.00', cs.dy, ry + 3.6);
    }
  });
  y += earns.length * tH;

  // Totals Row
  const totalMaster = sal.bM + sal.hM + sal.dM + sal.sM + sal.conM + sal.childM + sal.ncM + sal.fcM + sal.pbM + sal.saM;
  fr(M, y, W - 2 * M, tH, '#f1f5f9');
  doc.setDrawColor('#cbd5e1');
  doc.setLineWidth(0.15);
  doc.rect(M, y, W - 2 * M, tH, 'S');
  sf('bold', 7.5);
  doc.setTextColor('#0f172a');
  tx('GROSS EARNINGS', cs.e, y + 3.8);
  tx(totalMaster.toFixed(2), cs.m, y + 3.8);
  tx(sal.ge.toFixed(2), cs.am, y + 3.8);
  tx(sal.ge.toFixed(2), cs.yt, y + 3.8);
  tx('GROSS DEDUCTION', cs.d, y + 3.8);
  tx(sal.td.toFixed(2), cs.da, y + 3.8);
  tx('0.00', cs.dy, y + 3.8);
  y += tH + 1.5;

  // NET PAY Box
  fr(M, y, W - 2 * M, 6.5, '#ffffff');
  doc.setDrawColor('#94a3b8');
  doc.setLineWidth(0.2);
  doc.rect(M, y, W - 2 * M, 6.5, 'S');
  sf('bold', 9);
  doc.setTextColor('#000000');
  tx(`NET PAY : ${sal.net.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`, M + 3, y + 4.5);
  y += 8.5;

  // Reimbursements Section
  if (slipConfig.showReimb !== false) {
    const rItems = [
      { key: 'booksAndPeriodicals' as const, label: 'BOOKS & PERIODICALS REIMBURSEMENT' },
      { key: 'leaveTravelAllowance' as const, label: 'LEAVE TRAVEL ALLOWANCE' },
      { key: 'personalAssistant' as const, label: 'PERSONAL ASSISTANT ALLOWANCES' },
      { key: 'professionalAttire' as const, label: 'PROFESSIONAL ATTIRE ALLOWANCES' },
      { key: 'fuelReimbursement' as const, label: 'FUEL REIMBURSEMENT' },
      { key: 'telephoneReimbursement' as const, label: 'TELEPHONE REIMBURSEMENT' },
    ];

    fr(M, y, W - 2 * M, 5, '#1e293b');
    doc.setDrawColor('#94a3b8');
    doc.setLineWidth(0.15);
    doc.rect(M, y, W - 2 * M, 5, 'S');
    doc.setTextColor('#ffffff');
    sf('bold', 7.5);
    tx('REIMBURSEMENTS', M + 2, y + 3.5);
    tx('ELIGIBILITY', M + 105, y + 3.5);
    tx('BILLS SUBMITTED', M + 138, y + 3.5);
    tx('AMOUNT PAID', M + 170, y + 3.5);
    y += 5;

    doc.setTextColor('#0f172a');
    rItems.forEach((r, i) => {
      const ry = y + i * 4.8;
      if (i % 2 === 1) {
        doc.setFillColor('#f8fafc');
        doc.rect(M, ry, W - 2 * M, 4.8, 'F');
      }
      doc.setDrawColor('#e2e8f0');
      doc.setLineWidth(0.1);
      doc.rect(M, ry, W - 2 * M, 4.8, 'S');
      sf('normal', 7);

      const rData = sal.reimbursements?.[r.key] || { eligibility: 0, billsSubmitted: 0, amountPaid: 0 };
      const elStr = Number(rData.eligibility || 0).toFixed(2);
      const bsStr = Number(rData.billsSubmitted || 0).toFixed(2);
      const apStr = Number(rData.amountPaid || 0).toFixed(2);

      tx(r.label, M + 2, ry + 3.3);
      tx(elStr, M + 122, ry + 3.3, { align: 'right' });
      tx(bsStr, M + 158, ry + 3.3, { align: 'right' });
      tx(apStr, M + 185, ry + 3.3, { align: 'right' });
    });
    y += rItems.length * 4.8 + 2;
  }

  // NET TRANSFER Box
  fr(M, y, W - 2 * M, 6, '#ffffff');
  doc.setDrawColor('#94a3b8');
  doc.setLineWidth(0.2);
  doc.rect(M, y, W - 2 * M, 6, 'S');
  sf('bold', 8.5);
  doc.setTextColor('#0f172a');
  tx(`NET TRANSFER : ${sal.net.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`, M + 3, y + 4.2);
  y += 7.5;

  // Words Box
  fr(M, y, W - 2 * M, 5.5, '#ffffff');
  doc.setDrawColor('#cbd5e1');
  doc.setLineWidth(0.12);
  doc.rect(M, y, W - 2 * M, 5.5, 'S');
  sf('bold', 7.5);
  doc.setTextColor('#0f172a');
  tx('IN WORDS :', M + 2, y + 3.8);
  sf('normal', 7.5);
  tx(numWords(sal.net), M + 25, y + 3.8);
  y += 7.5;

  // Note Text
  const noteText = slipConfig.footerNote || 'Reimbursement Payment will be done 05th of the subsequent month.';
  fr(M, y, W - 2 * M, 5, '#f8fafc');
  doc.setDrawColor('#cbd5e1');
  doc.setLineWidth(0.12);
  doc.rect(M, y, W - 2 * M, 5, 'S');
  sf('normal', 7);
  doc.setTextColor('#333333');
  tx('Note:- ' + noteText, M + 2, y + 3.5);
  y += 7;

  sf('italic', 7);
  doc.setTextColor('#555555');
  tx('This is a computer generated document, hence no signature is required.', W / 2, y, { align: 'center' });

  return doc;
}

export function generateSalaryPDF(
  emp: Employee,
  selYear: number,
  selMonth: number,
  attendanceMap: MonthlyAttendanceMap,
  rules: SalaryRules,
  slipConfig: SlipConfig,
  company: CompanyInfo,
  logoUrl?: string,
  manualHolidaysMap: Record<string, number[]> = {},
  customHolidays: CustomHoliday[] = []
): jsPDF | null {
  const s = calcSalary(emp, selYear, selMonth, attendanceMap, rules, manualHolidaysMap, customHolidays);
  if (s.gross === 0) return null;
  return buildPayslipDoc(emp, s, MONTHS[selMonth], selYear, company, slipConfig, logoUrl);
}

export function generatePayslipPDF(
  emp: Employee,
  sal: CalculatedSalary,
  monthName: string,
  year: number,
  company: CompanyInfo,
  slipConfig: SlipConfig,
  logoUrl?: string
) {
  const doc = buildPayslipDoc(emp, sal, monthName, year, company, slipConfig, logoUrl);
  doc.save(`Payslip_${emp.id}_${emp.name.replace(/\s+/g, '_')}_${monthName}_${year}.pdf`);
}

export function generateMonthlyPayrollSummaryPDF(
  employees: Employee[],
  selYear: number,
  selMonth: number,
  attendanceMap: MonthlyAttendanceMap,
  rules: SalaryRules,
  company: CompanyInfo,
  manualHolidaysMap: Record<string, number[]> = {},
  customHolidays: CustomHoliday[] = [],
  logoUrl?: string
) {
  const doc = new jsPDF({ orientation: 'landscape', unit: 'mm', format: 'a4' });
  const W = 297, H = 210, M = 10;
  let y = M;

  const monthName = MONTHS[selMonth];
  const sf = (st: 'bold' | 'normal' | 'italic', sz: number) => {
    doc.setFont('helvetica', st);
    doc.setFontSize(sz);
  };
  const tx = (t: string | number, x: number, yy: number, o: any = {}) => {
    doc.text(String(t), x, yy, o);
  };
  const fr = (x: number, yy: number, w: number, h: number, c: string) => {
    doc.setFillColor(c);
    doc.rect(x, yy, w, h, 'F');
  };

  const drawHeader = () => {
    // Header Bar (B&W styling)
    fr(M, y, W - 2 * M, 16, '#000000');
    if (logoUrl || company.logoUrl) {
      addFitLogo(doc, logoUrl || company.logoUrl, M + 2, y + 2, 22, 12);
    }
    doc.setTextColor('#FFFFFF');
    sf('bold', 12);
    tx(company.name || 'ASAP Learning Pvt. Ltd.', M + 26, y + 6);
    sf('normal', 8);
    tx(`MONTHLY PAYROLL SUMMARY REPORT — ${monthName.toUpperCase()} ${selYear}`, M + 26, y + 11);

    sf('normal', 8);
    const genDate = new Date().toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
    tx(`Generated on: ${genDate}`, W - M - 4, y + 6, { align: 'right' });
    tx(`Location: ${company.location || 'Pondicherry'}`, W - M - 4, y + 11, { align: 'right' });
    y += 20;
  };

  drawHeader();

  // Calculate totals across all employees
  let totalGrossCtc = 0;
  let totalEarnedGross = 0;
  let totalDeductions = 0;
  let totalNetPay = 0;

  const payrollRows = employees.map((emp) => {
    const sal = calcSalary(emp, selYear, selMonth, attendanceMap, rules, manualHolidaysMap, customHolidays);
    totalGrossCtc += sal.gross;
    totalEarnedGross += sal.ge;
    totalDeductions += sal.td;
    totalNetPay += sal.net;
    return { emp, sal };
  });

  // KPI Summary Bar (B&W)
  fr(M, y, W - 2 * M, 10, '#f0f0f0');
  doc.setDrawColor('#000000');
  doc.setLineWidth(0.3);
  doc.rect(M, y, W - 2 * M, 10, 'S');

  doc.setTextColor('#000000');
  sf('bold', 8);
  tx(`Total Headcount: ${employees.length}`, M + 4, y + 6);
  tx(`Gross CTC: ₹${totalGrossCtc.toLocaleString('en-IN')}`, M + 60, y + 6);
  tx(`Total Gross Earned: ₹${totalEarnedGross.toLocaleString('en-IN')}`, M + 120, y + 6);
  tx(`Total Deductions: ₹${totalDeductions.toLocaleString('en-IN')}`, M + 185, y + 6);
  tx(`Net Payable: ₹${totalNetPay.toLocaleString('en-IN')}`, W - M - 4, y + 6, { align: 'right' });
  y += 14;

  // Table Column Definitions
  // Total width = 277mm
  const cols = [
    { name: '#', w: 10, align: 'center' },
    { name: 'Emp ID', w: 22, align: 'left' },
    { name: 'Employee Name', w: 48, align: 'left' },
    { name: 'Department', w: 32, align: 'left' },
    { name: 'Designation', w: 38, align: 'left' },
    { name: 'WD', w: 14, align: 'right' },
    { name: 'Paid', w: 14, align: 'right' },
    { name: 'Gross CTC', w: 24, align: 'right' },
    { name: 'Earned Gross', w: 25, align: 'right' },
    { name: 'Deductions', w: 22, align: 'right' },
    { name: 'Net Pay', w: 28, align: 'right' },
  ];

  const drawTableHead = () => {
    fr(M, y, W - 2 * M, 7, '#000000');
    doc.setTextColor('#FFFFFF');
    sf('bold', 8);
    let curX = M;
    cols.forEach((col) => {
      if (col.align === 'center') {
        tx(col.name, curX + col.w / 2, y + 4.8, { align: 'center' });
      } else if (col.align === 'right') {
        tx(col.name, curX + col.w - 2, y + 4.8, { align: 'right' });
      } else {
        tx(col.name, curX + 2, y + 4.8);
      }
      curX += col.w;
    });
    y += 7;
  };

  drawTableHead();

  payrollRows.forEach((item, idx) => {
    // Page overflow check
    if (y > H - 25) {
      doc.addPage('a4', 'landscape');
      y = M;
      drawHeader();
      drawTableHead();
    }

    const { emp, sal } = item;
    const isEven = idx % 2 === 1;
    if (isEven) {
      fr(M, y, W - 2 * M, 6, '#f5f5f5');
    }
    doc.setDrawColor('#cccccc');
    doc.setLineWidth(0.1);
    doc.rect(M, y, W - 2 * M, 6, 'S');

    doc.setTextColor('#000000');
    sf('normal', 7.5);

    let curX = M;
    // 0: #
    tx(idx + 1, curX + cols[0].w / 2, y + 4.2, { align: 'center' });
    curX += cols[0].w;

    // 1: Emp ID
    tx(emp.id, curX + 2, y + 4.2);
    curX += cols[1].w;

    // 2: Name
    tx(emp.name.length > 25 ? emp.name.substring(0, 23) + '..' : emp.name, curX + 2, y + 4.2);
    curX += cols[2].w;

    // 3: Dept
    tx(emp.department || '—', curX + 2, y + 4.2);
    curX += cols[3].w;

    // 4: Designation
    tx(emp.designation.length > 20 ? emp.designation.substring(0, 18) + '..' : emp.designation, curX + 2, y + 4.2);
    curX += cols[4].w;

    // 5: WD
    tx(sal.wd.toFixed(1), curX + cols[5].w - 2, y + 4.2, { align: 'right' });
    curX += cols[5].w;

    // 6: Paid
    tx(sal.present.toFixed(1), curX + cols[6].w - 2, y + 4.2, { align: 'right' });
    curX += cols[6].w;

    // 7: Gross CTC
    tx(`₹${sal.gross.toLocaleString('en-IN')}`, curX + cols[7].w - 2, y + 4.2, { align: 'right' });
    curX += cols[7].w;

    // 8: Earned Gross
    tx(`₹${sal.ge.toLocaleString('en-IN')}`, curX + cols[8].w - 2, y + 4.2, { align: 'right' });
    curX += cols[8].w;

    // 9: Deductions
    tx(`₹${sal.td.toLocaleString('en-IN')}`, curX + cols[9].w - 2, y + 4.2, { align: 'right' });
    curX += cols[9].w;

    // 10: Net Pay
    sf('bold', 7.5);
    tx(`₹${sal.net.toLocaleString('en-IN')}`, curX + cols[10].w - 2, y + 4.2, { align: 'right' });

    y += 6;
  });

  // Table Totals Footer Row
  if (y > H - 25) {
    doc.addPage('a4', 'landscape');
    y = M;
    drawHeader();
  }

  fr(M, y, W - 2 * M, 7, '#e0e0e0');
  doc.setDrawColor('#000000');
  doc.setLineWidth(0.3);
  doc.rect(M, y, W - 2 * M, 7, 'S');

  doc.setTextColor('#000000');
  sf('bold', 8);
  tx('SUMMARY TOTALS', M + 4, y + 4.8);

  let curX = M + cols[0].w + cols[1].w + cols[2].w + cols[3].w + cols[4].w + cols[5].w + cols[6].w;
  tx(`₹${totalGrossCtc.toLocaleString('en-IN')}`, curX + cols[7].w - 2, y + 4.8, { align: 'right' });
  curX += cols[7].w;

  tx(`₹${totalEarnedGross.toLocaleString('en-IN')}`, curX + cols[8].w - 2, y + 4.8, { align: 'right' });
  curX += cols[8].w;

  tx(`₹${totalDeductions.toLocaleString('en-IN')}`, curX + cols[9].w - 2, y + 4.8, { align: 'right' });
  curX += cols[9].w;

  tx(`₹${totalNetPay.toLocaleString('en-IN')}`, curX + cols[10].w - 2, y + 4.8, { align: 'right' });

  y += 12;

  // Signature Block at Bottom
  if (y < H - 20) {
    sf('normal', 8);
    doc.setTextColor('#000000');
    tx('Prepared By: Payroll Manager', M + 5, y + 5);
    tx('Approved By: Finance Controller / Director', W / 2, y + 5, { align: 'center' });
    tx('Authorized Signatory & Stamp', W - M - 5, y + 5, { align: 'right' });
  }

  doc.save(`Payroll_Accounting_Summary_${monthName}_${selYear}.pdf`);
}

export function generateEmployeeProfilePDF(
  emp: Partial<Employee>,
  company?: CompanyInfo,
  salaryBreakdown?: {
    monthlyGross: number;
    annualCtc: number;
    basicPay: number;
    basicPct: number;
    hra: number;
    hraPct: number;
    da: number;
    daPct: number;
    specialAllowance: number;
    specialPct: number;
    conveyance: number;
    childAllowance: number;
    nonCompeteAllowance: number;
    foodCoupons: number;
    shiftAllowance: number;
    performanceBonus: number;
    grossEarnings: number;
    pf: number;
    pfPct: number;
    esi: number;
    esiPct: number;
    pt: number;
    tds: number;
    totalDeductions: number;
    netTakeHome: number;
    employerPf: number;
    employerEsi: number;
    employerCost: number;
  }
): void {
  const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
  const W = 210;
  const H = 297;
  const M = 12;
  let y = M;

  const sf = (st: 'bold' | 'normal' | 'italic', sz: number) => {
    doc.setFont('helvetica', st);
    doc.setFontSize(sz);
  };

  const tx = (t: string | number, x: number, yy: number, o: any = {}) => {
    doc.text(String(t || '—'), x, yy, o);
  };

  const fr = (x: number, yy: number, w: number, h: number, c: string) => {
    doc.setFillColor(c);
    doc.rect(x, yy, w, h, 'F');
  };

  const checkPageBreak = (neededHeight: number) => {
    if (y + neededHeight > H - M - 12) {
      doc.addPage('a4', 'portrait');
      y = M;
      fr(M, y, W - 2 * M, 10, '#000000');
      doc.setTextColor('#ffffff');
      sf('bold', 9);
      tx(`${company?.name || 'ASAP LEARNING PVT. LTD.'} — Employee Profile Form (${emp.name || 'Employee'})`, M + 4, y + 6.5);
      y += 14;
    }
  };

  const drawBoxHeader = (title: string, iconSymbol: string, currentY: number): number => {
    checkPageBreak(12);
    fr(M, y, W - 2 * M, 6.5, '#000000'); // B&W header
    doc.setTextColor('#ffffff');
    sf('bold', 8.5);
    tx(`${iconSymbol}  ${title.toUpperCase()}`, M + 3, y + 4.5);
    y += 6.5;
    return y;
  };

  // Main Header Banner (B&W styling)
  fr(M, y, W - 2 * M, 22, '#000000');
  doc.setTextColor('#ffffff');
  sf('bold', 14);
  tx(company?.name || 'ASAP LEARNING PVT. LTD.', M + 5, y + 8);
  
  sf('normal', 8);
  doc.setTextColor('#e0e0e0');
  tx(company?.address || '100 feet road, ECR road, Pondicherry - 605008', M + 5, y + 13);
  tx(`Official HR Portal | Record Date: ${new Date().toLocaleDateString('en-IN')}`, M + 5, y + 18);

  // Document Badge Right
  fr(W - M - 52, y + 4, 48, 14, '#222222');
  doc.setTextColor('#ffffff');
  sf('bold', 9);
  tx('EMPLOYEE PROFILE', W - M - 28, y + 9.5, { align: 'center' });
  sf('normal', 7.5);
  tx('ONBOARDING RECORD', W - M - 28, y + 14, { align: 'center' });

  y += 26;

  // 1. Personal & Identity Info
  const photoW = 28;
  const photoH = 34;
  const photoX = W - M - photoW;

  drawBoxHeader('1. Personal Identification & Profile Info', '★', y);

  // Profile Photo Drawing if available
  if (emp.photoUrl) {
    try {
      doc.addImage(emp.photoUrl, 'JPEG', photoX, y + 2, photoW, photoH);
      doc.setDrawColor('#000000');
      doc.setLineWidth(0.4);
      doc.rect(photoX, y + 2, photoW, photoH, 'S');
    } catch (e) {
      fr(photoX, y + 2, photoW, photoH, '#f5f5f5');
      doc.setDrawColor('#cccccc');
      doc.rect(photoX, y + 2, photoW, photoH, 'S');
      doc.setTextColor('#333333');
      sf('bold', 12);
      tx((emp.name || 'EMP').substring(0, 2).toUpperCase(), photoX + photoW / 2, y + 18, { align: 'center' });
    }
  } else {
    fr(photoX, y + 2, photoW, photoH, '#f5f5f5');
    doc.setDrawColor('#cccccc');
    doc.rect(photoX, y + 2, photoW, photoH, 'S');
    doc.setTextColor('#333333');
    sf('bold', 12);
    tx((emp.name || 'EMP').substring(0, 2).toUpperCase(), photoX + photoW / 2, y + 18, { align: 'center' });
  }

  // Identity Table
  const gridW = photoX - M - 3;
  const c1 = M, c2 = M + 30, c3 = M + 80, c4 = M + 115;
  const personalRows = [
    ['Employee Code', emp.empCode || emp.id || '—', 'Employment Stage', emp.employmentStatus || 'Onboarded'],
    ['Full Name', toTitleCase(emp.name || '—'), 'Account Status', (emp.status || 'active').toUpperCase()],
    ['Gender / DOB', `${emp.gender || 'Male'} | ${emp.dob || '—'}`, 'Nationality', toTitleCase(emp.nationality || 'Indian')],
    ['Category', emp.category || 'General', 'Blood Group', emp.bloodGroup || 'O+'],
    ['Official Email', emp.email || '—', 'Personal Email', emp.personalEmail || '—'],
    ['Phone Number', emp.phone || '—', 'Habits / Smoker', emp.habitsSmoker || 'Non-Smoker'],
  ];

  personalRows.forEach((r, idx) => {
    const ry = y + 2 + idx * 6;
    if (idx % 2 === 1) {
      fr(M, ry, gridW, 6, '#f5f5f5');
    }
    doc.setDrawColor('#cccccc');
    doc.setLineWidth(0.1);
    doc.rect(M, ry, gridW, 6, 'S');

    sf('bold', 7.5);
    doc.setTextColor('#000000');
    tx(r[0] + ':', c1 + 1.5, ry + 4.2);
    sf('normal', 7.5);
    doc.setTextColor('#000000');
    tx(r[1], c2, ry + 4.2, { maxWidth: 46 });

    sf('bold', 7.5);
    doc.setTextColor('#000000');
    tx(r[2] + ':', c3 + 1.5, ry + 4.2);
    sf('normal', 7.5);
    doc.setTextColor('#000000');
    tx(r[3], c4, ry + 4.2, { maxWidth: 44 });
  });

  y += 42;

  // 2. Employment Role & Assignment
  drawBoxHeader('2. Employment Role & Department Assignment', '🏢', y);

  const probM = emp.probationPeriod !== undefined ? Number(emp.probationPeriod) : 6;
  const confDate = emp.confirmationDate || calcConfirmationDate(emp.joiningDate, probM);

  const roleRows = [
    ['Department', toTitleCase(emp.department || 'Production'), 'Designation', toTitleCase(emp.designation || 'Associate')],
    ['Specific Role Title', toTitleCase(emp.role || '—'), 'Date of Joining', emp.joiningDate || '—'],
    ['Probation Period', `${probM} Months (Norm)`, 'Confirmation Date', confDate],
    ['Reporting Manager', toTitleCase(emp.manager || '—'), 'Work Location', toTitleCase(emp.location || 'Dehradun/Remote')],
    ['Annual CTC (Gross)', `₹${Number(emp.ctc || 0).toLocaleString('en-IN')}`, 'Monthly CTC', `₹${Math.round(Number(emp.ctc || 0) / 12).toLocaleString('en-IN')}`],
  ];

  roleRows.forEach((r, idx) => {
    const ry = y + 2 + idx * 6;
    if (idx % 2 === 1) {
      fr(M, ry, W - 2 * M, 6, '#f5f5f5');
    }
    doc.setDrawColor('#cccccc');
    doc.setLineWidth(0.1);
    doc.rect(M, ry, W - 2 * M, 6, 'S');

    sf('bold', 7.5);
    doc.setTextColor('#000000');
    tx(r[0] + ':', M + 2, ry + 4.2);
    sf('normal', 7.5);
    doc.setTextColor('#000000');
    tx(r[1], M + 36, ry + 4.2, { maxWidth: 58 });

    sf('bold', 7.5);
    doc.setTextColor('#000000');
    tx(r[2] + ':', M + 100, ry + 4.2);
    sf('normal', 7.5);
    doc.setTextColor('#000000');
    tx(r[3], M + 138, ry + 4.2, { maxWidth: 52 });
  });

  y += 36;

  // 3. Academic Qualifications, Certifications & Experience
  drawBoxHeader('3. Academic Qualifications, Skills & Work Experience', '🎓', y);

  const edu = emp.education || {};
  const academicRows = [
    ['Highest Qualification', toTitleCase(edu.qualification || '—'), 'University / Institute', toTitleCase(edu.institute || '—')],
    ['Passing Year & Grade', `${edu.passingYear || '—'} (${edu.grade || '—'})`, 'Total Work Experience', emp.totalExperience || 'Fresher'],
    ['Major Core Skills', toTitleCase(emp.skills || '—'), 'Certifications', toTitleCase(emp.certifications || '—')],
  ];

  academicRows.forEach((r, idx) => {
    const ry = y + 2 + idx * 6;
    if (idx % 2 === 1) {
      fr(M, ry, W - 2 * M, 6, '#f5f5f5');
    }
    doc.setDrawColor('#cccccc');
    doc.setLineWidth(0.1);
    doc.rect(M, ry, W - 2 * M, 6, 'S');

    sf('bold', 7.5);
    doc.setTextColor('#000000');
    tx(r[0] + ':', M + 2, ry + 4.2);
    sf('normal', 7.5);
    doc.setTextColor('#000000');
    tx(r[1], M + 42, ry + 4.2, { maxWidth: 54 });

    sf('bold', 7.5);
    doc.setTextColor('#000000');
    tx(r[2] + ':', M + 100, ry + 4.2);
    sf('normal', 7.5);
    doc.setTextColor('#000000');
    tx(r[3], M + 138, ry + 4.2, { maxWidth: 52 });
  });

  y += 24;

  // 4. Previous Employer Details
  drawBoxHeader('4. Previous Employer Details', '💼', y);

  const prev = emp.previousEmployer || {};
  const prevRows = [
    ['Previous Company Name', toTitleCase(prev.companyName || '—'), 'Last Designation', toTitleCase(prev.designation || '—')],
    ['Tenure / Experience', prev.experienceYears || '—', 'Last Drawn CTC', prev.lastCtc || '—'],
    ['Reason for Leaving', toTitleCase(prev.leavingReason || '—'), '—', '—'],
  ];

  prevRows.forEach((r, idx) => {
    const ry = y + 2 + idx * 6;
    if (idx % 2 === 1) {
      fr(M, ry, W - 2 * M, 6, '#f5f5f5');
    }
    doc.setDrawColor('#cccccc');
    doc.setLineWidth(0.1);
    doc.rect(M, ry, W - 2 * M, 6, 'S');

    sf('bold', 7.5);
    doc.setTextColor('#000000');
    tx(r[0] + ':', M + 2, ry + 4.2);
    sf('normal', 7.5);
    doc.setTextColor('#000000');
    tx(r[1], M + 38, ry + 4.2, { maxWidth: 58 });

    if (r[2] !== '—') {
      sf('bold', 7.5);
      doc.setTextColor('#000000');
      tx(r[2] + ':', M + 100, ry + 4.2);
      sf('normal', 7.5);
      doc.setTextColor('#000000');
      tx(r[3], M + 138, ry + 4.2, { maxWidth: 52 });
    }
  });

  y += 24;

  // 5. Addresses, Emergency Contact & Referral Details
  drawBoxHeader('5. Address, Emergency Contact & Reference Details', '📍', y);

  const corr = emp.correspondenceAddress;
  const perm = emp.permanentAddress;
  const emg = emp.emergencyContact;
  const ref = emp.referenceDetails;

  const corrStr = typeof corr === 'string' ? corr : [corr?.street, corr?.city, corr?.state, corr?.pincode].filter(Boolean).join(', ') || '—';
  const permStr = typeof perm === 'string' ? perm : [perm?.street, perm?.city, perm?.state, perm?.pincode].filter(Boolean).join(', ') || '—';
  const emgStr = emg?.name ? `${toTitleCase(emg.name)} (${toTitleCase(emg.relation || 'Relation')}) - Ph: ${emg.phone || '—'}` : '—';
  const refStr = ref?.name ? `${toTitleCase(ref.name)} (${toTitleCase(ref.designation || 'Ref')}, ${toTitleCase(ref.company || 'Org')}) - Ph: ${ref.phone || '—'}` : '—';

  const addrRows = [
    ['Correspondence Addr', toTitleCase(corrStr)],
    ['Permanent Address', toTitleCase(permStr)],
    ['Emergency Contact', emgStr],
    ['Reference Details', refStr],
  ];

  addrRows.forEach((r, idx) => {
    const ry = y + 2 + idx * 6;
    if (idx % 2 === 1) {
      fr(M, ry, W - 2 * M, 6, '#f5f5f5');
    }
    doc.setDrawColor('#cccccc');
    doc.setLineWidth(0.1);
    doc.rect(M, ry, W - 2 * M, 6, 'S');

    sf('bold', 7.5);
    doc.setTextColor('#000000');
    tx(r[0] + ':', M + 2, ry + 4.2);
    sf('normal', 7.5);
    doc.setTextColor('#000000');
    tx(r[1], M + 42, ry + 4.2, { maxWidth: 144 });
  });

  y += 30;

  // 6. Complete Salary Breakdown Section
  drawBoxHeader('6. Salary Breakup & Statutory Deduction Calculations', '💰', y);

  const sb = salaryBreakdown || {
    monthlyGross: Math.round(Number(emp.ctc || 0) / 12),
    annualCtc: Number(emp.ctc || 0),
    basicPay: Math.round((Number(emp.ctc || 0) / 12) * 0.5),
    basicPct: 50,
    hra: Math.round((Number(emp.ctc || 0) / 12) * 0.2),
    hraPct: 20,
    da: 0,
    daPct: 0,
    specialAllowance: Math.round((Number(emp.ctc || 0) / 12) * 0.3),
    specialPct: 30,
    conveyance: 0,
    childAllowance: 0,
    nonCompeteAllowance: 0,
    foodCoupons: 0,
    shiftAllowance: 0,
    performanceBonus: 0,
    grossEarnings: Math.round(Number(emp.ctc || 0) / 12),
    pf: emp.pfOption === 'FIXED_1800' ? 1800 : Math.round((Number(emp.ctc || 0) / 12) * 0.5 * 0.12),
    pfPct: 12,
    esi: 0,
    esiPct: 0.75,
    pt: 200,
    tds: 0,
    totalDeductions: Math.round((Number(emp.ctc || 0) / 12) * 0.5 * 0.12) + 200,
    netTakeHome: Math.round(Number(emp.ctc || 0) / 12) - (Math.round((Number(emp.ctc || 0) / 12) * 0.5 * 0.12) + 200),
    employerPf: Math.round((Number(emp.ctc || 0) / 12) * 0.5 * 0.13),
    employerEsi: 0,
    employerCost: Math.round((Number(emp.ctc || 0) / 12) * 0.5 * 0.13),
  };

  // Dual Column Table for Earnings vs Deductions
  const halfW = (W - 2 * M - 4) / 2;
  const leftX = M;
  const rightX = M + halfW + 4;

  // Table Headers
  fr(leftX, y + 2, halfW, 5.5, '#000000');
  doc.setTextColor('#ffffff');
  sf('bold', 7.5);
  tx('EARNINGS COMPONENTS', leftX + 2, y + 5.8);
  tx('MONTHLY (₹)', leftX + halfW - 2, y + 5.8, { align: 'right' });

  fr(rightX, y + 2, halfW, 5.5, '#333333');
  doc.setTextColor('#ffffff');
  sf('bold', 7.5);
  tx('STATUTORY DEDUCTIONS', rightX + 2, y + 5.8);
  tx('MONTHLY (₹)', rightX + halfW - 2, y + 5.8, { align: 'right' });

  let sy = y + 7.5;

  const earningsList = [
    [`Basic Pay (${sb.basicPct}%)`, sb.basicPay],
    [`House Rent Allowance (HRA ${sb.hraPct}%)`, sb.hra],
    [`Dearness Allowance (DA ${sb.daPct}%)`, sb.da],
    [`Special Allowance (${sb.specialPct}%)`, sb.specialAllowance],
    ['Conveyance Allowance', sb.conveyance],
    ['Other Monthly Allowances', sb.childAllowance + sb.nonCompeteAllowance + sb.foodCoupons + sb.shiftAllowance + sb.performanceBonus],
  ];

  const deductionsList = [
    [`Provident Fund (PF - ${emp.pfOption === 'FIXED_1800' ? 'Fixed ₹1800' : 'Emp ' + sb.pfPct + '%'})`, sb.pf],
    [`ESIC (Emp Share ${sb.esiPct}%)`, sb.esi],
    ['Professional Tax (PT)', sb.pt],
    ['TDS / Income Tax', sb.tds],
    ['—', 0],
    ['—', 0],
  ];

  for (let i = 0; i < earningsList.length; i++) {
    const ry = sy + i * 5;
    if (i % 2 === 1) {
      fr(leftX, ry, halfW, 5, '#f5f5f5');
      fr(rightX, ry, halfW, 5, '#f5f5f5');
    }

    doc.setDrawColor('#cccccc');
    doc.setLineWidth(0.1);
    doc.rect(leftX, ry, halfW, 5, 'S');
    doc.rect(rightX, ry, halfW, 5, 'S');

    // Left Earnings
    sf('normal', 7);
    doc.setTextColor('#000000');
    tx(earningsList[i][0], leftX + 2, ry + 3.5);
    tx(`₹${Number(earningsList[i][1]).toLocaleString('en-IN')}`, leftX + halfW - 2, ry + 3.5, { align: 'right' });

    // Right Deductions
    sf('normal', 7);
    doc.setTextColor('#000000');
    tx(deductionsList[i][0], rightX + 2, ry + 3.5);
    tx(Number(deductionsList[i][1]) > 0 ? `₹${Number(deductionsList[i][1]).toLocaleString('en-IN')}` : '—', rightX + halfW - 2, ry + 3.5, { align: 'right' });
  }

  sy += earningsList.length * 5;

  // Total Summary Footer Bar
  fr(leftX, sy, halfW, 6, '#e0e0e0');
  doc.setDrawColor('#000000');
  doc.rect(leftX, sy, halfW, 6, 'S');
  doc.setTextColor('#000000');
  sf('bold', 7.5);
  tx('TOTAL GROSS EARNINGS (A)', leftX + 2, sy + 4.2);
  tx(`₹${sb.grossEarnings.toLocaleString('en-IN')}`, leftX + halfW - 2, sy + 4.2, { align: 'right' });

  fr(rightX, sy, halfW, 6, '#e0e0e0');
  doc.setDrawColor('#000000');
  doc.rect(rightX, sy, halfW, 6, 'S');
  doc.setTextColor('#000000');
  sf('bold', 7.5);
  tx('TOTAL DEDUCTIONS (B)', rightX + 2, sy + 4.2);
  tx(`₹${sb.totalDeductions.toLocaleString('en-IN')}`, rightX + halfW - 2, sy + 4.2, { align: 'right' });

  sy += 8;

  // Net Salary Highlight Box
  fr(M, sy, W - 2 * M, 8, '#ffffff');
  doc.setDrawColor('#000000');
  doc.setLineWidth(0.4);
  doc.rect(M, sy, W - 2 * M, 8, 'S');

  doc.setTextColor('#000000');
  sf('bold', 9);
  tx('NET TAKE-HOME SALARY (A - B):', M + 4, sy + 5.2);
  tx(`₹${sb.netTakeHome.toLocaleString('en-IN')} / Month`, W / 2 + 10, sy + 5.2);
  sf('bold', 8.5);
  tx(`(₹${(sb.netTakeHome * 12).toLocaleString('en-IN')} / Year)`, W - M - 4, sy + 5.2, { align: 'right' });

  y = sy + 12;

  // 7. Banking & Statutory Registration
  drawBoxHeader('7. Banking & Statutory Registration Details', '💳', y);

  const bankRows = [
    ['Bank Name', toTitleCase(emp.bankName || '—'), 'PAN Card No', emp.pan || '—'],
    ['Account Number', emp.bankAccount || '—', 'Aadhaar Number', emp.aadhaar || '—'],
    ['IFSC Code', emp.ifsc || '—', 'UAN Number', emp.uan || '—'],
  ];

  bankRows.forEach((r, idx) => {
    const ry = y + 2 + idx * 6;
    if (idx % 2 === 1) {
      fr(M, ry, W - 2 * M, 6, '#f5f5f5');
    }
    doc.setDrawColor('#cccccc');
    doc.setLineWidth(0.1);
    doc.rect(M, ry, W - 2 * M, 6, 'S');

    sf('bold', 7.5);
    doc.setTextColor('#000000');
    tx(r[0] + ':', M + 2, ry + 4.2);
    sf('normal', 7.5);
    doc.setTextColor('#000000');
    tx(r[1], M + 36, ry + 4.2, { maxWidth: 58 });

    sf('bold', 7.5);
    doc.setTextColor('#000000');
    tx(r[2] + ':', M + 100, ry + 4.2);
    sf('normal', 7.5);
    doc.setTextColor('#000000');
    tx(r[3], M + 138, ry + 4.2, { maxWidth: 52 });
  });

  y += 24;

  // Declaration & Signature Block
  checkPageBreak(32);

  fr(M, y, W - 2 * M, 28, '#ffffff');
  doc.setDrawColor('#000000');
  doc.setLineWidth(0.2);
  doc.rect(M, y, W - 2 * M, 28, 'S');

  doc.setTextColor('#333333');
  sf('italic', 7.5);
  tx('Declaration: I hereby confirm that the details provided above are true, complete, and accurate to the best of my knowledge.', M + 3, y + 4.5);

  sf('bold', 7.5);
  doc.setTextColor('#000000');
  tx('Employee Signature:', M + 5, y + 22);
  tx('HR / Onboarding Manager:', W / 2 - 10, y + 22);
  tx('Authorized Signatory & Stamp:', W - M - 45, y + 22);

  doc.setDrawColor('#000000');
  doc.setLineWidth(0.2);
  doc.line(M + 5, y + 17, M + 50, y + 17);
  doc.line(W / 2 - 10, y + 17, W / 2 + 35, y + 17);
  doc.line(W - M - 45, y + 17, W - M - 5, y + 17);

  const empCodeStr = (emp.empCode || emp.id || 'Profile').replace(/[^a-zA-Z0-9]/g, '_');
  const nameStr = (emp.name || 'Employee').replace(/[^a-zA-Z0-9]/g, '_');
  doc.save(`Employee_Profile_${empCodeStr}_${nameStr}.pdf`);
}

export async function generateEmployeeIDCardPDF(emp: Employee, company?: CompanyInfo): Promise<void> {
  // CR80 standard badge dimensions: 54mm x 85.6mm
  const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
  const W = 210;

  let BRAND_COLOR = (company as any)?.primaryColor || '#0f2b5c';
  let BRAND_ACCENT = (company as any)?.accentColor || '#2563eb';
  let TINT_BG = '#eff6ff';

  if (company?.logoUrl) {
    try {
      const extracted = await extractColorFromImage(company.logoUrl);
      BRAND_COLOR = (company as any)?.primaryColor || extracted.primaryColor;
      BRAND_ACCENT = (company as any)?.accentColor || extracted.accentColor;
      TINT_BG = extracted.tintBg;
    } catch (e) {
      // ignore
    }
  }

  const TEXT_DARK = '#0f172a';
  const TEXT_MUTED = '#334155';

  const sf = (st: 'bold' | 'normal' | 'italic', sz: number) => {
    doc.setFont('helvetica', st);
    doc.setFontSize(sz);
  };
  const tx = (t: string | number, x: number, yy: number, o: any = {}) => {
    doc.text(String(t || '—'), x, yy, o);
  };
  const fr = (x: number, yy: number, w: number, h: number, c: string) => {
    doc.setFillColor(c);
    doc.rect(x, yy, w, h, 'F');
  };

  // Helper to render subtle logo watermark behind card elements
  const drawWatermark = (cx: number, cy: number, w: number, h: number, opacity = 0.09) => {
    if (!company?.logoUrl) return;
    try {
      const GState = (doc as any).GState || (jsPDF as any).GState;
      if (GState) {
        doc.setGState(new GState({ opacity }));
        const wmSize = 34;
        addFitLogo(doc, company.logoUrl, cx + (w - wmSize) / 2, cy + (h - wmSize) / 2 + 3, wmSize, wmSize);
        doc.setGState(new GState({ opacity: 1.0 }));
      }
    } catch (e) {
      // Graceful fallback if GState is unavailable
    }
  };

  // Printable Sheet Top Header Banner
  fr(10, 10, W - 20, 16, BRAND_COLOR);
  fr(10, 25, W - 20, 1, BRAND_ACCENT);

  // Logo in Sheet Banner if available
  if (company?.logoUrl) {
    try {
      addFitLogo(doc, company.logoUrl, 14, 12, 12, 12);
    } catch (e) {
      // ignore
    }
  }

  const headerLeftX = company?.logoUrl ? 28 : 15;
  doc.setTextColor('#ffffff');
  sf('bold', 11);
  tx(company?.name || 'WAY2CLASS PRIVATE LIMITED', headerLeftX, 17.5);
  sf('normal', 7.5);
  doc.setTextColor('#a7f3d0');
  tx('OFFICIAL EMPLOYEE IDENTIFICATION CARD — PRINTABLE CR80 BADGE SHEET', headerLeftX, 22.5);

  doc.setTextColor('#475569');
  sf('normal', 7.5);
  tx('Note: Print on heavy cardstock (300 GSM) or PVC plastic badge stock. Cut neatly along guide lines.', 15, 33);

  const cardW = 54;
  const cardH = 85.6;
  const cardY = 40;
  const frontX = 25;
  const backX = frontX + cardW + 20;

  // Draw Front Side
  const drawFrontCard = (cx: number, cy: number) => {
    // Card Base
    fr(cx, cy, cardW, cardH, '#ffffff');

    // Decorative Dual-Line Border using Primary Brand Color & Accent
    doc.setDrawColor(BRAND_COLOR);
    doc.setLineWidth(0.6);
    doc.rect(cx, cy, cardW, cardH, 'S');

    doc.setDrawColor(BRAND_ACCENT);
    doc.setLineWidth(0.25);
    doc.rect(cx + 0.9, cy + 0.9, cardW - 1.8, cardH - 1.8, 'S');

    // Subtle Watermark of Company Logo behind photo & details
    drawWatermark(cx, cy, cardW, cardH, 0.10);

    // Header Bar with Brand Color
    fr(cx, cy, cardW, 16, BRAND_COLOR);
    fr(cx, cy + 15.2, cardW, 0.8, BRAND_ACCENT);

    // Header Logo & Company Name
    if (company?.logoUrl) {
      try {
        addFitLogo(doc, company.logoUrl, cx + 2, cy + 2, 10, 10);
      } catch (e) {
        // ignore logo error
      }
    }

    const companyNameX = company?.logoUrl ? cx + 13 : cx + cardW / 2;
    const companyAlign = company?.logoUrl ? 'left' : 'center';

    doc.setTextColor('#ffffff');
    sf('bold', 7);
    const rawCompName = (company?.name || 'WAY2CLASS PVT. LTD.').toUpperCase();
    const compLines = doc.splitTextToSize(rawCompName, company?.logoUrl ? cardW - 15 : cardW - 4);
    if (compLines.length > 1) {
      sf('bold', 6);
      doc.text(compLines.slice(0, 2), companyNameX, cy + 4.5, { align: companyAlign });
    } else {
      tx(rawCompName, companyNameX, cy + 5.5, { align: companyAlign });
    }

    sf('bold', 5);
    doc.setTextColor('#d1fae5');
    tx('EMPLOYEE IDENTITY CARD', companyNameX, cy + 12, { align: companyAlign });

    // Photo Box (22mm x 26mm, centered)
    const photoW = 22;
    const photoH = 26;
    const photoX = cx + (cardW - photoW) / 2;
    const photoY = cy + 18.5;

    if (emp.photoUrl) {
      try {
        doc.addImage(emp.photoUrl, 'JPEG', photoX, photoY, photoW, photoH);
        doc.setDrawColor(BRAND_COLOR);
        doc.setLineWidth(0.3);
        doc.rect(photoX, photoY, photoW, photoH, 'S');
      } catch (e) {
        fr(photoX, photoY, photoW, photoH, TINT_BG);
        doc.setDrawColor(BRAND_COLOR);
        doc.setLineWidth(0.3);
        doc.rect(photoX, photoY, photoW, photoH, 'S');
        doc.setTextColor(BRAND_COLOR);
        sf('bold', 12);
        tx((emp.name || 'EMP').substring(0, 2).toUpperCase(), photoX + photoW / 2, photoY + 15, { align: 'center' });
      }
    } else {
      fr(photoX, photoY, photoW, photoH, TINT_BG);
      doc.setDrawColor(BRAND_COLOR);
      doc.setLineWidth(0.3);
      doc.rect(photoX, photoY, photoW, photoH, 'S');
      doc.setTextColor(BRAND_COLOR);
      sf('bold', 12);
      tx((emp.name || 'EMP').substring(0, 2).toUpperCase(), photoX + photoW / 2, photoY + 15, { align: 'center' });
    }

    // Full Employee Name (No truncation)
    let textY = photoY + photoH + 4.5;
    doc.setTextColor(TEXT_DARK);
    const rawName = toTitleCase(emp.name || 'Employee Name');
    const nameLines = doc.splitTextToSize(rawName, cardW - 6);
    if (nameLines.length > 1) {
      sf('bold', 7.5);
      doc.text(nameLines.slice(0, 2), cx + cardW / 2, textY, { align: 'center' });
      textY += (nameLines.length - 1) * 3;
    } else {
      sf('bold', 8.5);
      tx(rawName, cx + cardW / 2, textY, { align: 'center' });
    }

    // Full Designation
    textY += 3.8;
    doc.setTextColor(BRAND_COLOR);
    sf('bold', 6.2);
    const rawDesig = toTitleCase(emp.designation || 'Associate');
    const desigLines = doc.splitTextToSize(rawDesig, cardW - 6);
    doc.text(desigLines.slice(0, 2), cx + cardW / 2, textY, { align: 'center' });
    if (desigLines.length > 1) textY += 2.5;

    // ID Code Pill
    textY += 3.8;
    const pillW = 38;
    const pillX = cx + (cardW - pillW) / 2;
    fr(pillX, textY, pillW, 4.5, TINT_BG);
    doc.setDrawColor(BRAND_COLOR);
    doc.setLineWidth(0.15);
    doc.rect(pillX, textY, pillW, 4.5, 'S');
    doc.setTextColor(BRAND_COLOR);
    sf('bold', 6.5);
    tx(`ID: ${emp.empCode || emp.id}`, cx + cardW / 2, textY + 3.2, { align: 'center' });

    // Details Grid (4 Rows) with Centered Alignment in Frame
    textY += 6.5;

    const infoRows = [
      ['Dept:', toTitleCase(emp.department || 'Production')],
      ['DOJ:', emp.joiningDate || '—'],
      ['Blood Grp:', emp.bloodGroup || 'O+'],
      ['Category:', emp.category || 'General'],
    ];

    infoRows.forEach((r, idx) => {
      const iy = textY + idx * 3.6;
      sf('bold', 5.5);
      doc.setTextColor(TEXT_MUTED);
      tx(r[0], cx + 9, iy);

      sf('normal', 5.5);
      doc.setTextColor(TEXT_DARK);
      tx(r[1], cx + 25, iy, { maxWidth: cardW - 27 });
    });

    // Front Footer Bar (Company Website from Organization Page Settings)
    fr(cx, cy + cardH - 4.5, cardW, 4.5, BRAND_COLOR);
    doc.setTextColor('#ffffff');
    sf('bold', 4.8);
    const siteUrl = company?.website || 'www.asaplearning.in';
    tx(siteUrl, cx + cardW / 2, cy + cardH - 1.4, { align: 'center' });
  };

  // Draw Back Side
  const drawBackCard = (cx: number, cy: number) => {
    // Card Base
    fr(cx, cy, cardW, cardH, '#ffffff');

    // Decorative Dual-Line Border using Primary Brand Color & Accent
    doc.setDrawColor(BRAND_COLOR);
    doc.setLineWidth(0.6);
    doc.rect(cx, cy, cardW, cardH, 'S');

    doc.setDrawColor(BRAND_ACCENT);
    doc.setLineWidth(0.25);
    doc.rect(cx + 0.9, cy + 0.9, cardW - 1.8, cardH - 1.8, 'S');

    // Subtle Watermark of Company Logo behind back content
    drawWatermark(cx, cy, cardW, cardH, 0.07);

    // Header Bar
    fr(cx, cy, cardW, 8.5, BRAND_COLOR);
    fr(cx, cy + 7.8, cardW, 0.7, BRAND_ACCENT);
    doc.setTextColor('#ffffff');
    sf('bold', 6.2);
    tx('TERMS & EMERGENCY CONTACT', cx + cardW / 2, cy + 5.5, { align: 'center' });

    let textY = cy + 12;

    // Official Email
    sf('bold', 5.5);
    doc.setTextColor(TEXT_MUTED);
    tx('Official Email:', cx + 4, textY);
    sf('normal', 5);
    doc.setTextColor(TEXT_DARK);
    const emailVal = emp.email || company?.email || 'hr@way2class.com';
    tx(emailVal, cx + 4, textY + 3.2, { maxWidth: cardW - 8 });

    // Emergency Contact
    textY += 7.5;
    sf('bold', 5.5);
    doc.setTextColor(TEXT_MUTED);
    tx('Emergency Contact:', cx + 4, textY);
    sf('normal', 5);
    doc.setTextColor(TEXT_DARK);
    const emgName = toTitleCase(emp.emergencyContact?.name || emp.name);
    const emgPhone = emp.emergencyContact?.phone || emp.phone || company?.phone || '+91 81260 92162';
    const emgStr = `${emgName} - ${emgPhone}`;
    const emgLines = doc.splitTextToSize(emgStr, cardW - 8);
    doc.text(emgLines, cx + 4, textY + 3.2);
    if (emgLines.length > 1) textY += (emgLines.length - 1) * 2.5;

    // Company Address (Picked directly from Organization page setting)
    textY += 7.5;
    sf('bold', 5.5);
    doc.setTextColor(TEXT_MUTED);
    tx('Company Address:', cx + 4, textY);
    sf('normal', 4.8);
    doc.setTextColor(TEXT_DARK);
    const rawAddr = company?.address || '100 Feet Road, ECR Road, Pakkamudiyanpet, Pondicherry - 605008';
    const addrLines = doc.splitTextToSize(toTitleCase(rawAddr), cardW - 8);
    doc.text(addrLines, cx + 4, textY + 3.2);

    // Non-Transferable Property Disclaimer Box
    textY += 12;
    const discH = 11.5;
    fr(cx + 3, textY, cardW - 6, discH, '#f8fafc');
    doc.setDrawColor('#cbd5e1');
    doc.setLineWidth(0.15);
    doc.rect(cx + 3, textY, cardW - 6, discH, 'S');
    doc.setTextColor('#475569');
    sf('italic', 4.5);
    const instr = "This card is non-transferable property of company. If found, please return to the address mentioned above.";
    const instrLines = doc.splitTextToSize(instr, cardW - 8);
    doc.text(instrLines, cx + 4.5, textY + 3.5);

    // Barcode / Code Pill
    textY += discH + 3.5;
    const barW = cardW - 12;
    fr(cx + 6, textY, barW, 5.5, BRAND_COLOR);
    doc.setTextColor('#ffffff');
    doc.setFont('courier', 'bold');
    doc.setFontSize(5.5);
    tx(`*${emp.empCode || emp.id}*`, cx + cardW / 2, textY + 3.8, { align: 'center' });

    // Authorized Signatory
    textY += 9;
    doc.setDrawColor(TEXT_DARK);
    doc.setLineWidth(0.2);
    doc.line(cx + 10, textY, cx + cardW - 10, textY);
    sf('bold', 4.8);
    doc.setTextColor(TEXT_MUTED);
    tx('Authorized Signatory', cx + cardW / 2, textY + 3, { align: 'center' });

    // Back Footer Bar (Full Company Name from Organization Page Setting)
    fr(cx, cy + cardH - 4.5, cardW, 4.5, BRAND_COLOR);
    doc.setTextColor('#ffffff');
    sf('bold', 4.8);
    const propName = (company?.name || 'WAY2CLASS PRIVATE LIMITED').toUpperCase();
    tx(`PROPERTY OF ${propName}`, cx + cardW / 2, cy + cardH - 1.4, { align: 'center' });
  };

  drawFrontCard(frontX, cardY);
  drawBackCard(backX, cardY);

  doc.setTextColor('#64748b');
  sf('italic', 7);
  tx('◄ FRONT SIDE', frontX + cardW / 2, cardY + cardH + 5, { align: 'center' });
  tx('BACK SIDE ►', backX + cardW / 2, cardY + cardH + 5, { align: 'center' });

  // Standalone PVC Badge Pages for direct card printers
  doc.addPage([54, 85.6], 'portrait');
  drawFrontCard(0, 0);

  doc.addPage([54, 85.6], 'portrait');
  drawBackCard(0, 0);

  const empCodeStr = (emp.empCode || emp.id || 'Card').replace(/[^a-zA-Z0-9]/g, '_');
  const nameStr = (emp.name || 'Employee').replace(/[^a-zA-Z0-9]/g, '_');
  doc.save(`ID_Card_${empCodeStr}_${nameStr}.pdf`);
}

/**
 * Generates an official Full & Final Settlement Statement PDF
 */
export function generateFnFSettlementPDF(
  fnf: FnFSettlementRecord,
  company: CompanyInfo,
  _empObj?: Employee
): void {
  const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
  const W = 210, M = 12;
  let y = M;

  const sf = (st: 'bold' | 'normal' | 'italic', sz: number) => {
    doc.setFont('helvetica', st);
    doc.setFontSize(sz);
  };
  const tx = (t: string | number, x: number, yy: number, o: any = {}) => {
    doc.text(String(t), x, yy, o);
  };
  const fr = (x: number, yy: number, w: number, h: number, c: string) => {
    doc.setFillColor(c);
    doc.rect(x, yy, w, h, 'F');
  };

  const logo = company.logoUrl;
  if (logo) {
    addFitLogo(doc, logo, M, y, 28, 16);
    doc.setTextColor('#0f172a');
    sf('bold', 14);
    tx(company.name || 'ASAP Learning Pvt. Ltd.', M + 32, y + 5);
    sf('normal', 8);
    doc.setTextColor('#475569');
    tx(company.address || '100 feet road, ECR road, Pondicherry - 605008.', M + 32, y + 10);
    sf('bold', 9);
    doc.setTextColor('#0f2b5c');
    tx('FULL & FINAL SETTLEMENT STATEMENT (F&F)', M + 32, y + 15);
    y += 20;
  } else {
    doc.setTextColor('#0f172a');
    sf('bold', 15);
    tx(company.name || 'ASAP Learning Pvt. Ltd.', W / 2, y + 5, { align: 'center' });
    sf('normal', 8.5);
    doc.setTextColor('#475569');
    tx(company.address || '100 feet road, ECR road, Pondicherry - 605008.', W / 2, y + 10, { align: 'center' });
    sf('bold', 10);
    doc.setTextColor('#0f2b5c');
    tx('FULL & FINAL SETTLEMENT STATEMENT (F&F)', W / 2, y + 16, { align: 'center' });
    y += 22;
  }

  // Divider Line
  doc.setDrawColor('#cbd5e1');
  doc.setLineWidth(0.3);
  doc.line(M, y, W - M, y);
  y += 4;

  // Employee Profile Grid Box
  fr(M, y, W - 2 * M, 42, '#f8fafc');
  doc.setDrawColor('#e2e8f0');
  doc.rect(M, y, W - 2 * M, 42);

  sf('bold', 8);
  doc.setTextColor('#0f2b5c');
  tx('EMPLOYEE IDENTIFICATION & EXIT DETAILS', M + 4, y + 5);

  sf('normal', 7.5);
  doc.setTextColor('#1e293b');
  const c1 = M + 4, c2 = M + 96;

  const tenureDisplayStr = fnf.tenureText || calcTenureFormatted(fnf.joiningDate, fnf.lastWorkingDate).tenureText;

  // Row 1
  tx(`Employee Code : ${fnf.empCode}`, c1, y + 11);
  tx(`Employee Name : ${fnf.empName}`, c2, y + 11);

  // Row 2
  tx(`Department : ${fnf.department}`, c1, y + 16.5);
  tx(`Designation : ${fnf.designation}`, c2, y + 16.5);

  // Row 3
  tx(`Date of Joining : ${fnf.joiningDate || 'N/A'}`, c1, y + 22);
  tx(`Resignation Date : ${fnf.resignationDate || 'N/A'}`, c2, y + 22);

  // Row 4
  tx(`Last Working Date : ${fnf.lastWorkingDate}`, c1, y + 27.5);
  tx(`Tenure : ${tenureDisplayStr}`, c2, y + 27.5);

  // Row 5
  tx(`Required Notice : ${fnf.requiredNoticeDays} Days`, c1, y + 33);
  tx(`Notice Served : ${fnf.servedNoticeDays} Days`, c2, y + 33);

  // Row 6
  tx(`Notice Shortfall : ${fnf.unservedNoticeDays} Days`, c1, y + 38.5);
  tx(`Settlement Status : ${fnf.status}`, c2, y + 38.5);

  y += 46;

  // Settlement Table Header
  const halfW = (W - 2 * M - 4) / 2;
  const colA = M;
  const colB = M + halfW + 4;

  // Additions Box Header
  fr(colA, y, halfW, 7, '#065f46');
  doc.setTextColor('#ffffff');
  sf('bold', 8);
  tx('EARNINGS & ADDITIONS (+)', colA + 3, y + 4.8);
  tx('AMOUNT (Rs.)', colA + halfW - 3, y + 4.8, { align: 'right' });

  // Deductions Box Header
  fr(colB, y, halfW, 7, '#9f1239');
  doc.setTextColor('#ffffff');
  sf('bold', 8);
  tx('DEDUCTIONS & RECOVERIES (-)', colB + 3, y + 4.8);
  tx('AMOUNT (Rs.)', colB + halfW - 3, y + 4.8, { align: 'right' });

  y += 7;

  // Item Rows
  const additionsList = [
    { label: `Worked Days Salary (${fnf.finalMonthWorkedDays} days)`, amt: fnf.workedDaysSalary },
    { label: `Pending EL Encashment (${fnf.pendingElDays} days @ Basic)`, amt: fnf.elEncashmentAmount },
    { label: `Gratuity Settlement (${fnf.completedYearsOfService} Yrs)`, amt: fnf.gratuityAmount },
    { label: 'Pending Bonus / Incentives', amt: fnf.pendingBonus },
    { label: 'Expense Reimbursements', amt: fnf.reimbursements },
    { label: fnf.otherAdditionsRemark || 'Other Additions / Allowances', amt: fnf.otherAdditions },
  ];

  const deductionsList = [
    { label: `Notice Shortfall Recovery (${fnf.unservedNoticeDays} days)`, amt: fnf.noticeShortfallDeduction },
    { label: 'Loan / Advance Outstanding', amt: fnf.loanOutstanding },
    { label: 'Asset Damage / Non-Return Charge', amt: fnf.assetDamageDeduction },
    { label: 'Statutory Deductions (PF/ESI/PT/TDS)', amt: fnf.statutoryDeductions },
    { label: fnf.otherDeductionsRemark || 'Other Deductions / Fine', amt: fnf.otherDeductions },
  ];

  const maxRows = Math.max(additionsList.length, deductionsList.length);
  let rowY = y;

  sf('normal', 7.5);
  doc.setTextColor('#1e293b');

  for (let i = 0; i < maxRows; i++) {
    const bg = i % 2 === 0 ? '#ffffff' : '#f8fafc';
    fr(colA, rowY, halfW, 6.5, bg);
    fr(colB, rowY, halfW, 6.5, bg);

    doc.setDrawColor('#e2e8f0');
    doc.rect(colA, rowY, halfW, 6.5);
    doc.rect(colB, rowY, halfW, 6.5);

    const add = additionsList[i];
    if (add) {
      tx(add.label, colA + 3, rowY + 4.5);
      tx(`Rs. ${add.amt.toLocaleString('en-IN')}`, colA + halfW - 3, rowY + 4.5, { align: 'right' });
    }

    const ded = deductionsList[i];
    if (ded) {
      tx(ded.label, colB + 3, rowY + 4.5);
      tx(`Rs. ${ded.amt.toLocaleString('en-IN')}`, colB + halfW - 3, rowY + 4.5, { align: 'right' });
    }

    rowY += 6.5;
  }

  // Total Rows
  fr(colA, rowY, halfW, 7, '#ecfdf5');
  doc.setDrawColor('#a7f3d0');
  doc.rect(colA, rowY, halfW, 7);
  doc.setTextColor('#065f46');
  sf('bold', 8);
  tx('TOTAL EARNINGS (A):', colA + 3, rowY + 4.8);
  tx(`Rs. ${fnf.totalAdditions.toLocaleString('en-IN')}`, colA + halfW - 3, rowY + 4.8, { align: 'right' });

  fr(colB, rowY, halfW, 7, '#fff1f2');
  doc.setDrawColor('#fecdd3');
  doc.rect(colB, rowY, halfW, 7);
  doc.setTextColor('#9f1239');
  sf('bold', 8);
  tx('TOTAL DEDUCTIONS (B):', colB + 3, rowY + 4.8);
  tx(`Rs. ${fnf.totalDeductions.toLocaleString('en-IN')}`, colB + halfW - 3, rowY + 4.8, { align: 'right' });

  rowY += 12;

  // NET SETTLEMENT BANNER
  const isPos = fnf.netSettlementAmount >= 0;
  const bannerBg = isPos ? '#065f46' : '#9f1239';
  const borderBg = isPos ? '#047857' : '#be123c';

  fr(M, rowY, W - 2 * M, 20, bannerBg);
  doc.setDrawColor(borderBg);
  doc.rect(M, rowY, W - 2 * M, 20);

  doc.setTextColor('#ffffff');
  sf('bold', 9.5);
  const bannerTitle = isPos ? 'FINAL NET PAYABLE TO EMPLOYEE' : 'FINAL NET RECOVERY DUE FROM EMPLOYEE';
  tx(bannerTitle, M + 5, rowY + 6.5);

  sf('bold', 14);
  const absAmt = Math.abs(fnf.netSettlementAmount);
  tx(`${isPos ? 'Rs. ' : '- Rs. '}${absAmt.toLocaleString('en-IN')}`, W - M - 5, rowY + 7.5, { align: 'right' });

  sf('italic', 7.5);
  const wordAmt = numWords(absAmt); // returns e.g. "Rupees Thirteen Thousand Five Hundred Twenty Four Only"
  tx(`Amount in Words: ${wordAmt} (${isPos ? 'Payable' : 'Recoverable'})`, M + 5, rowY + 14.5);

  rowY += 25;

  // Payment Details & Notes
  fr(M, rowY, W - 2 * M, 20, '#f8fafc');
  doc.setDrawColor('#e2e8f0');
  doc.rect(M, rowY, W - 2 * M, 20);

  doc.setTextColor('#334155');
  sf('bold', 8);
  tx('SETTLEMENT & PAYMENT DETAILS:', M + 4, rowY + 5);
  sf('normal', 7.5);
  tx(`Payment Mode : ${fnf.paymentMode || 'Bank Transfer'}`, c1, rowY + 11);
  tx(`Reference / Cheque No : ${fnf.paymentReference || 'N/A'}`, c2, rowY + 11);
  tx(`Settlement Date : ${fnf.settledDate || new Date().toISOString().split('T')[0]}`, c1, rowY + 16);

  rowY += 26;

  // Remarks / Declarations
  sf('bold', 8);
  doc.setTextColor('#0f172a');
  tx('Employee Declaration & Acknowledgement:', M, rowY);
  sf('normal', 7.5);
  doc.setTextColor('#475569');
  const declText = "I hereby acknowledge receipt of the Full & Final Settlement statement as computed above. I confirm that I have received all my dues/claims and have no further claims whatsoever against the company. All company assets provided to me during my tenure have been handed over in satisfactory condition.";
  const lines = doc.splitTextToSize(declText, W - 2 * M);
  doc.text(lines, M, rowY + 4);

  rowY += 22;

  // Signatures
  doc.setDrawColor('#94a3b8');
  doc.setLineWidth(0.25);

  const sigW = 45;
  const sigY = rowY + 12;

  // Sig 1: Employee
  doc.line(M + 5, sigY, M + 5 + sigW, sigY);
  sf('bold', 8);
  doc.setTextColor('#1e293b');
  tx('Employee Signature', M + 5 + sigW / 2, sigY + 4, { align: 'center' });

  // Sig 2: HR Manager
  doc.line(W / 2 - sigW / 2, sigY, W / 2 + sigW / 2, sigY);
  tx('HR Manager Signature', W / 2, sigY + 4, { align: 'center' });

  // Sig 3: Finance
  doc.line(W - M - 5 - sigW, sigY, W - M - 5, sigY);
  tx('Finance / Accounts Approval', W - M - 5 - sigW / 2, sigY + 4, { align: 'center' });

  const filename = `FnF_Settlement_${fnf.empCode}_${fnf.empName.replace(/[^a-zA-Z0-9]/g, '_')}.pdf`;
  doc.save(filename);
}

/**
 * Generates an official Relieving & Experience Letter PDF
 */
export function generateRelievingLetterPDF(
  fnf: FnFSettlementRecord,
  company: CompanyInfo
): void {
  const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
  const W = 210, M = 18;
  let y = M;

  const sf = (st: 'bold' | 'normal' | 'italic', sz: number) => {
    doc.setFont('helvetica', st);
    doc.setFontSize(sz);
  };
  const tx = (t: string | number, x: number, yy: number, o: any = {}) => {
    doc.text(String(t), x, yy, o);
  };

  const logo = company.logoUrl;
  if (logo) {
    addFitLogo(doc, logo, M, y, 32, 18);
    doc.setTextColor('#0f172a');
    sf('bold', 15);
    tx(company.name || 'ASAP Learning Pvt. Ltd.', M + 36, y + 6);
    sf('normal', 8.5);
    doc.setTextColor('#475569');
    tx(company.address || '100 feet road, ECR road, Pondicherry - 605008.', M + 36, y + 11);
    y += 24;
  } else {
    doc.setTextColor('#0f172a');
    sf('bold', 16);
    tx(company.name || 'ASAP Learning Pvt. Ltd.', W / 2, y + 6, { align: 'center' });
    sf('normal', 8.5);
    doc.setTextColor('#475569');
    tx(company.address || '100 feet road, ECR road, Pondicherry - 605008.', W / 2, y + 12, { align: 'center' });
    y += 24;
  }

  // Gold/Navy Accent Line
  doc.setDrawColor('#0f2b5c');
  doc.setLineWidth(0.6);
  doc.line(M, y, W - M, y);
  y += 8;

  // Date & Reference
  sf('normal', 9);
  doc.setTextColor('#334155');
  const todayStr = new Date().toLocaleDateString('en-IN', { day: '2-digit', month: 'long', year: 'numeric' });
  tx(`Date: ${todayStr}`, M, y);
  tx(`Ref: ${company.name ? company.name.substring(0, 3).toUpperCase() : 'ASAP'}/REL/${fnf.empCode}`, W - M, y, { align: 'right' });

  y += 12;

  // Title
  sf('bold', 13);
  doc.setTextColor('#0f2b5c');
  tx('RELIEVING & EXPERIENCE CUM CONDUCT CERTIFICATE', W / 2, y, { align: 'center' });

  y += 12;

  // Salutation
  sf('bold', 10);
  doc.setTextColor('#0f172a');
  tx(`To Whomsoever It May Concern`, M, y);

  y += 8;

  // Main Letter Body
  sf('normal', 9.5);
  doc.setTextColor('#1e293b');

  const p1 = `This is to certify that ${fnf.empName} (Employee Code: ${fnf.empCode}) was employed with ${company.name || 'our organization'} from ${fnf.joiningDate || 'N/A'} to ${fnf.lastWorkingDate}. During this tenure, they served in the designation of "${fnf.designation}" in the ${fnf.department} department.`;

  const lines1 = doc.splitTextToSize(p1, W - 2 * M);
  doc.text(lines1, M, y);
  y += lines1.length * 5.5 + 4;

  const p2 = `We confirm that ${fnf.empName} has been officially relieved of all duties and responsibilities with effect from the close of working hours on ${fnf.lastWorkingDate}, following the completion of their notice period and full & final settlement process.`;

  const lines2 = doc.splitTextToSize(p2, W - 2 * M);
  doc.text(lines2, M, y);
  y += lines2.length * 5.5 + 4;

  const p3 = `During their employment with us, we found ${fnf.empName} to be diligent, hardworking, and professional in their approach. Their conduct and performance were satisfactory.`;

  const lines3 = doc.splitTextToSize(p3, W - 2 * M);
  doc.text(lines3, M, y);
  y += lines3.length * 5.5 + 6;

  const p4 = `We appreciate their contributions to ${company.name || 'the company'} and wish them all the success in their future endeavors.`;

  const lines4 = doc.splitTextToSize(p4, W - 2 * M);
  doc.text(lines4, M, y);
  y += lines4.length * 5.5 + 20;

  // Sign-off
  sf('normal', 9.5);
  tx('For ', M, y);
  sf('bold', 9.5);
  tx(company.name || 'ASAP Learning Pvt. Ltd.', M + 8, y);

  y += 20;

  doc.setDrawColor('#0f2b5c');
  doc.setLineWidth(0.3);
  doc.line(M, y, M + 50, y);

  sf('bold', 9.5);
  doc.setTextColor('#0f172a');
  tx('Authorized Signatory', M, y + 5);
  sf('normal', 8.5);
  doc.setTextColor('#475569');
  tx('Human Resources Department', M, y + 9);

  const filename = `Relieving_Letter_${fnf.empCode}_${fnf.empName.replace(/[^a-zA-Z0-9]/g, '_')}.pdf`;
  doc.save(filename);
}



