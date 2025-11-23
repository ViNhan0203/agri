const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

// Generate unique ID
function generateId() {
    return crypto.randomBytes(10).toString('hex');
}

class Database {
    constructor() {
        this.dbPath = path.join(__dirname, '..', 'data', 'db.json');
        this.ensureDataDir();
        this.data = this.loadData();
        this.initializeDefaultData();
        this.saveData();
    }

    ensureDataDir() {
        const dataDir = path.dirname(this.dbPath);
        if (!fs.existsSync(dataDir)) {
            fs.mkdirSync(dataDir, { recursive: true });
        }
    }

    loadData() {
        try {
            if (fs.existsSync(this.dbPath)) {
                const rawData = fs.readFileSync(this.dbPath, 'utf8');
                return JSON.parse(rawData);
            }
        } catch (error) {
            console.warn('Could not load database file, starting fresh');
        }

        return {
            products: [],
            categories: [],
            news: []
        };
    }

    saveData() {
        try {
            fs.writeFileSync(this.dbPath, JSON.stringify(this.data, null, 2));
        } catch (error) {
            console.error('Error saving database:', error);
        }
    }

    initializeDefaultData() {
        // Khởi tạo danh mục sản phẩm mặc định
        if (this.data.categories.length === 0) {
            const defaultCategories = [
                {
                    id: generateId(),
                    name: 'Dinh dưỡng cây trồng',
                    description: 'Phân bón NPK, phân lá, vi lượng giúp cây phát triển khỏe mạnh',
                    image: '/images/categories/nutrition.jpg',
                    createdAt: new Date().toISOString()
                },
                {
                    id: generateId(),
                    name: 'Thuốc bảo vệ thực vật',
                    description: 'Thuốc trừ sâu, thuốc trừ nấm, thuốc diệt cỏ an toàn hiệu quả',
                    image: '/images/categories/protection.jpg',
                    createdAt: new Date().toISOString()
                },
                {
                    id: generateId(),
                    name: 'Chế phẩm sinh học',
                    description: 'Sản phẩm sinh học thân thiện môi trường, bền vững',
                    image: '/images/categories/bio.jpg',
                    createdAt: new Date().toISOString()
                },
                {
                    id: generateId(),
                    name: 'Dụng cụ & thiết bị',
                    description: 'Máy phun thuốc, dụng cụ đo lường, thiết bị nông nghiệp',
                    image: '/images/categories/equipment.jpg',
                    createdAt: new Date().toISOString()
                }
            ];
            this.data.categories = defaultCategories;
        }

        // Khởi tạo sản phẩm mẫu
        if (this.data.products.length === 0) {
            const nutritionCategory = this.data.categories.find(c => c.name === 'Dinh dưỡng cây trồng');
            const protectionCategory = this.data.categories.find(c => c.name === 'Thuốc bảo vệ thực vật');
            const bioCategory = this.data.categories.find(c => c.name === 'Chế phẩm sinh học');

            const defaultProducts = [
                {
                    id: generateId(),
                    name: 'NPK DOXACO 21-21-21+ME',
                    description: 'Phân bón tổng hợp dạng bột cao cấp, kết hợp ba dưỡng chất đa lượng với hệ vi lượng ME giúp cây sầu riêng phát triển toàn diện.',
                    price: 280000,
                    unit: 'bao 25kg',
                    categoryId: nutritionCategory.id,
                    image: '/images/products/npk-doxaco.jpg',
                    inStock: true,
                    stockQuantity: 150,
                    manufacturer: 'DOXACO',
                    activeIngredient: 'N: 21%, P2O5: 21%, K2O: 21% + ME',
                    usage: 'Bón gốc 300-500g/cây, hòa tan với nước tưới 2-3 lần/tháng',
                    createdAt: new Date().toISOString()
                },
                {
                    id: generateId(),
                    name: 'NPK DOXACO 8-52-17+ME',
                    description: 'Tạo mầm khỏe, nuôi rễ mạnh, sẵn sàng bung bông trúng vụ. Công thức lân cao đặc biệt cho giai đoạn ra hoa.',
                    price: 320000,
                    unit: 'bao 25kg',
                    categoryId: nutritionCategory.id,
                    image: '/images/products/npk-8-52-17.jpg',
                    inStock: true,
                    stockQuantity: 120,
                    manufacturer: 'DOXACO',
                    activeIngredient: 'N: 8%, P2O5: 52%, K2O: 17% + ME',
                    usage: 'Bón trước ra hoa 15-20 ngày, 200-300g/cây trưởng thành',
                    createdAt: new Date().toISOString()
                },
                {
                    id: generateId(),
                    name: 'Haifa MKP 0-52-34',
                    description: 'Phân bón lá cao cấp của Israel giúp tạo mầm hoa, ra rễ mạnh, làm già bộ lá. Tan hoàn toàn, không tạp chất.',
                    price: 450000,
                    unit: 'bao 25kg',
                    categoryId: nutritionCategory.id,
                    image: '/images/products/haifa-mkp.jpg',
                    inStock: true,
                    stockQuantity: 80,
                    manufacturer: 'Haifa - Israel',
                    activeIngredient: 'P2O5: 52%, K2O: 34%',
                    usage: 'Phun lá 2-3g/lít nước, 7-10 ngày/lần',
                    createdAt: new Date().toISOString()
                },
                {
                    id: generateId(),
                    name: 'Poly-Feed 30-20-10+ME',
                    description: 'Phân bón lá siêu đậm đặc giúp cây ra chồi mạnh, nuôi trái lớn nhanh. Hệ vi lượng dạng chelate dễ hấp thu.',
                    price: 380000,
                    unit: 'bao 25kg',
                    categoryId: nutritionCategory.id,
                    image: '/images/products/poly-feed.jpg',
                    inStock: true,
                    stockQuantity: 90,
                    manufacturer: 'Haifa - Israel',
                    activeIngredient: 'N: 30%, P2O5: 20%, K2O: 10% + ME',
                    usage: 'Phun lá 2-3g/lít nước, bón gốc 300-400g/cây',
                    createdAt: new Date().toISOString()
                },
                {
                    id: generateId(),
                    name: 'Nova Pekacid 0-60-20',
                    description: 'Phân bón hỗn hợp NPK với hàm lượng lân cao, kích thích phân hóa mầm hoa, thúc đẩy cây ra hoa đồng loạt.',
                    price: 420000,
                    unit: 'bao 25kg',
                    categoryId: nutritionCategory.id,
                    image: '/images/products/nova-pekacid.jpg',
                    inStock: true,
                    stockQuantity: 70,
                    manufacturer: 'Nova',
                    activeIngredient: 'P2O5: 60%, K2O: 20%',
                    usage: 'Phun lá 1-2g/lít nước, giai đoạn chuẩn bị ra hoa',
                    createdAt: new Date().toISOString()
                }
            ];
            this.data.products = defaultProducts;
        }

        // Khởi tạo tin tức mẫu
        if (this.data.news.length === 0) {
            const defaultNews = [
                {
                    id: generateId(),
                    title: 'Chăm sóc cây sầu riêng từ 2 năm tuổi đến trước khi ra hoa',
                    summary: 'Hướng dẫn chi tiết giai đoạn kiến thiết cơ bản cuối - cây hoàn chỉnh thân tán và chuẩn bị sinh sản (ra hoa).',
                    content: `
## Chăm sóc cây sầu riêng từ 2 năm tuổi đến trước khi ra hoa

### Giai đoạn phát triển
Sau khi cây sầu riêng được 2 năm tuổi trở lên, đây là giai đoạn kiến thiết cơ bản cuối – tức là cây đã hoàn chỉnh thân – tán và bắt đầu chuẩn bị sinh sản (ra hoa). Nếu chăm đúng hướng, cây sẽ bắt đầu ra hoa từ năm 3 – 4.

### 1. Chăm sóc dinh dưỡng
- **NPK cân đối**: Sử dụng NPK DOXACO 21-21-21+ME để duy trì sự phát triển ổn định
- **Chuẩn bị ra hoa**: Chuyển sang NPK 8-52-17+ME trước ra hoa 15-20 ngày
- **Phân hữu cơ**: Bón phân chuồng hoai mục kết hợp với phân NPK

### 2. Quản lý tán lá
- Tỉa bớt cành tạo tán thông thoáng
- Loại bỏ cành bệnh, cành khô, cành mọc ngược
- Giữ tán lá đủ che phủ nhưng không quá dày

### 3. Tưới nước và chăm sóc đất
- Tưới đều đặn, tránh úng ngập
- Làm cỏ định kỳ xung quanh gốc cây
- Bón phân theo từng giai đoạn sinh trưởng
          `,
                    image: '/images/news/sau-rieng-care.jpg',
                    author: 'Chuyên gia LKD',
                    publishedAt: new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString(),
                    tags: ['sầu riêng', 'chăm sóc cây', 'dinh dưỡng'],
                    featured: true,
                    createdAt: new Date().toISOString()
                },
                {
                    id: generateId(),
                    title: 'NPK DOXACO - Giải pháp dinh dưỡng tổng thể cho cây trồng',
                    summary: 'Tìm hiểu về dòng sản phẩm NPK DOXACO với công thức cân đối, giúp cây trồng phát triển khỏe mạnh.',
                    content: `
## NPK DOXACO - Giải pháp dinh dưỡng tổng thể

### Ưu điểm vượt trội
NPK DOXACO là dòng phân bón cao cấp được nghiên cứu và sản xuất theo công nghệ hiện đại:

- **Công thức cân đối**: Tỷ lệ N-P-K phù hợp cho từng giai đoạn sinh trưởng
- **Vi lượng ME**: Bổ sung đầy đủ vi lượng cần thiết
- **Tan hoàn toàn**: Không để lại cặn, dễ hấp thu
- **An toàn môi trường**: Thân thiện với đất và nước

### Các sản phẩm chính
- **NPK 21-21-21+ME**: Dưỡng cây cân đối, hồi phục nhanh
- **NPK 8-52-17+ME**: Tạo mầm khỏe, nuôi rễ mạnh
- **NPK 15-30-15+ME**: Dưỡng bông mạnh, nuôi trái tốt

### Hướng dẫn sử dụng
- Bón gốc: 300-500g/cây trưởng thành
- Pha nước: 2-3g/lít nước để tưới hoặc phun lá
- Tần suất: 2-3 lần/tháng tùy theo giai đoạn sinh trưởng
          `,
                    image: '/images/news/npk-doxaco.jpg',
                    author: 'Kỹ thuật LKD',
                    publishedAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString(),
                    tags: ['NPK DOXACO', 'phân bón', 'dinh dưỡng'],
                    featured: false,
                    createdAt: new Date().toISOString()
                },
                {
                    id: generateId(),
                    title: 'Cam kết chất lượng của LKD - Đảm bảo an toàn, hiệu quả',
                    summary: 'LKD cam kết cung cấp sản phẩm chất lượng cao, ảnh hưởng trực tiếp đến năng suất và chất lượng nông sản.',
                    content: `
## Cam kết chất lượng của LKD

### Tầm nhìn và sứ mệnh
Tại LKD, chúng tôi hiểu rằng phân bón và thuốc bảo vệ thực vật không chỉ là vật tư đầu vào quan trọng mà còn ảnh hưởng trực tiếp đến năng suất, chất lượng nông sản và sức khỏe người tiêu dùng.

### 1. Chất lượng sản phẩm
- **Nguồn gốc rõ ràng**: Nhập khẩu từ các nhà sản xuất uy tín
- **Kiểm tra nghiêm ngặt**: Mỗi lô hàng đều được kiểm tra chất lượng
- **Bảo quản đúng cách**: Kho bãi hiện đại, đảm bảo chất lượng sản phẩm

### 2. Dịch vụ chuyên nghiệp
- **Tư vấn kỹ thuật**: Đội ngũ chuyên gia giàu kinh nghiệm
- **Hỗ trợ 24/7**: Luôn sẵn sàng hỗ trợ nông dân
- **Đào tạo sử dụng**: Hướng dẫn sử dụng đúng cách, hiệu quả

### 3. Cam kết với nông dân
- Giá cả hợp lý, cạnh tranh
- Giao hàng nhanh chóng, đúng hẹn
- Bảo hành chất lượng sản phẩm
- Hỗ trợ kỹ thuật miễn phí

### 4. Bảo vệ môi trường
- Khuyến khích sử dụng sản phẩm thân thiện môi trường
- Hướng dẫn sử dụng đúng liều lượng
- Thu gom bao bì sau sử dụng
          `,
                    image: '/images/news/lkd-commitment.jpg',
                    author: 'Ban lãnh đạo LKD',
                    publishedAt: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString(),
                    tags: ['LKD', 'cam kết chất lượng', 'dịch vụ'],
                    featured: true,
                    createdAt: new Date().toISOString()
                }
            ];
            this.data.news = defaultNews;
        }
    }

    // Product methods
    getAllProducts() {
        return this.data.products;
    }

    getProductById(id) {
        return this.data.products.find(product => product.id === id);
    }

    getProductsByCategory(categoryId) {
        return this.data.products.filter(product => product.categoryId === categoryId);
    }

    searchProducts(query) {
        const searchTerm = query.toLowerCase();
        return this.data.products.filter(product =>
            product.name.toLowerCase().includes(searchTerm) ||
            product.description.toLowerCase().includes(searchTerm) ||
            product.manufacturer.toLowerCase().includes(searchTerm)
        );
    }

    // Category methods
    getAllCategories() {
        return this.data.categories;
    }

    getCategoryById(id) {
        return this.data.categories.find(category => category.id === id);
    }

    // News methods
    getAllNews() {
        return this.data.news.sort((a, b) => new Date(b.publishedAt) - new Date(a.publishedAt));
    }

    getFeaturedNews() {
        return this.data.news.filter(article => article.featured);
    }

    getNewsById(id) {
        return this.data.news.find(article => article.id === id);
    }

    searchNews(query) {
        const searchTerm = query.toLowerCase();
        return this.data.news.filter(article =>
            article.title.toLowerCase().includes(searchTerm) ||
            article.summary.toLowerCase().includes(searchTerm) ||
            article.content.toLowerCase().includes(searchTerm) ||
            article.tags.some(tag => tag.toLowerCase().includes(searchTerm))
        );
    }
}

module.exports = new Database();