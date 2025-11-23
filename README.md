# 🌱 LKD - Vì nền nông nghiệp Việt

Website chính thức của LKD - chuyên cung cấp dinh dưỡng cây trồng và thuốc bảo vệ thực vật chất lượng cao, đồng hành cùng nông dân Việt Nam phát triển bền vững.

## ✨ Tính năng chính

### 🛒 Sản phẩm
- **Danh mục đa dạng**: Thuốc trừ sâu, phân bón, hạt giống, dụng cụ nông nghiệp
- **Tìm kiếm & lọc**: Tìm kiếm theo tên, lọc theo danh mục
- **Thông tin chi tiết**: Giá, nhà sản xuất, hoạt chất, cách sử dụng
- **Sản phẩm nổi bật**: Hiển thị sản phẩm được ưa chuộng
- **Sản phẩm liên quan**: Gợi ý sản phẩm cùng danh mục

### 📰 Tin tức nông nghiệp
- **Tin tức cập nhật**: Kỹ thuật canh tác, thông tin thị trường
- **Tìm kiếm tin tức**: Tìm theo tiêu đề, nội dung, tag
- **Tin nổi bật**: Tin tức quan trọng được đánh dấu
- **Phân loại tag**: Dễ dàng tìm tin theo chủ đề

### 🎨 Giao diện & UX
- **Responsive design**: Tương thích mọi thiết bị
- **Không cần đăng nhập**: Truy cập tự do tất cả nội dung
- **SPA (Single Page Application)**: Chuyển trang mượt mà
- **Bootstrap 5**: Giao diện hiện đại, đẹp mắt

## 🚀 Cài đặt và chạy

### Yêu cầu hệ thống
- Node.js >= 16.0.0
- npm >= 8.0.0

### Bước 1: Clone dự án
```bash
git clone <repository-url>
cd agri
```

### Bước 2: Cài đặt dependencies
```bash
npm install
```

### Bước 3: Cài đặt nodemon cho development (tùy chọn)
```bash
npm install -g nodemon
# hoặc
npm install --save-dev nodemon
```

### Bước 4: Chạy ứng dụng

#### Production mode:
```bash
npm start
```

#### Development mode (với auto-reload):
```bash
npm run dev
```

### Bước 5: Truy cập ứng dụng
Mở trình duyệt và truy cập: `http://localhost:3000`

## 📁 Cấu trúc dự án

```
agri/
├── src/                    # Source code backend
│   ├── routes/            # API routes
│   │   ├── products.js    # API sản phẩm
│   │   ├── categories.js  # API danh mục
│   │   └── news.js        # API tin tức
│   ├── database.js        # Database logic
│   └── server.js          # Server chính
├── public/                # Frontend files
│   ├── css/
│   │   └── style.css      # CSS tùy chỉnh
│   ├── js/
│   │   └── app.js         # JavaScript frontend
│   ├── images/            # Hình ảnh
│   └── index.html         # Trang chính
├── data/                  # Database files
│   └── db.json           # LowDB database
├── package.json
└── README.md
```

## 🔧 API Endpoints

### Sản phẩm
- `GET /api/products` - Danh sách sản phẩm
- `GET /api/products/:id` - Chi tiết sản phẩm
- `GET /api/products/featured/list` - Sản phẩm nổi bật

### Danh mục
- `GET /api/categories` - Danh sách danh mục
- `GET /api/categories/:id` - Chi tiết danh mục

### Tin tức
- `GET /api/news` - Danh sách tin tức
- `GET /api/news/:id` - Chi tiết tin tức
- `GET /api/news/featured/latest` - Tin nổi bật mới nhất

### Tham số query phổ biến
- `page`: Số trang (mặc định: 1)
- `limit`: Số item mỗi trang (mặc định: 10-12)
- `search`: Tìm kiếm theo từ khóa
- `category`: Lọc theo danh mục (chỉ products)
- `featured`: Chỉ lấy nội dung nổi bật (chỉ news)

## 🛠️ Công nghệ sử dụng

### Backend
- **Node.js + Express.js**: Web framework
- **LowDB**: JSON database nhẹ
- **Express Validator**: Validation request
- **Helmet**: Security middleware
- **Rate Limiting**: Chống spam
- **CORS**: Cross-origin support

### Frontend
- **HTML5 + CSS3**: Markup & styling
- **Bootstrap 5**: CSS framework
- **JavaScript ES6+**: Client logic
- **Font Awesome**: Icons
- **Responsive Design**: Mobile-first

## 📊 Dữ liệu mẫu

Ứng dụng đi kèm với dữ liệu mẫu bao gồm:
- 4 danh mục sản phẩm chính
- 3+ sản phẩm mẫu mỗi danh mục
- 3+ tin tức nông nghiệp
- Hình ảnh placeholder SVG

## 🔒 Bảo mật

- **Helmet**: Bảo vệ HTTP headers
- **Rate Limiting**: Giới hạn requests
- **Input Validation**: Validate dữ liệu đầu vào
- **CORS**: Kiểm soát cross-origin
- **No Authentication**: Phù hợp cho website công khai

## 📱 Tương thích thiết bị

- ✅ Desktop (1200px+)
- ✅ Tablet (768px - 1199px)  
- ✅ Mobile (320px - 767px)
- ✅ Các trình duyệt hiện đại

## 🚀 Triển khai

### Heroku
```bash
# Cài Heroku CLI
heroku create agroshop-vietnam
git push heroku main
```

### Vercel
```bash
# Cài Vercel CLI
vercel --prod
```

### VPS/Server
```bash
# Clone và setup trên server
git clone <repo>
cd agri
npm install --production
pm2 start src/server.js --name agroshop
```

## 🤝 Đóng góp

1. Fork dự án
2. Tạo feature branch: `git checkout -b feature/amazing-feature`
3. Commit changes: `git commit -m 'Add amazing feature'`
4. Push branch: `git push origin feature/amazing-feature`
5. Tạo Pull Request

## 📧 Liên hệ

- **Email**: info@agroshop.vn
- **Hotline**: 1900-AGRI (2474)
- **Website**: [agroshop.vn](http://localhost:3000)

## 📄 License

Dự án được phân phối dưới giấy phép ISC. Xem file `LICENSE` để biết thêm chi tiết.

---

**Made with 💚 for Vietnamese Agriculture**