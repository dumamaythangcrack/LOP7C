/**
 * ============================================
 * HELPER UTILITIES
 * ============================================
 */

import type { ViolationSeverity, Student, Violation } from '@/types';

// ============================================
// DATE & TIME HELPERS
// ============================================

/**
 * Get current week number
 */
export function getCurrentWeek(): number {
  const now = new Date();
  const startOfYear = new Date(now.getFullYear(), 0, 1);
  const pastDays = (now.getTime() - startOfYear.getTime()) / 86400000;
  return Math.ceil((pastDays + startOfYear.getDay() + 1) / 7);
}

/**
 * Get current year
 */
export function getCurrentYear(): number {
  return new Date().getFullYear();
}

/**
 * Get current month
 */
export function getCurrentMonth(): number {
  return new Date().getMonth() + 1;
}

/**
 * Get current day of week (Mon-Fri)
 */
export function getCurrentDayOfWeek(): 'Mon' | 'Tue' | 'Wed' | 'Thu' | 'Fri' | 'other' {
  const days: ('Mon' | 'Tue' | 'Wed' | 'Thu' | 'Fri' | 'other')[] = ['other', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'other'];
  return days[new Date().getDay()] || 'other';
}

/**
 * Format date to Vietnamese format
 */
export function formatDate(date: string | Date): string {
  const d = new Date(date);
  return d.toLocaleDateString('vi-VN', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  });
}

/**
 * Format datetime to Vietnamese format
 */
export function formatDateTime(date: string | Date): string {
  const d = new Date(date);
  return d.toLocaleDateString('vi-VN', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

// ============================================
// DAY TRANSLATION
// ============================================

const dayTranslations: Record<string, string> = {
  'Mon': 'Thứ 2',
  'Tue': 'Thứ 3',
  'Wed': 'Thứ 4',
  'Thu': 'Thứ 5',
  'Fri': 'Thứ 6',
  'in_week': 'Trong tuần',
  'other': 'Khác',
};

export function translateDay(day: string): string {
  return dayTranslations[day] || day;
}

// ============================================
// SESSION TRANSLATION
// ============================================

const sessionTranslations: Record<string, string> = {
  'morning': 'Sáng',
  'afternoon': 'Chiều',
  'other': 'Khác',
};

export function translateSession(session: string): string {
  return sessionTranslations[session] || session;
}

// ============================================
// SEVERITY TRANSLATION & COLORS
// ============================================

const severityTranslations: Record<ViolationSeverity, string> = {
  'light': 'Nhẹ',
  'medium': 'Trung bình',
  'heavy': 'Nặng',
};

export function translateSeverity(severity: ViolationSeverity): string {
  return severityTranslations[severity];
}

const severityColors: Record<ViolationSeverity, string> = {
  'light': 'bg-yellow-100 text-yellow-800 border-yellow-200',
  'medium': 'bg-orange-100 text-orange-800 border-orange-200',
  'heavy': 'bg-red-100 text-red-800 border-red-200',
};

export function getSeverityColor(severity: ViolationSeverity): string {
  return severityColors[severity];
}

const severityBadgeColors: Record<ViolationSeverity, string> = {
  'light': 'bg-yellow-500',
  'medium': 'bg-orange-500',
  'heavy': 'bg-red-500',
};

export function getSeverityBadgeColor(severity: ViolationSeverity): string {
  return severityBadgeColors[severity];
}

// ============================================
// CONDUCT SCORE CALCULATION
// ============================================

/**
 * Calculate conduct score from violations
 * Base: 10 points
 * Light: -0.5, Medium: -1, Heavy: -2
 */
export function calculateConductScore(violations: { severity: ViolationSeverity }[]): number {
  let deductions = 0;
  violations.forEach(v => {
    switch (v.severity) {
      case 'light': deductions += 0.5; break;
      case 'medium': deductions += 1; break;
      case 'heavy': deductions += 2; break;
    }
  });
  return Math.max(0, 10 - deductions);
}

/**
 * Get conduct grade from score
 */
export function getConductGrade(score: number): { grade: string; color: string } {
  if (score >= 9) return { grade: 'Tốt', color: 'text-green-600' };
  if (score >= 7) return { grade: 'Khá', color: 'text-blue-600' };
  if (score >= 5) return { grade: 'Trung bình', color: 'text-yellow-600' };
  return { grade: 'Yếu', color: 'text-red-600' };
}

// ============================================
// AI COMMENT GENERATION
// ============================================

/**
 * Generate AI comment for student based on violations
 */
export function generateAIComment(
  student: Student, 
  violations: Violation[], 
  rank: number, 
  totalStudents: number
): { comment: string; suggestions: string[] } {
  const violationCount = violations.length;
  const thisWeekViolations = violations.filter(v => {
    const vDate = new Date(v.created_at);
    const now = new Date();
    const weekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
    return vDate >= weekAgo;
  });
  
  let comment = '';
  let suggestions: string[] = [];
  
  if (violationCount === 0) {
    comment = `Chúc mừng ${student.name}! Bạn là học sinh gương mẫu của lớp với thành tích không vi phạm. Hãy tiếp tục phát huy nhé!`;
    suggestions = [
      'Tiếp tục giữ vững phong độ',
      'Làm gương cho các bạn khác',
      'Tham gia các hoạt động ngoại khóa'
    ];
  } else if (violationCount <= 2) {
    comment = `${student.name} có ít vi phạm, đây là kết quả tốt. Tuy nhiên, hãy chú ý hơn để không tái phạm nhé!`;
    suggestions = [
      'Chú ý nghe giảng trong giờ học',
      'Tuân thủ nội quy lớp',
      'Tích cực tham gia hoạt động chung'
    ];
  } else if (violationCount <= 5) {
    comment = `${student.name} cần cải thiện hành vi của mình. Số lỗi vi phạm đang ở mức trung bình. Hãy cố gắng hơn nhé!`;
    suggestions = [
      'Xem lại các quy định của lớp',
      'Hạn chế nói chuyện trong giờ học',
      'Đi học đúng giờ',
      'Hoàn thành bài tập đầy đủ'
    ];
  } else {
    comment = `${student.name} cần nghiêm túc xem xét lại hành vi của mình. Số lỗi vi phạm đang khá cao. Hãy thay đổi ngay từ hôm nay!`;
    suggestions = [
      'Nghiêm túc tuân thủ nội quy',
      'Xin lỗi thầy cô nếu cần',
      'Lập kế hoạch cải thiện bản thân',
      'Nhờ bạn bè nhắc nhở khi sai'
    ];
  }
  
  // Add ranking context
  if (rank <= 3 && totalStudents > 5) {
    comment += ` Bạn đang nằm trong top ${rank} học sinh ngoan nhất lớp!`;
  }
  
  if (thisWeekViolations.length > 0) {
    comment += ` Tuần này bạn có ${thisWeekViolations.length} lỗi, hãy cố gắng khắc phục.`;
  }
  
  return { comment, suggestions };
}

// ============================================
// BADGE GENERATION
// ============================================

export type BadgeType = 'good_student' | 'excellent_student' | 'most_improved';

export interface Badge {
  type: BadgeType;
  name: string;
  icon: string;
  color: string;
  description: string;
}

export function generateBadges(
  violationCount: number, 
  rank: number, 
  totalStudents: number
): Badge[] {
  const badges: Badge[] = [];
  
  if (violationCount === 0) {
    badges.push({
      type: 'excellent_student',
      name: 'Học sinh xuất sắc',
      icon: '🏆',
      color: 'bg-yellow-100 text-yellow-800',
      description: 'Không có lỗi vi phạm'
    });
  }
  
  if (violationCount <= 2 && rank <= Math.ceil(totalStudents / 3)) {
    badges.push({
      type: 'good_student',
      name: 'Học sinh ngoan',
      icon: '⭐',
      color: 'bg-blue-100 text-blue-800',
      description: 'Top 1/3 học sinh ít vi phạm nhất'
    });
  }
  
  return badges;
}

// ============================================
// EXCEL IMPORT/EXPORT HELPERS
// ============================================

/**
 * Parse Excel file to student data
 */
export function parseExcelToStudents(data: any[]): { name: string }[] {
  return data
    .filter(row => row['Họ tên'] || row['Name'] || row['name'])
    .map(row => ({
      name: row['Họ tên'] || row['Name'] || row['name'] || '',
    }))
    .filter(s => s.name.trim() !== '');
}

// ============================================
// VALIDATION HELPERS
// ============================================

/**
 * Validate student name
 */
export function validateStudentName(name: string): { valid: boolean; error?: string } {
  if (!name || name.trim() === '') {
    return { valid: false, error: 'Tên học sinh không được để trống' };
  }
  if (name.trim().length < 2) {
    return { valid: false, error: 'Tên học sinh phải có ít nhất 2 ký tự' };
  }
  return { valid: true };
}

/**
 * Validate violation form
 */
export function validateViolationForm(data: {
  student_id: string;
  content: string;
  week: number;
}): { valid: boolean; error?: string } {
  if (!data.student_id) {
    return { valid: false, error: 'Vui lòng chọn học sinh' };
  }
  if (!data.content || data.content.trim() === '') {
    return { valid: false, error: 'Nội dung lỗi không được để trống' };
  }
  if (data.week < 1 || data.week > 52) {
    return { valid: false, error: 'Tuần phải từ 1 đến 52' };
  }
  return { valid: true };
}

// ============================================
// CLEANING SCHEDULE SUGGESTION
// ============================================

/**
 * Suggest cleaning schedule based on violations
 * Students with fewer violations get priority for easier slots
 */
export function suggestCleaningSchedule(
  students: Student[],
  violations: { student_id: string; severity: ViolationSeverity }[]
): { day: string; session: string; student_id: string }[] {
  // Count violations per student
  const violationCount: Record<string, number> = {};
  students.forEach(s => violationCount[s.id] = 0);
  violations.forEach(v => {
    violationCount[v.student_id] = (violationCount[v.student_id] || 0) + 1;
  });
  
  // Sort students by violation count (ascending)
  const sortedStudents = [...students].sort((a, b) => 
    (violationCount[a.id] || 0) - (violationCount[b.id] || 0)
  );
  
  const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'];
  const sessions = ['morning', 'afternoon'];
  const suggestions: { day: string; session: string; student_id: string }[] = [];
  
  let studentIndex = 0;
  days.forEach(day => {
    sessions.forEach(session => {
      if (studentIndex < sortedStudents.length) {
        suggestions.push({
          day,
          session,
          student_id: sortedStudents[studentIndex].id
        });
        studentIndex++;
      }
    });
  });
  
  return suggestions;
}
