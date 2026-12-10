import { Project, SiteContent } from '../types/portfolio';

export const DEFAULT_SITE_CONTENT: SiteContent = {
  hero: {
    eyebrow: 'Portfolio cá nhân / 2026',
    headlineFirst: 'Học bằng cách',
    headlineSecond: 'tạo ra.',
    description:
      'Xin chào, mình là Luân — sinh viên Kỹ thuật và Công nghệ, quan tâm đến hệ thống nhúng, IoT và cách đưa công nghệ vào các hoạt động giáo dục STEM. Mình thích bắt đầu từ một vấn đề nhỏ, thử nghiệm và hoàn thiện nó thành sản phẩm.',
    primaryLinkText: 'Khám phá dự án',
    secondaryLinkText: 'Một chút về mình',
    monogram: 'L.',
    portraitLabel: 'Hình ảnh cá nhân / thay tại đây',
    sideNoteLeft: 'Based in Vietnam',
    sideNoteRight: 'Engineering · Education',
    tickerItems: [
      '01 Embedded systems',
      '02 Internet of Things',
      '03 STEM education',
      '04 Making & learning',
    ],
  },
  about: {
    sectionTitle: 'Không chỉ học cách dùng công nghệ.',
    lead: 'Mình muốn hiểu cách mọi thứ hoạt động — rồi tìm cách biến kiến thức đó thành thứ người khác có thể nhìn thấy, chạm vào và học được.',
    copy: 'Mình đang theo đuổi hướng giao thoa giữa kỹ thuật và giáo dục. Trong quá trình học, mình thường tự lắp mạch, viết chương trình, kiểm tra lỗi và ghi lại cách một hệ thống vận hành. Song song với đó là sự quan tâm đến việc thiết kế bài học và mô hình STEM có tính thực hành, gần gũi với người học.',
    education: 'Trường Đại học Sư phạm Hà Nội · Kỹ thuật & Công nghệ',
    focus: 'Embedded systems, IoT và giáo dục STEM',
    approach: 'Thực hành · Thử nghiệm · Chia sẻ kiến thức',
  },
  education: 'Trường Đại học Sư phạm Hà Nội · Kỹ thuật & Công nghệ',
  skills: {
    categories: [
      {
        title: 'Hardware & IoT',
        skills: ['Arduino', 'ESP32', 'Sensor', 'LCD I2C', 'Relay', 'Basic circuits'],
      },
      {
        title: 'Software',
        skills: ['C / C++', 'HTML', 'CSS', 'Arduino IDE', 'PlatformIO', 'Python'],
      },
      {
        title: 'Education',
        skills: [
          'STEM',
          'Project-based learning',
          'Lesson design',
          'Technical writing',
          'Teaching',
        ],
      },
    ],
  },
  contacts: {
    sectionTitle: 'Cùng làm điều gì đó thú vị.',
    email: import.meta.env?.VITE_CONTACT_EMAIL || 'contact@example.com',
  },
  socialLinks: {
    githubUrl: 'https://github.com',
    linkedinUrl: 'https://linkedin.com',
  },
  footer: {
    copyright: '© 2026 Nguyễn Thành Luân',
    tagline: 'Designed with curiosity.',
    backToTopText: 'Back to top ↑',
  },
};

export const DEFAULT_PROJECTS: Project[] = [
  {
    id: 'project-001',
    title: 'Bộ điều khiển nhiệt độ phòng',
    slug: 'bo-dieu-khien-nhiet-do-phong',
    category: 'Embedded Systems',
    year: '2026',
    summary: 'Arduino Uno / DHT11 / LCD I2C / Relay',
    technologies: ['Arduino Uno', 'DHT11', 'LCD I2C', 'Relay', 'C++'],
    status: 'published',
    featured: true,
    displayOrder: 1,
    artType: 'control-panel',
    githubUrl: 'https://github.com',
    content: `## Mô tả vấn đề
Trong môi trường phòng học thí nghiệm hoặc phòng làm việc, nhiệt độ môi trường tăng cao bất thường gây ảnh hưởng đến hiệu suất và thiết bị. Việc tự động hóa giám sát nhiệt độ và kích hoạt hệ thống làm mát/quạt thông gió là cần thiết.

## Mục tiêu dự án
- Đo đạc chính xác nhiệt độ và độ ẩm phòng theo thời gian thực.
- Hiển thị trực quan dữ liệu lên màn hình LCD I2C nhỏ gọn.
- Tự động đóng ngắt relay kích hoạt quạt khi nhiệt độ vượt ngưỡng cài đặt (ví dụ: > 30°C).

## Linh kiện và công nghệ sử dụng
- Vi điều khiển Arduino Uno R3.
- Cảm biến nhiệt độ & độ ẩm DHT11.
- Màn hình LCD 1602 kèm module giao tiếp I2C.
- Module Relay 1 kênh kích mức thấp (Low Trigger).
- Mạch nguồn hạ áp ổn định 5V.

## Nguyên lý hoạt động
1. Cảm biến DHT11 lấy mẫu chu kỳ mỗi 2 giây và gửi xung dữ liệu về vi điều khiển qua 1 chân Digital.
2. Vi điều khiển giải mã tín hiệu, tính toán giá trị nhiệt độ (°C) và hiển thị lên LCD.
3. So sánh với giá trị ngưỡng: nếu nhiệt độ >= ngưỡng, chân kích Relay chuyển sang mức LOW để đóng tiếp điểm cấp điện cho thiết bị ngoại vi.

## Quá trình thực hiện
- Lắp ráp sơ đồ nguyên lý trên breadboard và kiểm tra điện áp các chân.
- Viết chương trình đọc cảm biến, xử lý debouncing và cập nhật màn hình LCD không gây nghẽn luồng.
- Kiểm thử ngưỡng kích hoạt trong điều kiện gia nhiệt bằng đèn hồng ngoại.

## Kết quả đạt được
Hệ thống vận hành ổn định 24/7, sai số nhiệt độ dưới ±1°C, tốc độ phản hồi đóng ngắt relay ngay tức thì khi vượt ngưỡng.`,
  },
  {
    id: 'project-002',
    title: 'Điều khiển thiết bị qua Wi-Fi',
    slug: 'dieu-khien-thiet-bi-qua-wifi',
    category: 'IoT / Smart Home',
    year: '2026',
    summary: 'ESP32 / Web interface / Relay module',
    technologies: ['ESP32', 'Web Interface', 'Relay Module', 'Wi-Fi', 'HTML/CSS'],
    status: 'published',
    featured: true,
    displayOrder: 2,
    artType: 'circuit',
    githubUrl: 'https://github.com',
    content: `## Mô tả vấn đề
Nhu cầu điều khiển các thiết bị điện gia dụng hoặc mô hình phòng học thông minh từ xa qua mạng nội bộ mà không cần phụ thuộc vào dịch vụ đám mây bên thứ ba có phí hoặc chậm trễ.

## Mục tiêu dự án
- Xây dựng Web Server cục bộ nhúng trực tiếp trên vi điều khiển ESP32.
- Giao diện người dùng Web responsive, thân thiện, tải nhanh trên điện thoại và máy tính.
- Điều khiển trạng thái bật/tắt của nhiều kênh relay với phản hồi hai chiều ngay lập tức.

## Linh kiện và công nghệ sử dụng
- Bo mạch phát triển ESP32 NodeMCU-32S.
- Module Relay 4 kênh cách ly quang (Optocoupler).
- Thư viện ESPAsyncWebServer & WebSockets trên Arduino framework.
- HTML, CSS và JavaScript thuần nhúng trong Flash SPIFFS/LittleFS.

## Nguyên lý hoạt động
- ESP32 kết nối mạng Wi-Fi gia đình hoặc tự phát Wi-Fi Access Point (AP Mode).
- Khởi tạo Web Server bất đồng bộ; khi client kết nối, server trả về giao diện điều khiển.
- Các lệnh bấm nút trên web gửi gói tin WebSocket tới ESP32 để kích chân GPIO điều khiển Relay tương ứng và đồng bộ trạng thái ngay tới mọi thiết bị đang xem.

## Quá trình thực hiện
- Tối ưu mã nguồn HTML/CSS thu gọn (minified) để giảm thiểu tiêu thụ RAM trên ESP32.
- Xử lý cơ chế an toàn: lưu trạng thái relay vào bộ nhớ flash NVS để khôi phục khi mất điện đột ngột.
- Kiểm thử tải với 10 thiết bị truy cập đồng thời trong mạng LAN.

## Kết quả đạt được
Hệ thống phản hồi điều khiển trong vòng dưới 50ms, không gặp hiện tượng treo chip khi chạy liên tục.`,
  },
  {
    id: 'project-003',
    title: 'Thiết kế hoạt động học tập STEM',
    slug: 'thiet-ke-hoat-dong-hoc-tap-stem',
    category: 'STEM Education',
    year: 'Ongoing',
    summary: 'Learning design / Arduino / Project-based learning',
    technologies: ['Learning Design', 'Arduino', 'Project-based learning', 'Pedagogy'],
    status: 'published',
    featured: true,
    displayOrder: 3,
    artType: 'learning-board',
    content: `## Mô tả vấn đề
Học sinh và người mới bắt đầu thường gặp rào cản lớn khi tiếp cận lập trình phần cứng do kiến thức điện tử trừu tượng, dễ nản lòng khi gặp lỗi nối dây hoặc cú pháp code.

## Mục tiêu dự án
- Thiết kế chuỗi bài học thực hành STEM theo mô hình 3 giai đoạn: Explore (Khám phá) -> Build (Chế tạo) -> Reflect (Suy ngẫm & Cải tiến).
- Tài liệu hóa hướng dẫn từng bước trực quan, dễ hiểu bằng tiếng Việt kèm sơ đồ lắp ráp màu.
- Phát triển các bộ kit thực hành chi phí thấp dễ nhân rộng trong các câu lạc bộ trường học.

## Phương pháp sư phạm và công cụ
- Dạy học theo dự án (Project-Based Learning - PBL).
- Phương pháp Design Thinking (Tư duy thiết kế) áp dụng vào kỹ thuật.
- Phần mềm mô phỏng mạch Tinkercad & Wokwi giúp học sinh thử nghiệm trước khi đấu dây thật.
- Tài liệu học tập định dạng PDF và slide trực quan.

## Quá trình thực hiện
- Thử nghiệm các chủ đề mạch cơ bản: đèn giao thông thông minh, chuông báo thức cảm ứng ánh sáng, máy tưới cây tự động.
- Thu thập phản hồi từ học sinh và sinh viên để tinh chỉnh thời lượng bài học và mức độ thử thách.
- Xây dựng rubric đánh giá năng lực giải quyết vấn đề và tư duy sáng tạo của người học.

## Kết quả đạt được
Tạo ra bộ tài liệu thực hành 5 chuyên đề STEM nhúng đã được triển khai thử nghiệm hiệu quả, giúp nâng cao hứng thú học tập và khả năng tự nghiên cứu công nghệ của học sinh.`,
  },
];
