const express = require('express');
const { body, validationResult, query } = require('express-validator');
const db = require('../database');
const router = express.Router();

// GET /api/products - Lấy danh sách sản phẩm
router.get('/', [
    query('category').optional().isString(),
    query('search').optional().isString(),
    query('page').optional().isInt({ min: 1 }),
    query('limit').optional().isInt({ min: 1, max: 100 })
], (req, res) => {
    try {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            return res.status(400).json({ errors: errors.array() });
        }

        let products = [];

        if (req.query.search) {
            products = db.searchProducts(req.query.search);
        } else if (req.query.category) {
            products = db.getProductsByCategory(req.query.category);
        } else {
            products = db.getAllProducts();
        }

        // Phân trang
        const page = parseInt(req.query.page) || 1;
        const limit = parseInt(req.query.limit) || 12;
        const startIndex = (page - 1) * limit;
        const endIndex = startIndex + limit;

        const totalProducts = products.length;
        const totalPages = Math.ceil(totalProducts / limit);
        const paginatedProducts = products.slice(startIndex, endIndex);

        // Thêm thông tin category vào mỗi sản phẩm
        const productsWithCategory = paginatedProducts.map(product => {
            const category = db.getCategoryById(product.categoryId);
            return {
                ...product,
                category: category ? category.name : 'Không xác định'
            };
        });

        res.json({
            products: productsWithCategory,
            pagination: {
                currentPage: page,
                totalPages,
                totalItems: totalProducts,
                itemsPerPage: limit,
                hasNext: page < totalPages,
                hasPrev: page > 1
            }
        });
    } catch (error) {
        console.error('Error fetching products:', error);
        res.status(500).json({ error: 'Lỗi khi lấy danh sách sản phẩm' });
    }
});

// GET /api/products/:id - Lấy chi tiết sản phẩm
router.get('/:id', (req, res) => {
    try {
        const product = db.getProductById(req.params.id);

        if (!product) {
            return res.status(404).json({ error: 'Không tìm thấy sản phẩm' });
        }

        // Thêm thông tin category
        const category = db.getCategoryById(product.categoryId);
        const productWithCategory = {
            ...product,
            category: category || { name: 'Không xác định' }
        };

        // Lấy sản phẩm liên quan (cùng category)
        const relatedProducts = db.getProductsByCategory(product.categoryId)
            .filter(p => p.id !== product.id)
            .slice(0, 4)
            .map(p => ({
                id: p.id,
                name: p.name,
                price: p.price,
                unit: p.unit,
                image: p.image
            }));

        res.json({
            product: productWithCategory,
            relatedProducts
        });
    } catch (error) {
        console.error('Error fetching product:', error);
        res.status(500).json({ error: 'Lỗi khi lấy thông tin sản phẩm' });
    }
});

// GET /api/products/featured/list - Lấy sản phẩm nổi bật
router.get('/featured/list', (req, res) => {
    try {
        const allProducts = db.getAllProducts();

        // Lấy 8 sản phẩm có stockQuantity cao nhất làm sản phẩm nổi bật
        const featuredProducts = allProducts
            .sort((a, b) => b.stockQuantity - a.stockQuantity)
            .slice(0, 8)
            .map(product => {
                const category = db.getCategoryById(product.categoryId);
                return {
                    ...product,
                    category: category ? category.name : 'Không xác định'
                };
            });

        res.json({ products: featuredProducts });
    } catch (error) {
        console.error('Error fetching featured products:', error);
        res.status(500).json({ error: 'Lỗi khi lấy sản phẩm nổi bật' });
    }
});

module.exports = router;