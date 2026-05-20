// --- TIMER UI ---
import { formatTime } from '../utils/helpers.js';

let timerInterval = null;
let startTime = null;
let timerElement = null;

export function initTimer(elementId) {
    timerElement = document.getElementById(elementId);
}

export function startTimer() {
    if (!timerElement) return;
    startTime = Date.now();
    timerInterval = setInterval(() => {
        timerElement.textContent = formatTime(Date.now() - startTime);
    }, 1000);
}

export function stopTimer() {
    if (timerInterval) {
        clearInterval(timerInterval);
        timerInterval = null;
    }
}

export function resetTimer() {
    stopTimer();
    if (timerElement) {
        timerElement.textContent = '00:00';
    }
}

export function getTimerText() {
    return timerElement ? timerElement.textContent : '00:00';
}
