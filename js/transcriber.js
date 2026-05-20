// --- TRANSCRIBER MODULE (Controller) ---
// Gỡ băng bài giảng thời gian thực (Speech-to-Text)

import { i18n, currentUiLang } from './core/i18n.js';
import { getCurrentUser } from './core/auth.js';
import { SpeechService } from './services/speech.service.js';
import { startAudioCapture, stopAudioCapture, downloadAudio } from './services/audio.service.js';
import { saveLecture, getSavedLectures, deleteLecture } from './services/firestore.service.js';
import { requestWakeLock, releaseWakeLock } from './utils/wake-lock.js';
import { capitalizeFirst } from './utils/helpers.js';
import { initTimer, startTimer, stopTimer, resetTimer, getTimerText } from './ui/timer.js';
import { showSavedModal, renderSavedList } from './ui/modal-manager.js';

// --- STATE ---
let fullTranscript = '';
let hasUnsavedTranscript = false;
let lastFinalTime = Date.now();
let audioBlob = null;
let speechService = null;

// --- ELEMENTS ---
const startOverlay = document.getElementById('start-overlay');
const btnStartHuge = document.getElementById('btn-start-huge');
const transcriptArea = document.getElementById('transcript-area');
const transcriptEmpty = document.getElementById('transcript-empty');
const btnRecord = document.getElementById('btn-record');
const recordIcon = document.getElementById('record-icon');
const btnCopy = document.getElementById('btn-copy');
const btnDownload = document.getElementById('btn-download');
const btnDownloadAudio = document.getElementById('btn-download-audio');
const btnSaveCloud = document.getElementById('btn-save-cloud');
const btnViewSaved = document.getElementById('btn-view-saved');
const langSelect = document.getElementById('transcribe-lang-select');
const statusEl = document.getElementById('transcriber-status');

let interimSpan = null;

// --- INITIALIZATION ---
initTimer('transcriber-timer');

// Init Speech Service
speechService = new SpeechService({
    onStart: () => {
        btnRecord.classList.add('recording');
        recordIcon.textContent = '⏹️';
        statusEl.textContent = i18n[currentUiLang].transcribeListening || 'Đang nghe...';
        statusEl.classList.add('active');
        if (transcriptEmpty) transcriptEmpty.style.display = 'none';
    },
    onInterim: (text) => {
        if (!interimSpan) {
            interimSpan = document.createElement('span');
            interimSpan.className = 'transcript-interim';
            transcriptArea.appendChild(interimSpan);
        }
        interimSpan.textContent = text;
        requestAnimationFrame(() => transcriptArea.scrollTop = transcriptArea.scrollHeight);
    },
    onFinal: (text) => {
        if (!text.trim()) return;
        clearInterim();

        const now = Date.now();
        const timeSinceLastFinal = now - lastFinalTime;
        lastFinalTime = now;

        // Break paragraph on > 40s silence
        if (timeSinceLastFinal > 40000 && fullTranscript.trim().length > 0) {
            mergeDomNodes(true);
            if (!fullTranscript.endsWith('\n\n')) fullTranscript = fullTranscript.trim() + '\n\n';
        }

        let formatted = capitalizeFirst(text.trim());
        if (!/[.!?。]$/.test(formatted)) formatted += '. ';
        else formatted += ' ';

        const span = document.createElement('span');
        span.className = 'transcript-final';
        span.textContent = formatted;
        transcriptArea.appendChild(span);

        fullTranscript += formatted;
        hasUnsavedTranscript = true;
        btnSaveCloud.disabled = false;
        btnCopy.disabled = false;
        btnDownload.disabled = false;

        mergeDomNodes(false);
        requestAnimationFrame(() => transcriptArea.scrollTop = transcriptArea.scrollHeight);
    },
    onError: (error) => {
        if (error === 'not-allowed') {
            statusEl.textContent = '⚠️ Microphone access denied';
            statusEl.classList.remove('active');
            stopRecording();
        }
    },
    onEnd: () => {
        clearInterim();
        btnRecord.classList.remove('recording');
        recordIcon.textContent = '🎙️';
        statusEl.textContent = i18n[currentUiLang].transcribeStopped || 'Đã dừng';
        statusEl.classList.remove('active');
        stopTimer();
        releaseWakeLock();
    }
});

// --- HELPER FUNCTIONS ---
function clearInterim() {
    if (interimSpan) {
        interimSpan.remove();
        interimSpan = null;
    }
}

function mergeDomNodes(force = false) {
    const finalSpans = transcriptArea.querySelectorAll('span.transcript-final');
    if (finalSpans.length >= 35 || (force && finalSpans.length > 0)) {
        let mergedText = '';
        finalSpans.forEach(span => {
            mergedText += span.textContent + ' ';
            span.remove();
        });
        const p = document.createElement('p');
        p.className = 'transcript-block';
        p.textContent = mergedText.trim();
        const firstNonFinal = transcriptArea.querySelector('.transcript-interim, .transcript-pending');
        if (firstNonFinal) transcriptArea.insertBefore(p, firstNonFinal);
        else transcriptArea.appendChild(p);
    }
}

function resetSession() {
    fullTranscript = '';
    audioBlob = null;
    hasUnsavedTranscript = false;
    lastFinalTime = Date.now();
    transcriptArea.innerHTML = '';
    if (transcriptEmpty) {
        transcriptArea.appendChild(transcriptEmpty);
        transcriptEmpty.style.display = 'flex';
    }
    resetTimer();
    btnCopy.disabled = true;
    btnDownload.disabled = true;
    btnDownloadAudio.disabled = true;
    btnSaveCloud.disabled = true;
    statusEl.textContent = i18n[currentUiLang].transcribeReady || 'Sẵn sàng';
    statusEl.classList.remove('active');
}

function startRecording() {
    if (!speechService) return;
    
    // Start Audio Service in parallel
    startAudioCapture((blob) => {
        audioBlob = blob;
        if (btnDownloadAudio) btnDownloadAudio.disabled = false;
    });

    speechService.start(langSelect.value);
    startTimer();
    requestWakeLock();
}

function stopRecording() {
    speechService.stop();
    stopAudioCapture();
}

// --- EVENT LISTENERS ---
btnStartHuge?.addEventListener('click', () => startOverlay.classList.add('hidden'));

btnRecord.addEventListener('click', () => {
    if (speechService.isRecording || speechService.shouldRestart) {
        stopRecording();
    } else {
        if (fullTranscript.trim() || audioBlob) {
            if (!confirm(i18n[currentUiLang].transcribeNewSessionWarning || 'Bắt đầu phiên mới sẽ xóa hiện tại. Chắc chắn?')) return;
            resetSession();
        }
        startRecording();
    }
});

btnCopy.addEventListener('click', () => {
    if (fullTranscript.trim()) {
        navigator.clipboard.writeText(fullTranscript.trim()).then(() => {
            const originalText = btnCopy.querySelector('span').textContent;
            btnCopy.querySelector('span').textContent = '✅ Copied!';
            setTimeout(() => btnCopy.querySelector('span').textContent = originalText, 2000);
        });
    }
});

btnDownload.addEventListener('click', () => {
    if (!fullTranscript.trim()) return;
    const blob = new Blob([fullTranscript.trim()], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `transcript_${Date.now()}.txt`;
    a.click();
    URL.revokeObjectURL(url);
});

btnDownloadAudio?.addEventListener('click', () => downloadAudio(audioBlob));

btnSaveCloud?.addEventListener('click', async () => {
    const currentUser = getCurrentUser();
    if (!currentUser) {
        alert(i18n[currentUiLang].alertLoginBeforeSave);
        return;
    }
    if (!fullTranscript.trim()) return;

    try {
        btnSaveCloud.disabled = true;
        btnSaveCloud.querySelector('span').textContent = i18n[currentUiLang].transcribeSavingCloud || 'Saving...';
        await saveLecture(currentUser.uid, langSelect.options[langSelect.selectedIndex].text, fullTranscript, getTimerText());
        btnSaveCloud.querySelector('span').textContent = i18n[currentUiLang].transcribeSavedCloud || 'Saved!';
        hasUnsavedTranscript = false;
    } catch (e) {
        console.error(e);
        alert(i18n[currentUiLang].alertErrorSaving || 'Error');
        btnSaveCloud.disabled = false;
        btnSaveCloud.querySelector('span').textContent = i18n[currentUiLang].transcribeSaveCloud;
    }
});

btnViewSaved?.addEventListener('click', async () => {
    const currentUser = getCurrentUser();
    if (!currentUser) {
        alert(i18n[currentUiLang].alertLoginBeforeView);
        return;
    }
    showSavedModal();
    try {
        const lectures = await getSavedLectures(currentUser.uid);
        renderSavedList(lectures, deleteLecture, (lecture) => {
            const blob = new Blob([lecture.transcript], { type: 'text/plain;charset=utf-8' });
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = `lecture_${lecture.id}.txt`;
            a.click();
            URL.revokeObjectURL(url);
        });
    } catch (e) {
        console.error(e);
        const list = document.getElementById('saved-list');
        if(list) list.innerHTML = `<p>Error loading data</p>`;
    }
});

langSelect.addEventListener('change', () => {
    if (speechService.isRecording) {
        speechService.recognition.lang = langSelect.value;
    }
});

window.addEventListener('beforeunload', (e) => {
    if (speechService.isRecording || hasUnsavedTranscript) {
        e.preventDefault();
        e.returnValue = '';
    }
});
