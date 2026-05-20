// --- AUTH MODULE ---
// Quản lý đăng nhập/đăng xuất Google — dùng chung cho toàn platform

import { auth } from './firebase-config.js';
import { i18n, currentUiLang } from './i18n.js';

export let currentUser = null;

export function initAuth() {
    const loginBtn = document.getElementById('login-btn');
    const logoutBtn = document.getElementById('logout-btn');
    const userInfoDiv = document.getElementById('user-info');
    const userAvatar = document.getElementById('user-avatar');
    const userNameSpan = document.getElementById('user-name');

    // Theo dõi trạng thái đăng nhập
    auth.onAuthStateChanged(user => {
        if (user) {
            currentUser = user;
            if (userInfoDiv) userInfoDiv.classList.remove('hidden');
            if (loginBtn) loginBtn.classList.add('hidden');
            if (userAvatar) userAvatar.src = user.photoURL;
            if (userNameSpan) userNameSpan.innerText = user.displayName;

            // Dispatch custom event để các tính năng khác có thể lắng nghe
            window.dispatchEvent(new CustomEvent('auth-changed', { detail: { user } }));
        } else {
            currentUser = null;
            if (userInfoDiv) userInfoDiv.classList.add('hidden');
            if (loginBtn) loginBtn.classList.remove('hidden');

            window.dispatchEvent(new CustomEvent('auth-changed', { detail: { user: null } }));
        }
    });

    // Đăng nhập bằng Google
    if (loginBtn) {
        loginBtn.addEventListener('click', () => {
            const provider = new firebase.auth.GoogleAuthProvider();
            auth.signInWithPopup(provider).catch(error => {
                alert(i18n[currentUiLang].loginError + error.message);
            });
        });
    }

    // Đăng xuất
    if (logoutBtn) {
        logoutBtn.addEventListener('click', () => {
            auth.signOut();
        });
    }
}

// Helper để các module khác lấy user hiện tại
export function getCurrentUser() {
    return currentUser;
}
