
import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.5/firebase-app.js";

import {
    getAuth,
    signInWithEmailAndPassword,
    sendEmailVerification,
    signOut,
    onAuthStateChanged
} from "https://www.gstatic.com/firebasejs/10.12.5/firebase-auth.js";

import {
    getFirestore,
    collection,
    addDoc,
    getDocs,
    updateDoc,
    deleteDoc,
    doc,
        serverTimestamp,
    setDoc,
    getDoc
} from "https://www.gstatic.com/firebasejs/10.12.5/firebase-firestore.js";

import {
    getStorage,
    ref,
    uploadBytes,
    getDownloadURL,
    deleteObject
} from "https://www.gstatic.com/firebasejs/10.12.5/firebase-storage.js";

const firebaseConfig = {
    apiKey: "AIzaSyDYcCdf78Ql-LT40j0uyey6fmJkHQldnRc",
    authDomain: "andure-frame-arts.firebaseapp.com",
    projectId: "andure-frame-arts",
    storageBucket: "andure-frame-arts.firebasestorage.app",
    messagingSenderId: "926518000562",
    appId: "1:926518000562:web:3d167ed9e5c75f148242ab"
};

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);
const storage = getStorage(app);

window.firebaseAuth = auth;
window.firebaseDB = db;
window.firebaseStorage = storage;

window.firebaseFunctions = {
    signInWithEmailAndPassword,
    sendEmailVerification,
    signOut,
    onAuthStateChanged,
    collection,
    addDoc,
    getDocs,
        updateDoc,
    deleteDoc,
    doc,
    serverTimestamp,
    setDoc,
    getDoc,
    ref,
    uploadBytes,
    getDownloadURL,
    deleteObject
};

console.log("Firebase Connected Successfully!");

