import React, { useState } from 'react';
import { Employee, MonthlyAttendanceMap, LeaveLedgerItem, SalaryRules } from '../types';
import { MONTHS } from '../data/seedData';
import { workingDays, getDynamicLedger, weeklyOffs, getMergedHols } from '../utils/salary';
import { 
  Users, 
  CheckCircle, 
  Calendar as CalendarIcon, 
  AlertTriangle, 
  DollarSign, 
  Download, 
  Building,
  Cake,
  Award,
  Sparkles,
  PartyPopper,
  ChevronUp,
  ChevronDown,
  ChevronRight,
  Mail,
  Gift,
  Search,
  Zap,
  ShieldCheck,
  Target,
  Sun,
  Moon,
  Quote,
  Lightbulb,
  Clock,
  Eye,
  EyeOff
} from 'lucide-react';
import { exportCSV } from '../utils/export';

const THOUGHTS_OF_THE_DAY = [
  {
    quote: "The only way to do great work is to love what you do.",
    author: "Steve Jobs",
    role: "Co-founder of Apple Inc."
  },
  {
    quote: "Success is not final, failure is not fatal: It is the courage to continue that counts.",
    author: "Winston Churchill",
    role: "Former UK Prime Minister"
  },
  {
    quote: "Small daily improvements over time lead to stunning results.",
    author: "Robin Sharma",
    role: "Leadership Expert & Author"
  },
  {
    quote: "Excellence is not an act, but a habit. We are what we repeatedly do.",
    author: "Aristotle",
    role: "Greek Philosopher"
  },
  {
    quote: "Believe you can and you're halfway there.",
    author: "Theodore Roosevelt",
    role: "26th U.S. President"
  },
  {
    quote: "Your time is limited, so don't waste it living someone else's life.",
    author: "Steve Jobs",
    role: "Entrepreneur & Innovator"
  },
  {
    quote: "It always seems impossible until it's done.",
    author: "Nelson Mandela",
    role: "Statesman & Visionary"
  },
  {
    quote: "The future depends on what you do today.",
    author: "Mahatma Gandhi",
    role: "Freedom Fighter & Thinker"
  },
  {
    quote: "Alone we can do so little; together we can do so much.",
    author: "Helen Keller",
    role: "Author & Activist"
  },
  {
    quote: "Creativity is intelligence having fun.",
    author: "Albert Einstein",
    role: "Theoretical Physicist"
  },
  {
    quote: "In the middle of difficulty lies opportunity.",
    author: "Albert Einstein",
    role: "Theoretical Physicist"
  },
  {
    quote: "Quality means doing it right when no one is looking.",
    author: "Henry Ford",
    role: "Industrialist"
  },
  {
    quote: "Opportunities don't happen, you create them.",
    author: "Chris Grosser",
    role: "Entrepreneur"
  },
  {
    quote: "Do what you can, with what you have, where you are.",
    author: "Theodore Roosevelt",
    role: "U.S. President"
  }
];

interface DashboardProps {
  employees: Employee[];
  attendanceMap: MonthlyAttendanceMap;
  ledgerMap: Record<string, LeaveLedgerItem>;
  selMonth: number;
  selYear: number;
  rules: SalaryRules;
  manualHolidaysMap: Record<string, number[]>;
  customHolidays: any[];
  onNavigate: (tab: any) => void;
  onSaveEmployee?: (emp: Employee) => void;
}

export const Dashboard: React.FC<DashboardProps> = ({
  employees,
  attendanceMap,
  ledgerMap,
  selMonth,
  selYear,
  rules,
  manualHolidaysMap,
  customHolidays,
  onNavigate,
  onSaveEmployee,
}) => {
  const [celebFilter, setCelebFilter] = useState<'all' | 'anniversaries' | 'birthdays'>('all');
  const [celebViewMode, setCelebViewMode] = useState<'today' | 'month'>('today');
  const [leavesViewMode, setLeavesViewMode] = useState<'today' | 'month'>('today');
  const [isCelebCollapsed, setIsCelebCollapsed] = useState<boolean>(false);
  const [showMoreCelebs, setShowMoreCelebs] = useState<boolean>(false);
  const [wishedMap, setWishedMap] = useState<Record<string, boolean>>({});
  const [isPayrollVisible, setIsPayrollVisible] = useState<boolean>(false);
  const [newsFeedTab, setNewsFeedTab] = useState<'new_joinees' | 'confirmation' | 'fnf'>('new_joinees');
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  const handleConfirmCandidate = (emp: Employee) => {
    const updatedEmp: Employee = {
      ...emp,
      employmentStatus: 'Confirmed',
    };
    if (onSaveEmployee) {
      onSaveEmployee(updatedEmp, emp.id);
    }
    setToastMsg(`🎉 Candidate ${emp.name} (${emp.empCode || emp.id}) confirmed! Marked as Confirmed Staff and removed from pending list.`);
    setTimeout(() => setToastMsg(null), 4500);
  };

  // News Feed 1: New Joinees
  const newJoinees = React.useMemo(() => {
    return [...employees]
      .sort((a, b) => new Date(b.joiningDate).getTime() - new Date(a.joiningDate).getTime())
      .slice(0, 6);
  }, [employees]);

  // News Feed 2: Confirmation Candidates (Present days - LOP vs total required days)
  const confirmationCandidates = React.useMemo(() => {
    const requiredDays = rules?.confirmationDaysRequired || 180;
    const nowMs = new Date().getTime();

    return employees
      .map((emp) => {
        const ledger = ledgerMap[emp.id];
        let totalPresent = ledger?.totalPresent || 0;

        // Calculate actual calendar & working days since joining date if ledger is empty or lower
        if (emp.joiningDate) {
          const jDate = new Date(emp.joiningDate).getTime();
          if (!isNaN(jDate) && jDate <= nowMs) {
            const calendarDaysElapsed = Math.floor((nowMs - jDate) / (1000 * 60 * 60 * 24));
            const estimatedWorkingDays = Math.floor(calendarDaysElapsed * 0.72);
            if (totalPresent === 0) {
              totalPresent = estimatedWorkingDays;
            }
          }
        }

        const lop = ledger?.slUsed || 0;
        const netPresent = Math.max(0, totalPresent - lop);
        const daysLeft = Math.max(0, requiredDays - netPresent);

        // Check if employee joined over 180 days ago and is not on active probation/onboarding
        let isAlreadyConfirmed = emp.employmentStatus === 'Confirmed';
        if (emp.joiningDate && !isAlreadyConfirmed) {
          const jDate = new Date(emp.joiningDate).getTime();
          if (!isNaN(jDate) && (nowMs - jDate) >= (requiredDays * 24 * 60 * 60 * 1000)) {
            if (emp.employmentStatus !== 'Probation' && emp.employmentStatus !== 'Onboarded') {
              isAlreadyConfirmed = true;
            }
          }
        }

        return {
          emp,
          netPresent,
          requiredDays,
          daysLeft,
          isCompleted: netPresent >= requiredDays,
          isAlreadyConfirmed,
        };
      })
      .filter((item) => 
        !item.isAlreadyConfirmed && 
        item.emp.employmentStatus !== 'Confirmed' && 
        item.emp.status === 'active' && 
        (item.emp.employmentStatus === 'Probation' || item.emp.employmentStatus === 'Onboarded')
      )
      .sort((a, b) => a.daysLeft - b.daysLeft)
      .slice(0, 6);
  }, [employees, ledgerMap, rules]);

  // News Feed 3: F&F Candidates (Resigned / Notice Period Countdown)
  const fnfCandidates = React.useMemo(() => {
    return employees
      .filter((emp) => 
        emp.employmentStatus === 'Resigned' || 
        emp.employmentStatus === 'Notice Period' || 
        emp.employmentStatus === 'Full & Final' ||
        emp.status === 'inactive' ||
        emp.resignationDate
      )
      .map((emp) => {
        const lwdStr = emp.lastWorkingDay || emp.fnfDate;
        let daysLeft = 0;
        if (lwdStr) {
          const lwd = new Date(lwdStr);
          const today = new Date();
          if (!isNaN(lwd.getTime())) {
            const diffTime = lwd.getTime() - today.getTime();
            daysLeft = Math.max(0, Math.ceil(diffTime / (1000 * 60 * 60 * 24)));
          }
        } else {
          daysLeft = rules?.noticePeriodDays || 60;
        }
        return {
          emp,
          daysLeft,
          lwdStr: lwdStr || 'In Notice Period',
        };
      })
      .slice(0, 6);
  }, [employees, rules]);

  const handleWish = (id: string) => {
    setWishedMap((prev) => ({ ...prev, [id]: true }));
  };

  const handleSendEmailWish = (item: any) => {
    const itemId = item.id || `${item.emp?.id || item.empName}-${item.type}`;
    const empName = item.empName || item.emp?.name || 'Team Member';
    const recipientEmail = item.emp?.email || `${empName.toLowerCase().replace(/\s+/g, '.')}@asaplearning.in`;
    const eventType = item.type || (item.eventTitle?.includes('birthday') ? 'birthday' : 'anniversary');
    
    let subject = '';
    let body = '';

    if (eventType === 'birthday') {
      subject = encodeURIComponent(`🎂 Happy Birthday, ${empName}! - Warm Wishes from ASAP Learning`);
      body = encodeURIComponent(
        `Dear ${empName},\n\n` +
        `On behalf of the entire family at ASAP Learning (https://www.asaplearning.in/), we wish you a very Happy Birthday! 🎂🎉\n\n` +
        `May your special day be filled with joy, laughter, and memorable moments with your loved ones. We truly appreciate your hard work, dedication, and the positive energy you bring to our team every day.\n\n` +
        `Wishing you a fantastic year ahead filled with personal growth, happiness, and great success!\n\n` +
        `Warmest regards,\n` +
        `HR & Operations Team\n` +
        `ASAP Learning`
      );
    } else if (eventType === 'anniversary') {
      const yearsText = item.years ? `${item.years} Year ` : (item.eventTitle ? `${item.eventTitle} ` : '');
      subject = encodeURIComponent(`🎉 Happy Work Anniversary, ${empName}! - ASAP Learning`);
      body = encodeURIComponent(
        `Dear ${empName},\n\n` +
        `Congratulations on reaching your ${yearsText}Work Anniversary with ASAP Learning (https://www.asaplearning.in/)! 🎉✨\n\n` +
        `Thank you for your valuable contributions, dedication, and continued commitment to our mission of editorial precision and publishing excellence.\n\n` +
        `We are extremely proud to have you on our team and look forward to celebrating many more successful years together!\n\n` +
        `With sincere gratitude and warm regards,\n` +
        `HR & Leadership Team\n` +
        `ASAP Learning`
      );
    } else {
      subject = encodeURIComponent(`✨ Warm Congratulations, ${empName}! - ASAP Learning`);
      body = encodeURIComponent(
        `Dear ${empName},\n\n` +
        `On behalf of everyone at ASAP Learning (https://www.asaplearning.in/), congratulations on your milestone!\n\n` +
        `Thank you for being such a wonderful part of our team and for driving quality in everything you do.\n\n` +
        `Warm regards,\n` +
        `HR Department\n` +
        `ASAP Learning`
      );
    }

    setWishedMap((prev) => ({ ...prev, [itemId]: true }));
    window.location.href = `mailto:${recipientEmail}?subject=${subject}&body=${body}`;
  };

  const activeEmps = employees.filter((e) => e.status === 'active');
  const mk = `${selYear}-${selMonth}`;
  const monthData = attendanceMap[mk] || {};
  const wd = workingDays(selYear, selMonth, manualHolidaysMap, customHolidays, rules);

  const totalPayroll = activeEmps.reduce((acc, e) => acc + parseFloat(String(e.ctc || 0)), 0);
  const elEligible = activeEmps.filter(
    (e) => (ledgerMap[e.id]?.eligibility || '') === 'Eligible'
  ).length;

  const totalLOP = activeEmps.reduce((acc, e) => acc + (monthData[e.id]?.lop || 0), 0);
  const totalCL = activeEmps.reduce((acc, e) => acc + (monthData[e.id]?.cl || 0), 0);
  const totalSL = activeEmps.reduce((acc, e) => acc + (monthData[e.id]?.sl || 0), 0);
  const totalEL = activeEmps.reduce((acc, e) => acc + (monthData[e.id]?.el || 0), 0);

  const totalELBal = activeEmps.reduce((acc, e) => acc + getDynamicLedger(e.id, attendanceMap, ledgerMap, rules).elBal, 0);
  const totalCLBal = activeEmps.reduce((acc, e) => acc + getDynamicLedger(e.id, attendanceMap, ledgerMap, rules).clBal, 0);
  const totalSLBal = activeEmps.reduce((acc, e) => acc + getDynamicLedger(e.id, attendanceMap, ledgerMap, rules).slBal, 0);

  // Today Date Calculation Logic
  const now = new Date();
  const todayDay = now.getDate();
  const todayMonth = now.getMonth();

  // Work Anniversaries calculation (Date-wise)
  const anniversaryEmps = activeEmps
    .filter((e) => {
      if (!e.joiningDate) return false;
      const parts = e.joiningDate.split('-');
      if (parts.length < 2) return false;
      const m = parseInt(parts[1], 10) - 1;
      return m === selMonth;
    })
    .map((e) => {
      const parts = e.joiningDate.split('-');
      const joinYear = parseInt(parts[0], 10);
      const joinDay = parseInt(parts[2], 10);
      const years = selYear - joinYear;
      return {
        id: `${e.id}-anniv-${joinDay}`,
        emp: e,
        day: joinDay,
        years,
        type: 'anniversary' as const,
        occasionTitle: `${years > 0 ? years : 1} Year Work Anniversary 🎉`,
        eventLabel: `${years > 0 ? years : 1} year work anniversary`,
        title: years > 0 ? `${years} Year${years > 1 ? 's' : ''} Anniversary` : 'Joining Anniversary',
        dateStr: `${joinDay} ${MONTHS[selMonth]}`,
      };
    })
    .sort((a, b) => a.day - b.day);

  // DOB Birthdays calculation (Date-wise)
  const birthdayEmps = activeEmps
    .filter((e) => {
      if (!e.dob) return false;
      const parts = e.dob.split('-');
      if (parts.length < 2) return false;
      const m = parseInt(parts[1], 10) - 1;
      return m === selMonth;
    })
    .map((e) => {
      const parts = e.dob.split('-');
      const birthDay = parseInt(parts[2], 10);
      const birthYear = parseInt(parts[0], 10);
      const age = selYear - birthYear;
      return {
        id: `${e.id}-dob-${birthDay}`,
        emp: e,
        day: birthDay,
        age,
        type: 'birthday' as const,
        occasionTitle: 'Birthday 🎂',
        eventLabel: 'birthday',
        title: 'Birthday',
        dateStr: `${birthDay} ${MONTHS[selMonth]}`,
      };
    })
    .sort((a, b) => a.day - b.day);

  const allCelebrations = [
    ...anniversaryEmps,
    ...birthdayEmps,
  ].sort((a, b) => a.day - b.day);

  const displayedCelebrations = 
    celebFilter === 'anniversaries' ? anniversaryEmps :
    celebFilter === 'birthdays' ? birthdayEmps :
    allCelebrations;

  // Dynamic Month-wise and Today's Celebrations Calculation
  const monthBirthdays = activeEmps
    .filter((e) => {
      if (!e.dob) return false;
      const parts = e.dob.split('-');
      if (parts.length < 2) return false;
      return parseInt(parts[1], 10) - 1 === selMonth;
    })
    .map((e) => {
      const parts = e.dob.split('-');
      const day = parseInt(parts[2], 10);
      const isToday = day === todayDay && selMonth === todayMonth;
      const relativeDate = isToday ? 'Today' : `${day} ${MONTHS[selMonth]}`;
      return {
        id: `${e.id}-dob-${day}`,
        emp: e,
        empName: e.name,
        initials: e.name.split(' ').map((n) => n[0]).join('').slice(0, 2).toUpperCase(),
        type: 'birthday' as const,
        eventTitle: 'birthday',
        occasionTitle: 'Birthday 🎂',
        day,
        isToday,
        relativeDate,
      };
    });

  const monthAnniversaries = activeEmps
    .filter((e) => {
      if (!e.joiningDate) return false;
      const parts = e.joiningDate.split('-');
      if (parts.length < 2) return false;
      return parseInt(parts[1], 10) - 1 === selMonth;
    })
    .map((e) => {
      const parts = e.joiningDate.split('-');
      const joinYear = parseInt(parts[0], 10);
      const day = parseInt(parts[2], 10);
      const years = selYear - joinYear;
      const eventTitle = years > 0 ? `${years} year work anniversary` : 'joined team';
      const occasionTitle = years > 0 ? `${years} Year Work Anniversary 🎉` : 'Joining Anniversary 🎉';
      const isToday = day === todayDay && selMonth === todayMonth;
      const relativeDate = isToday ? 'Today' : `${day} ${MONTHS[selMonth]}`;
      return {
        id: `${e.id}-anniv-${day}`,
        emp: e,
        empName: e.name,
        initials: e.name.split(' ').map((n) => n[0]).join('').slice(0, 2).toUpperCase(),
        type: 'anniversary' as const,
        eventTitle,
        occasionTitle,
        day,
        years,
        isToday,
        relativeDate,
      };
    });

  const monthCelebrations = [...monthBirthdays, ...monthAnniversaries].sort((a, b) => a.day - b.day);

  // Exact Today's Events (matching current real system date)
  const exactTodayEvents = monthCelebrations.filter((c) => c.isToday);

  // Real-time Month-wise and Today's Team Planned Leaves calculation
  const realTodayDay = now.getDate();
  const realTodayMonth = now.getMonth();
  const realTodayYear = now.getFullYear();

  const monthLeavesList = activeEmps
    .flatMap((emp) => {
      const empAtt = monthData[emp.id];
      if (!empAtt || !empAtt.days) return [];
      const entries: any[] = [];
      Object.entries(empAtt.days).forEach(([dStr, st]) => {
        const day = parseInt(dStr, 10);
        if (isNaN(day)) return;
        if (['CL', 'SL', 'EL', 'LOP', '0.5CL', '0.5SL', '0.5EL', '0.5LOP'].includes(st as string)) {
          const isToday = day === realTodayDay && selMonth === realTodayMonth && selYear === realTodayYear;
          const isUpcoming = day > realTodayDay && selMonth === realTodayMonth && selYear === realTodayYear;

          let leaveLabel = 'Planned Leave';
          if (st === 'SL') leaveLabel = 'Sick Leave (1d)';
          else if (st === '0.5SL') leaveLabel = 'Sick Leave (0.5d)';
          else if (st === 'CL') leaveLabel = 'Casual Leave (1d)';
          else if (st === '0.5CL') leaveLabel = 'Casual Leave (0.5d)';
          else if (st === 'EL') leaveLabel = 'Earned Leave (1d)';
          else if (st === '0.5EL') leaveLabel = 'Earned Leave (0.5d)';
          else if (st === 'LOP') leaveLabel = 'Loss of Pay (1d)';
          else if (st === '0.5LOP') leaveLabel = 'Loss of Pay (0.5d)';

          entries.push({
            id: `${emp.id}-leave-${day}-${st}`,
            emp,
            name: emp.name,
            initials: emp.name.split(' ').map((n) => n[0]).join('').slice(0, 2).toUpperCase(),
            department: emp.department,
            gender: emp.gender,
            day,
            dateStr: `${day} ${MONTHS[selMonth]}`,
            isToday,
            isUpcoming,
            status: st,
            leaveType: leaveLabel,
          });
        }
      });
      return entries;
    })
    .sort((a, b) => a.day - b.day);

  // Exact Today's Leaves
  const todayLeavesList = monthLeavesList.filter((l) => l.isToday);

  // Calendar Calculation
  const totalMonthDays = new Date(selYear, selMonth + 1, 0).getDate();
  const firstDayOfWeek = new Date(selYear, selMonth, 1).getDay(); // 0 = Sun, 1 = Mon ...

  const monthWeekOffs = weeklyOffs(selYear, selMonth, rules);
  const monthHolidays = getMergedHols(selYear, selMonth, manualHolidaysMap, customHolidays);
  const holidaySet = new Set(monthHolidays);

  const realNow = new Date();
  const isCurrentMonthYear = realNow.getFullYear() === selYear && realNow.getMonth() === selMonth;
  const currentTodayDay = isCurrentMonthYear ? realNow.getDate() : -1;

  const getCalendarDayStatus = (d: number) => {
    if (d === currentTodayDay && isCurrentMonthYear) return 'today';
    if (holidaySet.has(d)) return 'holiday';
    if (monthWeekOffs.has(d)) return 'weekoff';
    return 'normal';
  };

  // Department counts
  const depts: Record<string, number> = {};
  activeEmps.forEach((e) => {
    depts[e.department] = (depts[e.department] || 0) + 1;
  });

  const deptColors = ['#6366f1', '#10b981', '#f59e0b', '#8b5cf6', '#f43f5e', '#06b6d4', '#ec4899', '#14b8a6'];

  const [empSearchQuery, setEmpSearchQuery] = useState('');
  const [selectedEmpId, setSelectedEmpId] = useState<string>('');

  const filteredDirectoryEmps = activeEmps.filter(
    (e) =>
      e.name.toLowerCase().includes(empSearchQuery.toLowerCase()) ||
      e.id.toLowerCase().includes(empSearchQuery.toLowerCase()) ||
      e.department.toLowerCase().includes(empSearchQuery.toLowerCase()) ||
      e.designation.toLowerCase().includes(empSearchQuery.toLowerCase())
  );

  const selectedEmp = activeEmps.find((e) => e.id === selectedEmpId) || activeEmps[0] || null;

  const handleExportTeam = () => {
    const data = activeEmps.map((e) => {
      const record = monthData[e.id] || {};
      const monthlyGross = parseFloat(String(e.ctc || 0));
      const perDayRate = Math.round((monthlyGross / 30) * 100) / 100;
      const lopDays = record.lop || 0;
      const lopDeduction = Math.round((perDayRate * lopDays) * 100) / 100;
      const netTakeHome = Math.max(0, Math.round((monthlyGross - lopDeduction) * 100) / 100);

      return {
        'Emp ID': e.id,
        Name: e.name,
        Department: e.department,
        Designation: e.designation,
        Role: e.role || '',
        Location: e.location || '',
        JoiningDate: e.joiningDate,
        'Gross Salary': monthlyGross,
        'LOP Days': lopDays,
        'LOP Deduction': lopDeduction,
        'Net Take Home': netTakeHome,
        ELEligibility: ledgerMap[e.id]?.eligibility || 'Not Eligible',
      };
    });
    exportCSV(data, `Team_Summary_${MONTHS[selMonth]}_${selYear}.csv`);
  };

  const handleGenerateFullReport = () => {
    const reportData = activeEmps.map((emp) => {
      const record = monthData[emp.id] || {};
      const ledger = getDynamicLedger(emp.id, attendanceMap, ledgerMap, rules);
      const monthlyGross = parseFloat(String(emp.ctc || 0));

      // 30-day salary calculation logic
      const perDayRate = Math.round((monthlyGross / 30) * 100) / 100;
      const lopDays = record.lop || 0;
      const lopDeduction = Math.round((perDayRate * lopDays) * 100) / 100;
      const netTakeHome = Math.max(0, Math.round((monthlyGross - lopDeduction) * 100) / 100);

      return {
        'Employee ID': emp.id,
        Name: emp.name,
        Department: emp.department,
        Designation: emp.designation,
        'Joining Date': emp.joiningDate,
        'Month/Year': `${MONTHS[selMonth]} ${selYear}`,
        'Working Days': wd,
        'Present Days': record.present || 0,
        'CL Taken': record.cl || 0,
        'SL Taken': record.sl || 0,
        'LOP Days': lopDays,
        'Weekly Offs': record.off || 0,
        'Holidays': record.hol || 0,
        'CL Balance Remaining': ledger.clBal,
        'SL Balance Remaining': ledger.slBal,
        'EL Balance Remaining': ledger.elBal,
        'EL Eligibility': ledger.eligibility,
        'Gross Salary (CTC)': monthlyGross,
        'Per Day Rate (30 Days)': perDayRate,
        'LOP Deduction': lopDeduction,
        'Net Take Home': netTakeHome,
      };
    });

    exportCSV(reportData, `HR_Comprehensive_Report_${MONTHS[selMonth]}_${selYear}.csv`);
  };

  // Time-based Greeting & Daily Thought Logic
  const currentHour = now.getHours();

  let timeGreeting = 'Good Morning';
  let greetingSubtext = 'Wishing you an inspiring and productive day ahead!';
  let TimeIcon = Sun;

  if (currentHour >= 12 && currentHour < 17) {
    timeGreeting = 'Good Afternoon';
    greetingSubtext = 'Hope your day and team projects are progressing smoothly!';
    TimeIcon = Sun;
  } else if (currentHour >= 17 || currentHour < 4) {
    timeGreeting = 'Good Evening';
    greetingSubtext = 'Reflecting on achievements and celebrating today’s wins!';
    TimeIcon = Moon;
  }

  const formattedFullDate = now.toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
    year: 'numeric'
  });

  // Daily seed for automatic quote update every midnight
  const dateSeed = now.getFullYear() * 10000 + (now.getMonth() + 1) * 100 + now.getDate();
  const todaysThoughtIndex = Math.abs(dateSeed) % THOUGHTS_OF_THE_DAY.length;
  const todaysThought = THOUGHTS_OF_THE_DAY[todaysThoughtIndex];

  return (
    <div className="space-y-6">
      {/* 1. Welcome & Time Greeting + Thought of the Day Hero Header (Equal Divs & Same Theme) */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-stretch">
        {/* Welcome & Time Greeting Card */}
        <div className="bg-gradient-to-br from-emerald-900 via-emerald-800 to-teal-950 rounded-xl p-4 sm:p-5 text-white shadow-2xs flex flex-col justify-between space-y-4 relative overflow-hidden border border-emerald-800/80">
          {/* Subtle decorative glow accent */}
          <div className="absolute -right-8 -bottom-8 w-40 h-40 bg-emerald-500/10 rounded-full blur-2xl pointer-events-none" />

          <div className="space-y-2.5 relative z-10">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/10 backdrop-blur-md text-emerald-100 text-xs font-semibold border border-white/15">
                <TimeIcon className="w-3.5 h-3.5 text-amber-300" />
                <span>{timeGreeting}</span>
              </div>

              <div className="text-[11px] text-emerald-200/90 font-medium flex items-center gap-1.5">
                <Clock className="w-3 h-3 text-emerald-300" />
                <span>{formattedFullDate}</span>
              </div>
            </div>

            <div>
              <h1 className="text-lg sm:text-xl font-extrabold tracking-tight text-white leading-tight">
                {timeGreeting}, Welcome to HR Studio!
              </h1>
              <p className="text-xs text-emerald-100/90 font-normal mt-1 leading-relaxed">
                {greetingSubtext} You have <span className="font-bold text-white">{activeEmps.length} active employees</span> across <span className="font-bold text-white">{Object.keys(depts).length} departments</span>.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-2.5 border-t border-white/10 relative z-10">
            <div className="flex items-center gap-2 text-xs text-emerald-200 font-medium">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
              <span>{MONTHS[selMonth]} {selYear} Operations</span>
            </div>

            <button
              onClick={handleGenerateFullReport}
              className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold shadow-2xs transition border border-emerald-400/30 cursor-pointer active:scale-95"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Export Report</span>
            </button>
          </div>
        </div>

        {/* Thought of the Day Card (Same Emerald Color Theme & Equal Height) */}
        <div className="bg-gradient-to-br from-emerald-900 via-emerald-800 to-teal-950 rounded-xl p-4 sm:p-5 text-white shadow-2xs flex flex-col justify-between space-y-4 relative overflow-hidden border border-emerald-800/80">
          {/* Subtle decorative glow accent */}
          <div className="absolute -right-8 -top-8 w-40 h-40 bg-amber-500/10 rounded-full blur-2xl pointer-events-none" />

          <div className="space-y-2.5 relative z-10">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 min-w-0">
                <div className="p-1.5 rounded-lg bg-white/10 text-amber-300 border border-white/15 shrink-0">
                  <Lightbulb className="w-4 h-4" />
                </div>
                <h3 className="font-bold text-white text-sm leading-tight truncate">
                  Thought of the Day
                </h3>
              </div>
              <span className="text-[10px] px-2.5 py-0.5 rounded-full bg-amber-400/20 text-amber-200 font-bold border border-amber-300/30 uppercase tracking-wider shrink-0">
                Daily Inspiration
              </span>
            </div>

            <div className="pt-1 space-y-2">
              <div className="relative">
                <Quote className="w-4 h-4 text-emerald-300/40 absolute -top-1 -left-1 transform -scale-x-100" />
                <p className="text-xs text-emerald-50 italic font-medium leading-relaxed pl-4 pr-1">
                  "{todaysThought.quote}"
                </p>
              </div>
              <p className="text-[11px] font-bold text-amber-300 text-right pr-1">
                — {todaysThought.author}{todaysThought.role ? <span className="text-emerald-200/80 font-normal"> ({todaysThought.role})</span> : ''}
              </p>
            </div>
          </div>

          <div className="pt-2.5 border-t border-white/10 flex items-center justify-between text-[10px] text-emerald-200/80 font-medium relative z-10">
            <span className="flex items-center gap-1.5">
              <Sparkles className="w-3 h-3 text-amber-300" />
              Auto-updates daily
            </span>
            <span className="text-emerald-100 font-semibold">{formattedFullDate.split(',')[0]} Edition</span>
          </div>
        </div>
      </div>

      {/* Metrics Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3.5">
        <div className="bg-white border border-slate-200/80 rounded-xl p-4 shadow-2xs">
          <div className="flex items-center justify-between text-slate-500 mb-1.5">
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500">Active Team</span>
            <Users className="w-4 h-4 text-emerald-700" />
          </div>
          <div className="text-xl font-extrabold text-slate-900">{activeEmps.length}</div>
          <div className="text-[11px] text-slate-400 mt-0.5 font-normal">Full-time employees</div>
        </div>

        <div className="bg-white border border-slate-200/80 rounded-xl p-4 shadow-2xs">
          <div className="flex items-center justify-between text-slate-500 mb-1.5">
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500">EL Eligible</span>
            <CheckCircle className="w-4 h-4 text-emerald-700" />
          </div>
          <div className="text-xl font-extrabold text-emerald-800">{elEligible}</div>
          <div className="text-[11px] text-slate-400 mt-0.5 font-normal">Completed 180+ present days</div>
        </div>

        <div className="bg-white border border-slate-200/80 rounded-xl p-4 shadow-2xs">
          <div className="flex items-center justify-between text-slate-500 mb-1.5">
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500">Working Days</span>
            <CalendarIcon className="w-4 h-4 text-purple-700" />
          </div>
          <div className="text-xl font-extrabold text-purple-800">{wd}</div>
          <div className="text-[11px] text-slate-400 mt-0.5 font-normal">{MONTHS[selMonth]} {selYear}</div>
        </div>

        <div className="bg-white border border-slate-200/80 rounded-xl p-4 shadow-2xs">
          <div className="flex items-center justify-between text-slate-500 mb-1.5">
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500">LOP This Month</span>
            <AlertTriangle className="w-4 h-4 text-rose-600" />
          </div>
          <div className="text-xl font-extrabold text-rose-700">{totalLOP}</div>
          <div className="text-[11px] text-slate-400 mt-0.5 font-normal">Total loss of pay days</div>
        </div>

        <div className="bg-white border border-slate-200/80 rounded-xl p-4 shadow-2xs">
          <div className="flex items-center justify-between text-slate-500 mb-1.5">
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500">Monthly Payroll</span>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => setIsPayrollVisible(!isPayrollVisible)}
                className="p-1 text-slate-400 hover:text-slate-700 hover:bg-slate-100 rounded transition cursor-pointer"
                title={isPayrollVisible ? "Hide Confidential Payroll" : "Show Confidential Payroll"}
              >
                {isPayrollVisible ? <EyeOff className="w-3.5 h-3.5 text-slate-500" /> : <Eye className="w-3.5 h-3.5 text-amber-600" />}
              </button>
              <DollarSign className="w-4 h-4 text-amber-600" />
            </div>
          </div>
          <div className="text-xl font-extrabold text-amber-800">
            {isPayrollVisible ? `₹${totalPayroll > 0 ? (totalPayroll / 1000).toFixed(1) + 'k' : '0'}` : '₹ ••••••'}
          </div>
          <div className="text-[11px] text-slate-400 mt-0.5 font-normal">Gross monthly commitment</div>
        </div>
      </div>

      {/* Grid: Department Distribution & Leave Breakdown */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {/* Department Breakdown */}
        <div className="bg-white border border-slate-200/80 rounded-xl p-4 sm:p-5 shadow-2xs">
          <div className="flex items-center justify-between mb-3 pb-2 border-b border-slate-100">
            <h3 className="font-bold text-slate-800 text-xs uppercase tracking-wider flex items-center gap-2">
              <Building className="w-4 h-4 text-emerald-700" />
              <span>Department Distribution</span>
            </h3>
            <span className="text-xs text-slate-500 font-semibold">{Object.keys(depts).length} Departments</span>
          </div>
          <div className="space-y-2.5">
            {Object.entries(depts)
              .sort((a, b) => b[1] - a[1])
              .map(([dept, cnt], idx) => {
                const pct = activeEmps.length > 0 ? Math.round((cnt / activeEmps.length) * 100) : 0;
                const color = deptColors[idx % deptColors.length];
                return (
                  <div key={dept} className="space-y-1">
                    <div className="flex justify-between text-xs">
                      <span className="text-slate-700 font-semibold">{dept}</span>
                      <span className="font-bold" style={{ color }}>
                        {cnt} ({pct}%)
                      </span>
                    </div>
                    <div className="w-full bg-slate-100 h-1.5 rounded-full overflow-hidden">
                      <div
                        className="h-full rounded-full transition-all duration-300"
                        style={{ width: `${pct}%`, backgroundColor: color }}
                      />
                    </div>
                  </div>
                );
              })}
          </div>
        </div>

        {/* Leave Summary & Balance */}
        <div className="bg-white border border-slate-200/80 rounded-xl p-4 sm:p-5 shadow-2xs flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-3 pb-2 border-b border-slate-100">
              <h3 className="font-bold text-slate-800 text-xs uppercase tracking-wider">
                Leave Utilization & Balances — {MONTHS[selMonth]}
              </h3>
              <button
                onClick={() => onNavigate('leaves')}
                className="text-xs text-emerald-800 hover:text-emerald-900 font-semibold"
              >
                View Ledger →
              </button>
            </div>
            <div className="space-y-2">
              <div className="flex justify-between items-center py-1.5 border-b border-slate-100 text-xs">
                <span className="text-slate-600 font-medium">Casual Leave (CL) Taken</span>
                <span className="font-bold text-purple-900">
                  {totalCL} Days
                </span>
              </div>
              <div className="flex justify-between items-center py-1.5 border-b border-slate-100 text-xs">
                <span className="text-slate-600 font-medium">Sick Leave (SL) Taken</span>
                <span className="font-bold text-indigo-900">
                  {totalSL} Days
                </span>
              </div>
              <div className="flex justify-between items-center py-1.5 border-b border-slate-100 text-xs">
                <span className="text-slate-600 font-medium">Earned Leave (EL) Taken</span>
                <span className="font-bold text-emerald-900">
                  {totalEL} Days
                </span>
              </div>
              <div className="flex justify-between items-center py-1.5 border-b border-slate-100 text-xs">
                <span className="text-slate-600 font-medium">Loss of Pay (LOP) Days</span>
                <span className="font-bold text-rose-800">{totalLOP} Days</span>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3 mt-3 pt-2.5 border-t border-slate-100">
            <div className="bg-emerald-50/80 border border-emerald-200/80 rounded-lg p-2.5 text-center">
              <div className="text-lg font-bold text-emerald-800">{elEligible}</div>
              <div className="text-[10px] text-emerald-900 font-semibold">EL Unlocked (180+ Days)</div>
            </div>
            <div className="bg-rose-50/80 border border-rose-200/80 rounded-lg p-2.5 text-center">
              <div className="text-lg font-bold text-rose-800">
                {activeEmps.length - elEligible}
              </div>
              <div className="text-[10px] text-rose-900 font-semibold">In Probation / Locked</div>
            </div>
          </div>
        </div>
      </div>

      {/* Toast Notification Banner */}
      {toastMsg && (
        <div className="bg-emerald-800 text-white px-4 py-3 rounded-xl shadow-lg flex items-center justify-between gap-3 animate-fade-in border border-emerald-600">
          <div className="flex items-center gap-2 text-xs font-bold">
            <CheckCircle className="w-4 h-4 text-amber-300 shrink-0" />
            <span>{toastMsg}</span>
          </div>
          <button
            onClick={() => setToastMsg(null)}
            className="text-white/80 hover:text-white font-bold text-xs bg-white/10 hover:bg-white/20 px-2 py-0.5 rounded transition"
          >
            ✕
          </button>
        </div>
      )}

      {/* 📰 News Feed Box - 3 Sections: New Joinee, Confirmation Candidate, F&F Candidate */}
      <div className="bg-white border border-slate-200/90 rounded-2xl p-5 shadow-sm space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-2 border-b border-slate-100">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-emerald-800 text-white flex items-center justify-center font-bold shadow-xs">
              📰
            </div>
            <div>
              <h3 className="font-extrabold text-slate-900 text-base flex items-center gap-2">
                <span>Organization News Feed</span>
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 border border-emerald-200">
                  Live Updates
                </span>
              </h3>
              <p className="text-xs text-slate-500 font-medium">
                Track new joiners, probation confirmation countdowns, and F&F candidate timelines
              </p>
            </div>
          </div>

          {/* Section Tabs */}
          <div className="flex bg-slate-100 p-1 rounded-xl gap-1 text-xs font-bold text-slate-600 self-start sm:self-auto">
            <button
              onClick={() => setNewsFeedTab('new_joinees')}
              className={`px-3 py-1.5 rounded-lg transition flex items-center gap-1.5 ${
                newsFeedTab === 'new_joinees'
                  ? 'bg-emerald-800 text-white shadow-2xs'
                  : 'hover:text-slate-900 hover:bg-slate-200/70'
              }`}
            >
              <span>✨ New Joinees</span>
              <span className="px-1.5 py-0.2 rounded-full text-[10px] bg-white/20 text-white font-extrabold">
                {newJoinees.length}
              </span>
            </button>

            <button
              onClick={() => setNewsFeedTab('confirmation')}
              className={`px-3 py-1.5 rounded-lg transition flex items-center gap-1.5 ${
                newsFeedTab === 'confirmation'
                  ? 'bg-emerald-800 text-white shadow-2xs'
                  : 'hover:text-slate-900 hover:bg-slate-200/70'
              }`}
            >
              <span>⏳ Confirmation Candidates</span>
              <span className="px-1.5 py-0.2 rounded-full text-[10px] bg-white/20 text-white font-extrabold">
                {confirmationCandidates.length}
              </span>
            </button>

            <button
              onClick={() => setNewsFeedTab('fnf')}
              className={`px-3 py-1.5 rounded-lg transition flex items-center gap-1.5 ${
                newsFeedTab === 'fnf'
                  ? 'bg-emerald-800 text-white shadow-2xs'
                  : 'hover:text-slate-900 hover:bg-slate-200/70'
              }`}
            >
              <span>📋 F&F Candidates</span>
              <span className="px-1.5 py-0.2 rounded-full text-[10px] bg-white/20 text-white font-extrabold">
                {fnfCandidates.length}
              </span>
            </button>
          </div>
        </div>

        {/* Tab 1: New Joinees */}
        {newsFeedTab === 'new_joinees' && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3 pt-1">
            {newJoinees.map((emp) => (
              <div
                key={emp.id}
                className="bg-slate-50/80 hover:bg-emerald-50/40 border border-slate-200/80 rounded-xl p-3.5 transition flex items-center gap-3 group"
              >
                <div className="w-10 h-10 rounded-xl bg-emerald-800 text-white font-extrabold text-sm flex items-center justify-center shrink-0 shadow-2xs">
                  {emp.name.charAt(0)}
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-1">
                    <h4 className="font-extrabold text-slate-900 text-xs truncate group-hover:text-emerald-800 transition">
                      {emp.name}
                    </h4>
                    <span className="text-[10px] font-mono font-bold text-emerald-800 bg-emerald-100 px-1.5 py-0.5 rounded border border-emerald-200 shrink-0">
                      {emp.empCode || emp.id}
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-500 font-medium truncate mt-0.5">
                    {emp.department} • {emp.designation}
                  </p>
                  <p className="text-[10px] text-slate-400 font-medium mt-1">
                    Joined: <span className="text-slate-700 font-semibold">{emp.joiningDate}</span>
                  </p>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Tab 2: Confirmation Candidates */}
        {newsFeedTab === 'confirmation' && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3 pt-1">
            {confirmationCandidates.length === 0 ? (
              <div className="col-span-full text-center py-6 text-slate-400 text-xs font-semibold italic bg-slate-50 border border-slate-200 rounded-xl">
                ✨ No pending probation candidates. All eligible candidates have been confirmed!
              </div>
            ) : (
              confirmationCandidates.map(({ emp, netPresent, requiredDays, daysLeft, isCompleted }) => (
                <div
                  key={emp.id}
                  className="bg-amber-50/40 hover:bg-amber-50/80 border border-amber-200/80 rounded-xl p-3.5 transition space-y-3 flex flex-col justify-between"
                >
                  <div className="space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2 min-w-0">
                        <div className="w-8 h-8 rounded-lg bg-amber-200 text-amber-900 font-bold text-xs flex items-center justify-center shrink-0">
                          {emp.name.charAt(0)}
                        </div>
                        <div className="min-w-0">
                          <h4 className="font-extrabold text-slate-900 text-xs truncate">
                            {emp.name}
                          </h4>
                          <p className="text-[10px] text-slate-500 truncate">
                            {emp.department} • <span className="font-mono font-bold text-amber-900">{emp.empCode || emp.id}</span>
                          </p>
                        </div>
                      </div>
                      
                      <span className={`text-[10px] font-extrabold px-2 py-1 rounded-md border shrink-0 ${
                        isCompleted
                          ? 'bg-emerald-100 text-emerald-800 border-emerald-300'
                          : 'bg-amber-100 text-amber-900 border-amber-300'
                      }`}>
                        {isCompleted ? 'Ready for Confirmation' : `${daysLeft} Days Left`}
                      </span>
                    </div>

                    <div className="space-y-1">
                      <div className="flex justify-between text-[10px] font-bold text-slate-600">
                        <span>Present Days - LOP: {netPresent} / {requiredDays}</span>
                        <span>{Math.round((netPresent / requiredDays) * 100)}%</span>
                      </div>
                      <div className="w-full bg-slate-200 rounded-full h-1.5 overflow-hidden">
                        <div
                          className="bg-gradient-to-r from-amber-500 to-emerald-600 h-1.5 rounded-full transition-all duration-500"
                          style={{ width: `${Math.min(100, Math.round((netPresent / requiredDays) * 100))}%` }}
                        />
                      </div>
                    </div>
                  </div>

                  {/* Confirm Candidate Button */}
                  <div className="pt-2 border-t border-amber-200/60">
                    <button
                      onClick={() => handleConfirmCandidate(emp)}
                      className="w-full bg-emerald-800 hover:bg-emerald-900 active:scale-[0.99] text-white font-extrabold text-xs py-2 px-3 rounded-lg flex items-center justify-center gap-1.5 transition shadow-2xs cursor-pointer"
                      title="Confirm employee probation and mark status as Confirmed Staff"
                    >
                      <CheckCircle className="w-3.5 h-3.5 text-amber-300" />
                      <span>Confirm Candidate</span>
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        )}

        {/* Tab 3: F&F Candidates */}
        {newsFeedTab === 'fnf' && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3 pt-1">
            {fnfCandidates.length === 0 ? (
              <div className="col-span-full text-center py-6 text-slate-400 text-xs italic">
                No active resignations or pending F&F candidates at this time.
              </div>
            ) : (
              fnfCandidates.map(({ emp, daysLeft, lwdStr }) => (
                <div
                  key={emp.id}
                  className="bg-rose-50/40 hover:bg-rose-50/80 border border-rose-200/80 rounded-xl p-3.5 transition space-y-2"
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2 min-w-0">
                      <div className="w-8 h-8 rounded-lg bg-rose-200 text-rose-900 font-bold text-xs flex items-center justify-center shrink-0">
                        {emp.name.charAt(0)}
                      </div>
                      <div className="min-w-0">
                        <h4 className="font-extrabold text-slate-900 text-xs truncate">
                          {emp.name}
                        </h4>
                        <p className="text-[10px] text-slate-500 truncate">
                          {emp.department} • <span className="font-mono font-bold text-rose-900">{emp.empCode || emp.id}</span>
                        </p>
                      </div>
                    </div>

                    <span className="text-[10px] font-extrabold px-2 py-1 rounded-md bg-rose-100 text-rose-900 border border-rose-300 shrink-0">
                      {daysLeft > 0 ? `${daysLeft} Days Left` : 'LWD Reached'}
                    </span>
                  </div>

                  <div className="flex items-center justify-between text-[10px] text-slate-600 pt-1 border-t border-rose-100 font-medium">
                    <span>LWD: <strong className="text-slate-800">{lwdStr}</strong></span>
                    <span className="px-1.5 py-0.5 rounded bg-white text-rose-800 font-bold border border-rose-200">
                      F&F: {emp.fnfStatus || 'In Progress'}
                    </span>
                  </div>
                </div>
              ))
            )}
          </div>
        )}
      </div>

      {/* 2-Column Grid for Requested Features from User Screenshots */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 items-stretch">
        {/* Left Column: Today's Celebration & Core Values */}
        <div className="space-y-5 flex flex-col justify-between">
          {/* 1. Today's Celebration Widget */}
          <div className="bg-white border border-slate-200/80 rounded-xl p-4 sm:p-5 shadow-2xs space-y-3.5 transition-all">
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-2.5 min-w-0">
                <div className="w-8 h-8 rounded-lg bg-pink-50 border border-pink-100 flex items-center justify-center text-pink-500 shrink-0">
                  <Gift className="w-4 h-4 text-pink-500" />
                </div>
                <div className="min-w-0">
                  <h3 className="font-bold text-slate-900 text-sm leading-tight truncate">
                    Today's Celebration
                  </h3>
                  <p className="text-[11px] text-slate-400 font-normal truncate">
                    {exactTodayEvents.length > 0
                      ? `${exactTodayEvents.length} event${exactTodayEvents.length > 1 ? 's' : ''} today`
                      : `0 today • ${monthCelebrations.length} in ${MONTHS[selMonth]}`}
                  </p>
                </div>
              </div>

              {/* Mode Switcher */}
              {monthCelebrations.length > 0 && (
                <div className="flex items-center gap-1 bg-slate-100/80 p-0.5 rounded-lg text-[11px] font-semibold text-slate-600 shrink-0">
                  <button
                    onClick={() => setCelebViewMode('today')}
                    className={`px-2 py-0.5 rounded-md transition cursor-pointer ${celebViewMode === 'today' ? 'bg-white text-slate-900 shadow-2xs font-bold' : 'hover:text-slate-900'}`}
                  >
                    Today ({exactTodayEvents.length})
                  </button>
                  <button
                    onClick={() => setCelebViewMode('month')}
                    className={`px-2 py-0.5 rounded-md transition cursor-pointer ${celebViewMode === 'month' ? 'bg-white text-slate-900 shadow-2xs font-bold' : 'hover:text-slate-900'}`}
                  >
                    {MONTHS[selMonth]} ({monthCelebrations.length})
                  </button>
                </div>
              )}
            </div>

            {celebViewMode === 'today' && exactTodayEvents.length === 0 ? (
              /* Blank / Empty State when no celebration today */
              <div className="py-5 px-4 text-center space-y-2 bg-slate-50/70 rounded-xl border border-dashed border-slate-200">
                <div className="w-9 h-9 rounded-full bg-pink-50 text-pink-500 flex items-center justify-center mx-auto border border-pink-100">
                  <PartyPopper className="w-4 h-4" />
                </div>
                <div>
                  <p className="text-xs font-semibold text-slate-700">No celebrations today ({todayDay} {MONTHS[todayMonth]})</p>
                  <p className="text-[11px] text-slate-400 mt-0.5">
                    No team birthdays or work anniversaries fall on today's date.
                  </p>
                </div>
                {monthCelebrations.length > 0 && (
                  <button
                    onClick={() => setCelebViewMode('month')}
                    className="mt-1 px-3 py-1.5 rounded-lg bg-emerald-50 hover:bg-emerald-100 text-emerald-800 text-xs font-bold transition border border-emerald-200 inline-flex items-center gap-1.5 shadow-2xs cursor-pointer"
                  >
                    <span>View {monthCelebrations.length} Events in {MONTHS[selMonth]}</span>
                    <ChevronRight className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            ) : (
              /* Active Celebrations List (Either Today's or Month's) */
              <div className="space-y-2 pt-0.5 max-h-64 overflow-y-auto pr-1">
                {(celebViewMode === 'today' && exactTodayEvents.length > 0 ? exactTodayEvents : monthCelebrations).map((item) => {
                  const isWished = wishedMap[item.id];
                  return (
                    <div
                      key={item.id}
                      className="flex items-center justify-between gap-3 py-1.5 border-b border-slate-100 last:border-b-0"
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <div className={`w-8 h-8 rounded-full flex items-center justify-center font-bold text-[11px] shrink-0 shadow-2xs border ${
                          item.emp?.gender?.toLowerCase() === 'female'
                            ? 'bg-pink-100 text-pink-700 border-pink-200'
                            : 'bg-emerald-700 text-white border-emerald-600'
                        }`}>
                          {item.initials}
                        </div>
                        <div className="min-w-0">
                          <p className="text-xs font-semibold text-slate-800 leading-tight truncate">
                            {item.empName}'s {item.eventTitle}
                          </p>
                          <p className="text-[11px] font-normal text-slate-400 truncate">
                            {item.relativeDate}
                          </p>
                        </div>
                      </div>

                      <button
                        onClick={() => handleSendEmailWish(item)}
                        disabled={isWished}
                        title={isWished ? 'Email wish sent' : `Send warm email wish to ${item.emp?.email || item.empName}`}
                        className={`flex items-center gap-1.5 px-3 py-1 rounded-lg font-semibold text-xs transition border shrink-0 ${
                          isWished
                            ? 'bg-emerald-50 text-emerald-800 border-emerald-200 cursor-default'
                            : 'bg-rose-50 hover:bg-rose-100 text-rose-600 border-rose-200 active:scale-95 shadow-2xs cursor-pointer'
                        }`}
                      >
                        {isWished ? (
                          <span>Wished! ❤️</span>
                        ) : (
                          <>
                            <Mail className="w-3 h-3 text-rose-500" />
                            <span>Wish</span>
                          </>
                        )}
                      </button>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* 2. Core Values Widget (Stretches to align bottom with Team Planned Leaves) */}
          <div className="bg-white border border-slate-200/80 rounded-xl p-4 sm:p-5 shadow-2xs space-y-3.5 transition-all flex-1 flex flex-col justify-between">
            <div className="flex items-center justify-between gap-3 pb-0.5">
              <div className="flex items-center gap-2 min-w-0">
                <Sparkles className="w-4 h-4 text-amber-500 shrink-0" />
                <h3 className="font-bold text-slate-900 text-sm leading-tight truncate">
                  Core values
                </h3>
              </div>
              <span className="text-[11px] px-2 py-0.5 rounded-full bg-slate-100 text-slate-600 font-semibold shrink-0">
                4 Pillar Principles
              </span>
            </div>

            <div className="space-y-2.5 flex-1 flex flex-col justify-around">
              {/* Value 1: Excellence */}
              <div className="bg-slate-50/70 hover:bg-slate-50 border border-slate-200/70 rounded-lg p-3 transition space-y-1">
                <div className="flex items-center gap-2">
                  <div className="p-1 rounded-md bg-emerald-100 text-emerald-800 shrink-0">
                    <Award className="w-3.5 h-3.5" />
                  </div>
                  <h4 className="font-bold text-slate-900 text-xs truncate">
                    Excellence & Ownership
                  </h4>
                </div>
                <p className="text-[11px] text-slate-500 font-normal leading-relaxed pl-7">
                  We take deep pride in our craft, taking full accountability and striving for peak performance in every detail.
                </p>
              </div>

              {/* Value 2: Relentless Innovation */}
              <div className="bg-slate-50/70 hover:bg-slate-50 border border-slate-200/70 rounded-lg p-3 transition space-y-1">
                <div className="flex items-center gap-2">
                  <div className="p-1 rounded-md bg-amber-100 text-amber-800 shrink-0">
                    <Zap className="w-3.5 h-3.5" />
                  </div>
                  <h4 className="font-bold text-slate-900 text-xs truncate">
                    Relentless Innovation
                  </h4>
                </div>
                <p className="text-[11px] text-slate-500 font-normal leading-relaxed pl-7">
                  We stay curious, embrace bold creative ideas, and solve complex challenges with speed, passion, and agility.
                </p>
              </div>

              {/* Value 3: Integrity & Trust */}
              <div className="bg-slate-50/70 hover:bg-slate-50 border border-slate-200/70 rounded-lg p-3 transition space-y-1">
                <div className="flex items-center gap-2">
                  <div className="p-1 rounded-md bg-sky-100 text-sky-800 shrink-0">
                    <ShieldCheck className="w-3.5 h-3.5" />
                  </div>
                  <h4 className="font-bold text-slate-900 text-xs truncate">
                    Integrity & Trust
                  </h4>
                </div>
                <p className="text-[11px] text-slate-500 font-normal leading-relaxed pl-7">
                  We act with absolute transparency, fairness, and honesty to build lasting trust across our team and partners.
                </p>
              </div>

              {/* Value 4: One Team, One Goal */}
              <div className="bg-slate-50/70 hover:bg-slate-50 border border-slate-200/70 rounded-lg p-3 transition space-y-1">
                <div className="flex items-center gap-2">
                  <div className="p-1 rounded-md bg-indigo-100 text-indigo-800 shrink-0">
                    <Users className="w-3.5 h-3.5" />
                  </div>
                  <h4 className="font-bold text-slate-900 text-xs truncate">
                    One Team, One Goal
                  </h4>
                </div>
                <p className="text-[11px] text-slate-500 font-normal leading-relaxed pl-7">
                  We empower, respect, and elevate each other—celebrating wins together and driving collective success every day.
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Right Column: Calendar Widget & Team Planned Leaves */}
        <div className="space-y-5 flex flex-col justify-between">
          {/* Calendar Widget */}
          <div className="bg-white border border-slate-200/80 rounded-xl p-4 sm:p-5 shadow-2xs space-y-4 transition-all">
            {/* Calendar Header */}
            <div className="flex items-center justify-between pb-0.5">
              <h3 className="font-bold text-slate-900 text-sm sm:text-base">
                Calendar
              </h3>
              <span className="text-xs font-bold text-slate-600 bg-slate-100 px-2.5 py-1 rounded-md">
                {MONTHS[selMonth]} {selYear}
              </span>
            </div>

            {/* Days of Week Header (Bold Text) */}
            <div className="grid grid-cols-7 text-center font-extrabold text-xs text-slate-800 py-1.5 border-b border-slate-100">
              <span>S</span>
              <span>M</span>
              <span>T</span>
              <span>W</span>
              <span>T</span>
              <span>F</span>
              <span>S</span>
            </div>

            {/* Days Grid */}
            <div className="grid grid-cols-7 gap-1 sm:gap-1.5 text-center text-xs">
              {/* Empty slots before first day */}
              {Array.from({ length: firstDayOfWeek }).map((_, i) => (
                <div key={`empty-${i}`} className="h-8 w-8 mx-auto" />
              ))}

              {/* Days of the month */}
              {Array.from({ length: totalMonthDays }).map((_, i) => {
                const dayNum = i + 1;
                const dayStatus = getCalendarDayStatus(dayNum);

                let cellStyle = 'hover:bg-slate-100 text-slate-700 font-medium rounded-lg';
                if (dayStatus === 'today') {
                  cellStyle = 'bg-emerald-800 text-white font-extrabold rounded-lg shadow-2xs';
                } else if (dayStatus === 'holiday') {
                  cellStyle = 'bg-amber-100 text-amber-900 font-bold rounded-lg border border-amber-300/80';
                } else if (dayStatus === 'weekoff') {
                  cellStyle = 'bg-sky-50 text-sky-800 font-bold rounded-lg border border-sky-200/70';
                }

                return (
                  <div
                    key={dayNum}
                    className={`h-8 w-8 sm:h-8 sm:w-8 flex items-center justify-center transition cursor-pointer mx-auto ${cellStyle}`}
                  >
                    {dayNum}
                  </div>
                );
              })}
            </div>

            {/* Legend (Only Today, Holidays, Week Offs - No Absent) */}
            <div className="pt-3 border-t border-slate-100 flex flex-wrap items-center justify-center gap-4 sm:gap-6 text-[11px] text-slate-600 font-medium">
              <div className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-800 inline-block shadow-2xs" />
                <span className="font-semibold text-slate-800">Today</span>
              </div>
              <div className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-amber-500 inline-block shadow-2xs" />
                <span className="font-semibold text-slate-800">Holidays</span>
              </div>
              <div className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-sky-500 inline-block shadow-2xs" />
                <span className="font-semibold text-slate-800">Week Offs</span>
              </div>
            </div>
          </div>

          {/* Team Planned Leaves Widget (Stretches to align bottom with Core Values) */}
          <div className="bg-white border border-slate-200/80 rounded-xl p-4 sm:p-5 shadow-2xs space-y-3.5 transition-all flex-1 flex flex-col justify-between">
            <div className="flex items-center justify-between gap-3 pb-0.5">
              <div className="flex items-center gap-2 min-w-0">
                <div className="w-7 h-7 rounded-lg bg-emerald-50 border border-emerald-100 flex items-center justify-center text-emerald-700 shrink-0">
                  <CalendarIcon className="w-3.5 h-3.5 text-emerald-700" />
                </div>
                <h3 className="font-bold text-slate-900 text-sm leading-tight truncate">
                  Team planned leaves
                </h3>
              </div>

              {/* Mode Switcher Buttons */}
              <div className="flex items-center gap-1 bg-slate-100/80 p-0.5 rounded-lg text-[11px] font-semibold text-slate-600 shrink-0">
                <button
                  onClick={() => setLeavesViewMode('today')}
                  className={`px-2 py-0.5 rounded-md transition cursor-pointer ${
                    leavesViewMode === 'today' ? 'bg-white text-slate-900 shadow-2xs font-bold' : 'hover:text-slate-900'
                  }`}
                >
                  Today ({todayLeavesList.length})
                </button>
                <button
                  onClick={() => setLeavesViewMode('month')}
                  className={`px-2 py-0.5 rounded-md transition cursor-pointer ${
                    leavesViewMode === 'month' ? 'bg-white text-slate-900 shadow-2xs font-bold' : 'hover:text-slate-900'
                  }`}
                >
                  {MONTHS[selMonth]} ({monthLeavesList.length})
                </button>
              </div>
            </div>

            {/* Content based on selected view mode */}
            {leavesViewMode === 'today' ? (
              todayLeavesList.length === 0 ? (
                <div className="py-6 px-4 text-center bg-slate-50/70 rounded-xl border border-dashed border-slate-200 my-auto flex-1 flex flex-col items-center justify-center space-y-2">
                  <div className="w-10 h-10 rounded-full bg-emerald-50 text-emerald-600 flex items-center justify-center mx-auto border border-emerald-100/80 shadow-2xs">
                    <CheckCircle className="w-5 h-5 text-emerald-600" />
                  </div>
                  <div>
                    <p className="text-xs font-extrabold text-slate-800">No Leaves Today ({todayDay} {MONTHS[todayMonth]})</p>
                    <p className="text-[11px] text-slate-500 mt-0.5">
                      All active team members are present or working today.
                    </p>
                  </div>
                  {monthLeavesList.length > 0 && (
                    <button
                      onClick={() => setLeavesViewMode('month')}
                      className="mt-1 px-3 py-1.5 rounded-lg bg-emerald-50 hover:bg-emerald-100 text-emerald-800 text-xs font-bold transition border border-emerald-200/80 inline-flex items-center gap-1.5 shadow-2xs cursor-pointer"
                    >
                      <span>View {monthLeavesList.length} Leaves in {MONTHS[selMonth]}</span>
                      <ChevronRight className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              ) : (
                <div className="space-y-2.5 pt-0.5 max-h-60 overflow-y-auto pr-1 flex-1">
                  {todayLeavesList.map((item) => (
                    <div key={item.id} className="flex items-center justify-between gap-2.5 py-1.5 border-b border-slate-100 last:border-b-0">
                      <div className="flex items-center gap-2.5 min-w-0">
                        <div className={`w-8 h-8 rounded-full font-bold text-[11px] flex items-center justify-center shrink-0 shadow-2xs border ${
                          item.gender?.toLowerCase() === 'female'
                            ? 'bg-pink-100 text-pink-700 border-pink-200'
                            : 'bg-emerald-700 text-white border-emerald-600'
                        }`}>
                          {item.initials}
                        </div>
                        <div className="min-w-0">
                          <p className="text-xs font-bold text-slate-900 leading-tight truncate">
                            {item.name}
                          </p>
                          <p className="text-[10px] font-medium text-slate-400 truncate">
                            {item.department}
                          </p>
                        </div>
                      </div>
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-rose-50 text-rose-700 border border-rose-200 shrink-0">
                        {item.leaveType}
                      </span>
                    </div>
                  ))}
                </div>
              )
            ) : (
              /* Month View */
              monthLeavesList.length === 0 ? (
                <div className="py-6 px-4 text-center bg-slate-50/70 rounded-xl border border-dashed border-slate-200 my-auto flex-1 flex flex-col items-center justify-center space-y-1.5">
                  <div className="w-9 h-9 rounded-full bg-slate-100 text-slate-400 flex items-center justify-center mx-auto border border-slate-200">
                    <CalendarIcon className="w-4 h-4 text-slate-500" />
                  </div>
                  <div>
                    <p className="text-xs font-bold text-slate-700">No Planned Leaves for {MONTHS[selMonth]}</p>
                    <p className="text-[11px] text-slate-400 mt-0.5">
                      No leave entries found in attendance records for this month.
                    </p>
                  </div>
                </div>
              ) : (
                <div className="space-y-2 pt-0.5 max-h-60 overflow-y-auto pr-1 flex-1">
                  {monthLeavesList.map((item) => (
                    <div key={item.id} className="flex items-center justify-between gap-2.5 py-1.5 border-b border-slate-100 last:border-b-0">
                      <div className="flex items-center gap-2.5 min-w-0">
                        <div className={`w-8 h-8 rounded-full font-bold text-[11px] flex items-center justify-center shrink-0 shadow-2xs border ${
                          item.gender?.toLowerCase() === 'female'
                            ? 'bg-pink-100 text-pink-700 border-pink-200'
                            : 'bg-emerald-700 text-white border-emerald-600'
                        }`}>
                          {item.initials}
                        </div>
                        <div className="min-w-0">
                          <p className="text-xs font-bold text-slate-900 leading-tight truncate">
                            {item.name}
                          </p>
                          <p className="text-[10px] font-medium text-slate-400 truncate">
                            {item.department}
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center gap-1.5 shrink-0">
                        <span className={`text-[10px] font-bold px-2 py-0.5 rounded-md border ${
                          item.isToday
                            ? 'bg-emerald-100 text-emerald-800 border-emerald-300'
                            : item.isUpcoming
                            ? 'bg-amber-50 text-amber-800 border-amber-200'
                            : 'bg-slate-100 text-slate-600 border-slate-200'
                        }`}>
                          {item.isToday ? 'Today' : item.dateStr}
                        </span>
                        <span className="text-[10px] font-semibold px-2 py-0.5 rounded-md bg-rose-50 text-rose-700 border border-rose-200">
                          {item.leaveType}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              )
            )}
          </div>
        </div>
      </div>

      {/* Interactive Employee Directory & Profile Overview Panel */}
      <div className="bg-white border border-slate-200/80 rounded-xl shadow-2xs overflow-hidden flex flex-col lg:flex-row min-h-[460px]">
        {/* Sidebar Employee Selector Dropdown */}
        <div className="w-full lg:w-80 border-b lg:border-b-0 lg:border-r border-slate-200/80 bg-slate-50/50 flex flex-col shrink-0 p-4 space-y-3.5">
          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <label className="block text-xs font-bold text-slate-900 uppercase tracking-wider">
                Search & Select Employee
              </label>
              <span className="text-[11px] text-slate-400 font-medium">
                {activeEmps.length} Active
              </span>
            </div>
            
            {/* Quick Filter Input */}
            <div className="relative">
              <Search className="w-3.5 h-3.5 absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={empSearchQuery}
                onChange={(e) => setEmpSearchQuery(e.target.value)}
                placeholder="Type name, ID or department..."
                className="w-full pl-8 pr-3 py-1.5 bg-white border border-slate-200 rounded-lg text-xs placeholder:text-slate-400 focus:outline-none focus:ring-1 focus:ring-emerald-700"
              />
            </div>
          </div>

          {/* Display matching search dropdown list */}
          <div className="space-y-1 border border-slate-200 bg-white rounded-lg p-1.5 max-h-52 overflow-y-auto shadow-2xs">
            <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400 px-1 py-0.5">
              {empSearchQuery.trim().length > 0 ? `Search Results (${filteredDirectoryEmps.length})` : `All Employees (${activeEmps.length})`}
            </div>
            {filteredDirectoryEmps.length === 0 ? (
              <p className="text-xs text-slate-400 p-2 text-center">No employee matches</p>
            ) : (
              filteredDirectoryEmps.map((emp) => (
                <button
                  key={emp.id}
                  onClick={() => {
                    setSelectedEmpId(emp.id);
                  }}
                  className={`w-full text-left px-2.5 py-1.5 rounded-md text-xs transition flex items-center justify-between ${
                    selectedEmp?.id === emp.id
                      ? 'bg-emerald-800 text-white font-bold shadow-2xs'
                      : 'hover:bg-slate-100/80 text-slate-700'
                  }`}
                >
                  <div className="min-w-0">
                    <div className="truncate font-semibold">{emp.name}</div>
                    <div className={`text-[10px] truncate ${selectedEmp?.id === emp.id ? 'text-emerald-100' : 'text-slate-400'}`}>
                      {emp.designation || emp.department}
                    </div>
                  </div>
                  <span className={`text-[10px] font-mono ml-2 shrink-0 ${selectedEmp?.id === emp.id ? 'text-emerald-200' : 'text-slate-400'}`}>
                    {emp.id}
                  </span>
                </button>
              ))
            )}
          </div>

          {/* Only Selected Employee Card */}
          {selectedEmp && (
            <div className="bg-emerald-800 text-white rounded-xl p-4 shadow-2xs space-y-2 border border-emerald-900 mt-2">
              <div className="text-[10px] font-bold uppercase tracking-wider text-emerald-200">
                Selected Employee Profile
              </div>
              <div className="flex items-center gap-3">
                <div className="w-11 h-11 rounded-full bg-emerald-700 text-white flex items-center justify-center font-extrabold text-sm shrink-0 border border-emerald-600 shadow-2xs">
                  {selectedEmp.name.split(' ').map((n) => n[0]).join('').slice(0, 2).toUpperCase()}
                </div>
                <div className="min-w-0 flex-1">
                  <div className="font-bold text-sm leading-tight truncate">
                    {selectedEmp.name}
                  </div>
                  <div className="text-xs text-emerald-100 truncate mt-0.5 font-medium">
                    {selectedEmp.designation}
                  </div>
                </div>
              </div>
              <div className="pt-2 border-t border-emerald-700/80 flex items-center justify-between text-xs text-emerald-100 font-normal">
                <span>{selectedEmp.department}</span>
                <span className="font-mono bg-emerald-900/70 text-emerald-200 px-2 py-0.5 rounded text-[11px] font-semibold">
                  {selectedEmp.id}
                </span>
              </div>
            </div>
          )}
        </div>

        {/* Selected Employee Main Detail View */}
        {selectedEmp ? (
          <div className="flex-1 flex flex-col bg-white overflow-y-auto">
            {/* Header */}
            <div className="p-4 sm:p-6 border-b border-slate-200/80 flex flex-wrap justify-between items-start gap-4">
              <div className="flex items-center gap-4">
                <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-full bg-emerald-800 text-white flex items-center justify-center font-extrabold text-xl sm:text-2xl shrink-0 shadow-2xs">
                  {selectedEmp.name.split(' ').map((n) => n[0]).join('').slice(0, 2).toUpperCase()}
                </div>
                <div>
                  <h2 className="text-lg sm:text-xl font-extrabold text-slate-900 leading-tight">
                    {selectedEmp.name}
                  </h2>
                  <div className="flex flex-wrap gap-2 items-center mt-1.5 text-xs text-slate-500 font-normal">
                    <span className="font-mono bg-slate-100 text-slate-700 px-2 py-0.5 rounded text-[11px] font-semibold">
                      {selectedEmp.id}
                    </span>
                    <span>•</span>
                    <span className="font-semibold text-slate-700">{selectedEmp.designation}</span>
                    <span>•</span>
                    <span>{selectedEmp.department}</span>
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={() => {
                    const record = monthData[selectedEmp.id] || {};
                    const monthlyGross = parseFloat(String(selectedEmp.ctc || 0));
                    const perDayRate = Math.round((monthlyGross / 30) * 100) / 100;
                    const lopDays = record.lop || 0;
                    const lopDeduction = Math.round((perDayRate * lopDays) * 100) / 100;
                    const netTakeHome = Math.max(0, Math.round((monthlyGross - lopDeduction) * 100) / 100);

                    exportCSV(
                      [
                        {
                          'Employee ID': selectedEmp.id,
                          Name: selectedEmp.name,
                          Department: selectedEmp.department,
                          Designation: selectedEmp.designation,
                          'Joining Date': selectedEmp.joiningDate,
                          'Gross Salary': monthlyGross,
                          'Per Day Rate (30 Days)': perDayRate,
                          'LOP Days': lopDays,
                          'LOP Deduction': lopDeduction,
                          'Net Take Home': netTakeHome,
                        },
                      ],
                      `Employee_Statement_${selectedEmp.id}_${MONTHS[selMonth]}.csv`
                    );
                  }}
                  className="px-3 py-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs font-semibold flex items-center gap-1.5 shadow-2xs transition"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Export Statement</span>
                </button>
                <button
                  onClick={() => onNavigate('employees')}
                  className="px-3 py-1.5 rounded-lg bg-emerald-800 hover:bg-emerald-900 text-white text-xs font-semibold shadow-2xs transition"
                >
                  Manage Employee
                </button>
              </div>
            </div>

            {/* Content Details */}
            <div className="p-4 sm:p-6 space-y-5">
              {/* Leave Balances */}
              {(() => {
                const ledger = getDynamicLedger(selectedEmp.id, attendanceMap, ledgerMap, rules);
                const record = monthData[selectedEmp.id] || {};
                const monthlyGross = parseFloat(String(selectedEmp.ctc || 0));
                const perDayRate = Math.round((monthlyGross / 30) * 100) / 100;
                const lopDays = record.lop || 0;
                const lopDeduction = Math.round((perDayRate * lopDays) * 100) / 100;
                const netTakeHome = Math.max(0, Math.round((monthlyGross - lopDeduction) * 100) / 100);

                return (
                  <>
                    <div>
                      <h4 className="text-xs font-bold uppercase tracking-wider text-slate-700 mb-2.5 flex items-center gap-1.5">
                        <CheckCircle className="w-4 h-4 text-emerald-700" />
                        <span>Leave Balances & Status</span>
                      </h4>
                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                        <div className="bg-slate-50 border border-slate-200/80 rounded-xl p-3 text-center">
                          <div className="text-[10px] font-semibold text-slate-500 uppercase">Casual Leave (CL)</div>
                          <div className="text-lg font-bold text-purple-900 mt-0.5">{ledger.clBal} Days</div>
                        </div>
                        <div className="bg-slate-50 border border-slate-200/80 rounded-xl p-3 text-center">
                          <div className="text-[10px] font-semibold text-slate-500 uppercase">Sick Leave (SL)</div>
                          <div className="text-lg font-bold text-indigo-900 mt-0.5">{ledger.slBal} Days</div>
                        </div>
                        <div className="bg-slate-50 border border-slate-200/80 rounded-xl p-3 text-center relative">
                          <div className="text-[10px] font-semibold text-slate-500 uppercase">Earned Leave (EL)</div>
                          <div className="text-lg font-bold text-emerald-800 mt-0.5">{ledger.elBal} Days</div>
                          <span
                            className={`absolute top-2 right-2 text-[9px] font-bold px-1.5 py-0.5 rounded-full border ${
                              ledger.eligibility === 'Eligible'
                                ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                                : 'bg-rose-50 text-rose-800 border-rose-200'
                            }`}
                          >
                            {ledger.eligibility}
                          </span>
                        </div>
                        <div className="bg-slate-50 border border-slate-200/80 rounded-xl p-3 text-center">
                          <div className="text-[10px] font-semibold text-slate-500 uppercase">Loss of Pay (LOP)</div>
                          <div className={`text-lg font-bold mt-0.5 ${lopDays > 0 ? 'text-rose-700' : 'text-slate-600'}`}>
                            {lopDays} Days
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Salary & Attendance Breakdown */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {/* 30-Day Salary & Net Take Home */}
                      <div className="bg-slate-50 border border-slate-200/80 rounded-xl p-4 space-y-2">
                        <div className="flex items-center justify-between gap-2">
                          <h4 className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
                            <DollarSign className="w-4 h-4 text-emerald-700" />
                            <span>Monthly Payroll & Net Take Home</span>
                          </h4>
                          <button
                            type="button"
                            onClick={() => setIsPayrollVisible(!isPayrollVisible)}
                            className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-slate-600 hover:text-slate-900 bg-white border border-slate-200 px-2 py-0.5 rounded-md hover:bg-slate-100 transition-colors shadow-2xs cursor-pointer"
                            title={isPayrollVisible ? "Hide Confidential Salary" : "Show Confidential Salary"}
                          >
                            {isPayrollVisible ? (
                              <>
                                <EyeOff className="w-3.5 h-3.5 text-slate-500" />
                                <span>Hide</span>
                              </>
                            ) : (
                              <>
                                <Eye className="w-3.5 h-3.5 text-emerald-700" />
                                <span>Show</span>
                              </>
                            )}
                          </button>
                        </div>
                        <div className="space-y-1.5 text-xs pt-1">
                          <div className="flex justify-between items-center">
                            <span className="text-slate-500">Gross Monthly CTC:</span>
                            <span className="font-semibold text-slate-800">
                              {isPayrollVisible ? `₹${monthlyGross.toLocaleString()}` : '₹ ••••••'}
                            </span>
                          </div>
                          <div className="flex justify-between items-center">
                            <span className="text-slate-500">1 Day Rate (30 Days Basis):</span>
                            <span className="font-mono text-slate-700">
                              {isPayrollVisible ? `₹${perDayRate.toLocaleString()}` : '₹ ••••••'}
                            </span>
                          </div>
                          {lopDays > 0 && (
                            <div className="flex justify-between items-center text-rose-700 font-semibold">
                              <span>LOP Deduction ({lopDays} day{lopDays > 1 ? 's' : ''}):</span>
                              <span>
                                {isPayrollVisible ? `- ₹${lopDeduction.toLocaleString()}` : '- ₹ ••••••'}
                              </span>
                            </div>
                          )}
                          <div className="flex justify-between items-center pt-2 border-t border-slate-200 font-bold text-sm text-emerald-900">
                            <span>Net Take Home Pay:</span>
                            <span className="bg-emerald-100/80 text-emerald-900 px-2 py-0.5 rounded border border-emerald-200">
                              {isPayrollVisible ? `₹${netTakeHome.toLocaleString()}` : '₹ ••••••'}
                            </span>
                          </div>
                        </div>
                      </div>

                      {/* Attendance Stats */}
                      <div className="bg-slate-50 border border-slate-200/80 rounded-xl p-4 space-y-2">
                        <h4 className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
                          <CalendarIcon className="w-4 h-4 text-purple-700" />
                          <span>{MONTHS[selMonth]} {selYear} Attendance</span>
                        </h4>
                        <div className="grid grid-cols-3 gap-2 text-center pt-2">
                          <div className="bg-white p-2 rounded-lg border border-slate-200/70">
                            <div className="text-base font-bold text-emerald-800">{record.present || 0}</div>
                            <div className="text-[10px] text-slate-500 uppercase font-semibold">Present</div>
                          </div>
                          <div className="bg-white p-2 rounded-lg border border-slate-200/70">
                            <div className="text-base font-bold text-indigo-800">
                              {(record.cl || 0) + (record.sl || 0)}
                            </div>
                            <div className="text-[10px] text-slate-500 uppercase font-semibold">Leave</div>
                          </div>
                          <div className="bg-white p-2 rounded-lg border border-slate-200/70">
                            <div className="text-base font-bold text-rose-700">{record.lop || 0}</div>
                            <div className="text-[10px] text-slate-500 uppercase font-semibold">LOP/Absent</div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </>
                );
              })()}
            </div>
          </div>
        ) : (
          <div className="flex-1 flex items-center justify-center p-6 text-slate-400 text-xs">
            Select an employee to view profile overview
          </div>
        )}
      </div>
    </div>
  );
};
