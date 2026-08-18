import { toTitleCase } from './helpers';
export { toTitleCase };

export function calcConfirmationDate(joiningDateStr?: string, probationMonths: number = 6): string {
  if (!joiningDateStr) return '—';
  try {
    const d = new Date(joiningDateStr);
    if (isNaN(d.getTime())) return '—';
    d.setMonth(d.getMonth() + (Number(probationMonths) || 6));
    const yyyy = d.getFullYear();
    const mm = String(d.getMonth() + 1).padStart(2, '0');
    const dd = String(d.getDate()).padStart(2, '0');
    return `${yyyy}-${mm}-${dd}`;
  } catch {
    return '—';
  }
}

export function exportCSV(data: Record<string, any>[], filename: string) {
  if (!data || !data.length) return;
  const headers = Object.keys(data[0]);
  const rows = [
    headers.join(','),
    ...data.map((r) =>
      headers
        .map((h) => `"${(r[h] !== undefined && r[h] !== null ? r[h] : '').toString().replace(/"/g, '""')}"`)
        .join(',')
    ),
  ];
  const blob = new Blob([rows.join('\n')], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.setAttribute('href', url);
  link.setAttribute('download', filename);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}

export function exportFormCSV(emp: any, filename?: string) {
  if (!emp) return;
  const probM = emp.probationPeriod !== undefined ? Number(emp.probationPeriod) : 6;
  const confDate = emp.confirmationDate || calcConfirmationDate(emp.joiningDate, probM);

  const flatObj: Record<string, any> = {
    'Employee Code': emp.empCode || emp.id || '',
    'Full Name': toTitleCase(emp.name || ''),
    'Status': emp.status || 'active',
    'Employment Status': emp.employmentStatus || 'Onboarded',
    'Department': toTitleCase(emp.department || ''),
    'Designation': toTitleCase(emp.designation || ''),
    'Official Email': emp.email || '',
    'Personal Email': emp.personalEmail || '',
    'Phone Number': emp.phone || '',
    'Location': toTitleCase(emp.location || ''),
    'Gender': emp.gender || '',
    'Date of Birth': emp.dob || '',
    'Nationality': toTitleCase(emp.nationality || ''),
    'Category': emp.category || 'General',
    'Blood Group': emp.bloodGroup || '',
    'Habits / Smoker': emp.habitsSmoker || '',
    'Medical History': emp.medicalHistory || '',
    'Father / Spouse Name': toTitleCase(emp.fatherSpouseName || ''),
    'Correspondence Address': typeof emp.correspondenceAddress === 'string' ? toTitleCase(emp.correspondenceAddress) : (emp.correspondenceAddress?.line1 || ''),
    'Permanent Address': typeof emp.permanentAddress === 'string' ? toTitleCase(emp.permanentAddress) : (emp.permanentAddress?.line1 || ''),
    'Emergency Contact Name': toTitleCase(emp.emergencyContact?.name || ''),
    'Emergency Contact Relation': toTitleCase(emp.emergencyContact?.relation || ''),
    'Emergency Contact Phone': emp.emergencyContact?.phone || '',
    'Joining Date': emp.joiningDate || '',
    'Probation Period (Months)': probM,
    'Confirmation Period Date': confDate,
    'Notice Period (Days)': emp.noticePeriod || '',
    'Monthly Basic': emp.basic || '',
    'HRA': emp.hra || '',
    'Conveyance': emp.conveyance || '',
    'Special Allowance': emp.specialAllowance || '',
    'Child Allowance': emp.childAllowance || '',
    'Shift Allowance': emp.shiftAllowance || '',
    'Performance Bonus': emp.performanceBonus || '',
    'Monthly CTC': emp.ctc || '',
    'PF Deduction': emp.pfDeduction || '',
    'ESI Deduction': emp.esiDeduction || '',
    'Professional Tax': emp.ptDeduction || '',
    'TDS / Tax': emp.tdsDeduction || '',
    'Bank Name': toTitleCase(emp.bankName || ''),
    'Bank Account Number': emp.bankAccount || '',
    'IFSC Code': emp.ifsc || '',
    'PAN Number': emp.pan || '',
    'Aadhaar Number': emp.aadhaar || '',
    'UAN Number': emp.uan || '',
    'Previous Company Name': toTitleCase(emp.prevEmployer?.companyName || ''),
    'Previous Designation': toTitleCase(emp.prevEmployer?.designation || ''),
    'Previous Duration': emp.prevEmployer?.duration || '',
    'Previous Leaving CTC': emp.prevEmployer?.lastCTC || '',
    'Highest Qualification': toTitleCase(emp.education?.highestDegree || ''),
    'College / University': toTitleCase(emp.education?.institution || ''),
    'Year of Passing': emp.education?.yearPassing || '',
    'Reference Name': toTitleCase(emp.referenceDetails?.name || emp.reference?.name || ''),
    'Reference Contact': emp.referenceDetails?.contact || emp.reference?.contact || '',
  };

  const fname = filename || `Employee_Form_${(emp.empCode || emp.id || 'Data').replace(/[^a-zA-Z0-9]/g, '_')}.csv`;
  exportCSV([flatObj], fname);
}

