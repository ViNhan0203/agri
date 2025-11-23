const express = require('express');
const { body, validationResult, query } = require('express-validator');
const db = require('../database');
const router = express.Router();

// GET /api/news - Lấy danh sách tin tức
router.get('/', [
    query('search').optional().isString(),
    query('featured').optional().isBoolean(),
    query('page').optional().isInt({ min: 1 }),
    query('limit').optional().isInt({ min: 1, max: 50 })
], (req, res) => {
    try {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            return res.status(400).json({ errors: errors.array() });
        }

        let news = [];

        if (req.query.search) {
            news = db.searchNews(req.query.search);
        } else if (req.query.featured === 'true') {
            news = db.getFeaturedNews();
        } else {
            news = db.getAllNews();
        }

        // Phân trang
        const page = parseInt(req.query.page) || 1;
        const limit = parseInt(req.query.limit) || 10;
        const startIndex = (page - 1) * limit;
        const endIndex = startIndex + limit;

        const totalNews = news.length;
        const totalPages = Math.ceil(totalNews / limit);
        const paginatedNews = news.slice(startIndex, endIndex);

        // Format dữ liệu trả về (ẩn content đầy đủ trong danh sách)
        const formattedNews = paginatedNews.map(article => ({
            id: article.id,
            title: article.title,
            summary: article.summary,
            image: article.image,
            author: article.author,
            publishedAt: article.publishedAt,
            tags: article.tags,
            featured: article.featured
        }));

        res.json({
            news: formattedNews,
            pagination: {
                currentPage: page,
                totalPages,
                totalItems: totalNews,
                itemsPerPage: limit,
                hasNext: page < totalPages,
                hasPrev: page > 1
            }
        });
    } catch (error) {
        console.error('Error fetching news:', error);
        res.status(500).json({ error: 'Lỗi khi lấy danh sách tin tức' });
    }
});

// GET /api/news/:id - Lấy chi tiết tin tức
router.get('/:id', (req, res) => {
    try {
        const article = db.getNewsById(req.params.id);

        if (!article) {
            return res.status(404).json({ error: 'Không tìm thấy bài viết' });
        }

        // Lấy tin tức liên quan (cùng tag hoặc featured)
        const relatedNews = db.getAllNews()
            .filter(news =>
                news.id !== article.id && (
                    news.featured === article.featured ||
                    news.tags.some(tag => article.tags.includes(tag))
                )
            )
            .slice(0, 3)
            .map(news => ({
                id: news.id,
                title: news.title,
                summary: news.summary,
                image: news.image,
                publishedAt: news.publishedAt
            }));

        res.json({
            article,
            relatedNews
        });
    } catch (error) {
        console.error('Error fetching news article:', error);
        res.status(500).json({ error: 'Lỗi khi lấy thông tin bài viết' });
    }
});

// GET /api/news/featured/latest - Lấy tin tức nổi bật mới nhất
router.get('/featured/latest', (req, res) => {
    try {
        const featuredNews = db.getFeaturedNews()
            .slice(0, 5)
            .map(article => ({
                id: article.id,
                title: article.title,
                summary: article.summary,
                image: article.image,
                author: article.author,
                publishedAt: article.publishedAt,
                tags: article.tags
            }));

        res.json({ news: featuredNews });
    } catch (error) {
        console.error('Error fetching featured news:', error);
        res.status(500).json({ error: 'Lỗi khi lấy tin tức nổi bật' });
    }
});

// GET /api/news/tags/:tag - Lấy tin tức theo tag
router.get('/tags/:tag', [
    query('page').optional().isInt({ min: 1 }),
    query('limit').optional().isInt({ min: 1, max: 20 })
], (req, res) => {
    try {
        const tag = req.params.tag;
        const allNews = db.getAllNews();

        const tagNews = allNews.filter(article =>
            article.tags.some(articleTag =>
                articleTag.toLowerCase().includes(tag.toLowerCase())
            )
        );

        // Phân trang
        const page = parseInt(req.query.page) || 1;
        const limit = parseInt(req.query.limit) || 10;
        const startIndex = (page - 1) * limit;
        const endIndex = startIndex + limit;

        const totalNews = tagNews.length;
        const totalPages = Math.ceil(totalNews / limit);
        const paginatedNews = tagNews.slice(startIndex, endIndex);

        // Format dữ liệu
        const formattedNews = paginatedNews.map(article => ({
            id: article.id,
            title: article.title,
            summary: article.summary,
            image: article.image,
            author: article.author,
            publishedAt: article.publishedAt,
            tags: article.tags
        }));

        res.json({
            tag,
            news: formattedNews,
            pagination: {
                currentPage: page,
                totalPages,
                totalItems: totalNews,
                itemsPerPage: limit,
                hasNext: page < totalPages,
                hasPrev: page > 1
            }
        });
    } catch (error) {
        console.error('Error fetching news by tag:', error);
        res.status(500).json({ error: 'Lỗi khi lấy tin tức theo tag' });
    }
});

module.exports = router;