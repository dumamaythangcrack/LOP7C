/**
 * ============================================
 * STUDENT VIOLATIONS VIEW
 * ============================================
 */

import { useEffect, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { AlertTriangle, Calendar, TrendingDown, Award } from 'lucide-react';
import { getStudents, getViolationsByStudent } from '@/lib/services';
import { 
  getCurrentWeek, 
  translateDay, 
  translateSeverity, 
  getSeverityColor,
  calculateConductScore,
  getConductGrade
} from '@/utils/helpers';
import type { Student, Violation } from '@/types';

export function StudentViolations() {
  const [students, setStudents] = useState<Student[]>([]);
  const [selectedStudentId, setSelectedStudentId] = useState<string>('');
  const [violations, setViolations] = useState<Violation[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [stats, setStats] = useState({
    total: 0,
    thisWeek: 0,
    thisMonth: 0,
    thisYear: 0,
    conductScore: 10,
  });

  const currentWeek = getCurrentWeek();

  useEffect(() => {
    loadStudents();
  }, []);

  useEffect(() => {
    if (selectedStudentId) {
      loadViolations(selectedStudentId);
    }
  }, [selectedStudentId]);

  async function loadStudents() {
    try {
      const data = await getStudents();
      setStudents(data);
      if (data.length > 0) {
        setSelectedStudentId(data[0].id);
      }
    } catch (error) {
      console.error('Error loading students:', error);
    } finally {
      setIsLoading(false);
    }
  }

  async function loadViolations(studentId: string) {
    try {
      const data = await getViolationsByStudent(studentId);
      setViolations(data);
      
      // Calculate stats
      const now = new Date();
      const currentYear = now.getFullYear();
      const currentMonth = now.getMonth() + 1;
      
      const thisWeekViolations = data.filter(v => v.week === currentWeek);
      const thisMonthViolations = data.filter(v => {
        const vDate = new Date(v.created_at);
        return vDate.getMonth() + 1 === currentMonth && vDate.getFullYear() === currentYear;
      });
      const thisYearViolations = data.filter(v => {
        const vDate = new Date(v.created_at);
        return vDate.getFullYear() === currentYear;
      });
      
      const conductScore = calculateConductScore(data);
      
      setStats({
        total: data.length,
        thisWeek: thisWeekViolations.length,
        thisMonth: thisMonthViolations.length,
        thisYear: thisYearViolations.length,
        conductScore,
      });
    } catch (error) {
      console.error('Error loading violations:', error);
    }
  }

  const selectedStudent = students.find(s => s.id === selectedStudentId);
  const conductGrade = getConductGrade(stats.conductScore);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="w-8 h-8 border-4 border-purple-500/30 border-t-purple-500 rounded-full animate-spin" />
      </div>
    );
  }

  if (students.length === 0) {
    return (
      <div className="text-center py-12">
        <AlertTriangle className="h-12 w-12 text-gray-400 mx-auto mb-4" />
        <p className="text-gray-500">Chưa có học sinh nào trong hệ thống</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white">
            Tra cứu lỗi vi phạm
          </h2>
          <p className="text-gray-500 dark:text-gray-400">
            Xem thông tin lỗi vi phạm của học sinh
          </p>
        </div>
        <Select value={selectedStudentId} onValueChange={setSelectedStudentId}>
          <SelectTrigger className="w-full sm:w-64">
            <SelectValue placeholder="Chọn học sinh" />
          </SelectTrigger>
          <SelectContent>
            {students.map(s => (
              <SelectItem key={s.id} value={s.id}>{s.name}</SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {/* Stats Cards */}
      {selectedStudent && (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-gray-500">
                Tổng lỗi
              </CardTitle>
              <AlertTriangle className="h-4 w-4 text-red-500" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.total}</div>
              <p className="text-xs text-gray-500">Cả năm học</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-gray-500">
                Tuần này
              </CardTitle>
              <Calendar className="h-4 w-4 text-orange-500" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.thisWeek}</div>
              <p className="text-xs text-gray-500">Tuần {currentWeek}</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-gray-500">
                Tháng này
              </CardTitle>
              <TrendingDown className="h-4 w-4 text-yellow-500" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.thisMonth}</div>
              <p className="text-xs text-gray-500">Tháng {new Date().getMonth() + 1}</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-gray-500">
                Điểm hạnh kiểm
              </CardTitle>
              <Award className="h-4 w-4 text-green-500" />
            </CardHeader>
            <CardContent>
              <div className={`text-2xl font-bold ${conductGrade.color}`}>
                {stats.conductScore.toFixed(1)}
              </div>
              <p className={`text-xs ${conductGrade.color}`}>{conductGrade.grade}</p>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Violations List */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Chi tiết lỗi vi phạm</CardTitle>
        </CardHeader>
        <CardContent>
          {violations.length === 0 ? (
            <div className="text-center py-12">
              <Award className="h-12 w-12 text-green-500 mx-auto mb-4" />
              <p className="text-lg font-medium text-gray-900 dark:text-white">
                Chúc mừng {selectedStudent?.name}!
              </p>
              <p className="text-gray-500">
                Bạn chưa có lỗi vi phạm nào. Hãy tiếp tục phát huy!
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {violations.map((violation) => (
                <div
                  key={violation.id}
                  className="flex flex-col sm:flex-row sm:items-center justify-between p-4 bg-gray-50 dark:bg-gray-800 rounded-lg"
                >
                  <div className="flex-1">
                    <div className="flex items-center flex-wrap gap-2 mb-2">
                      <Badge className={getSeverityColor(violation.severity)}>
                        {translateSeverity(violation.severity)}
                      </Badge>
                      <span className="text-sm text-gray-500">
                        Tuần {violation.week} - {translateDay(violation.day)}
                      </span>
                    </div>
                    <p className="text-gray-700 dark:text-gray-300">
                      {violation.content}
                    </p>
                    <p className="text-xs text-gray-400 mt-1">
                      {new Date(violation.created_at).toLocaleDateString('vi-VN')}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
