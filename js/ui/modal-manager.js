// --- MODAL MANAGER ---
// Handles showing, hiding, and rendering the Saved Sessions modal

import { i18n, currentUiLang } from '../core/i18n.js';

const savedModal = document.getElementById('saved-modal');
const closeSavedModal = document.getElementById('close-saved-modal');
const savedList = document.getElementById('saved-list');

if (closeSavedModal && savedModal) {
    closeSavedModal.addEventListener('click', () => savedModal.classList.add('hidden'));
    savedModal.addEventListener('click', (e) => { 
        if (e.target === savedModal) savedModal.classList.add('hidden'); 
    });
}

export function showSavedModal() {
    if (savedModal) {
        savedModal.classList.remove('hidden');
        savedList.innerHTML = `<p>${i18n[currentUiLang].loadingData}</p>`;
    }
}

export function renderSavedList(lectures, onDelete, onDownload) {
    if (!savedList) return;
    savedList.innerHTML = '';

    if (!lectures || lectures.length === 0) {
        savedList.innerHTML = `<p>${i18n[currentUiLang].transcribeNoSaved}</p>`;
        return;
    }

    lectures.forEach(data => {
        const date = data.timestamp ? data.timestamp.toDate().toLocaleString() : '---';
        const item = document.createElement('div');
        item.className = 'saved-item';
        item.innerHTML = `
            <div class="saved-item-meta">
                <strong>${date}</strong>
                <span class="saved-item-lang">🌍 ${data.lang || ''} &bull; ⏱ ${data.duration || ''}</span>
            </div>
            <p class="saved-item-preview">${data.transcript.slice(0, 200)}${data.transcript.length > 200 ? '...' : ''}</p>
            <div class="saved-item-actions">
                <button class="btn-action btn-sm" data-id="${data.id}" data-action="download">&#128229; Download</button>
                <button class="btn-action btn-sm btn-danger" data-id="${data.id}" data-action="delete">🗑️ Delete</button>
            </div>
        `;
        savedList.appendChild(item);
    });

    // Event Delegation for performance
    savedList.querySelectorAll('[data-action="download"]').forEach(btn => {
        btn.addEventListener('click', () => {
            const lecture = lectures.find(l => l.id === btn.dataset.id);
            if (lecture) onDownload(lecture);
        });
    });

    savedList.querySelectorAll('[data-action="delete"]').forEach(btn => {
        btn.addEventListener('click', () => {
            if (!confirm(i18n[currentUiLang].confirmDeleteSession)) return;
            onDelete(btn.dataset.id);
            btn.closest('.saved-item').remove();
            if (!savedList.querySelector('.saved-item')) {
                savedList.innerHTML = `<p>${i18n[currentUiLang].transcribeNoSaved}</p>`;
            }
        });
    });
}
