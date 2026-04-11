/**
 * ============================================
 * MAIN APP COMPONENT
 * ============================================
 * 
 * This is the entry point of the Class Management System
 * It handles routing between different modes and views
 */

import { useApp } from '@/contexts/AppContext';
import { ThemeProvider } from '@/contexts/ThemeContext';
import { AppProvider } from '@/contexts/AppContext';
import { Toaster } from '@/components/ui/sonner';

// Pages
import { LandingPage } from '@/pages/LandingPage';
import { AdminLoginPage } from '@/pages/admin/AdminLoginPage';
import { AdminLayout } from '@/pages/admin/AdminLayout';
import { Dashboard } from '@/pages/admin/Dashboard';
import { StudentManagement } from '@/pages/admin/StudentManagement';
import { ViolationManagement } from '@/pages/admin/ViolationManagement';
import { CleaningScheduleManagement } from '@/pages/admin/CleaningSchedule';
import { AdminSettings } from '@/pages/admin/AdminSettings';
import { StudentLayout } from '@/pages/student/StudentLayout';
import { StudentViolations } from '@/pages/student/StudentViolations';
import { StudentSchedule } from '@/pages/student/StudentSchedule';
import { StudentRanking } from '@/pages/student/StudentRanking';
import { StudentProfile } from '@/pages/student/StudentProfile';

import './App.css';

/**
 * Main App Content - Handles routing based on app state
 */
function AppContent() {
  const { mode, isAdminLoggedIn, currentAdminView, currentStudentView } = useApp();

  // Landing Page
  if (mode === 'landing') {
    return <LandingPage />;
  }

  // Admin Mode
  if (mode === 'admin') {
    // Show login if not authenticated
    if (!isAdminLoggedIn) {
      return <AdminLoginPage />;
    }

    // Show admin dashboard with selected view
    return (
      <AdminLayout>
        {currentAdminView === 'dashboard' && <Dashboard />}
        {currentAdminView === 'students' && <StudentManagement />}
        {currentAdminView === 'violations' && <ViolationManagement />}
        {currentAdminView === 'schedule' && <CleaningScheduleManagement />}
        {currentAdminView === 'settings' && <AdminSettings />}
      </AdminLayout>
    );
  }

  // Student Mode
  if (mode === 'student') {
    return (
      <StudentLayout>
        {currentStudentView === 'my-violations' && <StudentViolations />}
        {currentStudentView === 'schedule' && <StudentSchedule />}
        {currentStudentView === 'ranking' && <StudentRanking />}
        {currentStudentView === 'profile' && <StudentProfile />}
      </StudentLayout>
    );
  }

  // Fallback to landing
  return <LandingPage />;
}

/**
 * Root App Component with Providers
 */
function App() {
  return (
    <ThemeProvider>
      <AppProvider>
        <AppContent />
        <Toaster position="top-right" />
      </AppProvider>
    </ThemeProvider>
  );
}

export default App;
