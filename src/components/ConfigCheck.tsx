/**
 * ============================================
 * CONFIG CHECK COMPONENT
 * ============================================
 * 
 * Checks if required environment variables are set
 * Only shows warning when user tries to access features requiring database
 */

import { useState, useEffect } from 'react';
import { AlertTriangle, Database, Settings, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

export function useConfigCheck() {
  const [isConfigured, setIsConfigured] = useState(false);
  
  useEffect(() => {
    const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
    const supabaseKey = import.meta.env.VITE_SUPABASE_ANON_KEY;
    
    const configured = !!(supabaseUrl && supabaseKey && 
      supabaseUrl !== 'your_supabase_url_here' && 
      supabaseKey !== 'your_supabase_anon_key_here' &&
      supabaseUrl.startsWith('https://'));
    
    setIsConfigured(configured);
  }, []);
  
  return isConfigured;
}

export function ConfigWarning({ onClose }: { onClose?: () => void }) {

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
      <Card className="max-w-lg w-full shadow-2xl max-h-[90vh] overflow-auto">
        <CardHeader className="text-center relative">
          {onClose && (
            <button 
              onClick={onClose}
              className="absolute right-4 top-4 p-1 hover:bg-gray-100 rounded-full"
            >
              <X className="h-5 w-5 text-gray-500" />
            </button>
          )}
          <div className="mx-auto w-16 h-16 bg-yellow-100 rounded-full flex items-center justify-center mb-4">
            <AlertTriangle className="h-8 w-8 text-yellow-600" />
          </div>
          <CardTitle className="text-2xl text-gray-900">
            Chưa cấu hình Database
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
            <p className="text-yellow-800 text-sm">
              Tính năng này cần kết nối đến <strong>Supabase</strong> để lưu trữ dữ liệu. 
              Vui lòng làm theo hướng dẫn để cấu hình.
            </p>
          </div>

          <div className="space-y-4">
            <h3 className="font-semibold text-gray-900 flex items-center">
              <Database className="h-5 w-5 mr-2 text-blue-500" />
              Các bước cấu hình:
            </h3>
            
            <ol className="space-y-3 text-sm text-gray-600">
              <li className="flex items-start">
                <span className="bg-blue-500 text-white rounded-full w-5 h-5 flex items-center justify-center text-xs mr-3 mt-0.5 flex-shrink-0">1</span>
                <span>Tạo tài khoản và project tại <a href="https://supabase.com" target="_blank" rel="noopener noreferrer" className="text-blue-600 underline">supabase.com</a></span>
              </li>
              <li className="flex items-start">
                <span className="bg-blue-500 text-white rounded-full w-5 h-5 flex items-center justify-center text-xs mr-3 mt-0.5 flex-shrink-0">2</span>
                <span>Tạo các bảng: <code>students</code>, <code>violations</code>, <code>cleaning_schedule</code></span>
              </li>
              <li className="flex items-start">
                <span className="bg-blue-500 text-white rounded-full w-5 h-5 flex items-center justify-center text-xs mr-3 mt-0.5 flex-shrink-0">3</span>
                <span>Lấy <strong>Project URL</strong> và <strong>Anon Key</strong> từ Settings → API</span>
              </li>
              <li className="flex items-start">
                <span className="bg-blue-500 text-white rounded-full w-5 h-5 flex items-center justify-center text-xs mr-3 mt-0.5 flex-shrink-0">4</span>
                <span>Thêm vào Environment Variables trong Vercel</span>
              </li>
            </ol>
          </div>

          <div className="bg-gray-100 rounded-lg p-4">
            <h4 className="font-medium text-gray-900 flex items-center mb-2">
              <Settings className="h-4 w-4 mr-2" />
              Biến môi trường cần thiết:
            </h4>
            <div className="space-y-2 text-xs font-mono">
              <div className="bg-white p-2 rounded border">
                <span className="text-purple-600">VITE_SUPABASE_URL</span>
                <span className="text-gray-400">=https://...</span>
              </div>
              <div className="bg-white p-2 rounded border">
                <span className="text-purple-600">VITE_SUPABASE_ANON_KEY</span>
                <span className="text-gray-400">=eyJ...</span>
              </div>
              <div className="bg-white p-2 rounded border">
                <span className="text-purple-600">VITE_ADMIN_PASSWORD</span>
                <span className="text-gray-400">=admin123</span>
              </div>
            </div>
          </div>

          <div className="text-center space-y-3">
            <p className="text-sm text-gray-500">
              Xem hướng dẫn chi tiết trong file <code className="bg-gray-100 px-1 rounded">DEPLOYMENT.md</code>
            </p>
            {onClose && (
              <Button 
                onClick={onClose}
                variant="outline"
                className="w-full"
              >
                Đóng
              </Button>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
