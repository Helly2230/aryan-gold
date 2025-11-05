/**
 * @fileoverview Jewelry item management and display logic
 * @description Handles jewelry data processing, rendering, and modal display
 */

/**
 * Jewelry item manager class for better code organization
 */
class JewelryManager {
    /**
     * Initialize the jewelry manager
     * @param {HTMLElement} gridElement - The grid container element
     * @param {HTMLElement} modalElement - The modal container element
     * @param {HTMLElement} modalBodyElement - The modal body element
     */
    static init(gridElement, modalElement, modalBodyElement) {
        try {
            this.grid = gridElement;
            this.modal = modalElement;
            this.modalBody = modalBodyElement;
            this.items = [];

            if (!this.grid) {
                ErrorHandler.logError('Jewelry Manager Init', { error: 'Grid element not found' });
                return false;
            }

            return true;
        } catch (error) {
            ErrorHandler.logError('Jewelry Manager Init Error', { error: error.message });
            return false;
        }
    }

    /**
     * Set jewelry items data
     * @param {Array} items - Array of jewelry items
     */
    static setItems(items) {
        if (!Array.isArray(items)) {
            ErrorHandler.logError('Set Items', { error: 'Items must be an array' });
            return;
        }

        this.items = items;
    }

    /**
     * Get filtered items by category
     * @param {string} category - Category to filter by
     * @returns {Array} Filtered items
     */
    static getFilteredItems(category) {
        if (category === 'all') {
            return this.items;
        }

        return this.items.filter(item => item.category === category);
    }

    /**
     * Render jewelry items with performance optimizations
     * @param {Array} items - Items to render (optional, uses all items if not provided)
     */
    static renderItems(items = null) {
        const itemsToRender = items || this.items;

        if (!this.grid) {
            ErrorHandler.logError('Render Items', { error: 'Grid not initialized' });
            return;
        }

        try {
            // Clear existing content
            this.grid.innerHTML = '';

            if (!itemsToRender || itemsToRender.length === 0) {
                this.grid.innerHTML = '<p>No items found in this category.</p>';
                return;
            }

            // Create document fragment for better performance
            const fragment = document.createDocumentFragment();

            itemsToRender.forEach(item => {
                if (!item || !item.id) return;

                // Create jewelry card with proper structure
                const card = DOMUtils.createElement('div', {
                    className: CSS_CLASSES.JEWELRY_CARD,
                    dataset: { id: item.id }
                }, `
                    <img src="${item.imageUrl || ''}"
                         alt="${item.title || 'Jewelry item'}"
                         class="${CSS_CLASSES.CARD_IMAGE}"
                         loading="lazy">
                    <div class="${CSS_CLASSES.CARD_INFO}">
                        <h3>${item.title || 'Untitled'}</h3>
                        <p>₹${parseFloat(item.price || 0).toFixed(2)}</p>
                    </div>
                `);

                fragment.appendChild(card);
            });

            this.grid.appendChild(fragment);

            // Initialize lazy loading for newly added images
            PerformanceUtils.lazyLoadImages(`.${CSS_CLASSES.CARD_IMAGE}`);
        } catch (error) {
            ErrorHandler.logError('Render Items', { error: error.message });
            this.grid.innerHTML = '<p>Error displaying items. Please try again.</p>';
        }
    }

    /**
     * Show item details in modal
     * @param {Object} item - Jewelry item to display
     */
    static showItemModal(item) {
        if (!this.modal || !this.modalBody) {
            ErrorHandler.logError('Show Item Modal', { error: 'Modal elements not found' });
            return;
        }

        if (!item) {
            ErrorHandler.logError('Show Item Modal', { error: 'No item provided' });
            return;
        }

        try {
            this.modalBody.innerHTML = `
                <div class="${CSS_CLASSES.MODAL_GRID}">
                    <img src="${item.imageUrl || ''}"
                         alt="${item.title || 'Jewelry item'}"
                         class="${CSS_CLASSES.MODAL_IMAGE}"
                         loading="lazy">
                    <div class="${CSS_CLASSES.MODAL_DETAILS}">
                        <h2>${item.title || 'Untitled'}</h2>
                        <p class="price">₹${parseFloat(item.price || 0).toFixed(2)}</p>
                        <p class="description">${item.description || 'No description available.'}</p>
                        ${item.sketchfabUrl ? `<button class="${CSS_CLASSES.VIEW_3D_BTN}" data-url="${item.sketchfabUrl}">View 3D Model</button>` : ''}
                        <div class="${CSS_CLASSES.SKETCHFAB_CONTAINER}"></div>
                    </div>
                </div>
            `;
            this.modal.style.display = 'block';
        } catch (error) {
            ErrorHandler.logError('Show Item Modal', { error: error.message, itemId: item?.id });
        }
    }

    /**
     * Fetch items from Firestore with validation and caching
     * @async
     * @param {Object} options - Fetch options
     * @param {boolean} options.useCache - Whether to use cached data (default: true)
     * @param {string} options.category - Filter by category
     * @param {string} options.searchTerm - Search term for title/description
     * @param {number} options.limit - Maximum number of items to fetch
     * @returns {Promise<Array>} Array of jewelry items
     */
    static async fetchItems(options = {}) {
        const { useCache = true, category = null, searchTerm = null, limit = null } = options;

        try {
            // Check cache first
            if (useCache) {
                const cached = this.getCachedItems();
                if (cached && this.isCacheValid()) {
                    let filteredItems = cached.items;
                    if (category && category !== 'all') {
                        filteredItems = filteredItems.filter(item => item.category === category);
                    }
                    if (searchTerm) {
                        filteredItems = filteredItems.filter(item =>
                            item.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                            item.description.toLowerCase().includes(searchTerm.toLowerCase())
                        );
                    }
                    if (limit) {
                        filteredItems = filteredItems.slice(0, limit);
                    }
                    return filteredItems;
                }
            }

            // Check if Firebase is available
            if (typeof window.db === 'undefined') {
                console.warn('Firebase not available, using sample data');
                return this.getSampleData();
            }

            // Wait for database to be initialized
            let retries = 0;
            while (!window.db && retries < 10) {
                await new Promise(resolve => setTimeout(resolve, 100));
                retries++;
            }

            if (!window.db) {
                console.warn('Database not initialized, using sample data');
                return this.getSampleData();
            }

            // Use Firebase v10+ syntax with collection() and getDocs()
            const { getDocs, collection, query, where, orderBy, limit: limitFn } = await import('https://www.gstatic.com/firebasejs/10.13.1/firebase-firestore.js');

            // Ensure APP_CONFIG is available
            if (!window.APP_CONFIG) {
                throw new Error('APP_CONFIG not loaded. Make sure constants.js is included before jewelry-manager.js');
            }

            let q = collection(window.db, window.APP_CONFIG.FIREBASE.COLLECTION);

            // Add filters if specified
            if (category && category !== 'all') {
                q = query(q, where('category', '==', category));
            }

            // Add ordering
            q = query(q, orderBy('title'));

            // Add limit if specified
            if (limit) {
                q = query(q, limitFn(limit));
            }

            const snapshot = await getDocs(q);

            if (snapshot.empty) {
                this.setCachedItems([]);
                return [];
            }

            // Process and validate items
            const items = snapshot.docs.map(doc => {
                const data = doc.data();

                console.log('🔍 DEBUG: Processing document:', doc.id, data);

                // Enhanced validation
                const validation = this.validateItemData(data, doc.id);
                if (!validation.isValid) {
                    console.error('❌ ERROR: Invalid item data for', doc.id, validation.errors);
                    ErrorHandler.logError('Invalid Item Data', {
                        docId: doc.id,
                        errors: validation.errors,
                        data: data
                    });
                    return null;
                }

                const processedItem = {
                    id: doc.id,
                    title: data.title ? data.title.trim() : 'Untitled',
                    price: this.validateAndFormatPrice(data.price),
                    imageUrl: JewelryManager.validateImageUrl(data.imageUrl) ? data.imageUrl : 'https://via.placeholder.com/400x300?text=No+Image',
                    description: (data.description || '').trim(),
                    category: (data.category || 'Uncategorized').trim(),
                    sketchfabUrl: data.sketchfabUrl || '',
                    createdAt: data.createdAt?.toDate?.() || new Date(),
                    updatedAt: data.updatedAt?.toDate?.() || new Date()
                };

                console.log('✅ SUCCESS: Processed item:', processedItem);
                return processedItem;
            }).filter(Boolean);

            // Cache the results
            this.setCachedItems(items);
            return items;
        } catch (error) {
            console.error('Fetch items error:', error);
            ErrorHandler.logError('Fetch Items', { error: error.message });

            // Return sample data as fallback
            return this.getSampleData();
        }
    }

    /**
     * Get sample data for demonstration when Firebase is not available
     */
    static getSampleData() {
        return [
            {
                id: 'sample-1',
                title: 'Diamond Ring',
                description: 'Beautiful diamond ring with 1.5 carat center stone',
                price: 2500,
                imageUrl: 'https://images.unsplash.com/photo-1603561591411-07134e71a2a9?w=400',
                category: 'Rings',
                sketchfabUrl: '',
                createdAt: new Date(),
                updatedAt: new Date()
            },
            {
                id: 'sample-2',
                title: 'Gold Necklace',
                description: 'Elegant 18k gold necklace with intricate design',
                price: 1800,
                imageUrl: 'https://images.unsplash.com/photo-1515562141207-7a88fb7ce338?w=400',
                category: 'Necklaces',
                sketchfabUrl: '',
                createdAt: new Date(),
                updatedAt: new Date()
            },
            {
                id: 'sample-3',
                title: 'Pearl Earrings',
                description: 'Classic pearl earrings with silver settings',
                price: 450,
                imageUrl: 'https://images.unsplash.com/photo-1535632066927-ab7c9ab60908?w=400',
                category: 'Earrings',
                sketchfabUrl: '',
                createdAt: new Date(),
                updatedAt: new Date()
            }
        ];
    }

    /**
     * Validate item data with comprehensive checks
     * @param {Object} data - Item data to validate
     * @param {string} docId - Document ID for error reporting
     * @returns {Object} Validation result with isValid and errors
     */
    static validateItemData(data, docId) {
        const errors = [];

        if (!data.title || typeof data.title !== 'string' || data.title.trim().length < 2) {
            errors.push('Title must be at least 2 characters long');
        }

        if (!data.price || isNaN(parseFloat(data.price)) || parseFloat(data.price) <= 0) {
            errors.push('Price must be a positive number');
        }

        if (!data.imageUrl || typeof data.imageUrl !== 'string' || !JewelryManager.validateImageUrl(data.imageUrl)) {
            errors.push('Valid image URL is required');
        }

        if (data.description && (typeof data.description !== 'string' || data.description.length > 1000)) {
            errors.push('Description must be less than 1000 characters');
        }

        if (data.category && (typeof data.category !== 'string' || data.category.length > 50)) {
            errors.push('Category must be less than 50 characters');
        }

        return {
            isValid: errors.length === 0,
            errors
        };
    }

    /**
     * Validate and format price
     * @param {any} price - Price value to validate
     * @returns {number} Validated and formatted price
     */
    static validateAndFormatPrice(price) {
        if (price === null || price === undefined || price === '') {
            return 0;
        }

        const numPrice = parseFloat(price);
        if (isNaN(numPrice) || numPrice < 0) {
            console.warn('Invalid price value, using 0:', price);
            return 0;
        }
        return Math.round(numPrice * 100) / 100; // Round to 2 decimal places
    }

    /**
     * Validate image URL format
     * @param {string} url - URL to validate
     * @returns {boolean} Whether URL is valid
     */
    static validateImageUrl(url) {
        if (!url || typeof url !== 'string') return false;

        try {
            const parsedUrl = new URL(url);
            const validProtocols = ['http:', 'https:'];
            const validExtensions = /\.(jpg|jpeg|png|gif|webp|svg|JPG|JPEG|PNG|GIF|WEBP|SVG)$/i;

            return validProtocols.includes(parsedUrl.protocol) && validExtensions.test(parsedUrl.pathname);
        } catch {
            return false;
        }
    }

    /**
     * Cache management for better performance
     */
    static getCachedItems() {
        try {
            const cached = localStorage.getItem('jewelry_items');
            const timestamp = localStorage.getItem('jewelry_cache_time');
            if (cached && timestamp) {
                return { items: JSON.parse(cached), timestamp: parseInt(timestamp) };
            }
            return null;
        } catch (error) {
            ErrorHandler.logError('Cache Read Error', { error: error.message });
            return null;
        }
    }

    static setCachedItems(items) {
        try {
            if (items && Array.isArray(items)) {
                localStorage.setItem('jewelry_items', JSON.stringify(items));
                localStorage.setItem('jewelry_cache_time', Date.now().toString());
            }
        } catch (error) {
            ErrorHandler.logError('Cache Set Error', { error: error.message });
        }
    }

    static isCacheValid() {
        const CACHE_DURATION = 5 * 60 * 1000; // 5 minutes
        const cached = this.getCachedItems();
        return cached && (Date.now() - cached.timestamp) < CACHE_DURATION;
    }

    static clearCache() {
        try {
            localStorage.removeItem('jewelry_items');
            localStorage.removeItem('jewelry_cache_time');
        } catch (error) {
            ErrorHandler.logError('Cache Clear Error', { error: error.message });
        }
    }

    /**
     * Get item by ID
     * @param {string} itemId - Item ID to search for
     * @returns {Object|null} Found item or null
     */
    static getItemById(itemId) {
        return this.items.find(item => item.id === itemId) || null;
    }

    /**
     * Get unique categories from items
     * @returns {Array} Array of unique categories
     */
    static getCategories() {
        const categories = new Set(this.items.map(item => item.category).filter(Boolean));
        return Array.from(categories).sort();
    }
}

// Export for use in other modules
window.JewelryManager = JewelryManager;