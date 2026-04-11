/**
 * ============================================
 * STUDENT PROFILE VIEW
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
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { 
  Award, 
  Star, 
  TrendingUp, 
  Sparkles, 
  Lightbulb,
  Calendar,
  AlertTriangle,
  Trophy
} from 'lucide-react';
import { getStudents, getViolationsByStudent, getScheduleByStudent } from '@/lib/services';
import { getStudentRankings } from '@/lib/services';
import { 
  calculateConductScore, 
  getConductGrade, 
  generateAIComment,
  generateBadges,
  translateDay,
  translateSession
} from '@/utils/helpers';
import type { Student, Violation, CleaningSchedule } from '@/types';

export function StudentProfile() {
  const [students, setStudents] = useState<Student[]>([]);
  const [selectedStudentId, setSelectedStudentId] = useState<string>('');
  const [violations, setViolations] = useState<Violation[]>([]);
  const [schedules, setSchedules] = useState<CleaningSchedule[]>([]);
  const [rank, setRank] = useState<number>(0);
  const [totalStudents, setTotalStudents] = useState<number>(0);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    loadStudents();
  }, []);

  useEffect(() => {
    if (selectedStudentId) {
      loadStudentData(selectedStudentId);
    }
  }, [selectedStudentId]);

  async function loadStudents() {
    try {
      setIsLoading(true);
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

  async function loadStudentData(studentId: string) {
    try {
      const [violationsData, schedulesData, rankingsData] = await Promise.all([
        getViolationsByStudent(studentId),
        getScheduleByStudent(studentId),
        getStudentRankings(),
      ]);
      
      setViolations(violationsData);
      setSchedules(schedulesData);
      
      // Find rank
      const studentRank = rankingsData.findIndex(r => r.student.id === studentId);
      setRank(studentRank !== -1 ? studentRank + 1 : rankingsData.length);
      setTotalStudents(rankingsData.length);
    } catch (error) {
      console.error('Error loading student data:', error);
    }
  }

  const selectedStudent = students.find(s => s.id === selectedStudentId);
  const conductScore = calculateConductScore(violations);
  const conductGrade = getConductGrade(conductScore);
  const aiComment = selectedStudent 
    ? generateAIComment(selectedStudent, violations, rank, totalStudents)
    : { comment: '', suggestions: [] };
  const badges = generateBadges(violations.length, rank, totalStudents);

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
            Trang cá nhân
          </h2>
          <p className="text-gray-500 dark:text-gray-400">
            Thông tin chi tiết và nhận xét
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

      {selectedStudent && (
        <>
          {/* Profile Header */}
          <Card className="bg-gradient-to-r from-purple-500 to-pink-500 text-white">
            <CardContent className="p-6">
              <div className="flex flex-col sm:flex-row items-center sm:items-start space-y-4 sm:space-y-0 sm:space-x-6">
                <Avatar className="h-24 w-24 border-4 border-white/30">
                  <AvatarImage src={selectedStudent.avatar_url} />
                  <AvatarFallback className="bg-white/20 text-white text-3xl">
                    {selectedStudent.name.charAt(0)}
                  </AvatarFallback>
                </Avatar>
                <div className="text-center sm:text-left">
                  <h3 className="text-2xl font-bold">{selectedStudent.name}</h3>
                  <p className="text-white/80">
                    Xếp hạng: <span className="font-bold">{rank}/{totalStudents}</span>
                  </p>
                  <div className="flex flex-wrap justify-center sm:justify-start gap-2 mt-3">
                    <Badge className="bg-white/20 text-white">
                      <Trophy className="h-3 w-3 mr-1" />
                      Hạng {rank}
                    </Badge>
                    <Badge className="bg-white/20 text-white">
                      <Star className="h-3 w-3 mr-1" />
                      {conductScore.toFixed(1)} điểm
                    </Badge>
                    <Badge className={conductGrade.color.replace('text-', 'bg-') + ' text-white'}>
                      {conductGrade.grade}
                    </Badge>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Badges */}
          {badges.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center">
                  <Award className="h-5 w-5 mr-2" />
                  Huy hiệu
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex flex-wrap gap-3">
                  {badges.map((badge, index) => (
                    <div
                      key={index}
                      className={`flex items-center space-x-2 px-4 py-2 rounded-full ${badge.color}`}
                    >
                      <span className="text-xl">{badge.icon}</span>
                      <div>
                        <p className="font-medium text-sm">{badge.name}</p>
                        <p className="text-xs opacity-75">{badge.description}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}

          {/* Stats Grid */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-sm font-medium text-gray-500">
                  Tổng lỗi
                </CardTitle>
                <AlertTriangle className="h-4 w-4 text-red-500" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{violations.length}</div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-sm font-medium text-gray-500">
                  Điểm hạnh kiểm
                </CardTitle>
                <Star className="h-4 w-4 text-yellow-500" />
              </CardHeader>
              <CardContent>
                <div className={`text-2xl font-bold ${conductGrade.color}`}>
                  {conductScore.toFixed(1)}
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-sm font-medium text-gray-500">
                  Xếp hạng
                </CardTitle>
                <TrendingUp className="h-4 w-4 text-blue-500" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{rank}/{totalStudents}</div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-sm font-medium text-gray-500">
                  Lịch trực
                </CardTitle>
                <Calendar className="h-4 w-4 text-green-500" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{schedules.length}</div>
              </CardContent>
            </Card>
          </div>

          {/* AI Comment */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <Sparkles className="h-5 w-5 mr-2 text-purple-500" />
                Nhận xét từ AI
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="bg-purple-50 dark:bg-purple-900/20 rounded-lg p-4">
                <p className="text-gray-700 dark:text-gray-300">
                  {aiComment.comment}
                </p>
              </div>
              
              {aiComment.suggestions.length > 0 && (
                <div>
                  <h4 className="font-medium text-gray-900 dark:text-white flex items-center mb-2">
                    <Lightbulb className="h-4 w-4 mr-2 text-yellow-500" />
                    Gợi ý cải thiện:
                  </h4>
                  <ul className="space-y-1">
                    {aiComment.suggestions.map((suggestion, index) => (
                      <li 
                        key={index} 
                        className="flex items-start text-sm text-gray-600 dark:text-gray-400"
                      >
                        <span className="text-purple-500 mr-2">•</span>
                        {suggestion}
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </CardContent>
          </Card>

          {/* My Schedule */}
          {schedules.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center">
                  <Calendar className="h-5 w-5 mr-2" />
                  Lịch trực nhật
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  {schedules.map(schedule => (
                    <div
                      key={schedule.id}
                      className="flex items-center space-x-3 p-3 bg-gray-50 dark:bg-gray-800 rounded-lg"
                    >
                      <Badge variant="outline">
                        {translateDay(schedule.day)}
                      </Badge>
                      <Badge variant="secondary">
                        {translateSession(schedule.session)}
                      </Badge>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}
        </>
      )}
    </div>
  );
}
