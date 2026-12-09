
import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.5/firebase-app.js";

import {
    getAuth,
    signInWithEmailAndPassword,
    sendEmailVerification,
    signOut
} from "https://www.gstatic.com/firebasejs/10.12.5/firebase-auth.js";

// Firebase Console से मिला अपना Config यहाँ डालें
const firebaseConfig = {
    apiKey: "AIzaSyDYcCdf78Ql-LT40j0uyey6fmJkHQldnRc",
    authDomain: "andure-frame-arts.firebaseapp.com",
    projectId: "andure-frame-arts",
    storageBucket: "andure-frame-arts.firebasestorage.app",
    messagingSenderId: "926518000562",
    appId: "1:926518000562:web:3d167ed9e5c75f148242ab",
};

// Firebase शुरू करें
const app = initializeApp(firebaseConfig);
const auth = getAuth(app);

// Login के लिए Firebase functions उपलब्ध करें
window.firebaseAuth = auth;
window.firebaseFunctions = {
    signInWithEmailAndPassword,
    sendEmailVerification,
    signOut
};

console.log("Firebase Connected Successfully!");
