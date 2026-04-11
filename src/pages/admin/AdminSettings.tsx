/**
 * ============================================
 * ADMIN SETTINGS
 * ============================================
 */

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { Badge } from '@/components/ui/badge';
import { 
  AlertTriangle, 
  RotateCcw, 
  Database, 
  CheckCircle,
  XCircle,
  Info
} from 'lucide-react';
import { resetSchoolYear } from '@/lib/services';
import { checkConnection } from '@/lib/supabase';

export function AdminSettings() {
  const [isResetDialogOpen, setIsResetDialogOpen] = useState(false);
  const [isResetting, setIsResetting] = useState(false);
  const [resetResult, setResetResult] = useState<{ success: boolean; message: string } | null>(null);
  const [connectionStatus, setConnectionStatus] = useState<boolean | null>(null);

  // Check connection on mount
  useState(() => {
    checkConnection().then(setConnectionStatus);
  });

  async function handleResetConfirm() {
    setIsResetting(true);
    try {
      const result = await resetSchoolYear();
      setResetResult(result);
    } catch (error) {
      setResetResult({
        success: false,
        message: 'Lỗi không xác định khi reset'
      });
    } finally {
      setIsResetting(false);
      setIsResetDialogOpen(false);
    }
  }

  async function testConnection() {
    const isConnected = await checkConnection();
    setConnectionStatus(isConnected);
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h2 className="text-2xl font-bold text-gray-900 dark:text-white">
          Cài đặt hệ thống
        </h2>
        <p className="text-gray-500 dark:text-gray-400">
          Quản lý cài đặt và bảo trì hệ thống
        </p>
      </div>

      {/* Connection Status */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center">
            <Database className="h-5 w-5 mr-2" />
            Kết nối cơ sở dữ liệu
          </CardTitle>
          <CardDescription>
            Kiểm tra kết nối đến Supabase
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              {connectionStatus === null ? (
                <Badge variant="outline">Chưa kiểm tra</Badge>
              ) : connectionStatus ? (
                <>
                  <CheckCircle className="h-5 w-5 text-green-500" />
                  <span className="text-green-600 font-medium">Đã kết nối</span>
                </>
              ) : (
                <>
                  <XCircle className="h-5 w-5 text-red-500" />
                  <span className="text-red-600 font-medium">Mất kết nối</span>
                </>
              )}
            </div>
            <Button variant="outline" onClick={testConnection}>
              Kiểm tra lại
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Reset School Year */}
      <Card className="border-red-200 dark:border-red-800">
        <CardHeader>
          <CardTitle className="flex items-center text-red-600">
            <RotateCcw className="h-5 w-5 mr-2" />
            Reset năm học
          </CardTitle>
          <CardDescription>
            Xóa tất cả dữ liệu lỗi vi phạm và lịch trực nhật để bắt đầu năm học mới
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div className="bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-200 dark:border-yellow-800 rounded-lg p-4">
              <div className="flex items-start space-x-3">
                <AlertTriangle className="h-5 w-5 text-yellow-600 mt-0.5" />
                <div>
                  <p className="font-medium text-yellow-800 dark:text-yellow-200">
                    Cảnh báo quan trọng
                  </p>
                  <ul className="text-sm text-yellow-700 dark:text-yellow-300 mt-2 space-y-1">
                    <li>• Dữ liệu lỗi vi phạm sẽ bị XÓA VĨNH VIỄN</li>
                    <li>• Lịch trực nhật sẽ bị XÓA VĨNH VIỄN</li>
                    <li>• Danh sách học sinh sẽ được GIỮ LẠI</li>
                    <li>• Không thể hoàn tác sau khi reset</li>
                  </ul>
                </div>
              </div>
            </div>

            {resetResult && (
              <div className={`p-4 rounded-lg ${resetResult.success ? 'bg-green-50 text-green-700' : 'bg-red-50 text-red-700'}`}>
                {resetResult.message}
              </div>
            )}

            <Button 
              variant="destructive" 
              onClick={() => setIsResetDialogOpen(true)}
              className="w-full sm:w-auto"
            >
              <RotateCcw className="h-4 w-4 mr-2" />
              Reset năm học
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Environment Info */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center">
            <Info className="h-5 w-5 mr-2" />
            Thông tin hệ thống
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-2 text-sm">
            <div className="flex justify-between py-2 border-b border-gray-100 dark:border-gray-700">
              <span className="text-gray-500">Phiên bản</span>
              <span className="font-medium">1.0.0</span>
            </div>
            <div className="flex justify-between py-2 border-b border-gray-100 dark:border-gray-700">
              <span className="text-gray-500">Supabase URL</span>
              <span className="font-medium truncate max-w-[200px]">
                {import.meta.env.VITE_SUPABASE_URL ? 'Đã cấu hình' : 'Chưa cấu hình'}
              </span>
            </div>
            <div className="flex justify-between py-2">
              <span className="text-gray-500">Admin Password</span>
              <span className="font-medium">
                {import.meta.env.VITE_ADMIN_PASSWORD ? 'Đã cấu hình' : 'Mặc định (admin123)'}
              </span>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Reset Confirmation Dialog */}
      <AlertDialog open={isResetDialogOpen} onOpenChange={setIsResetDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle className="text-red-600 flex items-center">
              <AlertTriangle className="h-5 w-5 mr-2" />
              Xác nhận reset năm học
            </AlertDialogTitle>
            <AlertDialogDescription className="space-y-2">
              <p>Bạn có chắc chắn muốn reset năm học?</p>
              <p className="font-medium text-red-600">
                Tất cả dữ liệu lỗi vi phạm và lịch trực nhật sẽ bị xóa vĩnh viễn!
              </p>
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Hủy</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleResetConfirm}
              className="bg-red-600 hover:bg-red-700"
              disabled={isResetting}
            >
              {isResetting ? (
                <>
                  <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin mr-2" />
                  Đang reset...
                </>
              ) : (
                <>
                  <RotateCcw className="h-4 w-4 mr-2" />
                  Xác nhận reset
                </>
              )}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
