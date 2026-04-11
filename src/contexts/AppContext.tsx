/**
 * ============================================
 * APP CONTEXT - Global State Management
 * ============================================
 */

import React, { createContext, useContext, useState, useCallback } from 'react';
import type { UserMode, AdminView, StudentView } from '@/types';

interface AppContextType {
  // Mode
  mode: UserMode;
  setMode: (mode: UserMode) => void;
  
  // Admin
  isAdminLoggedIn: boolean;
  setIsAdminLoggedIn: (value: boolean) => void;
  currentAdminView: AdminView;
  setCurrentAdminView: (view: AdminView) => void;
  
  // Student
  currentStudentView: StudentView;
  setCurrentStudentView: (view: StudentView) => void;
  selectedStudentId: string | null;
  setSelectedStudentId: (id: string | null) => void;
  
  // Navigation
  goToLanding: () => void;
  goToAdmin: () => void;
  goToStudent: () => void;
  logoutAdmin: () => void;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export function AppProvider({ children }: { children: React.ReactNode }) {
  // Mode state
  const [mode, setMode] = useState<UserMode>('landing');
  
  // Admin state
  const [isAdminLoggedIn, setIsAdminLoggedIn] = useState(false);
  const [currentAdminView, setCurrentAdminView] = useState<AdminView>('dashboard');
  
  // Student state
  const [currentStudentView, setCurrentStudentView] = useState<StudentView>('my-violations');
  const [selectedStudentId, setSelectedStudentId] = useState<string | null>(null);

  // Navigation handlers
  const goToLanding = useCallback(() => {
    setMode('landing');
  }, []);

  const goToAdmin = useCallback(() => {
    setMode('admin');
    setCurrentAdminView('dashboard');
  }, []);

  const goToStudent = useCallback(() => {
    setMode('student');
    setCurrentStudentView('my-violations');
  }, []);

  const logoutAdmin = useCallback(() => {
    setIsAdminLoggedIn(false);
    setMode('landing');
  }, []);

  return (
    <AppContext.Provider
      value={{
        mode,
        setMode,
        isAdminLoggedIn,
        setIsAdminLoggedIn,
        currentAdminView,
        setCurrentAdminView,
        currentStudentView,
        setCurrentStudentView,
        selectedStudentId,
        setSelectedStudentId,
        goToLanding,
        goToAdmin,
        goToStudent,
        logoutAdmin,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const context = useContext(AppContext);
  if (context === undefined) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
}
