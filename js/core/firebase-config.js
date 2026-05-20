// --- FIREBASE INITIALIZATION ---
// Module dùng chung cho toàn bộ platform USSH Sound Toolkit

const firebaseConfig = {
    apiKey: "AIzaSyBwBZ8QP78KCkAcP079H_V1M-XIfmTvGpk",
    authDomain: "realtime-translator-8befa.firebaseapp.com",
    projectId: "realtime-translator-8befa",
    storageBucket: "realtime-translator-8befa.firebasestorage.app",
    messagingSenderId: "249244800419",
    appId: "1:249244800419:web:3a00fb41c020c30b923616",
    measurementId: "G-4E2380BBYK"
};

firebase.initializeApp(firebaseConfig);

export const auth = firebase.auth();
export const db = firebase.firestore();
