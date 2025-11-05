/**
 * @fileoverview Comprehensive error handling system
 * @description Provides centralized error handling, logging, and user feedback
 */

/**
 * Error handling and logging utility class
 */
class ErrorHandler {
    /**
     * Initialize error handling system
     */
    static init() {
        this.setupGlobalErrorHandlers();
        this.setupPromiseRejectionHandler();
    }

    /**
     * Setup global error event handlers
     */
    static setupGlobalErrorHandlers() {
        window.addEventListener('error', (event) => {
            this.logError('Global Error', {
                message: event.message,
                filename: event.filename,
                lineno: event.lineno,
                colno: event.colno,
                error: event.error,
                stack: event.error?.stack
            });
            this.showUserFriendlyError('An unexpected error occurred. Please refresh the page.');
        });

        window.addEventListener('unhandledrejection', (event) => {
            this.logError('Unhandled Promise Rejection', {
                reason: event.reason,
                promise: event.promise
            });
            this.showUserFriendlyError('A network or processing error occurred. Please try again.');
        });
    }

    /**
     * Setup promise rejection handler
     */
    static setupPromiseRejectionHandler() {
        // Firebase v10+ doesn't expose the same global firebase object
        // Error monitoring is now handled through individual function wrappers
        // This method is kept for backward compatibility but no longer monitors Firebase directly
    }

    /**
     * Log error with context information
     * @param {string} context - Error context/category
     * @param {Object} details - Error details
     */
    static logError(context, details) {
        const errorInfo = {
            timestamp: new Date().toISOString(),
            context,
            details,
            userAgent: navigator.userAgent,
            url: window.location.href,
            viewport: {
                width: window.innerWidth,
                height: window.innerHeight
            }
        };

        // In production, you might want to send this to a logging service
        if (window.location.hostname !== 'localhost') {
            console.error('🚨 Error logged:', errorInfo);
            // Example: Send to logging service
            // this.sendToLoggingService(errorInfo);
        } else {
            console.error('🚨 Error:', errorInfo);
        }
    }

    /**
     * Show user-friendly error message
     * @param {string} message - Error message to display
     * @param {string} type - Error type ('error', 'warning', 'info')
     */
    static showUserFriendlyError(message, type = 'error') {
        // Remove any existing error notifications
        this.removeErrorNotifications();

        const notification = document.createElement('div');
        notification.className = `error-notification ${type}`;
        notification.innerHTML = `
            <div class="error-content">
                <span class="error-icon">${this.getErrorIcon(type)}</span>
                <span class="error-message">${message}</span>
                <button class="error-close">&times;</button>
            </div>
        `;

        // Add styles if not already present
        this.addErrorNotificationStyles();

        document.body.appendChild(notification);

        // Auto-remove after 5 seconds
        setTimeout(() => {
            if (notification.parentNode) {
                notification.remove();
            }
        }, 5000);

        // Manual close button
        const closeBtn = notification.querySelector('.error-close');
        closeBtn.addEventListener('click', () => notification.remove());
    }

    /**
     * Get appropriate icon for error type
     * @param {string} type - Error type
     * @returns {string} Icon HTML
     */
    static getErrorIcon(type) {
        const icons = {
            error: '⚠️',
            warning: '🚨',
            info: 'ℹ️'
        };
        return icons[type] || icons.error;
    }

    /**
     * Remove all error notifications
     */
    static removeErrorNotifications() {
        document.querySelectorAll('.error-notification').forEach(notification => {
            notification.remove();
        });
    }

    /**
     * Add CSS styles for error notifications
     */
    static addErrorNotificationStyles() {
        if (document.getElementById('error-notification-styles')) return;

        const style = document.createElement('style');
        style.id = 'error-notification-styles';
        style.textContent = `
            .error-notification {
                position: fixed;
                top: 20px;
                right: 20px;
                background: #dc3545;
                color: white;
                padding: 1rem 1.5rem;
                border-radius: 8px;
                box-shadow: 0 4px 12px rgba(0,0,0,0.15);
                z-index: 10000;
                max-width: 400px;
                animation: slideInRight 0.3s ease;
            }

            .error-notification.warning {
                background: #ffc107;
                color: #212529;
            }

            .error-notification.info {
                background: #17a2b8;
            }

            .error-content {
                display: flex;
                align-items: center;
                gap: 0.5rem;
            }

            .error-icon {
                font-size: 1.2em;
            }

            .error-message {
                flex: 1;
                font-weight: 500;
            }

            .error-close {
                background: none;
                border: none;
                color: inherit;
                font-size: 1.5em;
                cursor: pointer;
                padding: 0;
                width: 24px;
                height: 24px;
                display: flex;
                align-items: center;
                justify-content: center;
                opacity: 0.7;
                transition: opacity 0.2s;
            }

            .error-close:hover {
                opacity: 1;
            }

            @keyframes slideInRight {
                from {
                    transform: translateX(100%);
                    opacity: 0;
                }
                to {
                    transform: translateX(0);
                    opacity: 1;
                }
            }

            @media (max-width: 768px) {
                .error-notification {
                    right: 10px;
                    left: 10px;
                    max-width: none;
                }
            }
        `;
        document.head.appendChild(style);
    }

    /**
     * Wrap async function with error handling
     * @param {Function} asyncFn - Async function to wrap
     * @param {string} context - Error context for logging
     * @returns {Function} Wrapped function
     */
    static wrapAsync(asyncFn, context = 'Async Operation') {
        return async function(...args) {
            try {
                return await asyncFn.apply(this, args);
            } catch (error) {
                ErrorHandler.logError(context, {
                    error: error.message,
                    stack: error.stack,
                    args: args
                });
                throw error;
            }
        };
    }

    /**
     * Safe DOM query with error handling
     * @param {string} selector - CSS selector
     * @param {string} context - Context for error logging
     * @returns {Element|null} Found element or null
     */
    static safeQuerySelector(selector, context = 'DOM Query') {
        try {
            return document.querySelector(selector);
        } catch (error) {
            ErrorHandler.logError(context, {
                selector,
                error: error.message
            });
            return null;
        }
    }

    /**
     * Safe DOM queryAll with error handling
     * @param {string} selector - CSS selector
     * @param {string} context - Context for error logging
     * @returns {NodeList} Found elements or empty NodeList
     */
    static safeQuerySelectorAll(selector, context = 'DOM Query') {
        try {
            return document.querySelectorAll(selector);
        } catch (error) {
            ErrorHandler.logError(context, {
                selector,
                error: error.message
            });
            return document.createElement('div').childNodes; // Empty NodeList
        }
    }
}

// Export for use in other modules
window.ErrorHandler = ErrorHandler;