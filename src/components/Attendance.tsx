import React, { useState } from 'react';
import { Employee, AttendanceStatus, MonthlyAttendanceMap, SalaryRules, CustomHoliday, HalfDayAttendance } from '../types';
import { MONTHS } from '../data/seedData';
import { daysInMonth, weeklyOffs, getMergedHols } from '../utils/salary';
import { exportCSV } from '../utils/export';
import { Download, CheckCircle2, Clock, Calendar, X, Sun, Moon, Sparkles } from 'lucide-react';

interface AttendanceProps {
  employees: Employee[];
  attendanceMap: MonthlyAttendanceMap;
  selMonth: number;
  selYear: number;
  manualHolidaysMap: Record<string, number[]>;
  customHolidays?: CustomHoliday[];
  rules?: SalaryRules;
  onCellClick: (empId: string, day: number) => void;
  onHalfDayChange: (empId: string, day: number, h1: AttendanceStatus, h2: AttendanceStatus) => void;
  onSetAllPresent: () => void;
  onToggleManualHoliday: (day: number) => void;
  onBulkImport?: (records: Record<string, Record<number, AttendanceStatus>>) => void;
}

const STATUS_CONFIG: Record<string, { bg: string; text: string; label: string; border: string }> = {
  P: { bg: 'bg-emerald-50 text-emerald-800', text: 'text-emerald-800', label: 'Present', border: 'border-emerald-200' },
  '0.5CL': { bg: 'bg-purple-50 text-purple-800', text: 'text-purple-800', label: 'Half Day CL (0.5)', border: 'border-purple-200' },
  CL: { bg: 'bg-purple-100 text-purple-900', text: 'text-purple-900', label: 'Casual Leave (1.0)', border: 'border-purple-200' },
  '0.5SL': { bg: 'bg-indigo-50 text-indigo-800', text: 'text-indigo-800', label: 'Half Day SL (0.5)', border: 'border-indigo-200' },
  SL: { bg: 'bg-indigo-100 text-indigo-900', text: 'text-indigo-900', label: 'Sick Leave (1.0)', border: 'border-indigo-200' },
  EL: { bg: 'bg-teal-50 text-teal-800', text: 'text-teal-800', label: 'Earned Leave', border: 'border-teal-200' },
  '0.5LOP': { bg: 'bg-rose-50 text-rose-800', text: 'text-rose-800', label: 'Half Day LOP (0.5)', border: 'border-rose-200' },
  LOP: { bg: 'bg-rose-100 text-rose-900', text: 'text-rose-900', label: 'Loss of Pay (1.0)', border: 'border-rose-200' },
  A: { bg: 'bg-rose-100 text-rose-800', text: 'text-rose-800', label: 'Absent', border: 'border-rose-200' },
  WFH: { bg: 'bg-cyan-50 text-cyan-800', text: 'text-cyan-800', label: 'Work from Home', border: 'border-cyan-200' },
  WO: { bg: 'bg-slate-100 text-slate-600', text: 'text-slate-600', label: 'Weekly Off', border: 'border-slate-200' },
  OFF: { bg: 'bg-slate-100 text-slate-600', text: 'text-slate-600', label: 'Weekly Off', border: 'border-slate-200' },
  HOL: { bg: 'bg-amber-50 text-amber-800', text: 'text-amber-800', label: 'Company Holiday', border: 'border-amber-200' },
  '': { bg: 'bg-slate-50 text-slate-400', text: 'text-slate-400', label: 'Pending', border: 'border-slate-200' },
};

export const Attendance: React.FC<AttendanceProps> = ({
  employees,
  attendanceMap,
  selMonth,
  selYear,
  manualHolidaysMap,
  customHolidays = [],
  rules,
  onHalfDayChange,
  onSetAllPresent,
  onToggleManualHoliday,
  onBulkImport,
}) => {
  const [deptFilter, setDeptFilter] = useState('');
  const [activeModal, setActiveModal] = useState<{ emp: Employee; day: number; hd: HalfDayAttendance } | null>(null);
  const [showBulkImport, setShowBulkImport] = useState(false);
  const [bulkRawText, setBulkRawText] = useState('');
  const [bulkFeedback, setBulkFeedback] = useState<string | null>(null);

  const activeEmps = employees.filter(
    (e) => e.status === 'active' && (!deptFilter || e.department === deptFilter)
  );

  const numDays = daysInMonth(selYear, selMonth);
  const daysArray = Array.from({ length: numDays }, (_, i) => i + 1);

  const monthKey = `${selYear}-${selMonth}`;
  const monthData = attendanceMap[monthKey] || {};
  const currentHols = manualHolidaysMap[monthKey] || [];
  const autoOffs = weeklyOffs(selYear, selMonth, rules);
  const autoHols = new Set(getMergedHols(selYear, selMonth, manualHolidaysMap, customHolidays));

  const handleExportMatrix = () => {
    const data = activeEmps.map((emp) => {
      const record = monthData[emp.id] || {};
      const row: Record<string, any> = {
        'Emp ID': emp.id,
        Name: emp.name,
        Department: emp.department,
      };

      daysArray.forEach((d) => {
        const dateKey = `${selMonth + 1}/${d}/${selYear.toString().slice(-2)}`;
        const hd = record.halfDays?.[d] || { h1: record.days?.[d] || 'P', h2: record.days?.[d] || 'P' };
        const h1 = hd.h1 || record.days?.[d] || 'P';
        const h2 = hd.h2 || record.days?.[d] || 'P';
        const val = h1 === h2 ? h1 : `${h1} | ${h2}`;
        row[dateKey] = val;
      });

      row['Total Present Days'] = record.present || 0;
      row['CL Days Taken'] = record.cl || 0;
      row['SL Days Taken'] = record.sl || 0;
      row['LOP Days (Unpaid)'] = record.lop || 0;
      row['Weekly Offs'] = record.off || 0;
      row['Company Holidays'] = record.hol || 0;
      return row;
    });

    exportCSV(data, `Attendance_Matrix_${MONTHS[selMonth]}_${selYear}.csv`);
  };

  const handleApplyBulkImport = () => {
    if (!bulkRawText.trim() || !onBulkImport) return;
    const lines = bulkRawText.split('\n').map((l) => l.trim()).filter(Boolean);
    const parsedRecords: Record<string, Record<number, AttendanceStatus>> = {};
    let count = 0;

    lines.forEach((line) => {
      // Formats supported:
      // EMP001, P, P, LOP, P, WFH...
      // EMP001, 1:P, 2:P, 3:LOP...
      const parts = line.split(/[,;\t]+/).map((p) => p.trim());
      if (parts.length < 2) return;
      const empId = parts[0].toUpperCase();
      const empExists = employees.some((e) => e.id.toUpperCase() === empId);
      if (!empExists) return;

      const dayObj: Record<number, AttendanceStatus> = {};
      let dayIndex = 1;

      for (let i = 1; i < parts.length; i++) {
        const token = parts[i];
        if (token.includes(':')) {
          const [dStr, st] = token.split(':');
          const dNum = parseInt(dStr, 10);
          if (!isNaN(dNum) && dNum >= 1 && dNum <= numDays) {
            dayObj[dNum] = (st.toUpperCase() as AttendanceStatus) || 'P';
          }
        } else {
          if (dayIndex <= numDays) {
            dayObj[dayIndex] = (token.toUpperCase() as AttendanceStatus) || 'P';
            dayIndex++;
          }
        }
      }

      if (Object.keys(dayObj).length > 0) {
        parsedRecords[empId] = dayObj;
        count++;
      }
    });

    if (count > 0) {
      onBulkImport(parsedRecords);
      setBulkFeedback(`Successfully imported bulk attendance for ${count} employee records!`);
      setTimeout(() => {
        setShowBulkImport(false);
        setBulkFeedback(null);
        setBulkRawText('');
      }, 1500);
    } else {
      setBulkFeedback('No valid employee IDs matched in the pasted data. Please check Employee ID (e.g. EMP001).');
    }
  };

  const copySampleCSV = () => {
    const sample = `EMP001, P, P, LOP, P, WFH, P, P, P, P, P
EMP002, P, P, P, CL, P, P, WFH, P, P, P
EMP003, 1:P, 2:P, 3:LOP, 4:P, 5:WFH`;
    setBulkRawText(sample);
  };

  const saveHalfDaySelection = (h1: AttendanceStatus, h2: AttendanceStatus) => {
    if (activeModal) {
      onHalfDayChange(activeModal.emp.id, activeModal.day, h1, h2);
      setActiveModal(null);
    }
  };

  return (
    <div className="space-y-6">
      {/* Top Controls */}
      <div className="bg-white border border-slate-200/80 rounded-2xl p-4 text-xs shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <span className="font-extrabold text-slate-800 text-sm flex items-center gap-1.5">
              <Calendar className="w-4 h-4 text-emerald-700" />
              <span>{MONTHS[selMonth]} {selYear} Attendance Grid</span>
            </span>
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            <button
              onClick={onSetAllPresent}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-50 hover:bg-emerald-100 text-emerald-800 text-xs font-bold border border-emerald-200 transition"
            >
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-700" />
              <span>Mark All Present</span>
            </button>
            <button
              onClick={handleExportMatrix}
              className="px-3 py-1.5 rounded-xl bg-white hover:bg-slate-50 text-slate-700 text-xs font-bold border border-slate-200 whitespace-nowrap transition shadow-sm cursor-pointer"
              title="Export Monthly Attendance Matrix to CSV File"
            >
              Export Grid (CSV)
            </button>
          </div>
        </div>
      </div>

      {/* Attendance Matrix Table */}
      <div className="bg-white border border-slate-200/80 rounded-2xl overflow-hidden shadow-sm">
        <div className="p-4 border-b border-slate-200 flex items-center justify-between bg-slate-50">
          <div className="flex items-center gap-2">
            <h3 className="font-extrabold text-slate-800 text-xs uppercase tracking-wider">
              📋 Employee Monthly Attendance Register
            </h3>
            <span className="text-xs text-slate-500 font-medium">({activeEmps.length} Active Employees)</span>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead className="bg-slate-100 text-slate-700 uppercase tracking-wider text-[10px] border-b border-slate-200 select-none font-bold">
              <tr>
                <th className="py-3 px-3 min-w-[160px] sticky left-0 bg-slate-100 z-20 border-r border-slate-200 shadow-sm">
                  Employee
                </th>
                {daysArray.map((day) => {
                  const dateObj = new Date(selYear, selMonth, day);
                  const dayOfWeek = dateObj.getDay();
                  const isWkOff = autoOffs.has(day);
                  const isHol = autoHols.has(day) || currentHols.includes(day);

                  return (
                    <th
                      key={day}
                      onClick={() => onToggleManualHoliday(day)}
                      className={`py-2 px-1 text-center min-w-[42px] cursor-pointer hover:bg-slate-200 transition ${
                        isHol
                          ? 'bg-amber-100 text-amber-900 font-bold'
                          : isWkOff
                          ? 'bg-slate-200 text-slate-600'
                          : 'text-slate-700'
                      }`}
                      title={
                        isHol
                          ? 'Company Holiday (Click to toggle)'
                          : isWkOff
                          ? 'Auto Week Off (2nd/4th Sat & Sun)'
                          : 'Click to set/unset Holiday'
                      }
                    >
                      <div className="font-extrabold text-xs">{day}</div>
                      <div className="text-[9px] font-bold uppercase opacity-80">
                        {['SUN', 'MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT'][dayOfWeek]}
                      </div>
                    </th>
                  );
                })}
                <th className="py-3 px-2 text-center min-w-[45px] text-emerald-700 font-bold">P</th>
                <th className="py-3 px-2 text-center min-w-[45px] text-purple-700 font-bold">CL</th>
                <th className="py-3 px-2 text-center min-w-[45px] text-indigo-700 font-bold">SL</th>
                <th className="py-3 px-2 text-center min-w-[45px] text-rose-700 font-bold">LOP</th>
                <th className="py-3 px-2 text-center min-w-[45px] text-slate-600 font-bold">WO</th>
                <th className="py-3 px-2 text-center min-w-[45px] text-amber-700 font-bold">HOL</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {activeEmps.map((emp) => {
                const record = monthData[emp.id] || {
                  days: {},
                  halfDays: {},
                  present: numDays,
                  cl: 0,
                  sl: 0,
                  lop: 0,
                  off: 0,
                  hol: 0,
                };

                return (
                  <tr key={emp.id} className="hover:bg-slate-50 transition">
                    {/* Sticky Employee Name Column */}
                    <td className="py-2.5 px-3 sticky left-0 bg-white z-20 border-r border-slate-200 shadow-sm">
                      <div className="font-bold text-slate-900 text-xs truncate max-w-[150px]">{emp.name}</div>
                      <div className="text-[10px] text-slate-500 font-mono">{emp.id}</div>
                    </td>

                    {/* Days Cells */}
                    {daysArray.map((day) => {
                      const hd: HalfDayAttendance = record.halfDays?.[day] || {
                        h1: record.days?.[day] || '',
                        h2: record.days?.[day] || '',
                      };

                      const mainCode = record.days?.[day] || (hd.h1 === hd.h2 ? hd.h1 : 'HALF');
                      const cfg = STATUS_CONFIG[mainCode] || STATUS_CONFIG['P'];

                      const isDifferentHalf = hd.h1 !== hd.h2 && hd.h1 !== '' && hd.h2 !== '';

                      return (
                        <td
                          key={day}
                          onClick={() => setActiveModal({ emp, day, hd })}
                          className={`p-1 text-center cursor-pointer hover:scale-105 hover:z-10 transition select-none ${cfg.bg}`}
                          title={`Day ${day}: 1st Half: ${hd.h1 || 'None'}, 2nd Half: ${hd.h2 || 'None'} (Click to edit)`}
                        >
                          {isDifferentHalf ? (
                            <div className="flex flex-col items-center justify-center text-[9px] font-black leading-tight">
                              <span className="text-emerald-800 border-b border-slate-300 pb-0.5 w-full">{hd.h1}</span>
                              <span className="text-purple-800 pt-0.5 w-full">{hd.h2}</span>
                            </div>
                          ) : (
                            <span className={`font-bold text-[10px] ${cfg.text}`}>
                              {mainCode || '—'}
                            </span>
                          )}
                        </td>
                      );
                    })}

                    {/* Summary Columns */}
                    <td className="py-2.5 px-2 text-center font-black text-emerald-700 bg-emerald-50/50">
                      {record.present !== undefined ? record.present : Math.max(0, numDays - (record.lop || 0))}
                    </td>
                    <td className="py-2.5 px-2 text-center font-black text-purple-700 bg-purple-50/50">
                      {record.cl || 0}
                    </td>
                    <td className="py-2.5 px-2 text-center font-black text-indigo-700 bg-indigo-50/50">
                      {record.sl || 0}
                    </td>
                    <td className="py-2.5 px-2 text-center font-black text-rose-700 bg-rose-50/50">
                      {record.lop || 0}
                    </td>
                    <td className="py-2.5 px-2 text-center font-extrabold text-slate-500">
                      {record.off || 0}
                    </td>
                    <td className="py-2.5 px-2 text-center font-extrabold text-amber-700">
                      {record.hol || 0}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Bulk Attendance Import Modal */}
      {showBulkImport && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-fadeIn">
          <div className="bg-white border border-slate-200 rounded-3xl p-6 max-w-xl w-full space-y-4 shadow-2xl relative text-slate-800">
            <button
              onClick={() => setShowBulkImport(false)}
              className="absolute top-4 right-4 p-2 rounded-full hover:bg-slate-100 text-slate-400 hover:text-slate-700 transition"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="space-y-1 border-b border-slate-100 pb-3">
              <h3 className="text-base font-extrabold text-slate-900 flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-emerald-600" />
                <span>Bulk Import Attendance CSV / Text</span>
              </h3>
              <p className="text-xs text-slate-500">
                Paste attendance statuses per employee ID for <span className="font-bold text-slate-800">{MONTHS[selMonth]} {selYear}</span>
              </p>
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between text-xs">
                <label className="font-bold text-slate-700">Paste CSV or Tab Separated Data:</label>
                <button
                  type="button"
                  onClick={copySampleCSV}
                  className="text-emerald-700 hover:underline font-bold text-xs"
                >
                  Load Sample Template
                </button>
              </div>

              <textarea
                rows={6}
                value={bulkRawText}
                onChange={(e) => setBulkRawText(e.target.value)}
                placeholder="EMP001, P, P, LOP, P, WFH, P, P...&#10;EMP002, P, P, P, CL, P, P, WFH..."
                className="w-full bg-slate-50 border border-slate-200 rounded-2xl p-3 text-xs font-mono text-slate-800 focus:outline-none focus:ring-2 focus:ring-emerald-500"
              />
            </div>

            {bulkFeedback && (
              <div
                className={`p-3 rounded-xl text-xs font-bold ${
                  bulkFeedback.includes('Successfully')
                    ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                    : 'bg-rose-50 text-rose-800 border border-rose-200'
                }`}
              >
                {bulkFeedback}
              </div>
            )}

            <div className="flex justify-end gap-2 pt-2 border-t border-slate-100">
              <button
                type="button"
                onClick={() => setShowBulkImport(false)}
                className="px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleApplyBulkImport}
                className="px-5 py-2 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-bold shadow-sm transition"
              >
                Parse & Apply Attendance
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 1st Half & 2nd Half Interactive Editor Modal */}
      {activeModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-fadeIn">
          <div className="bg-white border border-slate-200 rounded-3xl p-6 max-w-lg w-full space-y-5 shadow-2xl relative text-slate-800">
            <button
              onClick={() => setActiveModal(null)}
              className="absolute top-4 right-4 p-2 rounded-full hover:bg-slate-100 text-slate-400 hover:text-slate-700 transition"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="space-y-1 border-b border-slate-100 pb-4">
              <h3 className="text-base font-extrabold text-slate-900 flex items-center gap-2">
                <Clock className="w-5 h-5 text-emerald-700" />
                <span>Manage Attendance & Leave Halves</span>
              </h3>
              <p className="text-xs text-slate-500">
                <span className="font-bold text-slate-900">{activeModal.emp.name}</span> ({activeModal.emp.id}) — {activeModal.day} {MONTHS[selMonth]} {selYear}
              </p>
            </div>

            {/* Quick Presets */}
            <div className="space-y-2">
              <label className="text-xs font-bold text-slate-700 uppercase tracking-wider">
                ⚡ Quick Presets
              </label>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                <button
                  onClick={() => saveHalfDaySelection('P', 'P')}
                  className="px-3 py-2 rounded-xl bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-200 font-bold text-xs flex items-center justify-between"
                >
                  <span>Full Present</span>
                  <span className="text-[10px] opacity-75">P / P</span>
                </button>
                <button
                  onClick={() => saveHalfDaySelection('P', 'CL')}
                  className="px-3 py-2 rounded-xl bg-purple-50 hover:bg-purple-100 text-purple-800 border border-purple-200 font-bold text-xs flex items-center justify-between"
                >
                  <span>Half Day CL (2nd)</span>
                  <span className="text-[10px] opacity-75">0.5 CL</span>
                </button>
                <button
                  onClick={() => saveHalfDaySelection('CL', 'P')}
                  className="px-3 py-2 rounded-xl bg-purple-50 hover:bg-purple-100 text-purple-800 border border-purple-200 font-bold text-xs flex items-center justify-between"
                >
                  <span>Half Day CL (1st)</span>
                  <span className="text-[10px] opacity-75">0.5 CL</span>
                </button>
                <button
                  onClick={() => saveHalfDaySelection('CL', 'CL')}
                  className="px-3 py-2 rounded-xl bg-purple-100 hover:bg-purple-200 text-purple-900 border border-purple-300 font-bold text-xs flex items-center justify-between"
                >
                  <span>Full CL</span>
                  <span className="text-[10px] opacity-75">1.0 CL</span>
                </button>
                <button
                  onClick={() => saveHalfDaySelection('P', 'SL')}
                  className="px-3 py-2 rounded-xl bg-indigo-50 hover:bg-indigo-100 text-indigo-800 border border-indigo-200 font-bold text-xs flex items-center justify-between"
                >
                  <span>Half Day SL (2nd)</span>
                  <span className="text-[10px] opacity-75">0.5 SL</span>
                </button>
                <button
                  onClick={() => saveHalfDaySelection('SL', 'P')}
                  className="px-3 py-2 rounded-xl bg-indigo-50 hover:bg-indigo-100 text-indigo-800 border border-indigo-200 font-bold text-xs flex items-center justify-between"
                >
                  <span>Half Day SL (1st)</span>
                  <span className="text-[10px] opacity-75">0.5 SL</span>
                </button>
                <button
                  onClick={() => saveHalfDaySelection('SL', 'SL')}
                  className="px-3 py-2 rounded-xl bg-indigo-100 hover:bg-indigo-200 text-indigo-900 border border-indigo-300 font-bold text-xs flex items-center justify-between"
                >
                  <span>Full SL</span>
                  <span className="text-[10px] opacity-75">1.0 SL</span>
                </button>
                <button
                  onClick={() => saveHalfDaySelection('P', 'LOP')}
                  className="px-3 py-2 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-800 border border-rose-200 font-bold text-xs flex items-center justify-between"
                >
                  <span>Half Day LOP</span>
                  <span className="text-[10px] opacity-75">0.5 LOP</span>
                </button>
                <button
                  onClick={() => saveHalfDaySelection('LOP', 'LOP')}
                  className="px-3 py-2 rounded-xl bg-rose-100 hover:bg-rose-200 text-rose-900 border border-rose-300 font-bold text-xs flex items-center justify-between"
                >
                  <span>Full LOP</span>
                  <span className="text-[10px] opacity-75">1.0 LOP</span>
                </button>
                <button
                  onClick={() => saveHalfDaySelection('WO', 'WO')}
                  className="px-3 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 border border-slate-200 font-bold text-xs flex items-center justify-between"
                >
                  <span>Weekly Off</span>
                  <span className="text-[10px] opacity-75">WO</span>
                </button>
                <button
                  onClick={() => saveHalfDaySelection('HOL', 'HOL')}
                  className="px-3 py-2 rounded-xl bg-amber-50 hover:bg-amber-100 text-amber-800 border border-amber-200 font-bold text-xs flex items-center justify-between"
                >
                  <span>Holiday</span>
                  <span className="text-[10px] opacity-75">HOL</span>
                </button>
                <button
                  onClick={() => saveHalfDaySelection('WFH', 'WFH')}
                  className="px-3 py-2 rounded-xl bg-cyan-50 hover:bg-cyan-100 text-cyan-800 border border-cyan-200 font-bold text-xs flex items-center justify-between"
                >
                  <span>WFH</span>
                  <span className="text-[10px] opacity-75">WFH</span>
                </button>
              </div>
            </div>

            {/* Individual Half Custom Selectors */}
            <div className="grid grid-cols-2 gap-4 pt-2 border-t border-slate-100">
              {/* 1st Half */}
              <div className="space-y-2">
                <div className="flex items-center gap-1.5 text-xs font-bold text-amber-700">
                  <Sun className="w-4 h-4 text-amber-500" />
                  <span>1st Half (Morning)</span>
                </div>
                <select
                  value={activeModal.hd.h1 || 'P'}
                  onChange={(e) =>
                    setActiveModal({
                      ...activeModal,
                      hd: { ...activeModal.hd, h1: e.target.value as AttendanceStatus },
                    })
                  }
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs font-bold text-slate-800 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                >
                  <option value="P">P — Present</option>
                  <option value="CL">CL — Casual Leave</option>
                  <option value="SL">SL — Sick Leave</option>
                  <option value="LOP">LOP — Loss of Pay</option>
                  <option value="WFH">WFH — Work From Home</option>
                  <option value="WO">WO — Weekly Off</option>
                  <option value="HOL">HOL — Holiday</option>
                  <option value="A">A — Absent</option>
                </select>
              </div>

              {/* 2nd Half */}
              <div className="space-y-2">
                <div className="flex items-center gap-1.5 text-xs font-bold text-indigo-700">
                  <Moon className="w-4 h-4 text-indigo-500" />
                  <span>2nd Half (Afternoon)</span>
                </div>
                <select
                  value={activeModal.hd.h2 || 'P'}
                  onChange={(e) =>
                    setActiveModal({
                      ...activeModal,
                      hd: { ...activeModal.hd, h2: e.target.value as AttendanceStatus },
                    })
                  }
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs font-bold text-slate-800 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                >
                  <option value="P">P — Present</option>
                  <option value="CL">CL — Casual Leave</option>
                  <option value="SL">SL — Sick Leave</option>
                  <option value="LOP">LOP — Loss of Pay</option>
                  <option value="WFH">WFH — Work From Home</option>
                  <option value="WO">WO — Weekly Off</option>
                  <option value="HOL">HOL — Holiday</option>
                  <option value="A">A — Absent</option>
                </select>
              </div>
            </div>

            {/* Custom Apply Button */}
            <div className="flex justify-end gap-2 pt-2 border-t border-slate-100">
              <button
                onClick={() => setActiveModal(null)}
                className="px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold"
              >
                Cancel
              </button>
              <button
                onClick={() => saveHalfDaySelection(activeModal.hd.h1 || 'P', activeModal.hd.h2 || 'P')}
                className="px-5 py-2 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-bold shadow-sm transition"
              >
                Apply Changes
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

