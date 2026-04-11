/**
 * ============================================
 * DATABASE SERVICES
 * ============================================
 * 
 * All database operations are centralized here
 */

import { supabase } from './supabase';
import type { 
  Student, 
  StudentFormData, 
  Violation, 
  ViolationFormData,
  CleaningSchedule,
  CleaningScheduleFormData,
} from '@/types';

// ============================================
// STUDENT SERVICES
// ============================================

/**
 * Get all students
 */
export async function getStudents(): Promise<Student[]> {
  const { data, error } = await supabase
    .from('students')
    .select('*')
    .order('name');
  
  if (error) throw error;
  return (data as Student[]) || [];
}

/**
 * Get student by ID
 */
export async function getStudentById(id: string): Promise<Student | null> {
  const { data, error } = await supabase
    .from('students')
    .select('*')
    .eq('id', id)
    .single();
  
  if (error) return null;
  return data as Student;
}

/**
 * Create new student
 */
export async function createStudent(student: StudentFormData): Promise<Student> {
  const insertData = {
    name: student.name,
    avatar_url: student.avatar_url || null,
  };
  
  const { data, error } = await supabase
    .from('students')
    .insert(insertData)
    .select()
    .single();
  
  if (error) throw error;
  if (!data) throw new Error('Failed to create student');
  return data as Student;
}

/**
 * Update student
 */
export async function updateStudent(id: string, student: Partial<StudentFormData>): Promise<Student> {
  const updateData: Record<string, unknown> = {};
  if (student.name !== undefined) updateData.name = student.name;
  if (student.avatar_url !== undefined) updateData.avatar_url = student.avatar_url;
  
  const { data, error } = await supabase
    .from('students')
    .update(updateData)
    .eq('id', id)
    .select()
    .single();
  
  if (error) throw error;
  if (!data) throw new Error('Failed to update student');
  return data as Student;
}

/**
 * Delete student
 */
export async function deleteStudent(id: string): Promise<void> {
  const { error } = await supabase
    .from('students')
    .delete()
    .eq('id', id);
  
  if (error) throw error;
}

/**
 * Upload student avatar
 */
export async function uploadAvatar(file: File, studentId: string): Promise<string> {
  const fileExt = file.name.split('.').pop();
  const fileName = `${studentId}-${Date.now()}.${fileExt}`;
  
  const { error: uploadError } = await supabase.storage
    .from('avatars')
    .upload(fileName, file);
  
  if (uploadError) throw uploadError;
  
  const { data: { publicUrl } } = supabase.storage
    .from('avatars')
    .getPublicUrl(fileName);
  
  return publicUrl;
}

// ============================================
// VIOLATION SERVICES
// ============================================

/**
 * Get all violations with student info
 */
export async function getViolations(): Promise<Violation[]> {
  const { data, error } = await supabase
    .from('violations')
    .select(`
      *,
      student:students(*)
    `)
    .order('created_at', { ascending: false });
  
  if (error) throw error;
  return (data as Violation[]) || [];
}

/**
 * Get violations by student ID
 */
export async function getViolationsByStudent(studentId: string): Promise<Violation[]> {
  const { data, error } = await supabase
    .from('violations')
    .select(`
      *,
      student:students(*)
    `)
    .eq('student_id', studentId)
    .order('created_at', { ascending: false });
  
  if (error) throw error;
  return (data as Violation[]) || [];
}

/**
 * Get violations by week
 */
export async function getViolationsByWeek(week: number): Promise<Violation[]> {
  const { data, error } = await supabase
    .from('violations')
    .select(`
      *,
      student:students(*)
    `)
    .eq('week', week)
    .order('created_at', { ascending: false });
  
  if (error) throw error;
  return (data as Violation[]) || [];
}

/**
 * Create new violation
 */
export async function createViolation(violation: ViolationFormData): Promise<Violation> {
  const insertData = {
    student_id: violation.student_id,
    week: violation.week,
    day: violation.day,
    type: violation.type,
    content: violation.content,
    severity: violation.severity,
  };
  
  const { data, error } = await supabase
    .from('violations')
    .insert(insertData)
    .select(`
      *,
      student:students(*)
    `)
    .single();
  
  if (error) throw error;
  if (!data) throw new Error('Failed to create violation');
  return data as Violation;
}

/**
 * Create multiple violations at once
 */
export async function createMultipleViolations(violations: ViolationFormData[]): Promise<Violation[]> {
  const insertData = violations.map(v => ({
    student_id: v.student_id,
    week: v.week,
    day: v.day,
    type: v.type,
    content: v.content,
    severity: v.severity,
  }));
  
  const { data, error } = await supabase
    .from('violations')
    .insert(insertData)
    .select(`
      *,
      student:students(*)
    `);
  
  if (error) throw error;
  return (data as Violation[]) || [];
}

/**
 * Update violation
 */
export async function updateViolation(id: string, violation: Partial<ViolationFormData>): Promise<Violation> {
  const updateData: Record<string, unknown> = {};
  if (violation.student_id !== undefined) updateData.student_id = violation.student_id;
  if (violation.week !== undefined) updateData.week = violation.week;
  if (violation.day !== undefined) updateData.day = violation.day;
  if (violation.type !== undefined) updateData.type = violation.type;
  if (violation.content !== undefined) updateData.content = violation.content;
  if (violation.severity !== undefined) updateData.severity = violation.severity;
  
  const { data, error } = await supabase
    .from('violations')
    .update(updateData)
    .eq('id', id)
    .select(`
      *,
      student:students(*)
    `)
    .single();
  
  if (error) throw error;
  if (!data) throw new Error('Failed to update violation');
  return data as Violation;
}

/**
 * Delete violation
 */
export async function deleteViolation(id: string): Promise<void> {
  const { error } = await supabase
    .from('violations')
    .delete()
    .eq('id', id);
  
  if (error) throw error;
}

/**
 * Get violation statistics
 */
export async function getViolationStats() {
  const currentYear = new Date().getFullYear();
  const currentMonth = new Date().getMonth() + 1;
  
  // Get current week number
  const now = new Date();
  const startOfYear = new Date(now.getFullYear(), 0, 1);
  const pastDays = (now.getTime() - startOfYear.getTime()) / 86400000;
  const currentWeek = Math.ceil((pastDays + startOfYear.getDay() + 1) / 7);
  
  // Get all violations
  const { data: violations, error } = await supabase
    .from('violations')
    .select(`
      *,
      student:students(*)
    `);
  
  if (error) throw error;
  
  const allViolations = violations || [];
  
  // Calculate stats
  const thisWeekViolations = allViolations.filter((v: Record<string, unknown>) => v.week === currentWeek);
  const thisMonthViolations = allViolations.filter((v: Record<string, unknown>) => {
    const vDate = new Date(v.created_at as string);
    return vDate.getMonth() + 1 === currentMonth && vDate.getFullYear() === currentYear;
  });
  const thisYearViolations = allViolations.filter((v: Record<string, unknown>) => {
    const vDate = new Date(v.created_at as string);
    return vDate.getFullYear() === currentYear;
  });
  
  // Count by severity
  const severityCount = {
    light: allViolations.filter((v: Record<string, unknown>) => v.severity === 'light').length,
    medium: allViolations.filter((v: Record<string, unknown>) => v.severity === 'medium').length,
    heavy: allViolations.filter((v: Record<string, unknown>) => v.severity === 'heavy').length,
  };
  
  // Count by week
  const weekCount: Record<number, number> = {};
  allViolations.forEach((v: Record<string, unknown>) => {
    const week = v.week as number;
    weekCount[week] = (weekCount[week] || 0) + 1;
  });
  
  return {
    totalThisWeek: thisWeekViolations.length,
    totalThisMonth: thisMonthViolations.length,
    totalThisYear: thisYearViolations.length,
    severityCount,
    weekCount,
    allViolations
  };
}

// ============================================
// CLEANING SCHEDULE SERVICES
// ============================================

/**
 * Get all cleaning schedules with student info
 */
export async function getCleaningSchedules(): Promise<CleaningSchedule[]> {
  const { data, error } = await supabase
    .from('cleaning_schedule')
    .select(`
      *,
      student:students(*)
    `)
    .order('day')
    .order('session');
  
  if (error) throw error;
  return (data as CleaningSchedule[]) || [];
}

/**
 * Get schedule by day
 */
export async function getScheduleByDay(day: string): Promise<CleaningSchedule[]> {
  const { data, error } = await supabase
    .from('cleaning_schedule')
    .select(`
      *,
      student:students(*)
    `)
    .eq('day', day)
    .order('session');
  
  if (error) throw error;
  return (data as CleaningSchedule[]) || [];
}

/**
 * Get schedule by student
 */
export async function getScheduleByStudent(studentId: string): Promise<CleaningSchedule[]> {
  const { data, error } = await supabase
    .from('cleaning_schedule')
    .select(`
      *,
      student:students(*)
    `)
    .eq('student_id', studentId)
    .order('day');
  
  if (error) throw error;
  return (data as CleaningSchedule[]) || [];
}

/**
 * Create cleaning schedule
 */
export async function createCleaningSchedule(schedule: CleaningScheduleFormData): Promise<CleaningSchedule> {
  const insertData = {
    day: schedule.day,
    session: schedule.session,
    student_id: schedule.student_id,
  };
  
  const { data, error } = await supabase
    .from('cleaning_schedule')
    .insert(insertData)
    .select(`
      *,
      student:students(*)
    `)
    .single();
  
  if (error) throw error;
  if (!data) throw new Error('Failed to create schedule');
  return data as CleaningSchedule;
}

/**
 * Update cleaning schedule
 */
export async function updateCleaningSchedule(id: string, schedule: Partial<CleaningScheduleFormData>): Promise<CleaningSchedule> {
  const updateData: Record<string, unknown> = {};
  if (schedule.day !== undefined) updateData.day = schedule.day;
  if (schedule.session !== undefined) updateData.session = schedule.session;
  if (schedule.student_id !== undefined) updateData.student_id = schedule.student_id;
  
  const { data, error } = await supabase
    .from('cleaning_schedule')
    .update(updateData)
    .eq('id', id)
    .select(`
      *,
      student:students(*)
    `)
    .single();
  
  if (error) throw error;
  if (!data) throw new Error('Failed to update schedule');
  return data as CleaningSchedule;
}

/**
 * Delete cleaning schedule
 */
export async function deleteCleaningSchedule(id: string): Promise<void> {
  const { error } = await supabase
    .from('cleaning_schedule')
    .delete()
    .eq('id', id);
  
  if (error) throw error;
}

// ============================================
// RESET SERVICES
// ============================================

/**
 * Reset school year - delete all violations and schedules but keep students
 */
export async function resetSchoolYear(): Promise<{ success: boolean; message: string }> {
  try {
    // Delete all violations
    const { error: violationError } = await supabase
      .from('violations')
      .delete()
      .neq('id', '00000000-0000-0000-0000-000000000000');
    
    if (violationError) throw violationError;
    
    // Delete all cleaning schedules
    const { error: scheduleError } = await supabase
      .from('cleaning_schedule')
      .delete()
      .neq('id', '00000000-0000-0000-0000-000000000000');
    
    if (scheduleError) throw scheduleError;
    
    return { 
      success: true, 
      message: 'Đã reset năm học thành công! Dữ liệu học sinh được giữ lại.' 
    };
  } catch (error) {
    return { 
      success: false, 
      message: `Lỗi khi reset: ${error instanceof Error ? error.message : 'Unknown error'}` 
    };
  }
}

// ============================================
// RANKING SERVICES
// ============================================

/**
 * Get student rankings by violations (ascending - fewer violations = better rank)
 */
export async function getStudentRankings(): Promise<{ student: Student; violationCount: number }[]> {
  const { data: students, error: studentError } = await supabase
    .from('students')
    .select('*');
  
  if (studentError) throw studentError;
  
  const { data: violations, error: violationError } = await supabase
    .from('violations')
    .select('*');
  
  if (violationError) throw violationError;
  
  const allStudents = (students as Student[]) || [];
  const allViolations = violations || [];
  
  // Count violations for each student
  const rankings = allStudents.map(student => {
    const violationCount = allViolations.filter((v: Record<string, unknown>) => v.student_id === student.id).length;
    return { student, violationCount };
  });
  
  // Sort by violation count (ascending)
  rankings.sort((a, b) => a.violationCount - b.violationCount);
  
  return rankings;
}

/**
 * Get conduct score for a student (10 - deductions)
 */
export async function getConductScore(studentId: string): Promise<number> {
  const { data: violations, error } = await supabase
    .from('violations')
    .select('severity')
    .eq('student_id', studentId);
  
  if (error) throw error;
  
  const allViolations = violations || [];
  
  // Calculate deductions
  let deductions = 0;
  allViolations.forEach((v: Record<string, unknown>) => {
    switch (v.severity) {
      case 'light': deductions += 0.5; break;
      case 'medium': deductions += 1; break;
      case 'heavy': deductions += 2; break;
    }
  });
  
  // Score from 10, minimum 0
  return Math.max(0, 10 - deductions);
}
