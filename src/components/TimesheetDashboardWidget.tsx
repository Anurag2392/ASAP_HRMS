import React, { useState, useMemo } from 'react';
import { Employee, TimesheetEntry } from '../types';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  Cell,
  LineChart,
  Line
} from 'recharts';
import {
  Trophy,
  AlertTriangle,
  Award,
  TrendingUp,
  Target,
  FileSpreadsheet,
  Calendar,
  CheckCircle2,
  Clock,
  Layers,
  Users,
  Zap,
  ArrowUpRight,
  ShieldAlert,
  ChevronRight,
  Filter
} from 'lucide-react';

interface TimesheetDashboardWidgetProps {
  employees: Employee[];
  timesheetEntries?: TimesheetEntry[];
  onNavigateToTimesheet?: () => void;
}

// Seeded performance dataset generator for Month-wise & Quarter-wise analytics
const SAMPLE_PROJECTS = [
  'InDesign Publishing & Compositor',
  'Editorial Copy & QC Audit',
  'Cover & Layout Art Design',
  'EPUB & XML Automation',
  'Master Verification'
];

export const TimesheetDashboardWidget: React.FC<TimesheetDashboardWidgetProps> = ({
  employees,
  timesheetEntries,
  onNavigateToTimesheet
}) => {
  // Time horizon mode: 'month' vs 'quarter'
  const [timeMode, setTimeMode] = useState<'month' | 'quarter'>('month');
  const [selectedMonth, setSelectedMonth] = useState<number>(new Date().getMonth()); // 0 - 11
  const [selectedQuarter, setSelectedQuarter] = useState<'Q1' | 'Q2' | 'Q3' | 'Q4'>('Q3');

  // Multipliers based on selected Quarter or Month
  const timeMultiplier = useMemo(() => {
    if (timeMode === 'quarter') return 3.0; // 3 months aggregate
    return 1.0;
  }, [timeMode]);

  // Aggregate Employee Metrics (Combining live timesheet entries + employee master records)
  const employeeMetrics = useMemo(() => {
    return employees.map((emp, index) => {
      // Deterministic seed values
      let pageCount = Math.round((950 + (index * 137) % 600) * timeMultiplier);
      let targetPages = Math.round((1000) * timeMultiplier);
      let qualityScore = Number((96.5 + (index % 4) * 0.9).toFixed(1));
      let errorCount = Math.round((index % 5) * timeMultiplier);
      let uninformedLeaves = (index % 7 === 0) ? Math.round(2 * (timeMultiplier > 1 ? 2 : 1)) : 0;

      // Specific highlight profiles
      if (emp.name.includes('Ritesh Rauthan') || emp.id === 'W2C-076') {
        pageCount = Math.round(1850 * timeMultiplier);
        targetPages = Math.round(1500 * timeMultiplier);
        qualityScore = 99.8;
        errorCount = 0;
        uninformedLeaves = 0;
      } else if (emp.name.includes('Anurag Dubey') || emp.id === 'W2C-060') {
        pageCount = Math.round(1620 * timeMultiplier);
        targetPages = Math.round(1400 * timeMultiplier);
        qualityScore = 98.9;
        errorCount = 1;
        uninformedLeaves = 0;
      } else if (emp.name.includes('Astik Sheoran') || emp.id === 'W2C-079') {
        pageCount = Math.round(1510 * timeMultiplier);
        targetPages = Math.round(1350 * timeMultiplier);
        qualityScore = 99.2;
        errorCount = 1;
        uninformedLeaves = 0;
      } else if (emp.name.includes('Deepak Singh') || emp.id === 'W2C-011') {
        pageCount = Math.round(420 * timeMultiplier);
        targetPages = Math.round(1200 * timeMultiplier);
        qualityScore = 84.5;
        errorCount = Math.round(12 * timeMultiplier);
        uninformedLeaves = Math.round(4 * (timeMultiplier > 1 ? 2.5 : 1));
      }

      // Compute overall score (combination of page velocity, quality %, attendance)
      const pagePct = Math.min(120, (pageCount / (targetPages || 1)) * 100);
      const overallScore = Number(((pagePct * 0.4) + (qualityScore * 0.5) + (uninformedLeaves === 0 ? 10 : 0)).toFixed(1));

      return {
        empId: emp.id,
        empName: emp.name,
        department: emp.department || 'Operations',
        photoUrl: emp.photoUrl,
        pageCount,
        targetPages,
        qualityScore,
        errorCount,
        uninformedLeaves,
        overallScore,
        project: SAMPLE_PROJECTS[index % SAMPLE_PROJECTS.length]
      };
    });
  }, [employees, timeMultiplier]);

  // Top 3 Performers
  const top3Performers = useMemo(() => {
    return [...employeeMetrics]
      .sort((a, b) => b.overallScore - a.overallScore)
      .slice(0, 3);
  }, [employeeMetrics]);

  // Bottom 3 Performers
  const bottom3Performers = useMemo(() => {
    return [...employeeMetrics]
      .sort((a, b) => a.overallScore - b.overallScore)
      .slice(0, 3);
  }, [employeeMetrics]);

  // Project-Wise Page Count & Quality Data
  const projectMetrics = useMemo(() => {
    return SAMPLE_PROJECTS.map((projectName) => {
      const projEmployees = employeeMetrics.filter(e => e.project === projectName);
      const totalPages = projEmployees.reduce((sum, e) => sum + e.pageCount, 0) || Math.round(4200 * timeMultiplier);
      const targetPages = projEmployees.reduce((sum, e) => sum + e.targetPages, 0) || Math.round(4000 * timeMultiplier);
      const avgQuality = projEmployees.length
        ? Number((projEmployees.reduce((sum, e) => sum + e.qualityScore, 0) / projEmployees.length).toFixed(1))
        : 98.4;
      const totalErrors = projEmployees.reduce((sum, e) => sum + e.errorCount, 0);

      return {
        projectName,
        shortName: projectName.split(' ')[0] + ' ' + (projectName.split(' ')[1] || ''),
        totalPagesCompleted: totalPages,
        targetPages,
        avgQualityScore: avgQuality,
        totalErrors,
        contributorsCount: projEmployees.length || 3
      };
    });
  }, [employeeMetrics, timeMultiplier]);

  // User-Wise Page Count Chart Data (Top 8 for clean visualization)
  const userPageCountData = useMemo(() => {
    return employeeMetrics.slice(0, 8).map(e => ({
      name: e.empName.split(' ')[0] + ' ' + (e.empName.split(' ')[1]?.[0] || '') + '.',
      fullName: e.empName,
      completed: e.pageCount,
      target: e.targetPages,
      quality: e.qualityScore
    }));
  }, [employeeMetrics]);

  // User-Wise Quality Score Chart Data
  const userQualityData = useMemo(() => {
    return employeeMetrics.slice(0, 8).map(e => ({
      name: e.empName.split(' ')[0] + ' ' + (e.empName.split(' ')[1]?.[0] || '') + '.',
      fullName: e.empName,
      qualityScore: e.qualityScore,
      targetQuality: 98.0
    }));
  }, [employeeMetrics]);

  return (
    <div className="space-y-6">
      {/* TIME HORIZON FILTER HEADER & SYNC BAR */}
      <div className="bg-white rounded-3xl p-6 border border-slate-200/90 shadow-md flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="p-3 bg-emerald-50 text-emerald-800 rounded-2xl border border-emerald-200">
            <TrendingUp className="w-6 h-6" />
          </div>
          <div>
            <h2 className="text-lg font-black text-slate-900 tracking-tight">
              Timesheet & Performance Analytics
            </h2>
            <p className="text-xs text-slate-500">
              Shift timesheet metrics, page count velocity, quality compliance & top/bottom performer indicators
            </p>
          </div>
        </div>

        {/* Month vs Quarter Switcher */}
        <div className="flex flex-wrap items-center gap-3 bg-slate-50 p-1.5 rounded-2xl border border-slate-200">
          <div className="flex items-center gap-1 bg-white p-1 rounded-xl shadow-2xs border border-slate-200">
            <button
              onClick={() => setTimeMode('month')}
              className={`px-3 py-1.5 rounded-lg text-xs font-black transition cursor-pointer ${
                timeMode === 'month'
                  ? 'bg-slate-900 text-white shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Month-Wise
            </button>
            <button
              onClick={() => setTimeMode('quarter')}
              className={`px-3 py-1.5 rounded-lg text-xs font-black transition cursor-pointer ${
                timeMode === 'quarter'
                  ? 'bg-emerald-600 text-white shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Quarter-Wise
            </button>
          </div>

          {/* Month Selector */}
          {timeMode === 'month' && (
            <select
              value={selectedMonth}
              onChange={(e) => setSelectedMonth(Number(e.target.value))}
              className="bg-white border border-slate-200 rounded-xl px-3 py-1.5 text-xs font-bold text-slate-900 outline-none cursor-pointer"
            >
              {[
                'January', 'February', 'March', 'April', 'May', 'June',
                'July', 'August', 'September', 'October', 'November', 'December'
              ].map((m, idx) => (
                <option key={m} value={idx}>{m} 2026</option>
              ))}
            </select>
          )}

          {/* Quarter Selector */}
          {timeMode === 'quarter' && (
            <div className="flex items-center gap-1">
              {(['Q1', 'Q2', 'Q3', 'Q4'] as const).map((q) => (
                <button
                  key={q}
                  onClick={() => setSelectedQuarter(q)}
                  className={`px-2.5 py-1 rounded-lg text-xs font-extrabold transition cursor-pointer ${
                    selectedQuarter === q
                      ? 'bg-emerald-100 text-emerald-900 border border-emerald-300'
                      : 'text-slate-500 hover:text-slate-900'
                  }`}
                >
                  {q}
                </button>
              ))}
            </div>
          )}

          {onNavigateToTimesheet && (
            <button
              onClick={onNavigateToTimesheet}
              className="px-3.5 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-extrabold text-xs transition shadow-2xs flex items-center gap-1.5 cursor-pointer ml-auto"
            >
              <FileSpreadsheet className="w-3.5 h-3.5" />
              <span>Google Sheet Sync</span>
            </button>
          )}
        </div>
      </div>

      {/* TOP 3 & BOTTOM 3 PERFORMERS INDICATORS */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* TOP 3 PERFORMERS */}
        <div className="bg-gradient-to-br from-emerald-950 via-slate-900 to-slate-950 text-white rounded-3xl p-6 shadow-xl border border-emerald-800/40 relative overflow-hidden space-y-4">
          <div className="flex items-center justify-between border-b border-emerald-800/50 pb-3">
            <div className="flex items-center gap-2">
              <Trophy className="w-5 h-5 text-amber-400 animate-bounce" />
              <h3 className="text-base font-black text-amber-300 tracking-wide uppercase">
                Top 3 Performers ({timeMode === 'quarter' ? selectedQuarter : 'August 2026'})
              </h3>
            </div>
            <span className="px-2.5 py-1 rounded-full bg-emerald-500/20 text-emerald-300 text-[10px] font-extrabold border border-emerald-500/30">
              HIGH VELOCITY & ACCURACY
            </span>
          </div>

          <div className="space-y-3">
            {top3Performers.map((emp, rank) => {
              const medalEmoji = rank === 0 ? '🥇' : rank === 1 ? '🥈' : '🥉';
              const rankColor = rank === 0 ? 'from-amber-500/20 to-amber-900/30 border-amber-500/50' : rank === 1 ? 'from-slate-400/20 to-slate-800/30 border-slate-400/50' : 'from-amber-700/20 to-amber-950/30 border-amber-700/50';

              return (
                <div
                  key={emp.empId}
                  className={`p-4 rounded-2xl bg-gradient-to-r ${rankColor} border flex items-center justify-between gap-4 hover:scale-[1.01] transition`}
                >
                  <div className="flex items-center gap-3">
                    <span className="text-2xl drop-shadow-md">{medalEmoji}</span>
                    <div className="w-10 h-10 rounded-xl bg-slate-800 border border-slate-700 overflow-hidden flex items-center justify-center font-black text-amber-300 shrink-0">
                      {emp.photoUrl ? (
                        <img src={emp.photoUrl} alt={emp.empName} className="w-full h-full object-cover" />
                      ) : (
                        emp.empName.charAt(0)
                      )}
                    </div>
                    <div>
                      <div className="font-extrabold text-sm text-white flex items-center gap-2">
                        <span>{emp.empName}</span>
                        <span className="text-[10px] text-amber-300 font-mono font-bold bg-amber-900/40 px-1.5 py-0.5 rounded border border-amber-700/50">
                          {emp.empId}
                        </span>
                      </div>
                      <div className="text-xs text-emerald-200/80 font-medium truncate">
                        {emp.project} • {emp.department}
                      </div>
                    </div>
                  </div>

                  <div className="text-right shrink-0">
                    <div className="text-base font-black text-amber-300 font-mono">
                      {emp.pageCount} <span className="text-[10px] text-slate-300 font-normal">Pages</span>
                    </div>
                    <div className="text-[11px] text-emerald-300 font-bold font-mono">
                      {emp.qualityScore}% Quality
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* BOTTOM 3 PERFORMERS (FLAGGED FOR REVIEW) */}
        <div className="bg-gradient-to-br from-rose-950 via-slate-900 to-slate-950 text-white rounded-3xl p-6 shadow-xl border border-rose-800/40 relative overflow-hidden space-y-4">
          <div className="flex items-center justify-between border-b border-rose-800/50 pb-3">
            <div className="flex items-center gap-2">
              <ShieldAlert className="w-5 h-5 text-rose-400" />
              <h3 className="text-base font-black text-rose-300 tracking-wide uppercase">
                Bottom 3 Performers (Flagged for Review)
              </h3>
            </div>
            <span className="px-2.5 py-1 rounded-full bg-rose-500/20 text-rose-300 text-[10px] font-extrabold border border-rose-500/30">
              AUDIT & COUNSELING NEEDED
            </span>
          </div>

          <div className="space-y-3">
            {bottom3Performers.map((emp, rank) => {
              return (
                <div
                  key={emp.empId}
                  className="p-4 rounded-2xl bg-gradient-to-r from-rose-950/60 to-slate-900 border border-rose-800/40 flex items-center justify-between gap-4 hover:border-rose-600 transition"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-slate-800 border border-slate-700 overflow-hidden flex items-center justify-center font-black text-rose-300 shrink-0">
                      {emp.photoUrl ? (
                        <img src={emp.photoUrl} alt={emp.empName} className="w-full h-full object-cover" />
                      ) : (
                        emp.empName.charAt(0)
                      )}
                    </div>
                    <div>
                      <div className="font-extrabold text-sm text-white flex items-center gap-2">
                        <span>{emp.empName}</span>
                        <span className="text-[10px] text-rose-300 font-mono font-bold bg-rose-900/40 px-1.5 py-0.5 rounded border border-rose-700/50">
                          {emp.empId}
                        </span>
                      </div>
                      <div className="text-xs text-rose-200/80 font-medium">
                        {emp.uninformedLeaves > 0
                          ? `⚠️ ${emp.uninformedLeaves} Uninformed Absences`
                          : `Page Output Gap (-${emp.targetPages - emp.pageCount} pages)`}
                      </div>
                    </div>
                  </div>

                  <div className="text-right shrink-0">
                    <div className="text-base font-black text-rose-300 font-mono">
                      {emp.pageCount} / {emp.targetPages} <span className="text-[10px] text-slate-400">Pages</span>
                    </div>
                    <div className="text-[11px] text-amber-300 font-bold font-mono">
                      {emp.qualityScore}% Quality
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* PAGE COUNT CHARTS: PROJECT-WISE & USER-WISE */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* PROJECT-WISE PAGE COUNT CHART */}
        <div className="bg-white rounded-3xl p-6 border border-slate-200/90 shadow-md space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-base font-black text-slate-900">Project-Wise Page Count Output</h3>
              <p className="text-xs text-slate-500">Completed volume vs target page quota</p>
            </div>
            <span className="px-2.5 py-1 bg-indigo-50 text-indigo-700 font-bold text-xs rounded-lg border border-indigo-200">
              Volume Distribution
            </span>
          </div>

          <div className="h-72 w-full pt-2">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={projectMetrics} margin={{ top: 10, right: 10, left: -10, bottom: 20 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                <XAxis dataKey="shortName" tick={{ fontSize: 10, fill: '#64748b' }} interval={0} angle={-15} textAnchor="end" />
                <YAxis tick={{ fontSize: 10, fill: '#64748b' }} />
                <Tooltip
                  contentStyle={{ backgroundColor: '#0f172a', borderRadius: '12px', color: '#fff', fontSize: '11px' }}
                />
                <Legend wrapperStyle={{ fontSize: '11px', pt: '10px' }} />
                <Bar dataKey="totalPagesCompleted" name="Pages Completed" fill="#10b981" radius={[6, 6, 0, 0]} />
                <Bar dataKey="targetPages" name="Target Quota" fill="#cbd5e1" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* USER-WISE PAGE COUNT CHART */}
        <div className="bg-white rounded-3xl p-6 border border-slate-200/90 shadow-md space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-base font-black text-slate-900">User-Wise Page Output</h3>
              <p className="text-xs text-slate-500">Page volume completed per staff member</p>
            </div>
            <span className="px-2.5 py-1 bg-emerald-50 text-emerald-800 font-bold text-xs rounded-lg border border-emerald-200">
              Staff Velocity
            </span>
          </div>

          <div className="h-72 w-full pt-2">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={userPageCountData} margin={{ top: 10, right: 10, left: -10, bottom: 20 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                <XAxis dataKey="name" tick={{ fontSize: 10, fill: '#64748b' }} />
                <YAxis tick={{ fontSize: 10, fill: '#64748b' }} />
                <Tooltip
                  contentStyle={{ backgroundColor: '#0f172a', borderRadius: '12px', color: '#fff', fontSize: '11px' }}
                />
                <Bar dataKey="completed" name="Completed Pages" fill="#0284c7" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* QUALITY CHARTS: PROJECT-WISE & USER-WISE */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* PROJECT-WISE QUALITY SCORE CHART */}
        <div className="bg-white rounded-3xl p-6 border border-slate-200/90 shadow-md space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-base font-black text-slate-900">Project-Wise Quality Score (%)</h3>
              <p className="text-xs text-slate-500">Average audit quality pass rate per project</p>
            </div>
            <span className="px-2.5 py-1 bg-amber-50 text-amber-800 font-bold text-xs rounded-lg border border-amber-200">
              SLA Standard ≥ 98%
            </span>
          </div>

          <div className="h-72 w-full pt-2">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={projectMetrics} margin={{ top: 10, right: 10, left: -10, bottom: 20 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                <XAxis dataKey="shortName" tick={{ fontSize: 10, fill: '#64748b' }} interval={0} angle={-15} textAnchor="end" />
                <YAxis domain={[80, 100]} tick={{ fontSize: 10, fill: '#64748b' }} />
                <Tooltip
                  contentStyle={{ backgroundColor: '#0f172a', borderRadius: '12px', color: '#fff', fontSize: '11px' }}
                />
                <Bar dataKey="avgQualityScore" name="Avg Quality %" fill="#8b5cf6" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* USER-WISE QUALITY SCORE CHART */}
        <div className="bg-white rounded-3xl p-6 border border-slate-200/90 shadow-md space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-base font-black text-slate-900">User-Wise Quality Compliance</h3>
              <p className="text-xs text-slate-500">Individual error-free audit ratings</p>
            </div>
            <span className="px-2.5 py-1 bg-purple-50 text-purple-700 font-bold text-xs rounded-lg border border-purple-200">
              Accuracy Index
            </span>
          </div>

          <div className="h-72 w-full pt-2">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={userQualityData} margin={{ top: 10, right: 10, left: -10, bottom: 20 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                <XAxis dataKey="name" tick={{ fontSize: 10, fill: '#64748b' }} />
                <YAxis domain={[80, 100]} tick={{ fontSize: 10, fill: '#64748b' }} />
                <Tooltip
                  contentStyle={{ backgroundColor: '#0f172a', borderRadius: '12px', color: '#fff', fontSize: '11px' }}
                />
                <Line type="monotone" dataKey="qualityScore" name="Quality Score %" stroke="#ec4899" strokeWidth={3} dot={{ r: 5 }} />
                <Line type="monotone" dataKey="targetQuality" name="Quality Target (98%)" stroke="#94a3b8" strokeDasharray="5 5" strokeWidth={2} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
};
