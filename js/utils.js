/**
 * @fileoverview Utility functions for performance optimizations and common operations
 * @description Provides lazy loading, debouncing, throttling, and other performance utilities
 */

/**
 * Performance utilities class
 */
class PerformanceUtils {
    /**
     * Debounce function to limit the rate at which a function can fire
     * @param {Function} func - The function to debounce
     * @param {number} wait - The delay in milliseconds
     * @param {boolean} immediate - Whether to trigger on the leading edge
     * @returns {Function} The debounced function
     */
    static debounce(func, wait, immediate = false) {
        let timeout;
        return function executedFunction(...args) {
            const later = () => {
                timeout = null;
                if (!immediate) func.apply(this, args);
            };
            const callNow = immediate && !timeout;
            clearTimeout(timeout);
            timeout = setTimeout(later, wait);
            if (callNow) func.apply(this, args);
        };
    }

    /**
     * Throttle function to limit the rate of function execution
     * @param {Function} func - The function to throttle
     * @param {number} limit - The time limit in milliseconds
     * @returns {Function} The throttled function
     */
    static throttle(func, limit) {
        let inThrottle;
        return function executedFunction(...args) {
            if (!inThrottle) {
                func.apply(this, args);
                inThrottle = true;
                setTimeout(() => inThrottle = false, limit);
            }
        };
    }

    /**
     * Enhanced lazy loading with loading states and error handling
     * @param {string} selector - CSS selector for images to lazy load
     * @param {Object} options - Configuration options
     */
    static lazyLoadImages(selector = 'img[data-src]', options = {}) {
        const {
            rootMargin = '50px',
            threshold = 0.1,
            placeholder = 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMjAwIiBoZWlnaHQ9IjIwMCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48cmVjdCB3aWR0aD0iMjAwIiBoZWlnaHQ9IjIwMCIgZmlsbD0iI2Y0ZjRmNCIvPjx0ZXh0IHg9IjUwJSIgeT0iNTAlIiBmb250LXNpemU9IjE4IiBmaWxsPSIjOWE5YTlhIiB0ZXh0LWFuY2hvcj0ibWlkZGxlIiBkeT0iLjNlbSI+TG9hZGluZy4uLjwvdGV4dD48L3N2Zz4='
        } = options;

        const images = document.querySelectorAll(selector);

        if (images.length === 0) return;

        // Set up loading state for images
        images.forEach(img => {
            if (!img.src || img.src === placeholder) {
                img.classList.add('loading');
            }

            // Add error handling
            img.addEventListener('error', () => {
                img.classList.remove('loading');
                img.classList.add('error');
                ErrorHandler.logError('Image Load Error', {
                    src: img.src || img.dataset.src,
                    alt: img.alt
                });
            });

            img.addEventListener('load', () => {
                img.classList.remove('loading');
                img.classList.add('loaded');
            });
        });

        if ('IntersectionObserver' in window) {
            const imageObserver = new IntersectionObserver((entries, observer) => {
                entries.forEach(entry => {
                    if (entry.isIntersecting) {
                        const img = entry.target;

                        if (img.dataset.src && !img.src) {
                            img.src = img.dataset.src;
                            img.classList.add('loading');
                            observer.unobserve(img);
                        }
                    }
                });
            }, {
                rootMargin,
                threshold
            });

            images.forEach(img => {
                if (img.dataset.src && !img.src) {
                    imageObserver.observe(img);
                }
            });
        } else {
            // Fallback for older browsers
            this.loadAllImages(selector);
        }
    }

    /**
     * Load all images immediately (fallback for older browsers)
     * @param {string} selector - CSS selector for images to load
     */
    static loadAllImages(selector = 'img[data-src]') {
        document.querySelectorAll(selector).forEach(img => {
            if (img.dataset.src) {
                img.src = img.dataset.src;
            }
        });
    }

    /**
     * Preload critical resources
     * @param {Array} resources - Array of resource URLs to preload
     */
    static preloadResources(resources) {
        resources.forEach(resource => {
            const link = document.createElement('link');
            link.rel = 'preload';
            link.href = resource.url;
            link.as = resource.type;
            if (resource.crossorigin) {
                link.crossOrigin = resource.crossorigin;
            }
            document.head.appendChild(link);
        });
    }

    /**
     * Batch DOM queries for better performance
     * @param {Array} selectors - Array of CSS selectors to query
     * @returns {Object} Object with elements keyed by selector
     */
    static queryBatch(selectors) {
        const elements = {};
        selectors.forEach(selector => {
            elements[selector] = document.querySelector(selector);
        });
        return elements;
    }

    /**
     * Batch DOM queries for multiple elements
     * @param {Array} selectors - Array of CSS selectors to query
     * @returns {Object} Object with element arrays keyed by selector
     */
    static queryAllBatch(selectors) {
        const elements = {};
        selectors.forEach(selector => {
            elements[selector] = document.querySelectorAll(selector);
        });
        return elements;
    }
}

/**
 * DOM utility functions
 */
class DOMUtils {
    /**
     * Create element with attributes and content
     * @param {string} tag - HTML tag name
     * @param {Object} attributes - Element attributes
     * @param {string} content - Inner HTML content
     * @returns {HTMLElement} The created element
     */
    static createElement(tag, attributes = {}, content = '') {
        const element = document.createElement(tag);

        Object.entries(attributes).forEach(([key, value]) => {
            if (key === 'className') {
                element.className = value;
            } else if (key === 'dataset') {
                Object.entries(value).forEach(([dataKey, dataValue]) => {
                    element.dataset[dataKey] = dataValue;
                });
            } else {
                element.setAttribute(key, value);
            }
        });

        if (content) {
            element.innerHTML = content;
        }

        return element;
    }

    /**
     * Add multiple event listeners to an element
     * @param {HTMLElement} element - The target element
     * @param {Object} events - Object with event types as keys and handlers as values
     */
    static addEventListeners(element, events) {
        Object.entries(events).forEach(([event, handler]) => {
            element.addEventListener(event, handler);
        });
    }

    /**
     * Remove multiple event listeners from an element
     * @param {HTMLElement} element - The target element
     * @param {Object} events - Object with event types as keys and handlers as values
     */
    static removeEventListeners(element, events) {
        Object.entries(events).forEach(([event, handler]) => {
            element.removeEventListener(event, handler);
        });
    }
}

// Export utilities for use in other modules
window.PerformanceUtils = PerformanceUtils;
window.DOMUtils = DOMUtils;