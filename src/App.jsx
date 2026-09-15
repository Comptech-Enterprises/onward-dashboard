import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from '@/context/AuthContext';
import { Toaster } from '@/components/ui/sonner';
import AppLayout from '@/components/layout/AppLayout';
import LoginPage from '@/pages/LoginPage';
import DashboardPage from '@/pages/DashboardPage';
import TasksPage from '@/pages/TasksPage';
import UsersPage from '@/pages/UsersPage';
import IssuesPage from '@/pages/IssuesPage';
import VisitorsPage from '@/pages/VisitorsPage';
import AlertsPage from '@/pages/AlertsPage';
import SummaryPage from '@/pages/SummaryPage';
import ErrorLogsPage from '@/pages/ErrorLogsPage';
import TeamTreePage from '@/pages/TeamTreePage';

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/login" element={<LoginPage />} />
          <Route path="/" element={<AppLayout />}>
            <Route index element={<DashboardPage />} />
            <Route path="tasks" element={<TasksPage />} />
            <Route path="users" element={<UsersPage />} />
            <Route path="issues" element={<IssuesPage />} />
            <Route path="visitors" element={<VisitorsPage />} />
            <Route path="alerts" element={<AlertsPage />} />
            <Route path="summary" element={<SummaryPage />} />
            <Route path="error-logs" element={<ErrorLogsPage />} />
            <Route path="team" element={<TeamTreePage />} />
          </Route>
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
      <Toaster position="top-right" />
    </AuthProvider>
  );
}
