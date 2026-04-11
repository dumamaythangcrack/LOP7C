/**
 * ============================================
 * TYPES DEFINITIONS FOR CLASS MANAGEMENT SYSTEM
 * ============================================
 */

// ============================================
// STUDENT TYPES
// ============================================
export interface Student {
  id: string;
  name: string;
  avatar_url?: string;
  created_at: string;
}

export interface StudentFormData {
  name: string;
  avatar_url?: string;
}

// ============================================
// VIOLATION TYPES
// ============================================
export type ViolationSeverity = 'light' | 'medium' | 'heavy';
export type ViolationType = 'normal' | 'in_week';
export type DayOfWeek = 'Mon' | 'Tue' | 'Wed' | 'Thu' | 'Fri' | 'in_week';

export interface Violation {
  id: string;
  student_id: string;
  week: number;
  day: DayOfWeek;
  type: ViolationType;
  content: string;
  severity: ViolationSeverity;
  created_at: string;
  // Joined data
  student?: Student;
}

export interface ViolationFormData {
  student_id: string;
  week: number;
  day: DayOfWeek;
  type: ViolationType;
  content: string;
  severity: ViolationSeverity;
}

// ============================================
// CLEANING SCHEDULE TYPES
// ============================================
export type SessionType = 'morning' | 'afternoon' | 'other';
export type ScheduleDay = 'Mon' | 'Tue' | 'Wed' | 'Thu' | 'Fri' | 'other';

export interface CleaningSchedule {
  id: string;
  day: ScheduleDay;
  session: SessionType;
  student_id: string;
  created_at: string;
  // Joined data
  student?: Student;
}

export interface CleaningScheduleFormData {
  day: ScheduleDay;
  session: SessionType;
  student_id: string;
}

// ============================================
// DASHBOARD TYPES
// ============================================
export interface DashboardStats {
  totalViolationsThisWeek: number;
  totalViolationsThisMonth: number;
  totalViolationsThisYear: number;
  topViolators: StudentViolationCount[];
  topGoodStudents: StudentViolationCount[];
  violationsByWeek: WeekViolationCount[];
  violationsBySeverity: SeverityCount[];
}

export interface StudentViolationCount {
  student: Student;
  count: number;
}

export interface WeekViolationCount {
  week: number;
  count: number;
}

export interface SeverityCount {
  severity: ViolationSeverity;
  count: number;
}

// ============================================
// STUDENT PROFILE TYPES
// ============================================
export interface StudentProfile {
  student: Student;
  totalViolations: number;
  violationsThisWeek: number;
  violationsThisMonth: number;
  violationsThisYear: number;
  rankInClass: number;
  totalStudents: number;
  conductScore: number;
  comment: string;
  violations: Violation[];
  cleaningSchedules: CleaningSchedule[];
}

// ============================================
// APP STATE TYPES
// ============================================
export type UserMode = 'landing' | 'admin' | 'student';
export type AdminView = 'dashboard' | 'students' | 'violations' | 'schedule' | 'settings';
export type StudentView = 'my-violations' | 'schedule' | 'profile' | 'ranking';

export interface AppState {
  mode: UserMode;
  isAdminLoggedIn: boolean;
  currentAdminView: AdminView;
  currentStudentView: StudentView;
  selectedStudentId: string | null;
}

// ============================================
// FILTER TYPES
// ============================================
export interface ViolationFilter {
  studentId?: string;
  week?: number;
  month?: number;
  year?: number;
  severity?: ViolationSeverity;
}

// ============================================
// BADGE TYPES
// ============================================
export interface StudentBadge {
  id: string;
  student_id: string;
  badge_type: 'good_student' | 'excellent_student' | 'most_improved';
  awarded_at: string;
  description: string;
}

// ============================================
// AI COMMENT TYPES
// ============================================
export interface AIComment {
  studentId: string;
  comment: string;
  suggestions: string[];
  generatedAt: string;
}
