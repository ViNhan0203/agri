// LKD - Nông nghiệp Việt JavaScript Application
class LKDApp {
    constructor() {
        this.currentSection = 'home';
        this.currentPage = 1;
        this.productsPerPage = 12;
        this.newsPerPage = 10;
        this.categories = [];
        this.isLoading = false;
        this.init();
    }

    async init() {
        try {
            this.setupEventListeners();
            await this.loadInitialData();
            this.updateActiveNavigation();
            this.setupUrlHandling();
        } catch (error) {
            console.error('Lỗi khởi tạo ứng dụng:', error);
            this.showError('Có lỗi xảy ra khi khởi tạo ứng dụng');
        }
    }

    setupEventListeners() {
        // Navigation
        document.querySelectorAll('[data-section]').forEach(link => {
            link.addEventListener('click', (e) => {
                e.preventDefault();
                const section = e.target.getAttribute('data-section');
                this.showSection(section);
            });
        });

        // Search functionality
        document.getElementById('searchBtn')?.addEventListener('click', () => {
            this.performSearch();
        });

        document.getElementById('searchInput')?.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                this.performSearch();
            }
        });

        // Product filters
        document.getElementById('filterBtn')?.addEventListener('click', () => {
            this.filterProducts();
        });

        document.getElementById('clearFilterBtn')?.addEventListener('click', () => {
            this.clearFilters();
        });

        // News search
        document.getElementById('searchNewsBtn')?.addEventListener('click', () => {
            this.searchNews();
        });

        document.getElementById('newsSearch')?.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                this.searchNews();
            }
        });

        // Featured news filter
        document.getElementById('featuredOnly')?.addEventListener('change', () => {
            this.searchNews();
        });

        // Category filter change
        document.getElementById('categoryFilter')?.addEventListener('change', () => {
            this.filterProducts();
        });

        // Product search on input
        document.getElementById('productSearch')?.addEventListener('input', this.debounce(() => {
            this.filterProducts();
        }, 500));

        // Contact form
        document.getElementById('contactForm')?.addEventListener('submit', (e) => {
            e.preventDefault();
            this.submitContactForm();
        });

        // Carousel controls
        this.setupCarouselControls();

        // Modal close events
        this.setupModalEvents();

        // Scroll events
        this.setupScrollEvents();
    }

    async loadInitialData() {
        this.showLoading();
        try {
            await Promise.all([
                this.loadCategories(),
                this.loadFeaturedProducts(),
                this.loadLatestNews()
            ]);
        } catch (error) {
            console.error('Error loading initial data:', error);
            this.showError('Lỗi khi tải dữ liệu ban đầu');
        } finally {
            this.hideLoading();
        }
    }

    async loadCategories() {
        try {
            const response = await fetch('/api/categories');
            const data = await response.json();
            this.categories = data.categories;

            this.renderCategories();
            this.populateCategoryDropdowns();
        } catch (error) {
            console.error('Error loading categories:', error);
            throw error;
        }
    }

    async loadFeaturedProducts() {
        try {
            const response = await fetch('/api/products/featured/list');
            const data = await response.json();
            this.renderFeaturedProducts(data.products);
        } catch (error) {
            console.error('Error loading featured products:', error);
            throw error;
        }
    }

    async loadLatestNews() {
        try {
            const response = await fetch('/api/news/featured/latest');
            const data = await response.json();
            this.renderLatestNews(data.news);
        } catch (error) {
            console.error('Error loading latest news:', error);
            throw error;
        }
    }

    renderCategories() {
        const categoriesGrid = document.getElementById('categoriesGrid');
        const footerCategories = document.getElementById('footerCategories');

        if (!categoriesGrid) return;

        categoriesGrid.innerHTML = this.categories.map(category => `
      <div class="col-lg-3 col-md-6 mb-4">
        <div class="card category-card shadow-sm" onclick="app.showCategoryProducts('${category.id}')">
          <div class="card-body">
            <i class="fas fa-seedling"></i>
            <h5 class="card-title fw-bold">${category.name}</h5>
            <p class="card-text text-muted">${category.description}</p>
            <small class="text-muted">${category.productCount || 0} sản phẩm</small>
          </div>
        </div>
      </div>
    `).join('');

        // Footer categories
        if (footerCategories) {
            footerCategories.innerHTML = this.categories.slice(0, 4).map(category => `
        <li><a href="#" class="text-light text-decoration-none" onclick="app.showCategoryProducts('${category.id}')">${category.name}</a></li>
      `).join('');
        }
    }

    renderFeaturedProducts(products) {
        const featuredProducts = document.getElementById('featuredProducts');
        if (!featuredProducts || !products) return;

        featuredProducts.innerHTML = products.slice(0, 8).map(product => `
      <div class="col-lg-3 col-md-6 mb-4">
        <div class="card product-card shadow-sm" onclick="app.showProductDetail('${product.id}')">
          <div class="position-relative">
            <img src="${product.image || '/images/products/default.jpg'}" class="card-img-top" alt="${product.name}">
            ${product.inStock ? '<span class="badge bg-success stock-badge">Còn hàng</span>' : '<span class="badge bg-secondary stock-badge">Hết hàng</span>'}
          </div>
          <div class="card-body">
            <h6 class="card-title fw-bold">${product.name}</h6>
            <p class="card-text text-muted small">${product.description.substring(0, 80)}...</p>
            <div class="d-flex justify-content-between align-items-center">
              <div>
                <span class="product-price">${this.formatPrice(product.price)}</span>
                <small class="product-unit d-block">${product.unit}</small>
              </div>
              <small class="text-muted">${product.category}</small>
            </div>
          </div>
        </div>
      </div>
    `).join('');
    }

    renderLatestNews(news) {
        const latestNews = document.getElementById('latestNews');
        if (!latestNews || !news) return;

        latestNews.innerHTML = news.slice(0, 3).map(article => `
      <div class="col-lg-4 col-md-6 mb-4">
        <div class="card news-card shadow-sm" onclick="app.showNewsDetail('${article.id}')">
          <div class="position-relative">
            <img src="${article.image || '/images/news/default.jpg'}" class="card-img-top" alt="${article.title}">
            ${article.featured ? '<span class="badge bg-warning featured-badge">Nổi bật</span>' : ''}
          </div>
          <div class="card-body">
            <h6 class="card-title fw-bold">${article.title}</h6>
            <p class="card-text text-muted">${article.summary.substring(0, 100)}...</p>
            <div class="news-meta">
              <small>
                <i class="fas fa-user me-1"></i>${article.author}
                <i class="fas fa-calendar ms-3 me-1"></i>${this.formatDate(article.publishedAt)}
              </small>
            </div>
            <div class="news-tags mt-2">
              ${article.tags.map(tag => `<span class="badge bg-light text-dark">${tag}</span>`).join('')}
            </div>
          </div>
        </div>
      </div>
    `).join('');
    }

    populateCategoryDropdowns() {
        const categoryDropdown = document.getElementById('categoryDropdown');
        const categoryFilter = document.getElementById('categoryFilter');

        if (categoryDropdown) {
            categoryDropdown.innerHTML = this.categories.map(category => `
        <li><a class="dropdown-item" href="#" onclick="app.showCategoryProducts('${category.id}')">${category.name}</a></li>
      `).join('');
        }

        if (categoryFilter) {
            categoryFilter.innerHTML = '<option value="">Tất cả danh mục</option>' +
                this.categories.map(category => `
          <option value="${category.id}">${category.name}</option>
        `).join('');
        }
    }

    showSection(section) {
        if (this.isLoading) return;

        // Hide all sections
        document.querySelectorAll('.section-content').forEach(sec => {
            sec.classList.add('d-none');
        });

        // Show selected section
        const targetSection = document.getElementById(section);
        if (targetSection) {
            targetSection.classList.remove('d-none');
            this.currentSection = section;

            // Add fade-in animation
            targetSection.classList.add('fade-in');
            setTimeout(() => targetSection.classList.remove('fade-in'), 500);

            // Load section-specific data
            this.loadSectionData(section);

            this.updateActiveNavigation();

            // Scroll to top
            window.scrollTo({ top: 0, behavior: 'smooth' });
        }

        // Update URL without page reload
        window.history.pushState({ section }, '', `#${section}`);
    }

    async loadSectionData(section) {
        try {
            if (section === 'products' && !this.productsLoaded) {
                await this.loadProducts();
                this.productsLoaded = true;
            } else if (section === 'news' && !this.newsLoaded) {
                await this.loadNews();
                this.newsLoaded = true;
            }
        } catch (error) {
            console.error(`Lỗi khi tải dữ liệu cho ${section}:`, error);
            this.showError(`Lỗi khi tải dữ liệu ${section}`);
        }
    }

    async loadProducts(page = 1, categoryId = '', search = '') {
        this.showLoading();
        try {
            let url = `/api/products?page=${page}&limit=${this.productsPerPage}`;
            if (categoryId) url += `&category=${categoryId}`;
            if (search) url += `&search=${encodeURIComponent(search)}`;

            const response = await fetch(url);
            const data = await response.json();

            this.renderProducts(data.products);
            this.renderPagination('products', data.pagination);

            this.currentPage = page;
        } catch (error) {
            console.error('Error loading products:', error);
            this.showError('Lỗi khi tải danh sách sản phẩm');
        } finally {
            this.hideLoading();
        }
    }

    renderProducts(products) {
        const productsGrid = document.getElementById('productsGrid');
        if (!productsGrid) return;

        if (!products || products.length === 0) {
            productsGrid.innerHTML = `
        <div class="col-12 text-center py-5">
          <i class="fas fa-search fa-3x text-muted mb-3"></i>
          <h5 class="text-muted">Không tìm thấy sản phẩm nào</h5>
          <p class="text-muted">Vui lòng thử lại với từ khóa khác</p>
        </div>
      `;
            return;
        }

        productsGrid.innerHTML = products.map(product => `
      <div class="col-lg-4 col-md-6 mb-4">
        <div class="card product-card shadow-sm" onclick="app.showProductDetail('${product.id}')">
          <div class="position-relative">
            <img src="${product.image || '/images/products/default.jpg'}" class="card-img-top" alt="${product.name}">
            ${product.inStock ? '<span class="badge bg-success stock-badge">Còn hàng</span>' : '<span class="badge bg-secondary stock-badge">Hết hàng</span>'}
          </div>
          <div class="card-body">
            <h6 class="card-title fw-bold">${product.name}</h6>
            <p class="card-text text-muted small">${product.description.substring(0, 100)}...</p>
            <div class="d-flex justify-content-between align-items-center mb-2">
              <div>
                <span class="product-price">${this.formatPrice(product.price)}</span>
                <small class="product-unit d-block">${product.unit}</small>
              </div>
              <small class="text-muted">${product.category}</small>
            </div>
            <div class="text-muted small">
              <i class="fas fa-industry me-1"></i>${product.manufacturer}
            </div>
          </div>
        </div>
      </div>
    `).join('');
    }

    async loadNews(page = 1, search = '', featured = false) {
        this.showLoading();
        try {
            let url = `/api/news?page=${page}&limit=${this.newsPerPage}`;
            if (search) url += `&search=${encodeURIComponent(search)}`;
            if (featured) url += `&featured=true`;

            const response = await fetch(url);
            const data = await response.json();

            this.renderNews(data.news);
            this.renderPagination('news', data.pagination);

            this.currentPage = page;
        } catch (error) {
            console.error('Error loading news:', error);
            this.showError('Lỗi khi tải danh sách tin tức');
        } finally {
            this.hideLoading();
        }
    }

    renderNews(news) {
        const newsGrid = document.getElementById('newsGrid');
        if (!newsGrid) return;

        if (!news || news.length === 0) {
            newsGrid.innerHTML = `
        <div class="col-12 text-center py-5">
          <i class="fas fa-newspaper fa-3x text-muted mb-3"></i>
          <h5 class="text-muted">Không tìm thấy tin tức nào</h5>
          <p class="text-muted">Vui lòng thử lại với từ khóa khác</p>
        </div>
      `;
            return;
        }

        newsGrid.innerHTML = news.map(article => `
      <div class="col-lg-6 mb-4">
        <div class="card news-card shadow-sm" onclick="app.showNewsDetail('${article.id}')">
          <div class="row g-0">
            <div class="col-md-4">
              <div class="position-relative">
                <img src="${article.image || '/images/news/default.jpg'}" class="card-img" alt="${article.title}" style="height: 200px; object-fit: cover;">
                ${article.featured ? '<span class="badge bg-warning featured-badge">Nổi bật</span>' : ''}
              </div>
            </div>
            <div class="col-md-8">
              <div class="card-body">
                <h6 class="card-title fw-bold">${article.title}</h6>
                <p class="card-text text-muted small">${article.summary.substring(0, 120)}...</p>
                <div class="news-meta">
                  <small class="text-muted">
                    <i class="fas fa-user me-1"></i>${article.author}
                    <i class="fas fa-calendar ms-3 me-1"></i>${this.formatDate(article.publishedAt)}
                  </small>
                </div>
                <div class="news-tags mt-2">
                  ${article.tags.slice(0, 3).map(tag => `<span class="badge bg-light text-dark">${tag}</span>`).join('')}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    `).join('');
    }

    renderPagination(type, pagination) {
        const paginationContainer = document.getElementById(`${type}Pagination`);
        if (!paginationContainer || !pagination) return;

        if (pagination.totalPages <= 1) {
            paginationContainer.innerHTML = '';
            return;
        }

        let paginationHTML = '<ul class="pagination justify-content-center">';

        // Previous button
        if (pagination.hasPrev) {
            paginationHTML += `<li class="page-item">
        <a class="page-link" href="#" onclick="app.loadPage${type === 'products' ? 'Products' : 'News'}(${pagination.currentPage - 1})">
          <i class="fas fa-chevron-left"></i>
        </a>
      </li>`;
        }

        // Page numbers
        const startPage = Math.max(1, pagination.currentPage - 2);
        const endPage = Math.min(pagination.totalPages, startPage + 4);

        for (let i = startPage; i <= endPage; i++) {
            paginationHTML += `<li class="page-item ${i === pagination.currentPage ? 'active' : ''}">
        <a class="page-link" href="#" onclick="app.loadPage${type === 'products' ? 'Products' : 'News'}(${i})">${i}</a>
      </li>`;
        }

        // Next button
        if (pagination.hasNext) {
            paginationHTML += `<li class="page-item">
        <a class="page-link" href="#" onclick="app.loadPage${type === 'products' ? 'Products' : 'News'}(${pagination.currentPage + 1})">
          <i class="fas fa-chevron-right"></i>
        </a>
      </li>`;
        }

        paginationHTML += '</ul>';
        paginationContainer.innerHTML = paginationHTML;
    }

    loadPageProducts(page) {
        const categoryFilter = document.getElementById('categoryFilter')?.value || '';
        const search = document.getElementById('productSearch')?.value || '';
        this.loadProducts(page, categoryFilter, search);
    }

    loadPageNews(page) {
        const search = document.getElementById('newsSearch')?.value || '';
        const featured = document.getElementById('featuredOnly')?.checked || false;
        this.loadNews(page, search, featured);
    }

    async showProductDetail(productId) {
        this.showLoading();
        try {
            const response = await fetch(`/api/products/${productId}`);
            const data = await response.json();

            this.renderProductModal(data.product, data.relatedProducts);

            const modal = new bootstrap.Modal(document.getElementById('productModal'));
            modal.show();
        } catch (error) {
            console.error('Error loading product detail:', error);
            this.showError('Lỗi khi tải thông tin sản phẩm');
        } finally {
            this.hideLoading();
        }
    }

    renderProductModal(product, relatedProducts) {
        const modalContent = document.getElementById('productModalContent');
        if (!modalContent) return;

        modalContent.innerHTML = `
      <div class="modal-header">
        <h5 class="modal-title fw-bold text-success">${product.name}</h5>
        <button type="button" class="btn-close" data-bs-dismiss="modal"></button>
      </div>
      <div class="modal-body">
        <div class="row">
          <div class="col-md-6">
            <img src="${product.image || '/images/products/default.jpg'}" class="img-fluid product-image-lg" alt="${product.name}">
          </div>
          <div class="col-md-6">
            <div class="mb-3">
              <span class="badge bg-success me-2">${product.category.name || product.category}</span>
              ${product.inStock ? '<span class="badge bg-success">Còn hàng</span>' : '<span class="badge bg-secondary">Hết hàng</span>'}
            </div>
            
            <p class="text-muted">${product.description}</p>
            
            <div class="product-info mb-4">
              <div class="product-info-item">
                <strong>Giá bán:</strong>
                <span class="text-success fw-bold fs-4">${this.formatPrice(product.price)} / ${product.unit}</span>
              </div>
              <div class="product-info-item">
                <strong>Nhà sản xuất:</strong>
                <span>${product.manufacturer}</span>
              </div>
              <div class="product-info-item">
                <strong>Hoạt chất:</strong>
                <span>${product.activeIngredient}</span>
              </div>
              <div class="product-info-item">
                <strong>Số lượng tồn:</strong>
                <span>${product.stockQuantity} ${product.unit}</span>
              </div>
            </div>
            
            <div class="mb-4">
              <h6 class="fw-bold text-success">Cách sử dụng:</h6>
              <p class="small">${product.usage}</p>
            </div>
            
            <div class="d-grid">
              <button class="btn btn-success btn-lg" onclick="app.contactForProduct('${product.id}', '${product.name}')">
                <i class="fas fa-phone me-2"></i>Liên hệ đặt hàng
              </button>
            </div>
          </div>
        </div>
        
        ${relatedProducts && relatedProducts.length > 0 ? `
          <div class="mt-5">
            <h6 class="fw-bold text-success mb-3">Sản phẩm liên quan</h6>
            <div class="row">
              ${relatedProducts.map(related => `
                <div class="col-md-3 mb-3">
                  <div class="card" onclick="app.showProductDetail('${related.id}')">
                    <img src="${related.image || '/images/products/default.jpg'}" class="card-img-top" alt="${related.name}" style="height: 150px; object-fit: cover;">
                    <div class="card-body p-2">
                      <h6 class="card-title small fw-bold">${related.name}</h6>
                      <p class="text-success small fw-bold mb-0">${this.formatPrice(related.price)} / ${related.unit}</p>
                    </div>
                  </div>
                </div>
              `).join('')}
            </div>
          </div>
        ` : ''}
      </div>
    `;
    }

    async showNewsDetail(newsId) {
        this.showLoading();
        try {
            const response = await fetch(`/api/news/${newsId}`);
            const data = await response.json();

            this.renderNewsModal(data.article, data.relatedNews);

            const modal = new bootstrap.Modal(document.getElementById('newsModal'));
            modal.show();
        } catch (error) {
            console.error('Error loading news detail:', error);
            this.showError('Lỗi khi tải thông tin bài viết');
        } finally {
            this.hideLoading();
        }
    }

    renderNewsModal(article, relatedNews) {
        const modalContent = document.getElementById('newsModalContent');
        if (!modalContent) return;

        modalContent.innerHTML = `
      <div class="modal-header">
        <h5 class="modal-title fw-bold text-success">${article.title}</h5>
        <button type="button" class="btn-close" data-bs-dismiss="modal"></button>
      </div>
      <div class="modal-body">
        <div class="mb-3">
          ${article.featured ? '<span class="badge bg-warning me-2">Nổi bật</span>' : ''}
          ${article.tags.map(tag => `<span class="badge bg-light text-dark me-1">${tag}</span>`).join('')}
        </div>
        
        <div class="news-meta mb-3">
          <small class="text-muted">
            <i class="fas fa-user me-1"></i>${article.author}
            <i class="fas fa-calendar ms-3 me-1"></i>${this.formatDate(article.publishedAt)}
          </small>
        </div>
        
        <img src="${article.image || '/images/news/default.jpg'}" class="img-fluid news-image-lg mb-3" alt="${article.title}">
        
        <div class="news-content">
          ${this.formatNewsContent(article.content)}
        </div>
        
        ${relatedNews && relatedNews.length > 0 ? `
          <div class="mt-5">
            <h6 class="fw-bold text-success mb-3">Tin tức liên quan</h6>
            <div class="row">
              ${relatedNews.map(related => `
                <div class="col-md-4 mb-3">
                  <div class="card" onclick="app.showNewsDetail('${related.id}')">
                    <img src="${related.image || '/images/news/default.jpg'}" class="card-img-top" alt="${related.title}" style="height: 120px; object-fit: cover;">
                    <div class="card-body p-2">
                      <h6 class="card-title small fw-bold">${related.title}</h6>
                      <p class="text-muted small mb-0">${related.summary.substring(0, 80)}...</p>
                      <small class="text-muted">${this.formatDate(related.publishedAt)}</small>
                    </div>
                  </div>
                </div>
              `).join('')}
            </div>
          </div>
        ` : ''}
      </div>
    `;
    }

    showCategoryProducts(categoryId) {
        this.showSection('products');

        // Set category filter and load products
        const categoryFilter = document.getElementById('categoryFilter');
        if (categoryFilter) {
            categoryFilter.value = categoryId;
        }

        this.loadProducts(1, categoryId);
    }

    performSearch() {
        const searchInput = document.getElementById('searchInput');
        const query = searchInput?.value?.trim();

        if (!query) {
            this.showError('Vui lòng nhập từ khóa tìm kiếm');
            return;
        }

        this.showSection('products');

        // Set search input and load products
        const productSearch = document.getElementById('productSearch');
        if (productSearch) {
            productSearch.value = query;
        }

        this.loadProducts(1, '', query);
    }

    filterProducts() {
        const categoryId = document.getElementById('categoryFilter')?.value || '';
        const search = document.getElementById('productSearch')?.value || '';

        this.loadProducts(1, categoryId, search);
    }

    clearFilters() {
        document.getElementById('categoryFilter').value = '';
        document.getElementById('productSearch').value = '';
        this.loadProducts();
    }

    searchNews() {
        const search = document.getElementById('newsSearch')?.value || '';
        const featured = document.getElementById('featuredOnly')?.checked || false;

        this.loadNews(1, search, featured);
    }

    contactForProduct(productId, productName) {
        this.showSection('contact');

        // Pre-fill contact form
        const subjectSelect = document.getElementById('contactSubject');
        const messageTextarea = document.getElementById('contactMessage');

        if (subjectSelect) {
            subjectSelect.value = 'product';
        }

        if (messageTextarea) {
            messageTextarea.value = `Tôi quan tâm đến sản phẩm: ${productName}\nVui lòng liên hệ tư vấn giá và số lượng.`;
        }
    }

    submitContactForm() {
        const form = document.getElementById('contactForm');
        const formData = new FormData(form);

        // Simple validation
        const name = formData.get('contactName') || document.getElementById('contactName')?.value;
        const phone = formData.get('contactPhone') || document.getElementById('contactPhone')?.value;
        const message = formData.get('contactMessage') || document.getElementById('contactMessage')?.value;

        if (!name || !phone || !message) {
            this.showError('Vui lòng điền đầy đủ thông tin bắt buộc');
            return;
        }

        // Simulate form submission
        this.showLoading();
        setTimeout(() => {
            this.hideLoading();
            this.showSuccess('Cảm ơn bạn đã liên hệ! Chúng tôi sẽ phản hồi trong thời gian sớm nhất.');
            form.reset();
        }, 1000);
    }

    updateActiveNavigation() {
        // Update active nav item
        document.querySelectorAll('[data-section]').forEach(link => {
            link.classList.remove('active');
            if (link.getAttribute('data-section') === this.currentSection) {
                link.classList.add('active');
            }
        });
    }

    formatPrice(price) {
        return new Intl.NumberFormat('vi-VN', {
            style: 'currency',
            currency: 'VND'
        }).format(price);
    }

    formatDate(dateString) {
        return new Date(dateString).toLocaleDateString('vi-VN', {
            year: 'numeric',
            month: 'short',
            day: 'numeric'
        });
    }

    formatNewsContent(content) {
        // Simple markdown-like formatting for news content
        return content
            .replace(/\n\n/g, '</p><p>')
            .replace(/\n/g, '<br>')
            .replace(/^/, '<p>')
            .replace(/$/, '</p>')
            .replace(/## (.*)/g, '<h2>$1</h2>')
            .replace(/### (.*)/g, '<h3>$1</h3>')
            .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
            .replace(/- (.*)/g, '<li>$1</li>')
            .replace(/(<li>.*<\/li>)/g, '<ul>$1</ul>');
    }

    // Utility methods
    debounce(func, wait) {
        let timeout;
        return function executedFunction(...args) {
            const later = () => {
                clearTimeout(timeout);
                func.apply(this, args);
            };
            clearTimeout(timeout);
            timeout = setTimeout(later, wait);
        };
    }

    setupCarouselControls() {
        // Auto-play carousel
        const carousel = document.getElementById('heroCarousel');
        if (carousel) {
            const bsCarousel = new bootstrap.Carousel(carousel, {
                interval: 5000,
                ride: 'carousel'
            });
        }
    }

    setupModalEvents() {
        // Handle modal events
        document.addEventListener('hidden.bs.modal', () => {
            // Clear modal content when closed
            const productModal = document.getElementById('productModalContent');
            const newsModal = document.getElementById('newsModalContent');
            if (productModal) productModal.innerHTML = '';
            if (newsModal) newsModal.innerHTML = '';
        });
    }

    setupScrollEvents() {
        // Back to top button
        window.addEventListener('scroll', () => {
            const backToTop = this.getOrCreateBackToTopButton();
            if (window.pageYOffset > 300) {
                backToTop.classList.add('show');
            } else {
                backToTop.classList.remove('show');
            }
        });
    }

    getOrCreateBackToTopButton() {
        let backToTop = document.getElementById('backToTop');
        if (!backToTop) {
            backToTop = document.createElement('button');
            backToTop.id = 'backToTop';
            backToTop.className = 'btn btn-success position-fixed';
            backToTop.style.cssText = `
        bottom: 20px;
        right: 20px;
        z-index: 1000;
        border-radius: 50%;
        width: 50px;
        height: 50px;
        opacity: 0;
        transition: all 0.3s ease;
        pointer-events: none;
      `;
            backToTop.innerHTML = '<i class="fas fa-arrow-up"></i>';
            backToTop.onclick = () => window.scrollTo({ top: 0, behavior: 'smooth' });
            document.body.appendChild(backToTop);

            // Add CSS for show state
            const style = document.createElement('style');
            style.textContent = `
        #backToTop.show {
          opacity: 1 !important;
          pointer-events: auto !important;
        }
        #backToTop:hover {
          transform: translateY(-2px);
        }
      `;
            document.head.appendChild(style);
        }
        return backToTop;
    }

    setupUrlHandling() {
        // Handle initial URL
        const hash = window.location.hash.substr(1);
        if (hash && ['home', 'products', 'news', 'contact'].includes(hash)) {
            this.showSection(hash);
        }
    }

    showLoading() {
        document.getElementById('loadingSpinner')?.classList.remove('d-none');
    }

    hideLoading() {
        document.getElementById('loadingSpinner')?.classList.add('d-none');
    }

    showError(message) {
        // Create a simple toast notification
        this.showNotification(message, 'danger');
    }

    showSuccess(message) {
        this.showNotification(message, 'success');
    }

    showNotification(message, type = 'info') {
        // Create toast element
        const toastContainer = document.querySelector('.toast-container') || this.createToastContainer();

        const toast = document.createElement('div');
        toast.className = `toast align-items-center text-white bg-${type} border-0`;
        toast.setAttribute('role', 'alert');
        toast.innerHTML = `
      <div class="d-flex">
        <div class="toast-body">${message}</div>
        <button type="button" class="btn-close btn-close-white me-2 m-auto" data-bs-dismiss="toast"></button>
      </div>
    `;

        toastContainer.appendChild(toast);

        const bsToast = new bootstrap.Toast(toast);
        bsToast.show();

        // Remove toast after it's hidden
        toast.addEventListener('hidden.bs.toast', () => {
            toast.remove();
        });
    }

    createToastContainer() {
        const container = document.createElement('div');
        container.className = 'toast-container position-fixed bottom-0 end-0 p-3';
        container.style.zIndex = '11';
        document.body.appendChild(container);
        return container;
    }
}

// Global functions for onclick handlers
window.showSection = function (section) {
    if (window.app) {
        window.app.showSection(section);
    }
};

window.app = null;

// Initialize app when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    window.app = new LKDApp();
    console.log('✅ LKD App đã khởi tạo thành công');
});

// Handle back/forward navigation
window.addEventListener('popstate', (event) => {
    if (window.app) {
        if (event.state && event.state.section) {
            window.app.showSection(event.state.section);
        } else {
            // Default to home if no state
            const hash = window.location.hash.substr(1);
            if (hash && ['home', 'products', 'news', 'contact'].includes(hash)) {
                window.app.showSection(hash);
            } else {
                window.app.showSection('home');
            }
        }
    }
});

// Handle errors globally
window.addEventListener('error', (event) => {
    console.error('Lỗi JavaScript:', event.error);
    if (window.app) {
        window.app.showError('Có lỗi xảy ra. Vui lòng thử lại.');
    }
});

// Handle unhandled promise rejections
window.addEventListener('unhandledrejection', (event) => {
    console.error('Lỗi Promise:', event.reason);
    if (window.app) {
        window.app.showError('Có lỗi xảy ra khi tải dữ liệu.');
    }
});