/**
 * @fileoverview Main application logic for the jewelry website
 * @description Handles jewelry item display, filtering, and modal interactions
 */

/**
 * Initialize the jewelry website application
 */
document.addEventListener('DOMContentLoaded', () => {
    // Initialize core systems
    ErrorHandler.init();
    EventManager.init();
    OwnerContactModal.init();

    // Get DOM references with validation
    const jewelryGrid = document.getElementById('jewelry-grid');
    const itemModal = document.getElementById('item-modal');
    const modalBody = document.getElementById('modal-body');

    // Validate critical elements
    if (!jewelryGrid) {
        ErrorHandler.showUserFriendlyError(ERROR_MESSAGES.ELEMENT_NOT_FOUND);
        return;
    }

    // Initialize jewelry manager
    if (!JewelryManager.init(jewelryGrid, itemModal, modalBody)) {
        ErrorHandler.showUserFriendlyError(ERROR_MESSAGES.ELEMENT_NOT_FOUND);
        return;
    }

    /**
     * Fetch and display jewelry items
     * @async
     * @function fetchItems
     */
    const fetchItems = ErrorHandler.wrapAsync(async () => {
        const items = await JewelryManager.fetchItems();

        if (items.length === 0) {
            jewelryGrid.innerHTML = '<p>No jewelry items found. Please check back later.</p>';
            return;
        }

        JewelryManager.setItems(items);
        JewelryManager.renderItems(items);
    }, 'Fetch Jewelry Items');

    // Jewelry rendering and modal display now handled by JewelryManager

    // Event delegation now handled by EventManager

    /**
     * Hide the owner floating action button with animation
     * @function hideOwnerFab
     * @description Animates FAB out of view when scrolling down
     */
    const hideOwnerFab = () => {
        const ownerFab = document.getElementById('owner-fab');
        if (!ownerFab) return;

        Object.assign(ownerFab.style, {
            transition: `transform ${APP_CONFIG.ANIMATION.FAB_TRANSITION}ms ease, opacity ${APP_CONFIG.ANIMATION.FAB_TRANSITION}ms ease`,
            transform: 'translateY(-100px)',
            opacity: '0'
        });
    };

    /**
     * Show the owner floating action button with animation
     * @function showOwnerFab
     * @description Animates FAB into view when scrolling up or page loads
     */
    const showOwnerFab = () => {
        const ownerFab = document.getElementById('owner-fab');
        if (!ownerFab) return;

        Object.assign(ownerFab.style, {
            transition: `transform ${APP_CONFIG.ANIMATION.FAB_TRANSITION}ms ease, opacity ${APP_CONFIG.ANIMATION.FAB_TRANSITION}ms ease`,
            transform: 'translateY(0)',
            opacity: '1'
        });
    };

    // --- Scroll-based FAB visibility ---
    let lastScrollTop = 0;
    /**
     * Handle scroll events to show/hide FAB based on scroll direction
     * @function handleScroll
     * @description Debounced scroll handler for FAB visibility
     */
    const handleScroll = PerformanceUtils.debounce(() => {
        const currentScrollTop = window.pageYOffset || document.documentElement.scrollTop;

        if (currentScrollTop > lastScrollTop && currentScrollTop > 100) {
            hideOwnerFab();
        } else if (currentScrollTop < lastScrollTop || currentScrollTop <= 100) {
            showOwnerFab();
        }

        lastScrollTop = Math.max(0, currentScrollTop);
    }, 100);

    window.addEventListener('scroll', handleScroll, { passive: true });

    // --- Initialize application ---
    fetchItems().catch(error => {
        ErrorHandler.showUserFriendlyError(ERROR_MESSAGES.NETWORK_ERROR);
    });

    // Initialize lazy loading for images
    PerformanceUtils.lazyLoadImages(`.${CSS_CLASSES.CARD_IMAGE}, .${CSS_CLASSES.MODAL_IMAGE}`);
});