# 🎓 Class Management System

Hệ thống quản lý lớp học thông minh - Miễn phí 100%, dễ sử dụng cho học sinh THCS.

## 🌐 Demo

**Website**: https://4i4w5d6qs3kdi.ok.kimi.link

**Mật khẩu Admin mặc định**: `admin123`

---

## ✨ Tính năng chính

### 👨‍🏫 Admin Mode

#### 1. 📊 Dashboard Tổng quan
- Thống kê tổng số học sinh
- Lỗi vi phạm tuần/tháng/năm
- Biểu đồ lỗi theo tuần
- Biểu đồ phân bố mức độ lỗi
- Top học sinh vi phạm nhiều nhất
- Top học sinh ngoan nhất

#### 2. 👥 Quản lý học sinh
- Thêm/Sửa/Xóa học sinh
- Upload ảnh đại diện
- Import danh sách từ Excel
- Export danh sách ra Excel
- Tìm kiếm học sinh

#### 3. ⚠️ Quản lý lỗi vi phạm
- Thêm lỗi cho học sinh (chọn từ dropdown)
- Thêm nhanh nhiều lỗi cùng lúc
- Phân loại: Nhẹ / Trung bình / Nặng
- Theo dõi theo tuần (1-52)
- Theo dõi theo thứ (2-6, Trong tuần)
- Sửa/Xóa lỗi đã ghi
- Lọc theo học sinh, tuần

#### 4. 🧹 Lịch trực nhật
- Thêm/Sửa/Xóa lịch trực
- Phân công theo thứ (2-6)
- Phân công theo buổi (Sáng/Chiều)
- Highlight lịch trực hôm nay
- Gợi ý phân công tự động (AI)

#### 5. ⚙️ Cài đặt
- Reset năm học (xóa lỗi + lịch trực, giữ học sinh)
- Kiểm tra kết nối database
- Thông tin hệ thống

### 🎒 Student Mode

#### 1. 🔍 Tra cứu lỗi
- Chọn tên từ dropdown
- Xem tổng lỗi cả năm
- Xem lỗi tuần/tháng này
- Xem điểm hạnh kiểm
- Chi tiết từng lỗi

#### 2. 📅 Xem lịch trực
- Xem toàn bộ lịch trực lớp
- Highlight lịch trực của bản thân
- Highlight lịch trực hôm nay

#### 3. 🏆 Bảng xếp hạng
- Xếp hạng toàn lớp
- Podium Top 3 đẹp mắt
- Hiển thị số lỗi + điểm hạnh kiểm

#### 4. 👤 Trang cá nhân
- Thông tin học sinh
- Huy hiệu thành tích
- Điểm hạnh kiểm + xếp loại
- Xếp hạng trong lớp
- **Nhận xét từ AI** (tự động phân tích)
- Gợi ý cải thiện

---

## 🚀 Triển khai

Xem chi tiết trong file [DEPLOYMENT.md](./DEPLOYMENT.md)

### Nhanh:

1. **Tạo Supabase Project**
   - Vào https://supabase.com
   - Tạo project mới
   - Chạy SQL trong [DEPLOYMENT.md](./DEPLOYMENT.md)

2. **Lấy API Keys**
   - Settings → API
   - Copy `URL` và `anon public`

3. **Deploy Vercel**
   - Fork repo GitHub
   - Import vào Vercel
   - Add Environment Variables:
     - `VITE_SUPABASE_URL`
     - `VITE_SUPABASE_ANON_KEY`
     - `VITE_ADMIN_PASSWORD`

---

## 🛠️ Công nghệ

| Công nghệ | Mô tả |
|-----------|-------|
| **React 18** | UI Library |
| **TypeScript** | Type-safe code |
| **Vite** | Build tool |
| **Tailwind CSS** | Styling |
| **shadcn/ui** | UI Components |
| **Supabase** | Database + Auth |
| **Recharts** | Charts |
| **XLSX** | Excel import/export |

---

## 📁 Cấu trúc project

```
src/
├── components/ui/     # shadcn/ui components
├── contexts/          # React contexts (App, Theme)
├── lib/              # Supabase client + services
├── pages/            # Page components
│   ├── admin/        # Admin pages
│   └── student/      # Student pages
├── types/            # TypeScript types
└── utils/            # Helper functions
```

---

## 📝 Environment Variables

Tạo file `.env` hoặc cấu hình trong Vercel:

```env
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-key
VITE_ADMIN_PASSWORD=admin123
```

---

## 🎨 Tùy chỉnh

### Đổi mật khẩu Admin
```env
VITE_ADMIN_PASSWORD=your-new-password
```

### Đổi tên lớp
Sửa trong `src/pages/LandingPage.tsx`

### Thêm học sinh
Dùng chức năng "Import Excel" trong Admin Mode

---

## 🐛 Xử lý lỗi

| Lỗi | Cách fix |
|-----|----------|
| "Không thể kết nối" | Kiểm tra SUPABASE_URL và ANON_KEY |
| "Table not found" | Chạy lại SQL script |
| "Permission denied" | Kiểm tra RLS policies |

---

## 💡 Mẹo sử dụng

1. **Thêm học sinh nhanh**: Dùng Import Excel
2. **Thêm lỗi nhanh**: Dùng "Thêm nhanh" cho nhiều học sinh
3. **Phân công công bằng**: Dùng "Gợi ý tự động" cho lịch trực
4. **Reset năm mới**: Vào Cài đặt → Reset năm học

---

## 📄 License

MIT License - Miễn phí sử dụng cho mục đích giáo dục.

---

## 🤝 Đóng góp

Mọi đóng góp đều được hoan nghênh! Vui lòng:
1. Fork repo
2. Tạo branch mới
3. Commit changes
4. Tạo Pull Request

---

**Made with ❤️ for Vietnamese students**
