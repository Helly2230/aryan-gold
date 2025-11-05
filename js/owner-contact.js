/**
 * @fileoverview Owner contact modal functionality
 * @description Handles the floating action button and owner contact modal interactions
 */

/**
 * Owner contact modal manager class
 */
class OwnerContactModal {
    /**
     * Initialize the owner contact modal functionality
     */
    static init() {
        this.fab = document.getElementById('owner-fab');
        this.modal = document.getElementById('owner-contact-modal');
        this.closeBtn = this.modal?.querySelector('.close-btn');
        this.directionsBtn = this.modal?.querySelector('#directions-btn');

        if (!this.fab || !this.modal || !this.closeBtn) {
            ErrorHandler.logError('Owner Contact Modal Init', {
                error: 'Required elements not found',
                fab: !!this.fab,
                modal: !!this.modal,
                closeBtn: !!this.closeBtn
            });
            return;
        }

        this.bindEvents();
    }

    /**
     * Bind event listeners for the modal
     */
    static bindEvents() {
        this.fab.addEventListener('click', () => this.showModal());
        this.closeBtn.addEventListener('click', () => this.hideModal());

        // Add directions button functionality if it exists
        if (this.directionsBtn) {
            this.directionsBtn.addEventListener('click', () => this.openDirections());
            // Add keyboard navigation support
            this.directionsBtn.addEventListener('keydown', (e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    this.openDirections();
                }
            });
        }

        // Close modal when clicking outside
        window.addEventListener('click', (e) => {
            if (e.target === this.modal) {
                this.hideModal();
            }
        });

        // Close modal with Escape key
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape' && this.isModalVisible()) {
                this.hideModal();
            }
        });
    }

    /**
     * Show the owner contact modal
     */
    static showModal() {
        this.modal.style.display = 'block';
        document.body.style.overflow = 'hidden'; // Prevent background scrolling
    }

    /**
     * Hide the owner contact modal
     */
    static hideModal() {
        this.modal.style.display = 'none';
        document.body.style.overflow = ''; // Restore scrolling
    }

    /**
     * Open Google Maps directions in a new tab
     */
    static openDirections() {
        const googleMapsUrl = 'https://maps.app.goo.gl/43gAjpX183rYzXPb9?g_st=aw';
        window.open(googleMapsUrl, '_blank', 'noopener,noreferrer');
    }

    /**
     * Check if modal is currently visible
     * @returns {boolean} True if modal is visible
     */
    static isModalVisible() {
        return this.modal && this.modal.style.display === 'block';
    }
}

// Export for use in other modules
window.OwnerContactModal = OwnerContactModal;