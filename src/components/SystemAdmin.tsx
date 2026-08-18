import React, { useState } from 'react';
import { RoleItem, IntegrationItem, AuditLogItem } from '../types';
import { ShieldCheck, Workflow, History, Check, Lock, Edit3, Trash2, Plug, AlertTriangle, Info, Clock, Plus } from 'lucide-react';

interface SystemAdminProps {
  initialSubTab?: 'roles' | 'integrations' | 'audit-logs';
}

export const SystemAdmin: React.FC<SystemAdminProps> = ({ initialSubTab = 'roles' }) => {
  const [subTab, setSubTab] = useState<'roles' | 'integrations' | 'audit-logs'>(initialSubTab);

  // Roles State
  const [roles, setRoles] = useState<RoleItem[]>([
    {
      id: 'r1',
      roleName: 'System Administrator',
      description: 'Full un-restricted access across all company settings, payroll, and employee records.',
      permissions: { employeesRead: true, employeesWrite: true, payrollRead: true, payrollWrite: true, attendanceWrite: true, settingsWrite: true },
      userCount: 2
    },
    {
      id: 'r2',
      roleName: 'HR Executive',
      description: 'Can manage employees, onboarding, attendance, leave requests, and reports.',
      permissions: { employeesRead: true, employeesWrite: true, payrollRead: true, payrollWrite: false, attendanceWrite: true, settingsWrite: false },
      userCount: 4
    },
    {
      id: 'r3',
      roleName: 'Department Head / Manager',
      description: 'Can view team members, approve leave/expense requests, and review performance.',
      permissions: { employeesRead: true, employeesWrite: false, payrollRead: false, payrollWrite: false, attendanceWrite: true, settingsWrite: false },
      userCount: 6
    },
    {
      id: 'r4',
      roleName: 'Standard Employee',
      description: 'Can view self salary slips, mark attendance, apply for leaves, and submit requests.',
      permissions: { employeesRead: false, employeesWrite: false, payrollRead: false, payrollWrite: false, attendanceWrite: false, settingsWrite: false },
      userCount: 32
    }
  ]);

  // Integrations State
  const [integrations, setIntegrations] = useState<IntegrationItem[]>([
    {
      id: 'i1',
      name: 'Slack HR Assistant & Bot',
      category: 'Communication',
      status: 'Connected',
      description: 'Automated leave notifications, daily check-in reminders, and birthday alerts.',
      iconName: 'Slack',
      lastSync: '5 mins ago'
    },
    {
      id: 'i2',
      name: 'ZKTeco Biometric Attendance Device',
      category: 'Biometric',
      status: 'Connected',
      description: 'Real-time fingerprint & face recognition check-in syncing.',
      iconName: 'Biometric',
      lastSync: '10 mins ago'
    },
    {
      id: 'i3',
      name: 'Google Workspace Single Sign-On',
      category: 'Workspace',
      status: 'Connected',
      description: 'OAuth2 login and Google Calendar sync for leave schedules.',
      iconName: 'Google',
      lastSync: 'Active'
    },
    {
      id: 'i4',
      name: 'Tally / Zoho Books Accounting',
      category: 'Accounting',
      status: 'Disconnected',
      description: 'Direct journal entry export for monthly payroll disbursements.',
      iconName: 'Accounting'
    }
  ]);

  // Audit Logs State
  const [auditLogs, setAuditLogs] = useState<AuditLogItem[]>([
    {
      id: 'log_1',
      timestamp: '2026-08-09 10:15:22',
      user: 'Jaiveer Poonia (Admin)',
      action: 'Updated PF & Salary Calculation Rules',
      module: 'Organization Settings',
      details: 'Basic percentage set to 50%, PF rate set to 12%.',
      severity: 'info'
    },
    {
      id: 'log_2',
      timestamp: '2026-08-08 17:40:01',
      user: 'Sunita Sinha (HR)',
      action: 'Archived Employee Record',
      module: 'Employee Directory',
      details: 'Archived profile W2C-005 (Manish Sharma) to Vault.',
      severity: 'warning'
    },
    {
      id: 'log_3',
      timestamp: '2026-08-08 14:12:00',
      user: 'Anurag Dubey (PM)',
      action: 'Approved Leave Request',
      module: 'Requests',
      details: 'Approved 2 days CL for Ritesh Rauthan.',
      severity: 'info'
    }
  ]);

  // Modal State for Create Custom Role
  const [showCreateRoleModal, setShowCreateRoleModal] = useState<boolean>(false);
  const [newRoleName, setNewRoleName] = useState<string>('');
  const [newRoleDesc, setNewRoleDesc] = useState<string>('');
  const [newRolePerms, setNewRolePerms] = useState({
    employeesRead: true,
    employeesWrite: false,
    payrollRead: false,
    payrollWrite: false,
    attendanceWrite: false,
    settingsWrite: false
  });
  const [adminToast, setAdminToast] = useState<string | null>(null);

  const triggerToast = (msg: string) => {
    setAdminToast(msg);
    setTimeout(() => setAdminToast(null), 3500);
  };

  const handleSaveNewRole = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newRoleName.trim()) return;
    const newRole: RoleItem = {
      id: `role_${Date.now()}`,
      roleName: newRoleName.trim(),
      description: newRoleDesc.trim() || 'Custom created administrative role.',
      permissions: { ...newRolePerms },
      userCount: 0
    };
    setRoles(prev => [...prev, newRole]);
    setAuditLogs(prev => [
      {
        id: `log_${Date.now()}`,
        timestamp: new Date().toISOString().replace('T', ' ').slice(0, 19),
        user: 'System Admin',
        action: `Created Custom Role: ${newRole.roleName}`,
        module: 'Access Control',
        details: `Granted permissions configuration.`,
        severity: 'info'
      },
      ...prev
    ]);
    setShowCreateRoleModal(false);
    setNewRoleName('');
    setNewRoleDesc('');
    triggerToast(`Role "${newRole.roleName}" created successfully!`);
  };

  return (
    <div className="space-y-6">
      {/* Sub Tabs */}
      <div className="bg-white border border-slate-200/80 rounded-2xl p-2 flex flex-wrap gap-2 shadow-xs">
        <button
          onClick={() => setSubTab('roles')}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold transition cursor-pointer ${
            subTab === 'roles'
              ? 'bg-emerald-800 text-white shadow-md'
              : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
          }`}
        >
          <ShieldCheck className="w-4 h-4 text-emerald-400" />
          <span>Roles & Access Control ({roles.length})</span>
        </button>

        <button
          onClick={() => setSubTab('integrations')}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold transition cursor-pointer ${
            subTab === 'integrations'
              ? 'bg-emerald-800 text-white shadow-md'
              : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
          }`}
        >
          <Workflow className="w-4 h-4 text-emerald-400" />
          <span>System Integrations ({integrations.length})</span>
        </button>

        <button
          onClick={() => setSubTab('audit-logs')}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold transition cursor-pointer ${
            subTab === 'audit-logs'
              ? 'bg-emerald-800 text-white shadow-md'
              : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
          }`}
        >
          <History className="w-4 h-4 text-emerald-400" />
          <span>System Audit Logs ({auditLogs.length})</span>
        </button>
      </div>

      {/* ---------------- ROLES TAB ---------------- */}
      {subTab === 'roles' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-base font-extrabold text-slate-900">User Roles & Access Control</h2>
              <p className="text-xs text-slate-500">Assign granular permissions for modules, salary views, and employee editing.</p>
            </div>
            <button
              type="button"
              onClick={() => setShowCreateRoleModal(true)}
              className="px-4 py-2 bg-emerald-800 hover:bg-emerald-900 text-white rounded-xl text-xs font-bold transition flex items-center gap-1.5 shadow-xs cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>Create Custom Role</span>
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {roles.map((role) => (
              <div key={role.id} className="bg-white border border-slate-200/90 rounded-2xl p-5 shadow-2xs hover:shadow-md transition space-y-4">
                <div className="flex items-start justify-between">
                  <div>
                    <h3 className="font-extrabold text-slate-900 text-base">{role.roleName}</h3>
                    <p className="text-xs text-slate-500 mt-1 line-clamp-2">{role.description}</p>
                  </div>
                  <span className="px-2.5 py-1 rounded-full text-[11px] font-extrabold bg-emerald-50 text-emerald-800 border border-emerald-200">
                    {role.userCount} Users Assigned
                  </span>
                </div>

                <div className="pt-3 border-t border-slate-100 grid grid-cols-2 gap-2 text-[11px]">
                  <div className={`p-2 rounded-lg font-bold flex items-center gap-1.5 ${role.permissions.employeesWrite ? 'bg-emerald-50 text-emerald-900' : 'bg-slate-100 text-slate-500'}`}>
                    <Check className="w-3.5 h-3.5" />
                    <span>Employee Write Access</span>
                  </div>
                  <div className={`p-2 rounded-lg font-bold flex items-center gap-1.5 ${role.permissions.payrollWrite ? 'bg-emerald-50 text-emerald-900' : 'bg-slate-100 text-slate-500'}`}>
                    <Check className="w-3.5 h-3.5" />
                    <span>Payroll Write Access</span>
                  </div>
                  <div className={`p-2 rounded-lg font-bold flex items-center gap-1.5 ${role.permissions.settingsWrite ? 'bg-emerald-50 text-emerald-900' : 'bg-slate-100 text-slate-500'}`}>
                    <Check className="w-3.5 h-3.5" />
                    <span>Settings Admin Access</span>
                  </div>
                  <div className={`p-2 rounded-lg font-bold flex items-center gap-1.5 ${role.permissions.attendanceWrite ? 'bg-emerald-50 text-emerald-900' : 'bg-slate-100 text-slate-500'}`}>
                    <Check className="w-3.5 h-3.5" />
                    <span>Attendance Override</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ---------------- INTEGRATIONS TAB ---------------- */}
      {subTab === 'integrations' && (
        <div className="space-y-4">
          <div>
            <h2 className="text-base font-extrabold text-slate-900">System Integrations</h2>
            <p className="text-xs text-slate-500">Connect third-party biometric devices, workspace tools, and accounting software.</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {integrations.map((item) => (
              <div key={item.id} className="bg-white border border-slate-200/90 rounded-2xl p-5 shadow-2xs hover:shadow-md transition flex flex-col justify-between space-y-4">
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <span className="px-2.5 py-0.5 rounded-full text-[10px] font-extrabold uppercase bg-slate-100 text-slate-700">
                      {item.category}
                    </span>
                    <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider ${
                      item.status === 'Connected' ? 'bg-emerald-100 text-emerald-800' : 'bg-slate-100 text-slate-500'
                    }`}>
                      {item.status}
                    </span>
                  </div>

                  <h3 className="font-extrabold text-slate-900 text-base">{item.name}</h3>
                  <p className="text-xs text-slate-500 mt-1">{item.description}</p>
                </div>

                <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-xs">
                  <span className="text-slate-400 font-medium">Last synced: {item.lastSync || 'Never'}</span>
                  <button
                    onClick={() => {
                      setIntegrations(prev => prev.map(i => i.id === item.id ? { ...i, status: i.status === 'Connected' ? 'Disconnected' : 'Connected', lastSync: 'Just now' } : i));
                    }}
                    className={`px-3 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer ${
                      item.status === 'Connected' ? 'bg-slate-100 text-slate-700 hover:bg-slate-200' : 'bg-emerald-800 text-white hover:bg-emerald-900'
                    }`}
                  >
                    {item.status === 'Connected' ? 'Disconnect' : 'Connect'}
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ---------------- AUDIT LOGS TAB ---------------- */}
      {subTab === 'audit-logs' && (
        <div className="space-y-4">
          <div>
            <h2 className="text-base font-extrabold text-slate-900">System Audit Logs & History</h2>
            <p className="text-xs text-slate-500">Traceable historical log of all administrative updates, rule changes, and employee record actions.</p>
          </div>

          <div className="bg-white border border-slate-200/90 rounded-2xl overflow-hidden shadow-2xs">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 border-b border-slate-200 text-slate-700 font-extrabold uppercase text-[10px] tracking-wider">
                  <tr>
                    <th className="py-3 px-4">Timestamp</th>
                    <th className="py-3 px-4">User</th>
                    <th className="py-3 px-4">Module</th>
                    <th className="py-3 px-4">Action</th>
                    <th className="py-3 px-4">Details</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-slate-700 font-medium">
                  {auditLogs.map((log) => (
                    <tr key={log.id} className="hover:bg-slate-50/80 transition">
                      <td className="py-3 px-4 font-mono text-slate-500">{log.timestamp}</td>
                      <td className="py-3 px-4 font-bold text-slate-900">{log.user}</td>
                      <td className="py-3 px-4">
                        <span className="px-2 py-0.5 rounded-md font-extrabold bg-slate-100 text-slate-800 text-[10px] uppercase">
                          {log.module}
                        </span>
                      </td>
                      <td className="py-3 px-4 font-bold text-emerald-800">{log.action}</td>
                      <td className="py-3 px-4 text-slate-600">{log.details}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* Admin Toast */}
      {adminToast && (
        <div className="fixed bottom-6 right-6 z-50 bg-emerald-800 text-white px-5 py-3 rounded-2xl shadow-xl border border-emerald-700 flex items-center gap-2.5 animate-in fade-in slide-in-from-bottom">
          <Check className="w-4 h-4 text-emerald-300" />
          <span className="text-xs font-bold">{adminToast}</span>
        </div>
      )}

      {/* Create Custom Role Modal */}
      {showCreateRoleModal && (
        <div className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-xs flex items-center justify-center p-4 animate-in fade-in">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl space-y-4 border border-slate-200">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div>
                <h3 className="text-base font-extrabold text-slate-900">Create Custom Role</h3>
                <p className="text-xs text-slate-500">Configure role name and permission rights</p>
              </div>
              <button
                type="button"
                onClick={() => setShowCreateRoleModal(false)}
                className="p-1.5 rounded-xl hover:bg-slate-100 text-slate-400 hover:text-slate-700 transition"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleSaveNewRole} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Role Name *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Finance Auditor, Talent Acquisition Lead"
                  value={newRoleName}
                  onChange={(e) => setNewRoleName(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-600 outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Description</label>
                <textarea
                  rows={2}
                  placeholder="Brief description of the responsibilities and scope..."
                  value={newRoleDesc}
                  onChange={(e) => setNewRoleDesc(e.target.value)}
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-xs focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-600 outline-none resize-none"
                />
              </div>

              <div className="space-y-2 pt-2 border-t border-slate-100">
                <label className="block text-xs font-extrabold text-slate-900">Permissions Matrix</label>
                
                <label className="flex items-center gap-2 p-2 rounded-xl bg-slate-50 border border-slate-200/80 cursor-pointer text-xs">
                  <input
                    type="checkbox"
                    checked={newRolePerms.employeesWrite}
                    onChange={(e) => setNewRolePerms(prev => ({ ...prev, employeesWrite: e.target.checked }))}
                    className="rounded text-emerald-600 focus:ring-emerald-500"
                  />
                  <span className="font-semibold text-slate-800">Employee Write / Edit Access</span>
                </label>

                <label className="flex items-center gap-2 p-2 rounded-xl bg-slate-50 border border-slate-200/80 cursor-pointer text-xs">
                  <input
                    type="checkbox"
                    checked={newRolePerms.payrollWrite}
                    onChange={(e) => setNewRolePerms(prev => ({ ...prev, payrollWrite: e.target.checked }))}
                    className="rounded text-emerald-600 focus:ring-emerald-500"
                  />
                  <span className="font-semibold text-slate-800">Payroll Calculation & Edit Access</span>
                </label>

                <label className="flex items-center gap-2 p-2 rounded-xl bg-slate-50 border border-slate-200/80 cursor-pointer text-xs">
                  <input
                    type="checkbox"
                    checked={newRolePerms.attendanceWrite}
                    onChange={(e) => setNewRolePerms(prev => ({ ...prev, attendanceWrite: e.target.checked }))}
                    className="rounded text-emerald-600 focus:ring-emerald-500"
                  />
                  <span className="font-semibold text-slate-800">Attendance Overwrite / Holiday Edit</span>
                </label>

                <label className="flex items-center gap-2 p-2 rounded-xl bg-slate-50 border border-slate-200/80 cursor-pointer text-xs">
                  <input
                    type="checkbox"
                    checked={newRolePerms.settingsWrite}
                    onChange={(e) => setNewRolePerms(prev => ({ ...prev, settingsWrite: e.target.checked }))}
                    className="rounded text-emerald-600 focus:ring-emerald-500"
                  />
                  <span className="font-semibold text-slate-800">System Admin & Company Settings</span>
                </label>
              </div>

              <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setShowCreateRoleModal(false)}
                  className="px-4 py-2 rounded-xl border border-slate-200 text-xs font-bold text-slate-600 hover:bg-slate-50 transition"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl bg-emerald-800 hover:bg-emerald-900 text-white text-xs font-bold transition shadow-xs"
                >
                  Save Role
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
