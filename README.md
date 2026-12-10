# NGUYỄN THÀNH LUÂN — PERSONAL PORTFOLIO & PRIVATE ADMIN CMS

Hệ thống Portfolio cá nhân và CMS Quản trị riêng biệt được phát triển chuẩn theo phong cách **Swiss Design / Editorial Design**, sử dụng **React + Vite + TypeScript** và cơ sở dữ liệu **Cloud Firestore + Firebase Authentication (Spark Plan - Miễn phí 100%)**.

---

## 1. SƠ ĐỒ CẤU TRÚC THƯ MỤC

```text
├── .env.example
├── firebase-applet-config.json     # Cấu hình kết nối Firebase Web App
├── firebase-blueprint.json         # Định nghĩa Schema Firestore & Entities IR
├── firebase.json                   # Cấu hình Firebase Hosting SPA rewrites
├── firestore.rules                 # Quy tắc bảo mật Firestore Security Rules
├── security_spec.md                # Đặc tả bảo mật và RBAC threat model
├── index.html                      # Entry HTML (DM Sans, DM Mono, Playfair Display)
├── metadata.json                   # Thông tin ứng dụng AI Studio
├── package.json                    # Dependencies (React 19, Firebase 12, Tailwind v4)
├── tsconfig.json
├── vite.config.ts
└── src/
    ├── main.tsx                    # React mounting point
    ├── App.tsx                     # PushState SPA routing (/, /projects/:slug, /admin)
    ├── index.css                   # Toàn bộ CSS Swiss Editorial kế thừa từ portfolio.html
    ├── context/
    │   └── AuthContext.tsx         # Firebase Auth Provider, phân quyền RBAC & session
    ├── data/
    │   └── defaultData.ts          # Dữ liệu gốc chuẩn xác từ portfolio.html
    ├── firebase/
    │   ├── config.ts               # Khởi tạo Firebase App, Firestore và Auth
    │   └── errors.ts               # Xử lý lỗi Firestore có cấu trúc
    ├── services/
    │   └── siteService.ts          # Thao tác đọc/ghi Firestore cho siteContent & projects
    ├── types/
    │   └── portfolio.ts            # Định nghĩa TypeScript interfaces
    ├── utils/
    │   ├── markdown.tsx            # Trình biên dịch Markdown an toàn cho bài viết kỹ thuật
    │   ├── slugify.ts              # Xử lý tạo slug URL từ tiếng Việt có dấu
    │   └── slugify.test.ts         # Unit test cho logic tạo slug
    ├── components/
    │   ├── public/
    │   │   ├── Header.tsx          # Topbar wordmark & navigation (không lộ admin)
    │   │   ├── Hero.tsx            # Hero section với Monogram & Side notes
    │   │   ├── Ticker.tsx          # Ticker lĩnh vực quan tâm
    │   │   ├── ProjectArtwork.tsx  # Khối đồ họa kỹ thuật Swiss hoặc ảnh cover
    │   │   ├── ProjectsList.tsx    # Danh sách dự án đã xuất bản (Selected Work)
    │   │   ├── About.tsx           # Mục câu chuyện cá nhân & định hướng
    │   │   ├── Toolkit.tsx         # Nhóm kỹ năng & công nghệ
    │   │   └── ContactFooter.tsx   # Thông tin liên hệ nền đen & chân trang
    │   └── admin/
    │       ├── ProjectFormModal.tsx# Form thêm/sửa dự án kèm preview ảnh & Markdown
    │       ├── ConfirmDialog.tsx   # Hộp thoại xác nhận trước khi xóa dự án
    │       └── Toast.tsx           # Thông báo trạng thái thao tác
    └── pages/
        ├── PublicPortfolio.tsx     # Giao diện trang chủ công khai (/)
        ├── ProjectDetail.tsx       # Giao diện chi tiết dự án (/projects/:slug)
        └── admin/
            ├── AdminLogin.tsx      # Giao diện đăng nhập CMS riêng (/admin)
            └── AdminDashboard.tsx  # Bảng điều khiển quản trị Overview, Projects, Settings
```

---

## 2. NHỮNG FILE CẦN CẤU HÌNH

1. `firestore.rules`:
   - Phân quyền Admin dựa trên collection `admins/{uid}` trong Firestore (`exists(/databases/$(database)/documents/admins/$(request.auth.uid))`).
   - Không hardcode email cá nhân hay mật khẩu vào rules.
2. `firebase-applet-config.json`:
   - Chứa Firebase Web App Config (các trường công khai của client SDK).
3. `firebase.json`:
   - Đã cấu hình rewrites chuyển mọi request về `/index.html` để đảm bảo khi truy cập trực tiếp `/admin` hoặc `/projects/:slug` trên Firebase Hosting không bị lỗi 404.

---

## 3. FIRESTORE SECURITY RULES

Toàn bộ quy tắc bảo mật nằm trong file `firestore.rules`.
- Khách truy cập công khai:
  - Chỉ có quyền đọc `siteContent/main`, `categories`, `tags`, `customFields`, `pageSections`.
  - Chỉ có quyền đọc danh sách và chi tiết các dự án có `status == 'published'`. Bản nháp (`draft`) và lưu trữ (`archived`) hoàn toàn bị chặn ở tầng database.
  - Tuyệt đối không thể đọc `mediaReferences` hoặc ghi/sửa/xóa bất kỳ tài liệu nào.
- Quản trị viên:
  - Xác thực qua Firebase Authentication kết hợp kiểm tra UID trong collection `admins/{uid}`.
  - Có toàn quyền CRUD trên tất cả collections của CMS.
  - Ngăn chặn hoàn toàn việc người lạ tự cấp quyền admin cho mình.

---

## 4. HƯỚNG DẪN TẠO TÀI KHOẢN ADMIN

### Bước 1: Mở Firebase Console
1. Truy cập [https://console.firebase.google.com](https://console.firebase.google.com).
2. Chọn dự án Firebase của bạn (ví dụ: `metal-torch-kwk2q`).

### Bước 2: Bật Email/Password Provider
1. Vào mục **Build** → **Authentication**.
2. Chọn tab **Sign-in method**.
3. Chọn **Email/Password** → Bật switch **Enable** → Nhấn **Save**.

### Bước 3: Tạo tài khoản Quản trị viên
1. Vẫn trong mục **Authentication**, chuyển sang tab **Users**.
2. Nhấn nút **Add user**.
3. Nhập Email quản trị của bạn (ví dụ: `admin@example.com`).
4. Nhập Mật khẩu an toàn do bạn chọn.
5. Nhấn **Add user**.
6. Sao chép chuỗi **User UID** vừa tạo (dãy ký tự dạng `xYz123...`).

### Bước 4: Kích hoạt quyền Admin
- Trong Firebase Console → **Firestore Database** → Nhấn **Start collection** → Nhập Collection ID là `admins` → Document ID dán chính chuỗi **User UID** vừa sao chép ở Bước 3 → Tạo trường `role: "admin"` và `email: "<your-admin-email>"` → Lưu lại.
- (Tùy chọn local dev) Tạo file `.env.local` từ `.env.example` (không commit lên Git) nếu cần cấu hình `VITE_CONTACT_EMAIL` cục bộ.

---

## 5. HƯỚNG DẪN DEPLOY LÊN FIREBASE HOSTING (SPARK FREE TIER)

### Bước 1: Cài đặt Firebase CLI (nếu trên máy cá nhân)
```bash
npm install -g firebase-tools
```

### Bước 2: Đăng nhập Firebase
```bash
firebase login
```

### Bước 3: Build website thành thư mục tĩnh
```bash
npm run build
```
Lệnh này sẽ tạo ra thư mục `dist/` chứa toàn bộ HTML, CSS và JavaScript đã tối ưu hóa.

### Bước 4: Triển khai lên Firebase Hosting
```bash
firebase deploy --only hosting
```
Hoặc nếu muốn cập nhật cả Security Rules:
```bash
firebase deploy
```

Sau khi deploy thành công, Firebase sẽ cấp cho bạn tên miền miễn phí dạng:
- `https://your-project-id.web.app`
- `https://your-project-id.firebaseapp.com`

Bạn có thể gắn thêm tên miền tùy chỉnh cá nhân (Custom Domain - ví dụ `luan.dev` hoặc `nguyenthanhluan.com`) hoàn toàn miễn phí trên Firebase Hosting Spark Plan.

---

## 6. SỬ DỤNG TRANG QUẢN TRỊ (ADMIN CMS)

- Truy cập trực tiếp đường dẫn: `https://your-domain.web.app/admin`
- Nhập email và mật khẩu admin đã tạo.
- **Tab 1 - Overview**: Theo dõi số lượng dự án, trạng thái published/draft và nạp nhanh dữ liệu mẫu nếu cần.
- **Tab 2 - Projects**:
  - Nhấn **+ Thêm dự án mới**: Nhập tên (slug tự sinh), chọn danh mục, mô tả ngắn, ảnh đại diện, tags công nghệ, link GitHub/Demo và nội dung Markdown.
  - Có sẵn chức năng xem trước ảnh (Live Image Preview) và xem trước Markdown (Live Markdown Preview).
  - Có thể chọn **Lưu bản nháp (Draft)** hoặc **Xuất bản (Publish)**.
  - Thao tác Xóa dự án luôn có hộp thoại cảnh báo xác nhận.
- **Tab 3 - Website Settings**:
  - Chỉnh sửa tên hiển thị, tiêu đề Hero, nội dung giới thiệu About, học vấn, kỹ năng, email liên hệ và footer mà không cần sửa code.
  - Nhấn **Lưu cấu hình Website** để cập nhật ngay lập tức lên Firestore.
