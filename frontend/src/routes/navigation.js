import {
  LayoutDashboard,
  UsersRound,
  CalendarCheck2,
  CalendarDays,
  Wallet,
} from 'lucide-react';
export const navigation = [
  { group: 'Overview', items: [{ path: '/', label: 'Dashboard', icon: LayoutDashboard }] },
  {
    group: 'Workforce',
    items: [
      { path: '/employees', label: 'Employees', icon: UsersRound },
      { path: '/attendance', label: 'Attendance', icon: CalendarCheck2 },
      { path: '/monthly-attendance', label: 'Monthly attendance', icon: CalendarDays },
    ],
  },
  { group: 'Finance', items: [{ path: '/payroll', label: 'Payroll', icon: Wallet }] },
];
