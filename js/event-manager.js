/**
 * @fileoverview Centralized event management system using event delegation
 * @description Provides efficient event handling with delegation patterns
 */

/**
 * Event delegation manager for better performance
 */
class EventManager {
    /**
     * Initialize the event management system
     */
    static init() {
        this.delegatedEvents = new Map();
        this.setupGlobalEventListeners();
    }

    /**
     * Setup global event listeners with delegation
     */
    static setupGlobalEventListeners() {
        // Modal close events - delegated to window
        window.addEventListener('click', (event) => {
            this.handleModalClose(event);
        });

        // Keyboard events for accessibility
        document.addEventListener('keydown', (event) => {
            this.handleKeyboardNavigation(event);
        });

        // Filter bar events - delegated to filter bar container
        const filterBar = document.getElementById('floating-filter-bar');
        if (filterBar) {
            filterBar.addEventListener('click', (event) => {
                this.handleFilterClick(event);
            });

            filterBar.addEventListener('wheel', (event) => {
                this.handleFilterWheel(event);
            }, { passive: false });
        }

        // Jewelry grid events - delegated to grid container
        const jewelryGrid = document.getElementById('jewelry-grid');
        if (jewelryGrid) {
            jewelryGrid.addEventListener('click', (event) => {
                this.handleJewelryCardClick(event);
            });
        }

        // Modal events - delegated to modal container
        const itemModal = document.getElementById('item-modal');
        if (itemModal) {
            itemModal.addEventListener('click', (event) => {
                this.handleModalClick(event);
            });
        }
    }

    /**
     * Handle modal close events
     * @param {Event} event - Click event
     */
    static handleModalClose(event) {
        const modal = document.getElementById('item-modal');
        if (!modal || modal.style.display !== 'block') return;

        if (event.target === modal || event.target.classList.contains('close-btn')) {
            modal.style.display = 'none';
            this.showOwnerFab();
        }
    }

    /**
     * Handle keyboard navigation for accessibility
     * @param {Event} event - Keyboard event
     */
    static handleKeyboardNavigation(event) {
        // Escape key closes modals
        if (event.key === 'Escape') {
            const itemModal = document.getElementById('item-modal');
            const contactModal = document.getElementById('owner-contact-modal');

            if (itemModal && itemModal.style.display === 'block') {
                 itemModal.style.display = 'none';
                 this.showOwnerFab();
             }

            if (contactModal && contactModal.style.display === 'block') {
                contactModal.style.display = 'none';
                document.body.style.overflow = '';
            }
        }
    }

    /**
     * Handle filter button clicks with delegation
     * @param {Event} event - Click event
     */
    static handleFilterClick(event) {
        const button = event.target.closest('.filter-btn');
        if (!button) return;

        try {
            // Update active state
            document.querySelectorAll('.filter-btn').forEach(btn =>
                btn.classList.remove('active')
            );
            button.classList.add('active');

            // Filter and render items
            const category = button.dataset.category;
            const filteredItems = JewelryManager.getFilteredItems(category);
            JewelryManager.renderItems(filteredItems);
        } catch (error) {
            ErrorHandler.logError('Filter Click', { error: error.message, category });
        }
    }

    /**
     * Handle filter bar wheel scrolling
     * @param {Event} event - Wheel event
     */
    static handleFilterWheel(event) {
        if (window.innerWidth <= APP_CONFIG.BREAKPOINTS.TABLET) {
            event.preventDefault();
            event.currentTarget.scrollLeft += event.deltaY;
        }
    }

    /**
     * Handle jewelry card clicks with delegation
     * @param {Event} event - Click event
     */
    static handleJewelryCardClick(event) {
        const card = event.target.closest(`.${CSS_CLASSES.JEWELRY_CARD}`);
        if (!card) return;

        const itemId = card.dataset.id;
        const item = JewelryManager.getItemById(itemId);

        if (item) {
            JewelryManager.showItemModal(item);
            this.hideOwnerFab();
        }
    }

    /**
     * Hide the owner floating action button with animation
     */
    static hideOwnerFab() {
        const ownerFab = document.getElementById('owner-fab');
        if (!ownerFab) return;

        Object.assign(ownerFab.style, {
            transition: `transform ${window.APP_CONFIG?.ANIMATION?.FAB_TRANSITION || 500}ms ease, opacity ${window.APP_CONFIG?.ANIMATION?.FAB_TRANSITION || 500}ms ease`,
            transform: 'translateY(-100px)',
            opacity: '0'
        });
    }

    /**
     * Show the owner floating action button with animation
     */
    static showOwnerFab() {
        const ownerFab = document.getElementById('owner-fab');
        if (!ownerFab) return;

        Object.assign(ownerFab.style, {
            transition: `transform ${window.APP_CONFIG?.ANIMATION?.FAB_TRANSITION || 500}ms ease, opacity ${window.APP_CONFIG?.ANIMATION?.FAB_TRANSITION || 500}ms ease`,
            transform: 'translateY(0)',
            opacity: '1'
        });
    }

    /**
     * Handle modal click events with delegation
     * @param {Event} event - Click event
     */
    static handleModalClick(event) {
        const button = event.target.closest('.view-3d-btn');
        if (!button) return;

        const sketchfabUrl = button.dataset.url;
        const container = button.nextElementSibling;

        if (container && sketchfabUrl) {
            try {
                const titleElement = button.closest('.modal-details')?.querySelector('h2');
                const modelTitle = titleElement ? titleElement.innerText : '3D Model';

                container.innerHTML = `
                    <div class="sketchfab-embed-wrapper">
                        <iframe title="${modelTitle}"
                            frameborder="0" allowfullscreen
                            mozallowfullscreen="true" webkitallowfullscreen="true"
                            allow="autoplay; fullscreen; xr-spatial-tracking"
                            xr-spatial-tracking execution-while-out-of-viewport
                            execution-while-not-rendered web-share
                            src="${sketchfabUrl}">
                        </iframe>
                    </div>
                `;
                button.style.display = 'none';
            } catch (error) {
                ErrorHandler.logError('3D Model Embed', { error: error.message, url: sketchfabUrl });
            }
        }
    }

    /**
     * Add custom event listener with automatic cleanup
     * @param {Element} element - Target element
     * @param {string} event - Event type
     * @param {Function} handler - Event handler
     * @param {Object} options - Event options
     */
    static addListener(element, event, handler, options = {}) {
        element.addEventListener(event, handler, options);

        // Store for cleanup if needed
        if (!this.delegatedEvents.has(element)) {
            this.delegatedEvents.set(element, new Map());
        }

        const elementEvents = this.delegatedEvents.get(element);
        if (!elementEvents.has(event)) {
            elementEvents.set(event, new Set());
        }

        elementEvents.get(event).add(handler);
    }

    /**
     * Remove event listener
     * @param {Element} element - Target element
     * @param {string} event - Event type
     * @param {Function} handler - Event handler
     */
    static removeListener(element, event, handler) {
        element.removeEventListener(event, handler);

        if (this.delegatedEvents.has(element)) {
            const elementEvents = this.delegatedEvents.get(element);
            if (elementEvents.has(event)) {
                elementEvents.get(event).delete(handler);
            }
        }
    }

    /**
     * Clean up all managed event listeners
     */
    static cleanup() {
        this.delegatedEvents.forEach((elementEvents, element) => {
            elementEvents.forEach((handlers, event) => {
                handlers.forEach(handler => {
                    element.removeEventListener(event, handler);
                });
            });
        });

        this.delegatedEvents.clear();
    }
}

// Export for use in other modules
window.EventManager = EventManager;