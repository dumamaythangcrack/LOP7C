# 🚀 HƯỚNG DẪN TRIỂN KHAI CLASS MANAGEMENT SYSTEM

## 📋 Mục lục

1. [Chuẩn bị](#1-chuẩn-bị)
2. [Tạo Supabase Project](#2-tạo-supabase-project)
3. [Tạo Database Tables](#3-tạo-database-tables)
4. [Lấy API Credentials](#4-lấy-api-credentials)
5. [Deploy lên Vercel](#5-deploy-lên-vercel)
6. [Cấu hình Environment Variables](#6-cấu-hình-environment-variables)
7. [Kiểm tra](#7-kiểm-tra)

---

## 1. Chuẩn bị

### Các công cụ cần thiết:
- **GitHub account** (miễn phí): https://github.com
- **Supabase account** (miễn phí): https://supabase.com
- **Vercel account** (miễn phí): https://vercel.com

---

## 2. Tạo Supabase Project

### Bước 2.1: Đăng ký/Đăng nhập Supabase
1. Vào https://supabase.com
2. Click "Start your project"
3. Đăng nhập bằng GitHub (khuyến nghị)

### Bước 2.2: Tạo Project mới
1. Click "New Project"
2. Điền thông tin:
   - **Name**: `class-management` (hoặc tên bạn thích)
   - **Database Password**: Tạo mật khẩu mạnh (lưu lại!)
   - **Region**: Chọn `Southeast Asia (Singapore)` gần Việt Nam nhất
3. Click "Create new project"
4. Đợi 1-2 phút để project khởi tạo

---

## 3. Tạo Database Tables

### Bước 3.1: Mở SQL Editor
1. Trong Supabase Dashboard, click **SQL Editor** (bên trái)
2. Click **New query**
3. Copy và paste code SQL bên dưới:

```sql
-- ============================================
-- TẠO BẢNG STUDENTS
-- ============================================
CREATE TABLE IF NOT EXISTS students (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT NOT NULL,
  avatar_url TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Bật RLS (Row Level Security)
ALTER TABLE students ENABLE ROW LEVEL SECURITY;

-- Tạo policy cho phép đọc/ghi
CREATE POLICY "Enable all access" ON students
  FOR ALL USING (true) WITH CHECK (true);

-- ============================================
-- TẠO BẢNG VIOLATIONS
-- ============================================
CREATE TABLE IF NOT EXISTS violations (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  student_id UUID NOT NULL REFERENCES students(id) ON DELETE CASCADE,
  week INTEGER NOT NULL CHECK (week >= 1 AND week <= 52),
  day TEXT NOT NULL CHECK (day IN ('Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'in_week')),
  type TEXT NOT NULL CHECK (type IN ('normal', 'in_week')),
  content TEXT NOT NULL,
  severity TEXT NOT NULL CHECK (severity IN ('light', 'medium', 'heavy')),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Bật RLS
ALTER TABLE violations ENABLE ROW LEVEL SECURITY;

-- Tạo policy
CREATE POLICY "Enable all access" ON violations
  FOR ALL USING (true) WITH CHECK (true);

-- ============================================
-- TẠO BẢNG CLEANING_SCHEDULE
-- ============================================
CREATE TABLE IF NOT EXISTS cleaning_schedule (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  day TEXT NOT NULL CHECK (day IN ('Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'other')),
  session TEXT NOT NULL CHECK (session IN ('morning', 'afternoon', 'other')),
  student_id UUID NOT NULL REFERENCES students(id) ON DELETE CASCADE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
  UNIQUE(day, session)
);

-- Bật RLS
ALTER TABLE cleaning_schedule ENABLE ROW LEVEL SECURITY;

-- Tạo policy
CREATE POLICY "Enable all access" ON cleaning_schedule
  FOR ALL USING (true) WITH CHECK (true);

-- ============================================
-- TẠO STORAGE BUCKET CHO AVATARS
-- ============================================
INSERT INTO storage.buckets (id, name, public) 
VALUES ('avatars', 'avatars', true)
ON CONFLICT (id) DO NOTHING;

-- Policy cho storage
CREATE POLICY "Avatar public access" ON storage.objects
  FOR SELECT USING (bucket_id = 'avatars');

CREATE POLICY "Avatar upload access" ON storage.objects
  FOR INSERT WITH CHECK (bucket_id = 'avatars');

CREATE POLICY "Avatar update access" ON storage.objects
  FOR UPDATE USING (bucket_id = 'avatars');

CREATE POLICY "Avatar delete access" ON storage.objects
  FOR DELETE USING (bucket_id = 'avatars');
```

### Bước 3.2: Chạy SQL
1. Paste code SQL vào editor
2. Click **Run** (hoặc Ctrl+Enter)
3. Đợi thông báo "Success"

---

## 4. Lấy API Credentials

### Bước 4.1: Lấy URL và Anon Key
1. Trong Supabase Dashboard, click **Project Settings** (bên trái, icon bánh răng)
2. Chọn tab **API**
3. Tìm hai thông tin quan trọng:
   - **URL**: `https://xxxxxxxxxxxxxx.supabase.co`
   - **anon public**: `eyJhbGciOiJIUzI1NiIs...`

### Bước 4.2: Lưu lại thông tin
```
VITE_SUPABASE_URL=https://xxxxxxxxxxxxxx.supabase.co
VITE_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIs...
```

⚠️ **QUAN TRỌNG**: Giữ bí mật Anon Key, KHÔNG chia sẻ!

---

## 5. Deploy lên Vercel

### Bước 5.1: Upload code lên GitHub

1. Tạo repository mới trên GitHub
2. Upload toàn bộ code project lên repository:

```bash
# Trong thư mục project
git init
git add .
git commit -m "Initial commit"
git branch -M main
git remote add origin https://github.com/YOUR_USERNAME/class-management.git
git push -u origin main
```

### Bước 5.2: Import vào Vercel

1. Vào https://vercel.com
2. Đăng nhập bằng GitHub
3. Click **Add New Project**
4. Chọn repository `class-management`
5. Click **Import**

### Bước 5.3: Cấu hình Build

Trong trang cấu hình:
- **Framework Preset**: Chọn `Vite`
- **Root Directory**: `./` (để mặc định)
- **Build Command**: `npm run build`
- **Output Directory**: `dist`

Click **Deploy**

---

## 6. Cấu hình Environment Variables

### Bước 6.1: Thêm biến môi trường

1. Trong Vercel Dashboard, chọn project của bạn
2. Click tab **Settings**
3. Chọn **Environment Variables** (bên trái)
4. Thêm từng biến:

| Name | Value |
|------|-------|
| `VITE_SUPABASE_URL` | `https://xxxxxxxxxxxxxx.supabase.co` |
| `VITE_SUPABASE_ANON_KEY` | `eyJhbGciOiJIUzI1NiIs...` |
| `VITE_ADMIN_PASSWORD` | `admin123` (hoặc mật khẩu bạn muốn) |

### Bước 6.2: Redeploy

1. Sau khi thêm biến môi trường, quay lại tab **Deployments**
2. Click **...** (3 chấm) bên cạnh deployment mới nhất
3. Chọn **Redeploy**

---

## 7. Kiểm tra

### Bước 7.1: Truy cập website
1. Vercel sẽ cung cấp URL: `https://class-management-xxx.vercel.app`
2. Truy cập URL để kiểm tra

### Bước 7.2: Test các chức năng

**Test Admin Mode:**
1. Click "Đăng nhập Admin"
2. Nhập mật khẩu: `admin123` (hoặc mật khẩu bạn đặt)
3. Thử thêm học sinh
4. Thử thêm lỗi vi phạm
5. Thử thêm lịch trực nhật

**Test Student Mode:**
1. Quay lại trang chủ
2. Click "Vào trang học sinh"
3. Chọn tên học sinh
4. Xem lỗi, lịch trực, xếp hạng

---

## 🔧 Xử lý lỗi thường gặp

### Lỗi: "Không thể kết nối đến Supabase"
- Kiểm tra lại `VITE_SUPABASE_URL` và `VITE_SUPABASE_ANON_KEY`
- Đảm bảo không có dấu cách thừa
- Redeploy sau khi sửa

### Lỗi: "Table not found"
- Chạy lại SQL script trong Supabase
- Kiểm tra tên bảng đúng chưa

### Lỗi: "Permission denied"
- Kiểm tra RLS policies đã tạo chưa
- Chạy lại phần policy trong SQL

---

## 📱 Tùy chỉnh

### Đổi mật khẩu Admin
1. Vào Vercel → Settings → Environment Variables
2. Sửa `VITE_ADMIN_PASSWORD`
3. Redeploy

### Đổi tên lớp
- Sửa trong file `src/pages/LandingPage.tsx`

### Thêm học sinh hàng loạt
- Dùng chức năng "Import Excel" trong Admin
- File Excel cần có cột "Họ tên"

---

## 💡 Mẹo sử dụng

1. **Thêm học sinh nhanh**: Dùng Import Excel với danh sách 34 học sinh
2. **Thêm lỗi nhanh**: Dùng "Thêm nhanh" để thêm cùng lỗi cho nhiều học sinh
3. **Gợi ý lịch trực**: Click "Gợi ý tự động" để AI phân công công bằng
4. **Reset năm học**: Vào Cài đặt → Reset năm học (giữ lại danh sách học sinh)

---

## 🆘 Hỗ trợ

Nếu gặp vấn đề:
1. Kiểm tra lại từng bước trong hướng dẫn
2. Xem console log trong browser (F12)
3. Kiểm tra Vercel deployment logs

---

**Chúc bạn triển khai thành công! 🎉**
