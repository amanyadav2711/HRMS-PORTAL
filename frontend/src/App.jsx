import { lazy, Suspense } from 'react';
import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { MotionConfig } from 'motion/react';
import { Toaster } from 'react-hot-toast';
import { ThemeProvider } from './context/ThemeProvider';
import { DashboardLayout } from './layouts/DashboardLayout';
import { ErrorBoundary, LoadingSpinner } from './components/common';
const Dashboard = lazy(() => import('./pages/DashboardPage'));
const Employees = lazy(() => import('./pages/EmployeesPage'));
const Attendance = lazy(() => import('./pages/AttendancePage'));
const MonthlyAttendance = lazy(() => import('./pages/MonthlyAttendancePage'));
const Payroll = lazy(() => import('./pages/PayrollPage'));
const ServiceStatus = lazy(() => import('./pages/ServiceStatusPage'));
const NotFound = lazy(() => import('./pages/NotFoundPage'));
export default function App() {
  return (
    <ErrorBoundary>
      <ThemeProvider>
        <MotionConfig reducedMotion="user">
          <BrowserRouter>
            <Suspense
              fallback={
                <div className="route-loading">
                  <LoadingSpinner label="Opening workspace…" />
                </div>
              }
            >
              <Routes>
                <Route element={<DashboardLayout />}>
                  <Route index element={<Dashboard />} />
                  <Route path="employees" element={<Employees />} />
                  <Route path="attendance" element={<Attendance />} />
                  <Route path="monthly-attendance" element={<MonthlyAttendance />} />
                  <Route path="payroll" element={<Payroll />} />
                  <Route path="payroll/generate" element={<Payroll />} />
                  <Route path="service-status" element={<ServiceStatus />} />
                  <Route path="*" element={<NotFound />} />
                </Route>
              </Routes>
            </Suspense>
          </BrowserRouter>
          <Toaster
            position="bottom-right"
            toastOptions={{
              duration: 4000,
              style: {
                background: 'var(--surface)',
                color: 'var(--text)',
                border: '1px solid var(--border)',
                fontSize: '14px',
              },
            }}
          />
        </MotionConfig>
      </ThemeProvider>
    </ErrorBoundary>
  );
}
