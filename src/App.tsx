import React, { useState, useEffect } from 'react';
import { onAuthStateChanged, signOut, User } from 'firebase/auth';
import { doc, getDoc, setDoc } from 'firebase/firestore';
import { auth, db } from './lib/firebase';
import { TabType, Employee, Candidate, MonthlyAttendanceMap, LeaveLedgerItem, SalaryRules, SlipConfig, CompanyInfo, AttendanceStatus, ReimbursementsData } from './types';
import { 
  SEED_EMPLOYEES, 
  SEED_LEDGER, 
  DEFAULT_RULES, 
  DEFAULT_SLIP_CONFIG, 
  DEFAULT_CUSTOM_HOLIDAYS, 
  DEFAULT_COMPANY, 
  SEED_CANDIDATES,
  SEED_DEPARTMENT_ITEMS,
  SEED_DESIGNATION_ITEMS,
  SEED_BRANCH_ITEMS,
  SAMPLE_DUMMY_EMPLOYEES,
  SAMPLE_DUMMY_LEDGER,
  SAMPLE_DUMMY_CANDIDATES
} from './data/seedData';
import { Sidebar } from './components/Sidebar';
import { Header } from './components/Header';
import { Dashboard } from './components/Dashboard';
import { Employees } from './components/Employees';
import { CreateProfile } from './components/CreateProfile';
import { Attendance } from './components/Attendance';
import { Salary } from './components/Salary';
import { FnFSettlement } from './components/FnFSettlement';
import { Leaves } from './components/Leaves';
import { Hiring } from './components/Hiring';
import { Reports } from './components/Reports';
import { AITools } from './components/AITools';
import { Settings } from './components/Settings';
import { Organization } from './components/Organization';
import { OrganizationCharts } from './components/OrganizationCharts';
import { Performance } from './components/Performance';
import { TimesheetManagement } from './components/TimesheetManagement';
import { CfoIntelligenceDashboard } from './components/CfoIntelligenceDashboard';
import { Requests } from './components/Requests';
import { Documents } from './components/Documents';
import { SystemAdmin } from './components/SystemAdmin';
import { Login } from './components/Login';
import { workingDays, daysInMonth, getAutoAttendanceForEmp, weeklyOffs, getMergedHols } from './utils/salary';
import { Analytics } from '@vercel/analytics/react';

export default function App() {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [authLoading, setAuthLoading] = useState<boolean>(true);
  const [currentTab, setTab] = useState<TabType>('dashboard');
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState<boolean>(false);
  const [selectedEmpForFnF, setSelectedEmpForFnF] = useState<Employee | null>(null);

  // Active Period
  const [selMonth, setSelMonth] = useState<number>(new Date().getMonth());
  const [selYear, setSelYear] = useState<number>(new Date().getFullYear());

  // Master Data State with localStorage initialization for instant zero-latency loading
  const deduplicateEmployees = (list: Employee[]): Employee[] => {
    const seen = new Set<string>();
    return list.filter((e) => {
      const key = (e.id || e.empCode || e.name || '').trim().toLowerCase();
      if (!key || seen.has(key)) return false;
      seen.add(key);
      return true;
    });
  };

  const [employees, setEmployees] = useState<Employee[]>(() => {
    try {
      const cached = localStorage.getItem('asap_hr_employees');
      if (cached) {
        const parsed = JSON.parse(cached);
        if (Array.isArray(parsed)) {
          return deduplicateEmployees(parsed);
        }
      }
      return SEED_EMPLOYEES;
    } catch {
      return SEED_EMPLOYEES;
    }
  });

  const [candidates, setCandidates] = useState<Candidate[]>(() => {
    try {
      const cached = localStorage.getItem('asap_hr_candidates');
      return cached ? JSON.parse(cached) : SEED_CANDIDATES;
    } catch {
      return SEED_CANDIDATES;
    }
  });

  const [ledgerMap, setLedgerMap] = useState<Record<string, LeaveLedgerItem>>(() => {
    try {
      const cached = localStorage.getItem('asap_hr_ledgerMap');
      return cached ? JSON.parse(cached) : SEED_LEDGER;
    } catch {
      return SEED_LEDGER;
    }
  });

  const [attendanceMap, setAttendanceMap] = useState<MonthlyAttendanceMap>(() => {
    try {
      const cached = localStorage.getItem('asap_hr_attendanceMap');
      return cached ? JSON.parse(cached) : {};
    } catch {
      return {};
    }
  });

  const [manualHolidaysMap, setManualHolidaysMap] = useState<Record<string, number[]>>(() => {
    try {
      const cached = localStorage.getItem('asap_hr_manualHolidaysMap');
      return cached ? JSON.parse(cached) : {};
    } catch {
      return {};
    }
  });

  // Settings State
  const [company, setCompany] = useState<CompanyInfo>(() => {
    try {
      const cached = localStorage.getItem('asap_hr_company');
      return cached ? JSON.parse(cached) : DEFAULT_COMPANY;
    } catch {
      return DEFAULT_COMPANY;
    }
  });

  const [rules, setRules] = useState<SalaryRules>(() => {
    try {
      const cached = localStorage.getItem('asap_hr_rules');
      return cached ? JSON.parse(cached) : DEFAULT_RULES;
    } catch {
      return DEFAULT_RULES;
    }
  });

  const [slipConfig, setSlipConfig] = useState<SlipConfig>(() => {
    try {
      const cached = localStorage.getItem('asap_hr_slipConfig');
      return cached ? JSON.parse(cached) : DEFAULT_SLIP_CONFIG;
    } catch {
      return DEFAULT_SLIP_CONFIG;
    }
  });

  const [customHolidays, setCustomHolidays] = useState(() => {
    try {
      const cached = localStorage.getItem('asap_hr_customHolidays');
      return cached ? JSON.parse(cached) : DEFAULT_CUSTOM_HOLIDAYS;
    } catch {
      return DEFAULT_CUSTOM_HOLIDAYS;
    }
  });

  // Organization Entities State
  const [departments, setDepartments] = useState(() => {
    try {
      const cached = localStorage.getItem('asap_hr_departments');
      return cached ? JSON.parse(cached) : SEED_DEPARTMENT_ITEMS;
    } catch {
      return SEED_DEPARTMENT_ITEMS;
    }
  });

  const [designations, setDesignations] = useState(() => {
    try {
      const cached = localStorage.getItem('asap_hr_designations');
      return cached ? JSON.parse(cached) : SEED_DESIGNATION_ITEMS;
    } catch {
      return SEED_DESIGNATION_ITEMS;
    }
  });

  const [branches, setBranches] = useState(() => {
    try {
      const cached = localStorage.getItem('asap_hr_branches');
      return cached ? JSON.parse(cached) : SEED_BRANCH_ITEMS;
    } catch {
      return SEED_BRANCH_ITEMS;
    }
  });

  const [localLoggedIn, setLocalLoggedIn] = useState<boolean>(() => {
    try {
      return localStorage.getItem('asap_hr_localAuth') === 'true';
    } catch {
      return false;
    }
  });

  // 1. Firebase Auth Observer
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      setCurrentUser(user);
      if (user) {
        setLocalLoggedIn(true);
        localStorage.setItem('asap_hr_localAuth', 'true');
      }
      setAuthLoading(false);
    });
    return () => unsubscribe();
  }, []);

  // 2. Load State from Firestore when authenticated
  useEffect(() => {
    if (!currentUser && !localLoggedIn) return;

    const loadFirestoreData = async () => {
      try {
        const appDataDocRef = doc(db, 'appData', 'masterState');
        const snap = await getDoc(appDataDocRef);
        if (snap.exists()) {
          const data = snap.data();
          if (data.employees) setEmployees(deduplicateEmployees(data.employees));
          if (data.candidates) setCandidates(data.candidates);
          if (data.ledgerMap) setLedgerMap(data.ledgerMap);
          if (data.attendanceMap) setAttendanceMap(data.attendanceMap);
          if (data.manualHolidaysMap) setManualHolidaysMap(data.manualHolidaysMap);
          if (data.company) setCompany(data.company);
          if (data.rules) setRules(data.rules);
          if (data.slipConfig) setSlipConfig(data.slipConfig);
          if (data.customHolidays) setCustomHolidays(data.customHolidays);
          if (data.departments) setDepartments(data.departments);
          if (data.designations) setDesignations(data.designations);
          if (data.branches) setBranches(data.branches);
        }
      } catch (err) {
        console.warn('Firestore load notice (falling back to local storage cache):', err);
      }
    };

    loadFirestoreData();
  }, [currentUser, localLoggedIn]);

  // 3. Persist State Changes locally & to Firestore
  useEffect(() => {
    try {
      localStorage.setItem('asap_hr_employees', JSON.stringify(employees));
      localStorage.setItem('asap_hr_candidates', JSON.stringify(candidates));
      localStorage.setItem('asap_hr_ledgerMap', JSON.stringify(ledgerMap));
      localStorage.setItem('asap_hr_attendanceMap', JSON.stringify(attendanceMap));
      localStorage.setItem('asap_hr_manualHolidaysMap', JSON.stringify(manualHolidaysMap));
      localStorage.setItem('asap_hr_company', JSON.stringify(company));
      localStorage.setItem('asap_hr_rules', JSON.stringify(rules));
      localStorage.setItem('asap_hr_slipConfig', JSON.stringify(slipConfig));
      localStorage.setItem('asap_hr_customHolidays', JSON.stringify(customHolidays));
      localStorage.setItem('asap_hr_departments', JSON.stringify(departments));
      localStorage.setItem('asap_hr_designations', JSON.stringify(designations));
      localStorage.setItem('asap_hr_branches', JSON.stringify(branches));
    } catch (err) {
      console.warn('Local storage save error:', err);
    }

    if (currentUser || localLoggedIn) {
      const timeoutId = setTimeout(async () => {
        try {
          const appDataDocRef = doc(db, 'appData', 'masterState');
          await setDoc(appDataDocRef, {
            employees,
            candidates,
            ledgerMap,
            attendanceMap,
            manualHolidaysMap,
            company,
            rules,
            slipConfig,
            customHolidays,
            departments,
            designations,
            branches,
            updatedAt: new Date().toISOString(),
            updatedBy: currentUser?.email || 'admin@kinetic.ent',
          }, { merge: true });
        } catch (err) {
          console.warn('Firestore sync notice:', err);
        }
      }, 1000);

      return () => clearTimeout(timeoutId);
    }
  }, [employees, candidates, ledgerMap, attendanceMap, manualHolidaysMap, company, rules, slipConfig, customHolidays, departments, designations, branches, currentUser, localLoggedIn]);

  const handleLoginSuccess = () => {
    setLocalLoggedIn(true);
    localStorage.setItem('asap_hr_localAuth', 'true');
  };

  const handleLogout = async () => {
    try {
      await signOut(auth);
    } catch (err) {
      console.error("Logout error:", err);
    }
    setCurrentUser(null);
    setLocalLoggedIn(false);
    localStorage.removeItem('asap_hr_localAuth');
  };

  // Active employees count
  const activeCount = employees.filter((e) => e.status === 'active').length;

  // Calculate current period working days
  const currentWorkingDays = workingDays(
    selYear,
    selMonth,
    manualHolidaysMap,
    customHolidays,
    rules
  );

  // Employee CRUD Handler with Duplicate Prevention
  const handleSaveEmployee = (empData: Partial<Employee>, id?: string) => {
    setEmployees((prev) => {
      const targetId = id || empData.id || empData.empCode;
      let existingIndex = -1;

      // 1. Direct match by ID or empCode
      if (targetId) {
        existingIndex = prev.findIndex(
          (e) => e.id === targetId || e.empCode === targetId
        );
      }

      // 2. Case-insensitive empCode or ID match
      if (existingIndex === -1 && empData.empCode) {
        const searchCode = empData.empCode.trim().toLowerCase();
        existingIndex = prev.findIndex(
          (e) => (e.empCode && e.empCode.trim().toLowerCase() === searchCode) ||
                 (e.id && e.id.trim().toLowerCase() === searchCode)
        );
      }

      if (existingIndex === -1 && empData.id) {
        const searchId = empData.id.trim().toLowerCase();
        existingIndex = prev.findIndex(
          (e) => (e.id && e.id.trim().toLowerCase() === searchId) ||
                 (e.empCode && e.empCode.trim().toLowerCase() === searchId)
        );
      }

      // 3. Email match (official email or personal email)
      if (existingIndex === -1 && empData.email && empData.email.trim() !== '') {
        const searchEmail = empData.email.trim().toLowerCase();
        existingIndex = prev.findIndex(
          (e) => (e.email && e.email.trim().toLowerCase() === searchEmail) ||
                 (e.personalEmail && e.personalEmail.trim().toLowerCase() === searchEmail)
        );
      }

      // 4. Name match (exact case-insensitive match as protection against duplicate onboarding)
      if (existingIndex === -1 && empData.name && empData.name.trim() !== '') {
        const searchName = empData.name.trim().toLowerCase();
        existingIndex = prev.findIndex(
          (e) => e.name && e.name.trim().toLowerCase() === searchName
        );
      }

      if (existingIndex !== -1) {
        // UPDATE EXISTING EMPLOYEE IN PLACE
        const existing = prev[existingIndex];
        const newCode = empData.empCode || empData.id || existing.empCode || existing.id;
        const updated = {
          ...existing,
          ...empData,
          id: newCode,
          empCode: newCode,
        } as Employee;

        const copy = [...prev];
        copy[existingIndex] = updated;
        return copy;
      } else {
        // CREATE NEW EMPLOYEE
        const cfg = company.empCodeConfig || { prefix: 'W2C', separator: '-', nextNumber: 162, digits: 3 };
        const defaultCode = `${cfg.prefix}${cfg.separator}${String(cfg.nextNumber).padStart(cfg.digits, '0')}`;
        const finalCode = empData.empCode || empData.id || defaultCode;

        const newEmp: Employee = {
          id: finalCode,
          empCode: finalCode,
          name: empData.name || 'New Employee',
          department: empData.department || 'Production',
          designation: empData.designation || 'Associate',
          joiningDate: empData.joiningDate || new Date().toISOString().split('T')[0],
          status: 'active',
          employmentStatus: empData.employmentStatus || 'Onboarded',
          ctc: empData.ctc || 30000,
          ...empData,
        };

        const nextNum = (cfg.nextNumber || 162) + 1;
        setCompany((prevComp) => ({
          ...prevComp,
          empCodeConfig: {
            ...(prevComp.empCodeConfig || cfg),
            nextNumber: nextNum,
          },
        }));

        setLedgerMap((prevLedger) => {
          if (prevLedger[finalCode]) return prevLedger;
          return {
            ...prevLedger,
            [finalCode]: {
              elEarned: 0,
              elUsed: 0,
              elBal: 0,
              clEarned: 6,
              clUsed: 0,
              clBal: 6,
              slEarned: 6,
              slUsed: 0,
              slBal: 6,
              eligibility: 'Not Eligible',
              totalPresent: 0,
            },
          };
        });

        return [...prev, newEmp];
      }
    });
  };

  // Complete App / All Data Reset Helper to wipe all feature storage
  const wipeAllApplicationLocalStorage = () => {
    const keysToRemove = [
      'asap_hr_employees',
      'asap_hr_candidates',
      'asap_hr_ledgerMap',
      'asap_hr_attendanceMap',
      'asap_hr_manualHolidaysMap',
      'asap_hr_customHolidays',
      'asap_hr_requests',
      'asap_hr_timesheets',
      'asap_hr_pnl_data',
      'asap_hr_perf_reviews',
      'asap_hr_perf_goals',
      'asap_hr_documents',
      'asap_hr_audit_logs',
      'asap_cfo_clients',
      'asap_cfo_projects',
      'asap_cfo_experiments',
      'asap_cfo_raw_inputs',
      'cfo_clients_v2',
      'cfo_projects_v2',
      'cfo_expenses_v2',
      'cfo_connectors_v2',
      'cfo_bank_accounts_v2',
      'cfo_ar_aging_v2',
      'cfo_ap_aging_v2',
      'cfo_unit_economics_v2',
      'cfo_audit_log_v2',
      'cfo_experiments_v2',
    ];
    keysToRemove.forEach((key) => {
      try {
        localStorage.removeItem(key);
      } catch (err) {
        console.warn(`Error removing key ${key}:`, err);
      }
    });

    try {
      localStorage.clear();
    } catch (err) {
      console.warn('Error clearing localStorage:', err);
    }

    // Notify any sub-components listening for system reset
    try {
      window.dispatchEvent(new CustomEvent('asap_hr_app_reset', { detail: { mode: 'empty' } }));
    } catch (err) {
      console.warn('Reset event dispatch notice:', err);
    }
  };

  // Delete All Employees Handler (Complete App Data Reset)
  const handleDeleteAllEmployees = () => {
    setEmployees([]);
    setCandidates([]);
    setLedgerMap({});
    setAttendanceMap({});
    setManualHolidaysMap({});
    wipeAllApplicationLocalStorage();
  };

  // Full System Reset Handler (Empty State OR Realistic Dummy Test Mode)
  const handleResetSoftware = (mode: 'empty' | 'seed' = 'empty') => {
    if (mode === 'empty') {
      setEmployees([]);
      setCandidates([]);
      setLedgerMap({});
      setAttendanceMap({});
      setManualHolidaysMap({});
      setCustomHolidays([]);
      wipeAllApplicationLocalStorage();
    } else {
      // Restore Factory / Rich Dummy Test Seed Data
      const testEmps = SAMPLE_DUMMY_EMPLOYEES.length > 0 ? SAMPLE_DUMMY_EMPLOYEES : SEED_EMPLOYEES;
      const testLedger = Object.keys(SAMPLE_DUMMY_LEDGER).length > 0 ? SAMPLE_DUMMY_LEDGER : SEED_LEDGER;
      const testCandidates = SAMPLE_DUMMY_CANDIDATES.length > 0 ? SAMPLE_DUMMY_CANDIDATES : SEED_CANDIDATES;

      setEmployees(testEmps);
      setCandidates(testCandidates);
      setLedgerMap(testLedger);
      setAttendanceMap({});
      setManualHolidaysMap({});
      setCustomHolidays(DEFAULT_CUSTOM_HOLIDAYS);
      setCompany(DEFAULT_COMPANY);
      setRules(DEFAULT_RULES);
      setDepartments(SEED_DEPARTMENT_ITEMS);
      setDesignations(SEED_DESIGNATION_ITEMS);
      setBranches(SEED_BRANCH_ITEMS);

      try {
        localStorage.setItem('asap_hr_employees', JSON.stringify(testEmps));
        localStorage.setItem('asap_hr_candidates', JSON.stringify(testCandidates));
        localStorage.setItem('asap_hr_ledgerMap', JSON.stringify(testLedger));
        localStorage.setItem('asap_hr_company', JSON.stringify(DEFAULT_COMPANY));
        localStorage.setItem('asap_hr_rules', JSON.stringify(DEFAULT_RULES));
        localStorage.setItem('asap_hr_departments', JSON.stringify(SEED_DEPARTMENT_ITEMS));
        localStorage.setItem('asap_hr_designations', JSON.stringify(SEED_DESIGNATION_ITEMS));
        localStorage.setItem('asap_hr_branches', JSON.stringify(SEED_BRANCH_ITEMS));
        localStorage.setItem('asap_hr_customHolidays', JSON.stringify(DEFAULT_CUSTOM_HOLIDAYS));

        window.dispatchEvent(new CustomEvent('asap_hr_app_reset', { detail: { mode: 'seed' } }));
      } catch (err) {
        console.warn('Error saving dummy seed to localStorage:', err);
      }
    }
  };

  const handleToggleStatus = (id: string) => {
    setEmployees((prev) =>
      prev.map((e) =>
        e.id === id ? { ...e, status: e.status === 'active' ? 'inactive' : 'active' } : e
      )
    );
  };

  // Candidate Save & Convert
  const handleSaveCandidate = (candData: Partial<Candidate>, id?: string) => {
    if (id) {
      setCandidates((prev) =>
        prev.map((c) => (c.id === id ? ({ ...c, ...candData } as Candidate) : c))
      );
    } else {
      const newCand: Candidate = {
        id: `CND${Date.now().toString().slice(-4)}`,
        name: candData.name || 'Candidate',
        status: candData.status || 'Applied',
        ...candData,
      };
      setCandidates((prev) => [...prev, newCand]);
    }
  };

  const handleConvertCandidateToEmployee = (candidate: Candidate) => {
    const firstEdu = candidate.educationHistory?.[0];
    const firstWork = candidate.workHistory?.[0];

    handleSaveEmployee({
      name: candidate.name,
      gender: candidate.gender,
      dob: candidate.dob,
      department: candidate.department || 'Production',
      designation: candidate.designation || 'Associate',
      joiningDate: candidate.joiningDate || new Date().toISOString().split('T')[0],
      email: candidate.email,
      phone: candidate.phone,
      ctc: candidate.offerCTC || candidate.expectedCTC || 30000,
      skills: candidate.skills,
      correspondenceAddress: candidate.address,
      emergencyContact: candidate.emergencyContact,
      pan: candidate.pan,
      aadhaar: candidate.aadhaar,
      uan: candidate.uan,
      bankName: candidate.bankName,
      bankAccount: candidate.bankAccount,
      ifsc: candidate.ifsc,
      education: firstEdu ? {
        qualification: firstEdu.qualification,
        institute: firstEdu.institute,
        passingYear: firstEdu.passingYear,
        grade: firstEdu.grade,
      } : undefined,
      previousEmployer: firstWork ? {
        companyName: firstWork.companyName,
        designation: firstWork.designation,
        experienceYears: firstWork.duration,
        lastCtc: firstWork.lastCtc,
        leavingReason: firstWork.leavingReason,
      } : undefined,
      status: 'active',
      employmentStatus: 'Onboarded',
    });

    setCandidates((prev) =>
      prev.map((c) => (c.id === candidate.id ? { ...c, status: 'Joined' } : c))
    );

    setTab('employees');
  };

  // Derived effective attendance map auto-populated with Week Offs, Holidays, and day-by-day past/present status
  const effectiveAttendanceMap = React.useMemo(() => {
    const mk = `${selYear}-${selMonth}`;
    const existingMonthData = attendanceMap[mk] || {};
    const monthResult: Record<string, any> = {};

    employees.forEach((emp) => {
      monthResult[emp.id] = getAutoAttendanceForEmp(
        selYear,
        selMonth,
        emp.id,
        existingMonthData[emp.id],
        manualHolidaysMap,
        customHolidays,
        rules
      );
    });

    return {
      ...attendanceMap,
      [mk]: monthResult,
    };
  }, [selYear, selMonth, attendanceMap, employees, manualHolidaysMap, customHolidays, rules]);

  // Attendance Cycle & Status Handlers
  const handleHalfDayChange = (empId: string, day: number, h1: AttendanceStatus, h2: AttendanceStatus) => {
    const mk = `${selYear}-${selMonth}`;
    setAttendanceMap((prev) => {
      const monthData = prev[mk] || {};
      const currentEmpRec = monthData[empId] || getAutoAttendanceForEmp(
        selYear,
        selMonth,
        empId,
        undefined,
        manualHolidaysMap,
        customHolidays,
        rules
      );

      const newHalfDays = {
        ...(currentEmpRec.halfDays || {}),
        [day]: { h1, h2 },
      };

      let mainStatus: AttendanceStatus = 'P';
      if (h1 === h2) mainStatus = h1;
      else if (h1 === 'CL' || h2 === 'CL') mainStatus = '0.5CL';
      else if (h1 === 'SL' || h2 === 'SL') mainStatus = '0.5SL';
      else if (h1 === 'LOP' || h2 === 'LOP' || h1 === 'A' || h2 === 'A') mainStatus = '0.5LOP';
      else mainStatus = h1 || h2 || 'P';

      const newDays = {
        ...(currentEmpRec.days || {}),
        [day]: mainStatus,
      };

      const updatedRec = getAutoAttendanceForEmp(
        selYear,
        selMonth,
        empId,
        { ...currentEmpRec, days: newDays, halfDays: newHalfDays },
        manualHolidaysMap,
        customHolidays,
        rules
      );

      return {
        ...prev,
        [mk]: {
          ...monthData,
          [empId]: updatedRec,
        },
      };
    });
  };

  const handleCellClick = (empId: string, day: number) => {
    const mk = `${selYear}-${selMonth}`;
    const rec = effectiveAttendanceMap[mk]?.[empId] || {};
    const currentHd = rec.halfDays?.[day] || { h1: 'P', h2: 'P' };
    const nextH2 = currentHd.h2 === 'P' ? 'CL' : currentHd.h2 === 'CL' ? 'SL' : currentHd.h2 === 'SL' ? 'LOP' : 'P';
    handleHalfDayChange(empId, day, currentHd.h1, nextH2);
  };

  const handleSetAllPresent = () => {
    const mk = `${selYear}-${selMonth}`;
    const numDays = daysInMonth(selYear, selMonth);
    const offs = weeklyOffs(selYear, selMonth, rules);
    const hols = new Set(getMergedHols(selYear, selMonth, manualHolidaysMap, customHolidays));

    setAttendanceMap((prev) => {
      const monthData = { ...(prev[mk] || {}) };

      employees.forEach((emp) => {
        const existingEmpRec = monthData[emp.id] || getAutoAttendanceForEmp(
          selYear,
          selMonth,
          emp.id,
          undefined,
          manualHolidaysMap,
          customHolidays,
          rules
        );

        const newDays = { ...(existingEmpRec.days || {}) };
        const newHalfDays = { ...(existingEmpRec.halfDays || {}) };

        for (let d = 1; d <= numDays; d++) {
          const currentDayStatus = newDays[d];
          const currentHalfDay = newHalfDays[d];

          // Ignore / skip Weekly Offs and Holidays
          if (offs.has(d) || hols.has(d) || currentDayStatus === 'WO' || currentDayStatus === 'HOL') {
            continue;
          }

          // Ignore / skip existing Leaves / Absence / WFH
          const isLeaveOrAbsence = (st?: string) =>
            !!st && ['CL', 'SL', 'EL', 'LOP', 'A', 'WFH', '0.5CL', '0.5SL', '0.5LOP'].includes(st);

          if (
            isLeaveOrAbsence(currentDayStatus) ||
            isLeaveOrAbsence(currentHalfDay?.h1) ||
            isLeaveOrAbsence(currentHalfDay?.h2)
          ) {
            continue;
          }

          // Only fill blank or unassigned / present working days
          newDays[d] = 'P';
          newHalfDays[d] = { h1: 'P', h2: 'P' };
        }

        monthData[emp.id] = getAutoAttendanceForEmp(
          selYear,
          selMonth,
          emp.id,
          { ...existingEmpRec, days: newDays, halfDays: newHalfDays },
          manualHolidaysMap,
          customHolidays,
          rules
        );
      });

      return { ...prev, [mk]: monthData };
    });
  };

  const handleToggleManualHoliday = (day: number) => {
    const mk = `${selYear}-${selMonth}`;
    setManualHolidaysMap((prev) => {
      const list = prev[mk] || [];
      const exists = list.includes(day);
      const nextList = exists ? list.filter((d) => d !== day) : [...list, day];
      return { ...prev, [mk]: nextList };
    });
  };

  // Bulk Attendance Import Handler
  const handleBulkAttendanceImport = (records: Record<string, Record<number, AttendanceStatus>>) => {
    const mk = `${selYear}-${selMonth}`;
    setAttendanceMap((prev) => {
      const monthData = { ...(prev[mk] || {}) };
      Object.entries(records).forEach(([empId, dayStatuses]) => {
        const currentEmpRec = monthData[empId] || getAutoAttendanceForEmp(
          selYear,
          selMonth,
          empId,
          undefined,
          manualHolidaysMap,
          customHolidays,
          rules
        );

        const newDays = { ...(currentEmpRec.days || {}), ...dayStatuses };
        const newHalfDays = { ...(currentEmpRec.halfDays || {}) };
        Object.entries(dayStatuses).forEach(([dStr, status]) => {
          const d = Number(dStr);
          newHalfDays[d] = { h1: status, h2: status };
        });

        monthData[empId] = getAutoAttendanceForEmp(
          selYear,
          selMonth,
          empId,
          { ...currentEmpRec, days: newDays, halfDays: newHalfDays },
          manualHolidaysMap,
          customHolidays,
          rules
        );
      });

      return {
        ...prev,
        [mk]: monthData,
      };
    });
  };

  const handleUpdateAllowance = (
    empId: string,
    allowances: {
      childAllowance?: number;
      nonCompeteAllowance?: number;
      foodCoupons?: number;
      performanceBonus?: number;
      shiftAllowance?: number;
      reimbursements?: ReimbursementsData;
    }
  ) => {
    const mk = `${selYear}-${selMonth}`;
    setAttendanceMap((prev) => {
      const monthData = prev[mk] || {};
      const empData = monthData[empId] || {};
      return {
        ...prev,
        [mk]: {
          ...monthData,
          [empId]: {
            ...empData,
            ...allowances,
          },
        },
      };
    });
  };

  if (authLoading) {
    return (
      <div className="min-h-screen w-full bg-slate-900 flex items-center justify-center p-4">
        <div className="flex flex-col items-center gap-3 text-white">
          <div className="w-8 h-8 border-3 border-emerald-500 border-t-transparent rounded-full animate-spin" />
          <p className="text-xs font-semibold text-slate-300">Authenticating with Firebase...</p>
        </div>
      </div>
    );
  }

  if (!currentUser && !localLoggedIn) {
    return <Login company={company} onLogin={handleLoginSuccess} />;
  }

  return (
    <div className="bg-slate-100 text-slate-900 font-sans relative overflow-hidden flex h-screen w-full select-none">
      {/* Background Soft Subtle Glow Orbs */}
      <div className="absolute top-[-100px] left-[-100px] w-[500px] h-[500px] bg-emerald-500/10 rounded-full blur-[140px] pointer-events-none z-0"></div>
      <div className="absolute bottom-[-100px] right-[100px] w-[500px] h-[500px] bg-sky-500/10 rounded-full blur-[150px] pointer-events-none z-0"></div>

      {/* Main Layout Shell */}
      <Sidebar
        currentTab={currentTab}
        setTab={setTab}
        activeCount={activeCount}
        company={company}
        onLogout={handleLogout}
        isCollapsed={isSidebarCollapsed}
        onToggleCollapse={() => setIsSidebarCollapsed((prev) => !prev)}
      />

      <div className="flex-1 flex flex-col h-full overflow-hidden relative z-10">
        <Header
          currentTab={currentTab}
          selMonth={selMonth}
          setSelMonth={setSelMonth}
          selYear={selYear}
          setSelYear={setSelYear}
          workingDaysCount={currentWorkingDays}
          company={company}
          onOpenAI={() => setTab('ai-tools')}
          onToggleSidebar={() => setIsSidebarCollapsed((prev) => !prev)}
          onSelectTab={(tab) => setTab(tab)}
        />

        <main className="flex-1 overflow-y-auto p-6 space-y-6">
          {currentTab === 'dashboard' && (
            <Dashboard
              employees={employees}
              attendanceMap={effectiveAttendanceMap}
              ledgerMap={ledgerMap}
              selMonth={selMonth}
              selYear={selYear}
              rules={rules}
              manualHolidaysMap={manualHolidaysMap}
              customHolidays={customHolidays}
              onNavigate={(tab) => setTab(tab)}
              onSaveEmployee={handleSaveEmployee}
            />
          )}

          {currentTab === 'employees' && (
            <Employees
              employees={employees}
              company={company}
              onSaveEmployee={handleSaveEmployee}
              onToggleStatus={handleToggleStatus}
              onSendToFnF={(emp) => {
                setSelectedEmpForFnF(emp);
                setTab('fnf');
              }}
            />
          )}

          {currentTab === 'create-profile' && (
            <CreateProfile
              company={company}
              setCompany={setCompany}
              onSaveEmployee={handleSaveEmployee}
              onNavigateToEmployees={() => setTab('employees')}
            />
          )}

          {currentTab === 'attendance' && (
            <Attendance
              employees={employees}
              attendanceMap={effectiveAttendanceMap}
              selMonth={selMonth}
              selYear={selYear}
              manualHolidaysMap={manualHolidaysMap}
              customHolidays={customHolidays}
              rules={rules}
              onCellClick={handleCellClick}
              onHalfDayChange={handleHalfDayChange}
              onSetAllPresent={handleSetAllPresent}
              onToggleManualHoliday={handleToggleManualHoliday}
              onBulkImport={handleBulkAttendanceImport}
            />
          )}

          {currentTab === 'salary' && (
            <Salary
              employees={employees}
              attendanceMap={effectiveAttendanceMap}
              selMonth={selMonth}
              selYear={selYear}
              rules={rules}
              slipConfig={slipConfig}
              company={company}
              manualHolidaysMap={manualHolidaysMap}
              customHolidays={customHolidays}
              onUpdateAllowance={handleUpdateAllowance}
            />
          )}

          {currentTab === 'fnf' && (
            <FnFSettlement
              employees={employees}
              company={company}
              salaryRules={rules}
              ledgerMap={ledgerMap}
              selectedEmpForFnF={selectedEmpForFnF}
              onClearSelectedEmpForFnF={() => setSelectedEmpForFnF(null)}
              onUpdateEmployeeStatus={(empId, status) => {
                const normalizedStatus = status.toLowerCase() === 'active' || status === 'Active' ? 'active' : 'inactive';
                const emp = employees.find((e) => e.id === empId);
                if (emp) {
                  handleSaveEmployee({ status: normalizedStatus }, empId);
                } else {
                  handleSaveEmployee({ id: empId, empCode: empId, status: normalizedStatus }, empId);
                }
              }}
            />
          )}

          {currentTab === 'leaves' && (
            <Leaves
              employees={employees}
              ledgerMap={ledgerMap}
              attendanceMap={effectiveAttendanceMap}
              rules={rules}
              onUpdateLedger={(empId, updates) =>
                setLedgerMap((prev) => ({
                  ...prev,
                  [empId]: { ...prev[empId], ...updates },
                }))
              }
            />
          )}

          {currentTab === 'hiring' && (
            <Hiring
              candidates={candidates}
              onSaveCandidate={handleSaveCandidate}
              onConvertCandidateToEmployee={handleConvertCandidateToEmployee}
              onArchiveCandidate={(id) =>
                setCandidates((prev) =>
                  prev.map((c) => (c.id === id ? { ...c, status: 'Archived', isArchived: true } : c))
                )
              }
              onRestoreCandidate={(id) =>
                setCandidates((prev) =>
                  prev.map((c) => (c.id === id ? { ...c, status: 'Applied', isArchived: false } : c))
                )
              }
              onDeleteCandidate={(id) =>
                setCandidates((prev) => prev.filter((c) => c.id !== id))
              }
            />
          )}

          {(currentTab === 'performance' || currentTab === 'timesheet') && (
            <Performance
              employees={employees}
              attendanceMap={effectiveAttendanceMap}
              manualHolidaysMap={manualHolidaysMap}
              customHolidays={customHolidays}
              rules={rules}
            />
          )}

          {currentTab === 'pnl' && <TimesheetManagement employees={employees} initialTab="pnl-statement" />}

          {currentTab === 'cfo-pnl' && <CfoIntelligenceDashboard employees={employees} />}

          {currentTab === 'requests' && <Requests employees={employees} />}

          {currentTab === 'documents' && <Documents />}

          {currentTab === 'org-chart' && (
            <OrganizationCharts
              employees={employees}
              departments={departments}
              onNavigateToEmployee={() => setTab('employees')}
            />
          )}

          {(currentTab === 'departments' || currentTab === 'designations' || currentTab === 'branches' || currentTab === 'settings') && (
            <Organization
              initialTab={currentTab}
              departments={departments}
              setDepartments={setDepartments}
              designations={designations}
              setDesignations={setDesignations}
              branches={branches}
              setBranches={setBranches}
              company={company}
              setCompany={setCompany}
              rules={rules}
              setRules={setRules}
              employees={employees}
              setEmployees={setEmployees}
              onSaveEmployee={handleSaveEmployee}
              candidates={candidates}
              setCandidates={setCandidates}
              onDeleteAllEmployees={handleDeleteAllEmployees}
              onResetSoftware={handleResetSoftware}
            />
          )}

          {(currentTab === 'roles' || currentTab === 'integrations' || currentTab === 'audit-logs') && (
            <SystemAdmin initialSubTab={currentTab} />
          )}

          {currentTab === 'reports' && (
            <Reports
              employees={employees}
              attendanceMap={effectiveAttendanceMap}
              ledgerMap={ledgerMap}
              rules={rules}
              company={company}
              selMonth={selMonth}
              selYear={selYear}
            />
          )}

          {currentTab === 'ai-tools' && <AITools />}
        </main>
      </div>
      <Analytics />
    </div>
  );
}
