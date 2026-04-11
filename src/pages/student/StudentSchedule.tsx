/**
 * ============================================
 * STUDENT SCHEDULE VIEW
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
import { Calendar, Clock, User } from 'lucide-react';
import { getStudents, getCleaningSchedules } from '@/lib/services';
import { translateDay, translateSession, getCurrentDayOfWeek } from '@/utils/helpers';
import type { Student, CleaningSchedule } from '@/types';

export function StudentSchedule() {
  const [students, setStudents] = useState<Student[]>([]);
  const [selectedStudentId, setSelectedStudentId] = useState<string>('');
  const [allSchedules, setAllSchedules] = useState<CleaningSchedule[]>([]);
  const [mySchedules, setMySchedules] = useState<CleaningSchedule[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [currentDay, setCurrentDay] = useState<string>('');

  useEffect(() => {
    setCurrentDay(getCurrentDayOfWeek());
    loadData();
  }, []);

  useEffect(() => {
    if (selectedStudentId) {
      loadMySchedules(selectedStudentId);
    }
  }, [selectedStudentId, allSchedules]);

  async function loadData() {
    try {
      setIsLoading(true);
      const [studentsData, schedulesData] = await Promise.all([
        getStudents(),
        getCleaningSchedules(),
      ]);
      setStudents(studentsData);
      setAllSchedules(schedulesData);
      if (studentsData.length > 0) {
        setSelectedStudentId(studentsData[0].id);
      }
    } catch (error) {
      console.error('Error loading data:', error);
    } finally {
      setIsLoading(false);
    }
  }

  async function loadMySchedules(studentId: string) {
    const schedules = allSchedules.filter(s => s.student_id === studentId);
    setMySchedules(schedules);
  }

  const selectedStudent = students.find(s => s.id === selectedStudentId);

  // Group all schedules by day
  const schedulesByDay = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'other'].map(day => ({
    day,
    schedules: allSchedules.filter(s => s.day === day),
  }));

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="w-8 h-8 border-4 border-purple-500/30 border-t-purple-500 rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white">
            Lịch trực nhật
          </h2>
          <p className="text-gray-500 dark:text-gray-400">
            Xem lịch trực nhật của lớp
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

      {/* My Schedule Highlight */}
      {selectedStudent && mySchedules.length > 0 && (
        <Card className="bg-gradient-to-r from-purple-500 to-pink-500 text-white">
          <CardHeader>
            <CardTitle className="text-white flex items-center">
              <User className="h-5 w-5 mr-2" />
              Lịch trực của {selectedStudent.name}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              {mySchedules.map(schedule => (
                <div 
                  key={schedule.id} 
                  className={`flex items-center space-x-2 p-2 rounded-lg ${
                    schedule.day === currentDay 
                      ? 'bg-white/30 font-bold' 
                      : 'bg-white/10'
                  }`}
                >
                  <Clock className="h-4 w-4" />
                  <Badge variant="secondary" className="bg-white/20 text-white">
                    {translateDay(schedule.day)}
                  </Badge>
                  <Badge variant="secondary" className="bg-white/20 text-white">
                    {translateSession(schedule.session)}
                  </Badge>
                  {schedule.day === currentDay && (
                    <span className="text-sm">(Hôm nay)</span>
                  )}
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Full Schedule Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        {schedulesByDay.map(({ day, schedules: daySchedules }) => (
          <Card 
            key={day} 
            className={day === currentDay ? 'ring-2 ring-purple-500' : ''}
          >
            <CardHeader>
              <CardTitle className="text-lg flex items-center justify-between">
                <span className="flex items-center">
                  <Calendar className="h-5 w-5 mr-2" />
                  {translateDay(day)}
                </span>
                {day === currentDay && (
                  <Badge className="bg-purple-500">Hôm nay</Badge>
                )}
              </CardTitle>
            </CardHeader>
            <CardContent>
              {daySchedules.length === 0 ? (
                <p className="text-gray-400 text-center py-4">Chưa có lịch trực</p>
              ) : (
                <div className="space-y-2">
                  {daySchedules.map(schedule => (
                    <div
                      key={schedule.id}
                      className={`flex items-center justify-between p-3 rounded-lg ${
                        schedule.student_id === selectedStudentId
                          ? 'bg-purple-100 dark:bg-purple-900/30 border border-purple-200 dark:border-purple-700'
                          : 'bg-gray-50 dark:bg-gray-800'
                      }`}
                    >
                      <div className="flex items-center space-x-2">
                        <Badge variant="outline">
                          {translateSession(schedule.session)}
                        </Badge>
                        <span className={`font-medium ${
                          schedule.student_id === selectedStudentId 
                            ? 'text-purple-700 dark:text-purple-300' 
                            : ''
                        }`}>
                          {schedule.student?.name}
                        </span>
                      </div>
                      {schedule.student_id === selectedStudentId && (
                        <Badge className="bg-purple-500 text-white text-xs">
                          Bạn
                        </Badge>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Legend */}
      <div className="flex flex-wrap items-center justify-center gap-4 text-sm text-gray-500">
        <div className="flex items-center space-x-2">
          <div className="w-4 h-4 bg-purple-100 dark:bg-purple-900/30 border border-purple-200 rounded" />
          <span>Lịch trực của bạn</span>
        </div>
        <div className="flex items-center space-x-2">
          <div className="w-4 h-4 bg-gray-50 dark:bg-gray-800 border border-gray-200 rounded" />
          <span>Lịch trực khác</span>
        </div>
        <div className="flex items-center space-x-2">
          <div className="w-4 h-4 bg-purple-500 rounded" />
          <span>Hôm nay</span>
        </div>
      </div>
    </div>
  );
}
