import React, { useState } from 'react';
import { 
  Network, 
  Users, 
  Building2, 
  Search, 
  ChevronRight, 
  User, 
  Briefcase, 
  Mail, 
  Phone, 
  Layers,
  ArrowRight,
  Workflow
} from 'lucide-react';
import { Employee, DepartmentItem } from '../types';

interface OrganizationChartsProps {
  employees: Employee[];
  departments: DepartmentItem[];
  onNavigateToEmployee?: (empId: string) => void;
}

export const OrganizationCharts: React.FC<OrganizationChartsProps> = ({
  employees,
  departments,
  onNavigateToEmployee
}) => {
  const [selectedDept, setSelectedDept] = useState<string>('all');
  const [searchTerm, setSearchTerm] = useState<string>('');
  const [selectedEmp, setSelectedEmp] = useState<Employee | null>(null);

  // Group employees by department
  const deptMap: Record<string, Employee[]> = {};
  employees.forEach(emp => {
    const deptName = emp.department || 'General';
    if (!deptMap[deptName]) {
      deptMap[deptName] = [];
    }
    deptMap[deptName].push(emp);
  });

  const filteredDepts = Object.keys(deptMap).filter(dept => {
    if (selectedDept !== 'all' && dept.toLowerCase() !== selectedDept.toLowerCase()) return false;
    if (searchTerm) {
      const term = searchTerm.toLowerCase();
      const hasMatchingEmp = deptMap[dept].some(e => 
        e.name.toLowerCase().includes(term) || 
        e.designation.toLowerCase().includes(term) ||
        e.empCode.toLowerCase().includes(term)
      );
      return dept.toLowerCase().includes(term) || hasMatchingEmp;
    }
    return true;
  });

  return (
    <div className="space-y-6">
      {/* Top Banner: Connected System Core Principle */}
      <div className="bg-gradient-to-r from-emerald-900 via-emerald-800 to-teal-900 text-white rounded-2xl p-5 shadow-sm border border-emerald-700/60 relative overflow-hidden">
        <div className="absolute top-0 right-0 transform translate-x-8 -translate-y-8 w-64 h-64 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none" />
        
        <div className="flex items-center gap-2 text-emerald-200 text-xs font-bold uppercase tracking-wider mb-1">
          <Workflow className="w-4 h-4 text-emerald-300" />
          <span>Core Principle of ASAP HRMS</span>
        </div>
        <h2 className="text-lg font-black text-white mb-2">Connected Organization & Information Flow</h2>
        <p className="text-xs text-emerald-100 max-w-3xl mb-4 leading-relaxed">
          ASAP HRMS is not a collection of independent pages. Information automatically flows continuously between modules to maintain real-time organizational intelligence.
        </p>

        {/* Process Flow Line */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-2 text-[11px] font-bold text-white whitespace-nowrap scrollbar-thin">
          <span className="bg-emerald-800/80 px-2.5 py-1 rounded-lg border border-emerald-600/60">Hiring</span>
          <ArrowRight className="w-3.5 h-3.5 text-emerald-300 shrink-0" />
          <span className="bg-emerald-800/80 px-2.5 py-1 rounded-lg border border-emerald-600/60">Onboarding</span>
          <ArrowRight className="w-3.5 h-3.5 text-emerald-300 shrink-0" />
          <span className="bg-emerald-800/80 px-2.5 py-1 rounded-lg border border-emerald-600/60">Employee</span>
          <ArrowRight className="w-3.5 h-3.5 text-emerald-300 shrink-0" />
          <span className="bg-emerald-800/80 px-2.5 py-1 rounded-lg border border-emerald-600/60">Attendance</span>
          <ArrowRight className="w-3.5 h-3.5 text-emerald-300 shrink-0" />
          <span className="bg-emerald-800/80 px-2.5 py-1 rounded-lg border border-emerald-600/60">Leave</span>
          <ArrowRight className="w-3.5 h-3.5 text-emerald-300 shrink-0" />
          <span className="bg-emerald-800/80 px-2.5 py-1 rounded-lg border border-emerald-600/60">Payroll</span>
          <ArrowRight className="w-3.5 h-3.5 text-emerald-300 shrink-0" />
          <span className="bg-emerald-800/80 px-2.5 py-1 rounded-lg border border-emerald-600/60">Performance</span>
          <ArrowRight className="w-3.5 h-3.5 text-emerald-300 shrink-0" />
          <span className="bg-emerald-800/80 px-2.5 py-1 rounded-lg border border-emerald-600/60">F&F Settlement</span>
          <ArrowRight className="w-3.5 h-3.5 text-emerald-300 shrink-0" />
          <span className="bg-emerald-800/80 px-2.5 py-1 rounded-lg border border-emerald-600/60">P&L</span>
          <ArrowRight className="w-3.5 h-3.5 text-emerald-300 shrink-0" />
          <span className="bg-amber-400 text-slate-900 font-extrabold px-2.5 py-1 rounded-lg shadow-sm">CFO Intelligence</span>
        </div>
      </div>

      {/* Control Bar: Filter & Search */}
      <div className="bg-white rounded-xl p-4 shadow-2xs border border-slate-200 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3 flex-1 min-w-[280px]">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search team member, role or department..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-9 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs font-medium focus:outline-none focus:ring-2 focus:ring-emerald-500"
            />
          </div>
          <select
            value={selectedDept}
            onChange={(e) => setSelectedDept(e.target.value)}
            className="px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs font-semibold text-slate-700 focus:outline-none focus:ring-2 focus:ring-emerald-500 cursor-pointer"
          >
            <option value="all">All Departments ({Object.keys(deptMap).length})</option>
            {Object.keys(deptMap).map(dept => (
              <option key={dept} value={dept}>{dept} ({deptMap[dept].length})</option>
            ))}
          </select>
        </div>

        <div className="flex items-center gap-2 text-xs font-semibold text-slate-600">
          <Users className="w-4 h-4 text-emerald-600" />
          <span>Total Staff: <strong className="text-slate-900">{employees.length}</strong></span>
        </div>
      </div>

      {/* Main Hierarchy & Department Trees */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Department Visual Hierarchy */}
        <div className="lg:col-span-2 space-y-6">
          {filteredDepts.length === 0 ? (
            <div className="bg-white rounded-xl p-12 text-center border border-slate-200">
              <Network className="w-10 h-10 text-slate-300 mx-auto mb-3" />
              <p className="text-sm font-semibold text-slate-600">No departments or team members found matching search.</p>
            </div>
          ) : (
            filteredDepts.map((deptName) => {
              const team = deptMap[deptName] || [];
              const deptObj = departments.find(d => d.name.toLowerCase() === deptName.toLowerCase());

              return (
                <div key={deptName} className="bg-white rounded-xl border border-slate-200 shadow-2xs overflow-hidden">
                  {/* Department Header */}
                  <div className="bg-slate-50 border-b border-slate-200 px-5 py-3.5 flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-lg bg-emerald-100 border border-emerald-200 text-emerald-800 flex items-center justify-center font-bold text-xs">
                        <Building2 className="w-4 h-4" />
                      </div>
                      <div>
                        <h3 className="text-sm font-extrabold text-slate-900">{deptName}</h3>
                        <p className="text-[11px] text-slate-500 font-medium">
                          {deptObj?.headName ? `Head: ${deptObj.headName}` : `${team.length} Members`}
                        </p>
                      </div>
                    </div>

                    <span className="px-2.5 py-1 bg-white text-slate-700 text-xs font-bold rounded-lg border border-slate-200 shadow-2xs">
                      {team.length} Staff
                    </span>
                  </div>

                  {/* Team Members Grid */}
                  <div className="p-4 grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {team.map((emp) => {
                      const isSelected = selectedEmp?.id === emp.id;
                      return (
                        <div
                          key={emp.id}
                          onClick={() => setSelectedEmp(emp)}
                          className={`p-3.5 rounded-xl border transition-all cursor-pointer flex items-center gap-3 ${
                            isSelected 
                              ? 'bg-emerald-50/80 border-emerald-400 ring-2 ring-emerald-500/20 shadow-xs' 
                              : 'bg-white border-slate-200/90 hover:border-emerald-300 hover:bg-slate-50/80'
                          }`}
                        >
                          <div className="w-10 h-10 rounded-full bg-slate-100 border border-slate-200 flex items-center justify-center font-bold text-slate-700 text-xs overflow-hidden shrink-0">
                            {emp.photoUrl ? (
                              <img src={emp.photoUrl} alt={emp.name} className="w-full h-full object-cover" />
                            ) : (
                              emp.name.substring(0, 2).toUpperCase()
                            )}
                          </div>

                          <div className="min-w-0 flex-1">
                            <h4 className="text-xs font-bold text-slate-900 truncate">{emp.name}</h4>
                            <p className="text-[11px] text-slate-500 font-medium truncate">{emp.designation}</p>
                            <span className="inline-block text-[10px] text-emerald-800 font-extrabold mt-0.5">
                              ID: {emp.empCode}
                            </span>
                          </div>

                          <ChevronRight className="w-4 h-4 text-slate-400 shrink-0" />
                        </div>
                      );
                    })}
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Selected Member Detail Sidebar Card */}
        <div className="space-y-6">
          {selectedEmp ? (
            <div className="bg-white rounded-xl border border-slate-200 shadow-2xs p-5 sticky top-20 space-y-4">
              <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                <span className="text-xs font-extrabold uppercase tracking-wider text-slate-400">Employee Card</span>
                <span className={`px-2 py-0.5 rounded-full text-[10px] font-extrabold ${
                  selectedEmp.status === 'active' ? 'bg-emerald-100 text-emerald-800' : 'bg-slate-100 text-slate-600'
                }`}>
                  {selectedEmp.status?.toUpperCase() || 'ACTIVE'}
                </span>
              </div>

              <div className="text-center">
                <div className="w-20 h-20 rounded-full bg-emerald-100 border-2 border-emerald-500 mx-auto flex items-center justify-center font-extrabold text-emerald-900 text-lg overflow-hidden mb-3 shadow-xs">
                  {selectedEmp.photoUrl ? (
                    <img src={selectedEmp.photoUrl} alt={selectedEmp.name} className="w-full h-full object-cover" />
                  ) : (
                    selectedEmp.name.substring(0, 2).toUpperCase()
                  )}
                </div>
                <h3 className="text-base font-extrabold text-slate-900">{selectedEmp.name}</h3>
                <p className="text-xs text-emerald-700 font-bold">{selectedEmp.designation}</p>
                <p className="text-xs text-slate-500 font-medium mt-0.5">{selectedEmp.department}</p>
              </div>

              <div className="space-y-2.5 pt-2 border-t border-slate-100 text-xs">
                <div className="flex items-center gap-2 text-slate-600">
                  <User className="w-4 h-4 text-slate-400 shrink-0" />
                  <span>Code: <strong className="text-slate-900 font-semibold">{selectedEmp.empCode}</strong></span>
                </div>
                <div className="flex items-center gap-2 text-slate-600">
                  <Mail className="w-4 h-4 text-slate-400 shrink-0" />
                  <span className="truncate">{selectedEmp.email || 'N/A'}</span>
                </div>
                <div className="flex items-center gap-2 text-slate-600">
                  <Phone className="w-4 h-4 text-slate-400 shrink-0" />
                  <span>{selectedEmp.phone || 'N/A'}</span>
                </div>
                <div className="flex items-center gap-2 text-slate-600">
                  <Briefcase className="w-4 h-4 text-slate-400 shrink-0" />
                  <span>Gross CTC: <strong className="text-slate-900 font-semibold">₹{(selectedEmp.grossSalary || 0).toLocaleString()}</strong></span>
                </div>
              </div>

              {onNavigateToEmployee && (
                <button
                  onClick={() => onNavigateToEmployee(selectedEmp.id)}
                  className="w-full py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-xs font-bold transition shadow-2xs cursor-pointer flex items-center justify-center gap-2"
                >
                  <span>View Full Personnel Record</span>
                  <ChevronRight className="w-4 h-4" />
                </button>
              )}
            </div>
          ) : (
            <div className="bg-slate-50 border border-dashed border-slate-300 rounded-xl p-8 text-center text-slate-500 space-y-2">
              <User className="w-8 h-8 text-slate-400 mx-auto" />
              <h4 className="text-xs font-bold text-slate-700">Select a Team Member</h4>
              <p className="text-[11px] text-slate-500">Click any card on the organization tree to inspect individual reporting & personnel details.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
