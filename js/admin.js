// Import Firebase modules for v10+ syntax at the top level
import {
    getAuth,
    onAuthStateChanged,
    signOut
} from 'https://www.gstatic.com/firebasejs/10.13.1/firebase-auth.js';

import {
    getFirestore,
    collection,
    doc,
    getDoc,
    addDoc,
    updateDoc,
    deleteDoc,
    onSnapshot,
    orderBy
} from 'https://www.gstatic.com/firebasejs/10.13.1/firebase-firestore.js';

document.addEventListener('DOMContentLoaded', async () => {
    // Check if on the admin page
    const itemsContainer = document.getElementById('items-container');
    if (!itemsContainer) return;

    // --- Firebase Auth and Firestore ---
    const auth = getAuth();
    const db = getFirestore();
    const jewelryCollection = collection(db, 'jewelry');

    const logoutBtn = document.getElementById('logout-btn');
    const itemForm = document.getElementById('item-form');
    const formTitle = document.getElementById('form-title');
    const saveBtn = document.getElementById('save-btn');
    const cancelBtn = document.getElementById('cancel-btn');
    const itemIdField = document.getElementById('item-id');

    // --- Redirect if not logged in ---
    onAuthStateChanged(auth, (user) => {
        if (!user) {
            window.location.replace('login.html');
        }
    });

    // --- Logout ---
    logoutBtn.addEventListener('click', () => {
        signOut(auth);
    });

    // --- Render Admin Cards ---
    const renderAdminCards = (items) => {
        itemsContainer.innerHTML = '';
        if (items.length === 0) {
            itemsContainer.innerHTML = '<p>No items found in inventory.</p>';
            return;
        }
        items.forEach(item => {
            const card = document.createElement('div');
            card.className = 'admin-card';
            card.innerHTML = `
                <img src="${item.imageUrl}" alt="${item.title}">
                <div class="admin-card-content">
                    <h3>${item.title}</h3>
                    <p>Category: ${item.category}</p>
                    <p>Price: ₹${parseFloat(item.price).toFixed(2)}</p>
                    <div class="admin-card-actions">
                        <button class="edit-btn" data-id="${item.id}">Edit</button>
                        <button class="delete-btn" data-id="${item.id}">Delete</button>
                    </div>
                </div>
            `;
            itemsContainer.appendChild(card);
        });
    };

    // --- Listen to Firestore in real-time ---
    onSnapshot(jewelryCollection, (snapshot) => {
        const items = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
        renderAdminCards(items);
    }, (err) => {
        console.error("Firestore error: ", err);
        itemsContainer.innerHTML = '<p class="error">Error fetching data. Check Firestore rules and console.</p>';
    });

    // --- Reset form ---
    const resetForm = () => {
        itemForm.reset();
        itemIdField.value = '';
        formTitle.textContent = 'Add Jewelry';
        saveBtn.textContent = 'Save Item';
        cancelBtn.classList.add('hidden');
    };

    // --- Form submit ---
    itemForm.addEventListener('submit', e => {
        e.preventDefault();

        // Validate form data
        const validation = validateFormData();
        if (!validation.isValid) {
            alert('Please fix the following errors:\n' + validation.errors.join('\n'));
            return;
        }

        const id = itemIdField.value;
        const itemData = {
            title: document.getElementById('title').value.trim(),
            description: document.getElementById('description').value.trim(),
            price: parseFloat(document.getElementById('price').value),
            imageUrl: document.getElementById('imageUrl').value.trim(),
            sketchfabUrl: document.getElementById('sketchfabUrl').value.trim(),
            category: document.getElementById('category').value,
            updatedAt: new Date()
        };

        // Show loading state
        const originalBtnText = saveBtn.textContent;
        saveBtn.textContent = 'Saving...';
        saveBtn.disabled = true;

        const operation = id ?
            updateDoc(doc(jewelryCollection, id), itemData) :
            addDoc(jewelryCollection, { ...itemData, createdAt: new Date() });

        operation
            .then(() => {
                resetForm();
                showSuccessMessage(id ? 'Item updated successfully!' : 'Item added successfully!');
            })
            .catch(error => {
                console.error('Save error:', error);
                showErrorMessage('Failed to save item. Please try again.');
            })
            .finally(() => {
                // Reset button state
                saveBtn.textContent = originalBtnText;
                saveBtn.disabled = false;
            });
    });

    // --- Form validation ---
    const validateFormData = () => {
        const title = document.getElementById('title');
        const description = document.getElementById('description');
        const price = document.getElementById('price');
        const imageUrl = document.getElementById('imageUrl');
        const category = document.getElementById('category');

        if (!title || !description || !price || !imageUrl || !category) {
            return { isValid: false, errors: ['Form elements not found. Please refresh the page.'] };
        }

        const titleValue = title.value.trim();
        const descriptionValue = description.value.trim();
        const priceValue = price.value;
        const imageUrlValue = imageUrl.value.trim();
        const categoryValue = category.value;

        const errors = [];

        if (titleValue.length < 2) errors.push('Title must be at least 2 characters long');
        if (descriptionValue.length > 1000) errors.push('Description must be less than 1000 characters');
        if (!priceValue || isNaN(parseFloat(priceValue)) || parseFloat(priceValue) <= 0) errors.push('Please enter a valid price');
        if (!imageUrlValue || !isValidImageUrl(imageUrlValue)) errors.push('Please enter a valid image URL');
        if (!categoryValue) errors.push('Please select a category');

        return {
            isValid: errors.length === 0,
            errors
        };
    };

    // --- Image URL validation ---
    const isValidImageUrl = (url) => {
        try {
            const parsedUrl = new URL(url);
            return ['http:', 'https:'].includes(parsedUrl.protocol) &&
                   /\.(jpg|jpeg|png|gif|webp|svg)$/i.test(parsedUrl.pathname);
        } catch {
            return false;
        }
    };

    // --- Success/Error message display ---
    const showSuccessMessage = (message) => {
        const messageEl = document.createElement('div');
        messageEl.className = 'success-message';
        messageEl.textContent = message;
        messageEl.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            background: #28a745;
            color: white;
            padding: 15px 20px;
            border-radius: 5px;
            z-index: 1000;
            box-shadow: 0 2px 10px rgba(0,0,0,0.2);
        `;
        document.body.appendChild(messageEl);
        setTimeout(() => messageEl.remove(), 3000);
    };

    const showErrorMessage = (message) => {
        const messageEl = document.createElement('div');
        messageEl.className = 'error-message';
        messageEl.textContent = message;
        messageEl.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            background: #dc3545;
            color: white;
            padding: 15px 20px;
            border-radius: 5px;
            z-index: 1000;
            box-shadow: 0 2px 10px rgba(0,0,0,0.2);
        `;
        document.body.appendChild(messageEl);
        setTimeout(() => messageEl.remove(), 5000);
    };

    // --- Edit/Delete item ---
    itemsContainer.addEventListener('click', e => {
        const id = e.target.dataset.id;
        if (!id) return;

        if (e.target.classList.contains('delete-btn')) {
            if (confirm('Are you sure you want to delete this item?')) {
                deleteDoc(doc(jewelryCollection, id)).catch(console.error);
            }
        } else if (e.target.classList.contains('edit-btn')) {
            getDoc(doc(jewelryCollection, id)).then(doc => {
                if (doc.exists()) {
                    const item = doc.data();
                    itemIdField.value = doc.id;
                    document.getElementById('title').value = item.title;
                    document.getElementById('description').value = item.description;
                    document.getElementById('price').value = item.price;
                    document.getElementById('imageUrl').value = item.imageUrl;
                    document.getElementById('sketchfabUrl').value = item.sketchfabUrl;
                    document.getElementById('category').value = item.category;

                    formTitle.textContent = 'Edit Jewelry';
                    saveBtn.textContent = 'Update Item';
                    cancelBtn.classList.remove('hidden');
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                }
            }).catch(console.error);
        }
    });

    cancelBtn.addEventListener('click', resetForm);
});
