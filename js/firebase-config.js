// Firebase config and initialization for browser (using Firebase v10+ modular imports)
// Make sure to include Firebase CDN scripts in your HTML before this file:
// <script src="https://www.gstatic.com/firebasejs/10.13.1/firebase-app.js"></script>
// <script src="https://www.gstatic.com/firebasejs/10.13.1/firebase-auth.js"></script>
// <script src="https://www.gstatic.com/firebasejs/10.13.1/firebase-firestore.js"></script>

import {
    initializeApp
} from 'https://www.gstatic.com/firebasejs/10.13.1/firebase-app.js';

import {
    getAuth
} from 'https://www.gstatic.com/firebasejs/10.13.1/firebase-auth.js';

import {
    getFirestore,
    collection,
    getDocs,
    limit
} from 'https://www.gstatic.com/firebasejs/10.13.1/firebase-firestore.js';

const firebaseConfig = {
  apiKey: "AIzaSyDvdj8zk7dHdz6aZMM8a5Naat8KkIfIpxk",
  authDomain: "aryan-heli.firebaseapp.com",
  projectId: "aryan-heli",
  storageBucket: "aryan-heli.appspot.com",
  messagingSenderId: "774191616899",
  appId: "1:774191616899:web:95a6cac9a7e915bf2f5cb6"
};

// Initialize Firebase
console.log('🔍 DEBUG: Initializing Firebase v10+...');
console.log('🔍 DEBUG: Firebase config:', {
    projectId: firebaseConfig.projectId,
    authDomain: firebaseConfig.authDomain
});

try {
    // Initialize Firebase app
    const app = initializeApp(firebaseConfig);
    console.log('✅ SUCCESS: Firebase app initialized successfully');

    // Initialize Firebase services with v10+ syntax
    const auth = getAuth(app);
    const db = getFirestore(app);

    // Make auth and db globally accessible for backward compatibility
    window.auth = auth;
    window.db = db;

    console.log('🔍 DEBUG: Firebase services initialized:', {
        auth: typeof auth,
        db: typeof db,
        app: typeof app
    });

    // Test Firebase connection with v10+ syntax (only if collection exists)
     console.log('🔍 DEBUG: Testing Firebase connection...');
     console.log('🔍 DEBUG: Database object:', typeof db);
     console.log('🔍 DEBUG: Collection name: jewelry');

     getDocs(collection(db, 'jewelry'), limit(1))
         .then(snapshot => {
             console.log('✅ SUCCESS: Firebase connection test passed, sample docs:', snapshot.docs.length);
             if (snapshot.docs.length > 0) {
                 console.log('✅ SUCCESS: Sample document found:', snapshot.docs[0].id);
                 console.log('✅ SUCCESS: Sample document data:', snapshot.docs[0].data());
             } else {
                 console.log('⚠️ WARNING: No documents found in jewelry collection');
             }
         })
         .catch(error => {
             console.error('❌ ERROR: Firebase connection test failed:', error);
             console.error('❌ ERROR: Error code:', error.code);
             console.error('❌ ERROR: Error message:', error.message);
             console.error('❌ ERROR: This might indicate a Firebase security rule or network issue');
             console.error('❌ ERROR: Check that Firestore security rules allow read access');
         });

} catch (error) {
    console.error('❌ ERROR: Firebase initialization failed:', error);
    console.error('❌ ERROR: Check that Firebase CDN scripts are loaded correctly');
}