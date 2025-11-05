/**
 * @fileoverview Application constants and configuration
 * @description Centralized configuration values for the jewelry website
 */

/**
 * Application configuration constants
 */
const APP_CONFIG = {
    // Animation durations (in milliseconds)
    ANIMATION: {
        FAB_TRANSITION: 500,
        MODAL_FADE: 300,
        CARD_HOVER: 300,
    },

    // Responsive breakpoints (in pixels)
    BREAKPOINTS: {
        MOBILE: 480,
        TABLET: 768,
        DESKTOP: 1024,
    },

    // Grid configuration
    GRID: {
        MIN_CARD_WIDTH: 280,
        MOBILE_CARD_WIDTH: 180,
        GAP: 32,
        MOBILE_GAP: 16,
    },

    // FAB configuration
    FAB: {
        DESKTOP: {
            TOP: 32,
            LEFT: 32,
            PADDING: '0.5rem 1.2rem 0.5rem 0.7rem',
            ICON_SIZE: 32,
        },
        MOBILE: {
            TOP: 16,
            LEFT: 16,
            PADDING: '0.4rem 0.8rem 0.4rem 0.5rem',
            ICON_SIZE: 24,
        },
    },

    // Filter bar configuration
    FILTER_BAR: {
        DESKTOP: {
            BOTTOM: 32,
            PADDING: '0.7rem 2rem',
            GAP: 16,
        },
        MOBILE: {
            BOTTOM: 16,
            PADDING: '0.5rem 1rem',
            GAP: 8,
        },
    },

    // Firebase configuration
    FIREBASE: {
        VERSION: '10.13.1',
        COLLECTION: 'jewelry',
    },

    // Modal configuration
    MODAL: {
        MAX_WIDTH: 800,
        MOBILE_MARGIN: '20%',
        DESKTOP_MARGIN: '5%',
    },
};

/**
 * CSS class names used throughout the application
 */
const CSS_CLASSES = {
    ACTIVE: 'active',
    JEWELRY_CARD: 'jewelry-card',
    CARD_IMAGE: 'card-image',
    CARD_INFO: 'card-info',
    MODAL: 'modal',
    MODAL_CONTENT: 'modal-content',
    MODAL_BODY: 'modal-body',
    CLOSE_BTN: 'close-btn',
    FILTER_BTN: 'filter-btn',
    MODAL_GRID: 'modal-grid',
    MODAL_IMAGE: 'modal-image',
    MODAL_DETAILS: 'modal-details',
    VIEW_3D_BTN: 'view-3d-btn',
    SKETCHFAB_CONTAINER: 'sketchfab-container',
};

/**
 * Error messages for user feedback
 */
const ERROR_MESSAGES = {
    FIREBASE_LOAD_FAILED: 'Failed to load jewelry collection. Please check your connection and try again.',
    ELEMENT_NOT_FOUND: 'Required page elements not found. Please refresh the page.',
    NETWORK_ERROR: 'Network error occurred. Please check your internet connection.',
    INVALID_DATA: 'Invalid data received. Please try again later.',
};

/**
 * Loading states and animations
 */
const LOADING_STATES = {
    IDLE: 'idle',
    LOADING: 'loading',
    SUCCESS: 'success',
    ERROR: 'error',
};

// Export constants for use in other modules
window.APP_CONFIG = APP_CONFIG;
window.CSS_CLASSES = CSS_CLASSES;
window.ERROR_MESSAGES = ERROR_MESSAGES;
window.LOADING_STATES = LOADING_STATES;