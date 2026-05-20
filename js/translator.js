// --- TRANSLATOR MODULE (Controller) ---
import { i18n, currentUiLang } from './core/i18n.js';
import { getCurrentUser } from './core/auth.js';
import { SpeechService } from './services/speech.service.js';
import { saveSession, getSavedSessions, deleteSession } from './services/firestore.service.js';
import { smoothTranscript, fetchTranslation } from './utils/helpers.js';

// --- DOM ELEMENTS ---
const appContainer = document.getElementById('app-container');
const chatBox = document.getElementById('chat-box');
const startBtn = document.getElementById('start-session-btn');
const stopBtn = document.getElementById('stop-btn');
const fullscreenBtn = document.getElementById('fullscreen-btn');
const statusBar = document.getElementById('status-bar');
const sessionInfo = document.getElementById('session-info');
const saveSessionBtn = document.getElementById('save-session-btn');
const viewSessionsBtn = document.getElementById('view-sessions-btn');
const clearBtn = document.getElementById('clear-btn');
const customModal = document.getElementById('custom-confirm-modal');
const modalCancelBtn = document.getElementById('modal-cancel-btn');
const modalConfirmBtn = document.getElementById('modal-confirm-btn');
const pipBtn = document.getElementById('pip-btn');
const sessionsModal = document.getElementById('sessions-modal');
const closeSessionsBtn = document.getElementById('close-sessions-btn');
const sessionsList = document.getElementById('sessions-list');
const noSessionsMsg = document.getElementById('no-sessions-msg');
const speakerInput = document.getElementById('speaker-name');
const inputLangSelect = document.getElementById('input-lang');
const outputLangSelect = document.getElementById('output-lang');

// --- STATE ---
let speakerName = 'Tôi';
let inputLang = 'vi-VN';
let outputLang = 'en';
let sourceLangCode = 'vi';
let hasUnsavedChanges = false;

// Bubbles state
let lastBubbleObj = null;
let lastFinalTime = 0;
let accumulatedText = '';
let interimBubble = null;
let lastTranslateTime = 0;
let forceFinalTimeout = null;

// PiP state
let pipWindow = null;
let pipContainer = null;
let pipTimeout = null;

// --- INITIALIZE SPEECH SERVICE ---
const speechService = new SpeechService({
    onStart: () => {
        statusBar.innerText = i18n[currentUiLang].statusListening;
    },
    onInterim: (text) => {
        if (!text.trim()) {
            if (interimBubble) {
                interimBubble.wrapper.remove();
                interimBubble = null;
            }
            return;
        }

        if (!interimBubble) {
            interimBubble = createBubble(speakerName, text, '...', true);
            chatBox.appendChild(interimBubble.wrapper);
        } else {
            interimBubble.oriEl.innerText = text;
        }
        scrollToBottom();

        const currentTime = Date.now();
        if (currentTime - lastTranslateTime > 200) {
            lastTranslateTime = currentTime;
            fetchTranslation(text, sourceLangCode, outputLang).then(translatedText => {
                if (interimBubble) interimBubble.transEl.innerText = translatedText;
                updatePiP(translatedText, true);
            });
        }
    },
    onFinal: (text) => {
        clearTimeout(forceFinalTimeout);
        forceFinalTimeout = setTimeout(() => {
            if (speechService.isRecording) speechService.stop();
        }, 2000);

        let cleanTranscript = smoothTranscript(text);
        if (!cleanTranscript) return;

        const currentTime = Date.now();
        if (lastBubbleObj && (currentTime - lastFinalTime < 2000)) {
            accumulatedText += ' ' + cleanTranscript;
        } else {
            accumulatedText = cleanTranscript.charAt(0).toUpperCase() + cleanTranscript.slice(1);
        }

        let finalSentence = accumulatedText + '.';
        let cachedTranslation = '';
        
        if (interimBubble && interimBubble.transEl.innerText !== '...') {
            cachedTranslation = interimBubble.transEl.innerText;
        }

        if (interimBubble) {
            interimBubble.wrapper.remove();
            interimBubble = null;
        }

        let needsFetch = false;

        if (lastBubbleObj && (currentTime - lastFinalTime < 2000)) {
            lastBubbleObj.oriEl.innerText = finalSentence;
            if (cachedTranslation) {
                lastBubbleObj.transEl.innerText += ' ' + cachedTranslation;
            } else {
                needsFetch = true;
            }
        } else {
            lastBubbleObj = createBubble(speakerName, finalSentence, cachedTranslation || i18n[currentUiLang].translating);
            chatBox.appendChild(lastBubbleObj.wrapper);
            if (!cachedTranslation) needsFetch = true;
        }

        scrollToBottom();
        lastFinalTime = currentTime;
        hasUnsavedChanges = true;

        if (needsFetch) {
            fetchTranslation(finalSentence, sourceLangCode, outputLang).then(translatedText => {
                if (lastBubbleObj) lastBubbleObj.transEl.innerText = translatedText;
                updatePiP(translatedText, false);
            });
        } else {
            updatePiP(lastBubbleObj.transEl.innerText, false);
        }
    },
    onError: (error) => {
        if (error === 'no-speech' || error === 'aborted') return;
        statusBar.innerText = `Warning: ${error}`;
    },
    onEnd: () => {
        const finalizedBubbles = document.querySelectorAll('.message-wrapper:not(.interim-wrapper)');
        const currentUser = getCurrentUser();
        if (finalizedBubbles.length > 0 && currentUser && hasUnsavedChanges) {
            saveSessionBtn.disabled = false;
            saveSessionBtn.innerText = i18n[currentUiLang].saveSessionBtn || "Save Session";
        } else {
            saveSessionBtn.disabled = true;
        }
    }
});

// --- HELPER FUNCTIONS ---
function createBubble(speaker, originalText, translatedText, isInterim = false) {
    const wrapper = document.createElement('div');
    wrapper.className = isInterim ? 'message-wrapper interim-wrapper' : 'message-wrapper';

    const nameEl = document.createElement('div');
    nameEl.className = 'speaker-name';
    nameEl.innerText = speaker;

    const bubbleEl = document.createElement('div');
    bubbleEl.className = isInterim ? 'bubble interim-bubble' : 'bubble';

    const oriEl = document.createElement('div');
    oriEl.className = 'original';
    oriEl.innerText = originalText;

    const transEl = document.createElement('div');
    transEl.className = 'translated';
    transEl.innerText = translatedText || 'Đang dịch...';

    bubbleEl.appendChild(oriEl);
    bubbleEl.appendChild(transEl);
    wrapper.appendChild(nameEl);
    wrapper.appendChild(bubbleEl);

    return { wrapper, oriEl, transEl };
}

function scrollToBottom() {
    chatBox.scrollTop = chatBox.scrollHeight;
}

function toggleInputs(disabled) {
    speakerInput.disabled = disabled;
    inputLangSelect.disabled = disabled;
    outputLangSelect.disabled = disabled;
    clearBtn.disabled = disabled;
}

function updatePiP(text, isInterim) {
    if (pipContainer) {
        let words = text.trim().split(/\s+/);
        if (words.length > 15) {
            text = '... ' + words.slice(-15).join(' ');
        }
        pipContainer.innerText = text;
        pipContainer.style.opacity = isInterim ? '0.7' : '1';
        clearTimeout(pipTimeout);
        if (!isInterim) {
            pipTimeout = setTimeout(() => {
                if (pipContainer) pipContainer.style.opacity = '0';
            }, 5000);
        }
    }
}

// --- EVENT LISTENERS ---
startBtn.addEventListener('click', () => {
    speakerName = speakerInput.value || 'Tôi';
    inputLang = inputLangSelect.value;
    outputLang = outputLangSelect.value;
    sourceLangCode = inputLang.split('-')[0];

    sessionInfo.innerText = `${inputLangSelect.options[inputLangSelect.selectedIndex].text} ➔ ${outputLangSelect.options[outputLangSelect.selectedIndex].text}`;
    
    toggleInputs(true);
    startBtn.disabled = true;
    stopBtn.disabled = false;
    saveSessionBtn.disabled = true;

    speechService.start(inputLang);
});

stopBtn.addEventListener('click', () => {
    speechService.stop();
    toggleInputs(false);
    startBtn.disabled = false;
    stopBtn.disabled = true;

    statusBar.innerText = i18n[currentUiLang].statusStopped;
    sessionInfo.innerText = i18n[currentUiLang].statusDisconnected;
});

fullscreenBtn.addEventListener('click', () => {
    appContainer.classList.toggle('fullscreen');
    fullscreenBtn.innerText = appContainer.classList.contains('fullscreen') ? '◱ Minimize (Esc)' : '⛶ Full Screen';
});

document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && appContainer.classList.contains('fullscreen')) {
        appContainer.classList.remove('fullscreen');
        fullscreenBtn.innerText = '⛶ Full Screen';
    }
});

// Auth integration
window.addEventListener('auth-changed', (e) => {
    const user = e.detail.user;
    if (user) {
        const finalizedBubbles = document.querySelectorAll('.message-wrapper:not(.interim-wrapper)');
        if (finalizedBubbles.length > 0 && !speechService.isRecording) saveSessionBtn.disabled = false;
    } else {
        saveSessionBtn.disabled = true;
    }
});

// Save to cloud
saveSessionBtn.addEventListener('click', async () => {
    const currentUser = getCurrentUser();
    if (!currentUser) {
        alert(i18n[currentUiLang].alertLoginBeforeSave);
        return;
    }

    const messages = document.querySelectorAll('.message-wrapper:not(.interim-wrapper)');
    if (messages.length === 0) return;

    let transcriptData = [];
    messages.forEach(msg => {
        transcriptData.push({ 
            speaker: msg.querySelector('.speaker-name').innerText, 
            original: msg.querySelector('.original').innerText, 
            translated: msg.querySelector('.translated').innerText 
        });
    });

    try {
        saveSessionBtn.disabled = true;
        saveSessionBtn.innerText = i18n[currentUiLang].statusSaving;

        await saveSession(currentUser.uid, speakerName, 
            inputLangSelect.options[inputLangSelect.selectedIndex].text, 
            outputLangSelect.options[outputLangSelect.selectedIndex].text, 
            transcriptData);

        saveSessionBtn.innerText = i18n[currentUiLang].statusSaved;
        hasUnsavedChanges = false;
    } catch (e) {
        alert(i18n[currentUiLang].alertErrorSaving);
        saveSessionBtn.innerText = i18n[currentUiLang].saveSessionBtn || "Save Session";
        saveSessionBtn.disabled = false;
    }
});

// View saved sessions
viewSessionsBtn.addEventListener('click', async () => {
    const currentUser = getCurrentUser();
    if (!currentUser) {
        alert(i18n[currentUiLang].alertLoginBeforeView);
        return;
    }

    sessionsModal.classList.remove('hidden');
    sessionsList.innerHTML = `<p style="text-align:center;">${i18n[currentUiLang].loadingData}</p>`;
    noSessionsMsg.classList.add('hidden');

    try {
        const docsArray = await getSavedSessions(currentUser.uid);
        sessionsList.innerHTML = '';

        if (docsArray.length === 0) {
            noSessionsMsg.classList.remove('hidden');
            return;
        }

        docsArray.forEach(docItem => {
            const data = docItem.data;
            const docId = docItem.id;
            const dateStr = data.timestamp ? data.timestamp.toDate().toLocaleString('vi-VN') : i18n[currentUiLang].justNow;

            const li = document.createElement('li');
            li.className = 'session-item';
            li.innerHTML = `
                <div class="session-header"><span>${dateStr}</span></div>
                <div class="session-details">
                    ${i18n[currentUiLang].spokenStr}: ${data.inputLang} ➔ ${data.outputLang} <br>
                    ${i18n[currentUiLang].messagesStr}: ${data.messages.length}
                </div>
                <div class="session-actions">
                    <button class="btn-small btn-download" data-id="${docId}">${i18n[currentUiLang].downloadText}</button>
                    <button class="btn-small btn-delete" data-id="${docId}">${i18n[currentUiLang].deleteText}</button>
                </div>
            `;
            sessionsList.appendChild(li);

            li.querySelector('.btn-download').addEventListener('click', () => {
                let content = `=== BIÊN BẢN DỊCH THUẬT (CLOUD) ===\n\nDate: ${dateStr}\nTranslation: ${data.inputLang} ➔ ${data.outputLang}\n-------------------------------------------------\n\n`;
                data.messages.forEach(msg => {
                    content += `[${msg.speaker}]\n- Gốc: ${msg.original}\n- Dịch: ${msg.translated}\n\n`;
                });
                content += `==================== END ======================\n`;
                const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
                const url = URL.createObjectURL(blob);
                const a = document.createElement('a');
                a.href = url;
                a.download = `Cloud_Session_${dateStr.replace(/[\/:]/g, '-')}.txt`;
                a.click();
                URL.revokeObjectURL(url);
            });

            li.querySelector('.btn-delete').addEventListener('click', async (ev) => {
                if (confirm(i18n[currentUiLang].confirmDeleteSession)) {
                    ev.target.disabled = true;
                    ev.target.innerText = "⏳...";
                    await deleteSession(docId);
                    li.remove();
                    if (sessionsList.children.length === 0) noSessionsMsg.classList.remove('hidden');
                }
            });
        });
    } catch (e) {
        sessionsList.innerHTML = `<p style="text-align:center;color:red;">${i18n[currentUiLang].errorLoadingData}</p>`;
    }
});

closeSessionsBtn.addEventListener('click', () => sessionsModal.classList.add('hidden'));

// Clear chat
clearBtn.addEventListener('click', () => customModal.classList.remove('hidden'));
modalCancelBtn.addEventListener('click', () => customModal.classList.add('hidden'));
modalConfirmBtn.addEventListener('click', () => {
    chatBox.innerHTML = '';
    lastBubbleObj = null;
    lastFinalTime = 0;
    accumulatedText = '';
    interimBubble = null;
    hasUnsavedChanges = false;
    saveSessionBtn.disabled = true;
    customModal.classList.add('hidden');
});

// PiP logic
if (!('documentPictureInPicture' in window)) {
    pipBtn.disabled = true;
    pipBtn.innerText = '📺 Trình duyệt không hỗ trợ Phụ đề nổi';
}
pipBtn.addEventListener('click', async () => {
    if (pipWindow) {
        pipWindow.close();
        return;
    }
    try {
        pipWindow = await window.documentPictureInPicture.requestWindow({ width: 1500, height: 50 });
        const doc = pipWindow.document;
        doc.body.style.cssText = 'background-color:rgba(20,20,20,0.95);display:flex;align-items:flex-end;justify-content:center;margin:0;height:100vh;overflow:hidden;';
        
        const style = doc.createElement('style');
        style.textContent = `.pip-subtitle{font-size:15px;line-height:1.4;color:#ffeb3b;font-weight:800;text-align:center;text-shadow:2px 2px 0 #000,-1px -1px 0 #000,1px -1px 0 #000,-1px 1px 0 #000,2px 2px 4px rgba(0,0,0,0.8);padding:10px 20px;font-family:sans-serif;transition:opacity 0.3s ease;width:100%;}`;
        doc.head.appendChild(style);

        pipContainer = doc.createElement('div');
        pipContainer.className = 'pip-subtitle';
        pipContainer.innerText = "Chế độ phụ đề đã sẵn sàng...";
        doc.body.appendChild(pipContainer);

        pipBtn.innerText = 'Đóng Phụ đề nổi';
        pipBtn.style.backgroundColor = '#e41e3f';

        pipWindow.addEventListener('pagehide', () => {
            pipWindow = null;
            pipContainer = null;
            pipBtn.innerText = i18n[currentUiLang].pipBtn || "Mở Phụ đề nổi";
            pipBtn.style.backgroundColor = '#6f42c1';
        });
    } catch (error) {
        alert("Không thể mở cửa sổ Phụ đề nổi. Hãy thử lại trên Google Chrome mới nhất!");
    }
});
