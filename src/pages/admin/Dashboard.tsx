/**
 * ============================================
 * ADMIN DASHBOARD
 * ============================================
 */

import { useEffect, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { AlertTriangle, Users, Calendar, TrendingUp, Award } from 'lucide-react';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Legend
} from 'recharts';
import { getViolationStats, getStudentRankings } from '@/lib/services';
import { getCurrentWeek } from '@/utils/helpers';
import type { Student } from '@/types';

interface DashboardData {
  totalStudents: number;
  totalViolationsThisWeek: number;
  totalViolationsThisMonth: number;
  totalViolationsThisYear: number;
  severityData: { name: string; value: number; color: string }[];
  weeklyData: { week: string; violations: number }[];
  topViolators: { student: Student; violationCount: number }[];
  topGoodStudents: { student: Student; violationCount: number }[];
}

export function Dashboard() {
  const [data, setData] = useState<DashboardData | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const currentWeek = getCurrentWeek();

  useEffect(() => {
    loadDashboardData();
  }, []);

  async function loadDashboardData() {
    try {
      setIsLoading(true);
      
      // Get violation stats
      const stats = await getViolationStats();
      
      // Get student rankings
      const rankings = await getStudentRankings();
      
      // Prepare severity data for pie chart
      const severityData = [
        { name: 'Nhẹ', value: stats.severityCount.light, color: '#EAB308' },
        { name: 'Trung bình', value: stats.severityCount.medium, color: '#F97316' },
        { name: 'Nặng', value: stats.severityCount.heavy, color: '#EF4444' },
      ].filter(d => d.value > 0);

      // Prepare weekly data for bar chart
      const weeklyData = Object.entries(stats.weekCount)
        .map(([week, count]) => ({
          week: `Tuần ${week}`,
          violations: count,
        }))
        .sort((a, b) => parseInt(a.week.split(' ')[1]) - parseInt(b.week.split(' ')[1]))
        .slice(-10); // Last 10 weeks

      // Top violators (most violations)
      const topViolators = rankings
        .filter(r => r.violationCount > 0)
        .sort((a, b) => b.violationCount - a.violationCount)
        .slice(0, 5);

      // Top good students (least violations)
      const topGoodStudents = rankings
        .filter(r => r.violationCount === 0)
        .slice(0, 5);

      setData({
        totalStudents: rankings.length,
        totalViolationsThisWeek: stats.totalThisWeek,
        totalViolationsThisMonth: stats.totalThisMonth,
        totalViolationsThisYear: stats.totalThisYear,
        severityData,
        weeklyData,
        topViolators,
        topGoodStudents,
      });
    } catch (error) {
      console.error('Error loading dashboard:', error);
    } finally {
      setIsLoading(false);
    }
  }

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="w-8 h-8 border-4 border-blue-500/30 border-t-blue-500 rounded-full animate-spin" />
      </div>
    );
  }

  if (!data) {
    return (
      <div className="text-center py-12 text-gray-500">
        Không thể tải dữ liệu dashboard
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-gray-500">
              Tổng học sinh
            </CardTitle>
            <Users className="h-4 w-4 text-blue-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{data.totalStudents}</div>
            <p className="text-xs text-gray-500">Học sinh trong lớp</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-gray-500">
              Lỗi tuần này
            </CardTitle>
            <AlertTriangle className="h-4 w-4 text-orange-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{data.totalViolationsThisWeek}</div>
            <p className="text-xs text-gray-500">Tuần {currentWeek}</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-gray-500">
              Lỗi tháng này
            </CardTitle>
            <TrendingUp className="h-4 w-4 text-green-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{data.totalViolationsThisMonth}</div>
            <p className="text-xs text-gray-500">Tháng {new Date().getMonth() + 1}</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-gray-500">
              Lỗi năm học
            </CardTitle>
            <Calendar className="h-4 w-4 text-purple-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{data.totalViolationsThisYear}</div>
            <p className="text-xs text-gray-500">Năm {new Date().getFullYear()}</p>
          </CardContent>
        </Card>
      </div>

      {/* Charts */}
      <div className="grid lg:grid-cols-2 gap-6">
        {/* Weekly Violations Chart */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Lỗi vi phạm theo tuần</CardTitle>
          </CardHeader>
          <CardContent>
            {data.weeklyData.length > 0 ? (
              <ResponsiveContainer width="100%" height={250}>
                <BarChart data={data.weeklyData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="week" tick={{ fontSize: 12 }} />
                  <YAxis />
                  <Tooltip />
                  <Bar dataKey="violations" fill="#3B82F6" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-[250px] flex items-center justify-center text-gray-400">
                Chưa có dữ liệu
              </div>
            )}
          </CardContent>
        </Card>

        {/* Severity Distribution */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Phân bố mức độ lỗi</CardTitle>
          </CardHeader>
          <CardContent>
            {data.severityData.length > 0 ? (
              <ResponsiveContainer width="100%" height={250}>
                <PieChart>
                  <Pie
                    data={data.severityData}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={80}
                    paddingAngle={5}
                    dataKey="value"
                  >
                    {data.severityData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip />
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-[250px] flex items-center justify-center text-gray-400">
                Chưa có dữ liệu
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Rankings */}
      <div className="grid lg:grid-cols-2 gap-6">
        {/* Top Violators */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg flex items-center text-red-600">
              <TrendingUp className="h-5 w-5 mr-2" />
              Top vi phạm nhiều nhất
            </CardTitle>
          </CardHeader>
          <CardContent>
            {data.topViolators.length > 0 ? (
              <div className="space-y-3">
                {data.topViolators.map((item, index) => (
                  <div
                    key={item.student.id}
                    className="flex items-center justify-between p-3 bg-red-50 dark:bg-red-900/10 rounded-lg"
                  >
                    <div className="flex items-center space-x-3">
                      <span className="w-6 h-6 bg-red-500 text-white rounded-full flex items-center justify-center text-sm font-bold">
                        {index + 1}
                      </span>
                      <span className="font-medium">{item.student.name}</span>
                    </div>
                    <span className="text-red-600 font-bold">{item.violationCount} lỗi</span>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-8 text-gray-400">
                Chưa có học sinh vi phạm
              </div>
            )}
          </CardContent>
        </Card>

        {/* Top Good Students */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg flex items-center text-green-600">
              <Award className="h-5 w-5 mr-2" />
              Học sinh ngoan nhất
            </CardTitle>
          </CardHeader>
          <CardContent>
            {data.topGoodStudents.length > 0 ? (
              <div className="space-y-3">
                {data.topGoodStudents.map((item, index) => (
                  <div
                    key={item.student.id}
                    className="flex items-center justify-between p-3 bg-green-50 dark:bg-green-900/10 rounded-lg"
                  >
                    <div className="flex items-center space-x-3">
                      <span className="w-6 h-6 bg-green-500 text-white rounded-full flex items-center justify-center text-sm font-bold">
                        {index + 1}
                      </span>
                      <span className="font-medium">{item.student.name}</span>
                    </div>
                    <span className="text-green-600 font-bold">0 lỗi</span>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-8 text-gray-400">
                Chưa có dữ liệu
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
