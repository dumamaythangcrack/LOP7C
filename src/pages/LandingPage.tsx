/**
 * ============================================
 * LANDING PAGE - Entry Point
 * ============================================
 * 
 * Users choose between Admin Mode and Student Mode
 */

import { useApp } from '@/contexts/AppContext';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { GraduationCap, Shield, School, Users, BookOpen, Award } from 'lucide-react';

export function LandingPage() {
  const { goToAdmin, goToStudent } = useApp();

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900">
      {/* Header */}
      <header className="bg-white/80 dark:bg-gray-800/80 backdrop-blur-md shadow-sm sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <div className="bg-gradient-to-r from-blue-600 to-purple-600 p-2 rounded-xl">
                <School className="h-8 w-8 text-white" />
              </div>
              <div>
                <h1 className="text-2xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
                  ClassManager
                </h1>
                <p className="text-sm text-gray-500 dark:text-gray-400">
                  Hệ thống quản lý lớp học thông minh
                </p>
              </div>
            </div>
            <div className="flex items-center space-x-2 text-sm text-gray-500 dark:text-gray-400">
              <span className="hidden sm:inline">Miễn phí 100%</span>
              <span className="bg-green-100 text-green-700 px-2 py-1 rounded-full text-xs font-medium">
                v1.0
              </span>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {/* Hero Section */}
        <div className="text-center mb-16">
          <h2 className="text-4xl md:text-5xl font-bold text-gray-900 dark:text-white mb-6">
            Quản lý lớp học{' '}
            <span className="bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
              dễ dàng
            </span>
          </h2>
          <p className="text-lg text-gray-600 dark:text-gray-300 max-w-2xl mx-auto">
            Hệ thống quản lý học sinh, theo dõi lỗi vi phạm và lịch trực nhật 
            hiệu quả cho lớp học của bạn.
          </p>
        </div>

        {/* Mode Selection Cards */}
        <div className="grid md:grid-cols-2 gap-8 max-w-4xl mx-auto mb-16">
          {/* Admin Card */}
          <Card className="group hover:shadow-2xl transition-all duration-300 border-2 border-transparent hover:border-blue-500/20 cursor-pointer overflow-hidden">
            <div className="absolute inset-0 bg-gradient-to-br from-blue-500/5 to-purple-500/5 opacity-0 group-hover:opacity-100 transition-opacity" />
            <CardHeader className="relative">
              <div className="w-16 h-16 bg-gradient-to-br from-blue-500 to-blue-600 rounded-2xl flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                <Shield className="h-8 w-8 text-white" />
              </div>
              <CardTitle className="text-2xl text-gray-900 dark:text-white">
                Đăng nhập Admin
              </CardTitle>
              <CardDescription className="text-gray-500 dark:text-gray-400">
                Dành cho giáo viên chủ nhiệm và ban cán sự lớp
              </CardDescription>
            </CardHeader>
            <CardContent className="relative space-y-4">
              <ul className="space-y-2 text-sm text-gray-600 dark:text-gray-300">
                <li className="flex items-center">
                  <span className="w-1.5 h-1.5 bg-blue-500 rounded-full mr-2" />
                  Quản lý danh sách học sinh
                </li>
                <li className="flex items-center">
                  <span className="w-1.5 h-1.5 bg-blue-500 rounded-full mr-2" />
                  Theo dõi lỗi vi phạm
                </li>
                <li className="flex items-center">
                  <span className="w-1.5 h-1.5 bg-blue-500 rounded-full mr-2" />
                  Quản lý lịch trực nhật
                </li>
                <li className="flex items-center">
                  <span className="w-1.5 h-1.5 bg-blue-500 rounded-full mr-2" />
                  Xem báo cáo thống kê
                </li>
              </ul>
              <Button 
                onClick={goToAdmin}
                className="w-full bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white"
                size="lg"
              >
                <Shield className="mr-2 h-4 w-4" />
                Vào trang Admin
              </Button>
            </CardContent>
          </Card>

          {/* Student Card */}
          <Card className="group hover:shadow-2xl transition-all duration-300 border-2 border-transparent hover:border-purple-500/20 cursor-pointer overflow-hidden">
            <div className="absolute inset-0 bg-gradient-to-br from-purple-500/5 to-pink-500/5 opacity-0 group-hover:opacity-100 transition-opacity" />
            <CardHeader className="relative">
              <div className="w-16 h-16 bg-gradient-to-br from-purple-500 to-purple-600 rounded-2xl flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                <GraduationCap className="h-8 w-8 text-white" />
              </div>
              <CardTitle className="text-2xl text-gray-900 dark:text-white">
                Vào trang học sinh
              </CardTitle>
              <CardDescription className="text-gray-500 dark:text-gray-400">
                Dành cho học sinh tra cứu thông tin cá nhân
              </CardDescription>
            </CardHeader>
            <CardContent className="relative space-y-4">
              <ul className="space-y-2 text-sm text-gray-600 dark:text-gray-300">
                <li className="flex items-center">
                  <span className="w-1.5 h-1.5 bg-purple-500 rounded-full mr-2" />
                  Xem lỗi vi phạm của bản thân
                </li>
                <li className="flex items-center">
                  <span className="w-1.5 h-1.5 bg-purple-500 rounded-full mr-2" />
                  Xem lịch trực nhật
                </li>
                <li className="flex items-center">
                  <span className="w-1.5 h-1.5 bg-purple-500 rounded-full mr-2" />
                  Xem xếp hạng trong lớp
                </li>
                <li className="flex items-center">
                  <span className="w-1.5 h-1.5 bg-purple-500 rounded-full mr-2" />
                  Nhận nhận xét từ AI
                </li>
              </ul>
              <Button 
                onClick={goToStudent}
                variant="outline"
                className="w-full border-purple-500 text-purple-600 hover:bg-purple-50 dark:hover:bg-purple-900/20"
                size="lg"
              >
                <GraduationCap className="mr-2 h-4 w-4" />
                Vào trang học sinh
              </Button>
            </CardContent>
          </Card>
        </div>

        {/* Features Section */}
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
          <div className="bg-white dark:bg-gray-800 rounded-xl p-6 shadow-sm hover:shadow-md transition-shadow">
            <Users className="h-10 w-10 text-blue-500 mb-4" />
            <h3 className="font-semibold text-gray-900 dark:text-white mb-2">
              Quản lý học sinh
            </h3>
              <p className="text-sm text-gray-500 dark:text-gray-400">
              Thêm, sửa, xóa và quản lý thông tin học sinh dễ dàng
            </p>
          </div>
          <div className="bg-white dark:bg-gray-800 rounded-xl p-6 shadow-sm hover:shadow-md transition-shadow">
            <BookOpen className="h-10 w-10 text-orange-500 mb-4" />
            <h3 className="font-semibold text-gray-900 dark:text-white mb-2">
              Theo dõi lỗi
            </h3>
            <p className="text-sm text-gray-500 dark:text-gray-400">
              Ghi nhận và theo dõi lỗi vi phạm theo tuần, tháng, năm
            </p>
          </div>
          <div className="bg-white dark:bg-gray-800 rounded-xl p-6 shadow-sm hover:shadow-md transition-shadow">
            <Award className="h-10 w-10 text-green-500 mb-4" />
            <h3 className="font-semibold text-gray-900 dark:text-white mb-2">
              Lịch trực nhật
            </h3>
            <p className="text-sm text-gray-500 dark:text-gray-400">
              Quản lý và theo dõi lịch trực nhật của lớp
            </p>
          </div>
          <div className="bg-white dark:bg-gray-800 rounded-xl p-6 shadow-sm hover:shadow-md transition-shadow">
            <Shield className="h-10 w-10 text-purple-500 mb-4" />
            <h3 className="font-semibold text-gray-900 dark:text-white mb-2">
              Báo cáo thống kê
            </h3>
            <p className="text-sm text-gray-500 dark:text-gray-400">
              Biểu đồ và thống kê chi tiết về tình hình lớp học
            </p>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="bg-white dark:bg-gray-800 border-t border-gray-200 dark:border-gray-700 mt-auto">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex flex-col sm:flex-row items-center justify-between text-sm text-gray-500 dark:text-gray-400">
            <p>© 2024 ClassManager. Miễn phí 100% - Không giới hạn.</p>
            <p className="mt-2 sm:mt-0">
              Thiết kế cho học sinh THCS
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}
