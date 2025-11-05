// Import Firebase modules at the top level
import {
    signInWithEmailAndPassword
} from 'https://www.gstatic.com/firebasejs/10.13.1/firebase-auth.js';

document.addEventListener('DOMContentLoaded', () => {
    const loginForm  = document.getElementById('login-form');
    const loginError = document.getElementById('login-error');

    loginForm.addEventListener('submit', (e) => {
        e.preventDefault();

        // Collect credentials from the form
        const email    = document.getElementById('email').value.trim();
        const password = document.getElementById('password').value;

        // Authenticate with Firebase using v10+ syntax
        signInWithEmailAndPassword(auth, email, password)
            .then(() => {
                window.location.href = 'admin.html';
            })
            .catch(err => {
                loginError.textContent = err.message;
            });
    });
});

