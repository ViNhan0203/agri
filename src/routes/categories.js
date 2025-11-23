const express = require('express');
const db = require('../database');
const router = express.Router();

// GET /api/categories - Lấy danh sách danh mục
router.get('/', (req, res) => {
    try {
        const categories = db.getAllCategories();

        // Thêm số lượng sản phẩm cho mỗi danh mục
        const categoriesWithCount = categories.map(category => {
            const productCount = db.getProductsByCategory(category.id).length;
            return {
                ...category,
                productCount
            };
        });

        res.json({ categories: categoriesWithCount });
    } catch (error) {
        console.error('Error fetching categories:', error);
        res.status(500).json({ error: 'Lỗi khi lấy danh sách danh mục' });
    }
});

// GET /api/categories/:id - Lấy chi tiết danh mục
router.get('/:id', (req, res) => {
    try {
        const category = db.getCategoryById(req.params.id);

        if (!category) {
            return res.status(404).json({ error: 'Không tìm thấy danh mục' });
        }

        // Lấy sản phẩm thuộc danh mục này
        const products = db.getProductsByCategory(req.params.id);

        res.json({
            category,
            products,
            productCount: products.length
        });
    } catch (error) {
        console.error('Error fetching category:', error);
        res.status(500).json({ error: 'Lỗi khi lấy thông tin danh mục' });
    }
});

module.exports = router;