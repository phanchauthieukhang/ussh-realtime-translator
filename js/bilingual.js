// --- BILINGUAL CHAT MODULE (Controller) ---
import { i18n, currentUiLang } from './core/i18n.js';
import { SpeechService } from './services/speech.service.js';
import { fetchTranslation } from './utils/helpers.js';

let isInputActive = false; // Tracks if mouse or key is actively held down
let currentSide = null; // 'left' or 'right'

// Elements
const startOverlay = document.getElementById('start-overlay');
const btnStartHuge = document.getElementById('btn-start-huge');
const lang1Select = document.getElementById('lang1-select');
const lang2Select = document.getElementById('lang2-select');
const chatBoxLeft = document.getElementById('chat-box-left');
const chatBoxRight = document.getElementById('chat-box-right');
const ttsLeftToggle = document.getElementById('tts-left-toggle');
const ttsRightToggle = document.getElementById('tts-right-toggle');
const micLeftBtn = document.getElementById('mic-left-btn');
const micRightBtn = document.getElementById('mic-right-btn');

// State variables for bubbles
let interimBubbleLeft = null;
let interimBubbleRight = null;
let fullTranscript = '';

function getBaseLang(langCode) {
    return langCode.split('-')[0];
}

// Pre-load voices for TTS
let synthVoices = [];
if ('speechSynthesis' in window) {
    const loadVoices = () => { synthVoices = window.speechSynthesis.getVoices(); };
    loadVoices();
    window.speechSynthesis.onvoiceschanged = loadVoices;
}

function speakText(text, lang) {
    if ('speechSynthesis' in window) {
        window.speechSynthesis.cancel();
        const utterance = new SpeechSynthesisUtterance(text);
        utterance.lang = lang;
        if (synthVoices.length > 0) {
            const baseLang = lang.split('-')[0];
            let selectedVoice = synthVoices.find(v => v.lang.replace('_', '-') === lang) ||
                synthVoices.find(v => v.lang.startsWith(baseLang));
            if (selectedVoice) utterance.voice = selectedVoice;
        }
        window.speechSynthesis.speak(utterance);
    }
}

// --- INITIALIZE SPEECH SERVICE ---
const speechService = new SpeechService({
    onStart: () => {
        if (!isInputActive) {
            speechService.stop();
            return;
        }
        if (currentSide === 'left') micLeftBtn.classList.add('active');
        if (currentSide === 'right') micRightBtn.classList.add('active');
        fullTranscript = '';
    },
    onInterim: (text) => {
        const side = currentSide;
        if (!side) return;
        const targetChatBox = side === 'left' ? chatBoxLeft : chatBoxRight;
        let activeInterimBubble = side === 'left' ? interimBubbleLeft : interimBubbleRight;

        if (!activeInterimBubble) {
            activeInterimBubble = createBubble(side, text, targetChatBox);
            if (side === 'left') interimBubbleLeft = activeInterimBubble;
            else interimBubbleRight = activeInterimBubble;
        } else {
            activeInterimBubble.querySelector('.bi-original').textContent = text;
        }
        activeInterimBubble.querySelector('.bi-translated').textContent = "...";
        targetChatBox.scrollTop = targetChatBox.scrollHeight;
    },
    onFinal: (text) => {
        fullTranscript += text + ' ';
        // Update bubble with final text
        const side = currentSide;
        if (!side) return;
        let activeInterimBubble = side === 'left' ? interimBubbleLeft : interimBubbleRight;
        if (activeInterimBubble) {
            activeInterimBubble.querySelector('.bi-original').textContent = fullTranscript;
        }
    },
    onEnd: async () => {
        micLeftBtn.classList.remove('active');
        micRightBtn.classList.remove('active');

        const processBubble = async (bubble, sourceLang, targetLang, ttsToggle, targetLocale) => {
            if (bubble && !bubble.classList.contains('finalized')) {
                bubble.classList.add('finalized');
                const textToTranslate = bubble.querySelector('.bi-original').textContent.trim();
                if (textToTranslate) {
                    const translated = await fetchTranslation(textToTranslate, getBaseLang(sourceLang), getBaseLang(targetLang));
                    bubble.querySelector('.bi-translated').textContent = translated;
                    if (ttsToggle.checked) speakText(translated, targetLocale);
                } else {
                    bubble.remove();
                }
            }
        };

        if (interimBubbleLeft) {
            await processBubble(interimBubbleLeft, lang1Select.value, lang2Select.value, ttsLeftToggle, lang2Select.value);
            chatBoxLeft.scrollTop = chatBoxLeft.scrollHeight;
            interimBubbleLeft = null;
        }

        if (interimBubbleRight) {
            await processBubble(interimBubbleRight, lang2Select.value, lang1Select.value, ttsRightToggle, lang1Select.value);
            chatBoxRight.scrollTop = chatBoxRight.scrollHeight;
            interimBubbleRight = null;
        }
    }
});

function createBubble(side, text, container) {
    const wrapper = document.createElement('div');
    wrapper.className = `bi-bubble-wrapper bi-wrapper-${side}`;

    const bubble = document.createElement('div');
    bubble.className = `bi-bubble bi-bubble-${side}`;

    const originalDiv = document.createElement('div');
    originalDiv.className = 'bi-original';
    originalDiv.textContent = text;

    const translatedDiv = document.createElement('div');
    translatedDiv.className = 'bi-translated';
    translatedDiv.textContent = "...";

    bubble.appendChild(originalDiv);
    bubble.appendChild(translatedDiv);
    wrapper.appendChild(bubble);
    container.appendChild(wrapper);

    return wrapper;
}

// Start / Stop logic
function startListening(side) {
    isInputActive = true;
    if (speechService.isRecording) {
        if (currentSide === side) return;
        speechService.stop();
    }
    currentSide = side;
    speechService.start(side === 'left' ? lang1Select.value : lang2Select.value);
}

function stopListening() {
    isInputActive = false;
    if (speechService.isRecording) {
        speechService.stop();
    }
}

// Event Listeners
btnStartHuge.addEventListener('click', () => {
    if (!('webkitSpeechRecognition' in window)) {
        alert(i18n[currentUiLang].errBrowserNotSupported);
        return;
    }
    startOverlay.classList.add('hidden');
});

// Push-to-Talk Mouse/Touch
micLeftBtn.addEventListener('mousedown', () => startListening('left'));
micLeftBtn.addEventListener('mouseup', stopListening);
micLeftBtn.addEventListener('mouseleave', stopListening);
micLeftBtn.addEventListener('touchstart', (e) => { e.preventDefault(); startListening('left'); });
micLeftBtn.addEventListener('touchend', (e) => { e.preventDefault(); stopListening(); });

micRightBtn.addEventListener('mousedown', () => startListening('right'));
micRightBtn.addEventListener('mouseup', stopListening);
micRightBtn.addEventListener('mouseleave', stopListening);
micRightBtn.addEventListener('touchstart', (e) => { e.preventDefault(); startListening('right'); });
micRightBtn.addEventListener('touchend', (e) => { e.preventDefault(); stopListening(); });

// Keyboard (Shift keys)
document.addEventListener('keydown', (e) => {
    if (startOverlay.classList.contains('hidden')) {
        if (e.code === 'ShiftLeft' && !e.repeat) startListening('left');
        else if (e.code === 'ShiftRight' && !e.repeat) startListening('right');
    }
});

document.addEventListener('keyup', (e) => {
    if (e.code === 'ShiftLeft' || e.code === 'ShiftRight') {
        stopListening();
    }
});
