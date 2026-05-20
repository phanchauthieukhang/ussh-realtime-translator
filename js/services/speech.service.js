// --- SPEECH SERVICE ---
// Wraps webkitSpeechRecognition with auto-restart and context bridging

export class SpeechService {
    constructor(callbacks = {}) {
        this.recognition = null;
        this.isRecording = false;
        this.shouldRestart = false;
        this.periodicRestartTimer = null;
        this.RESTART_INTERVAL_MS = 4 * 60 * 1000; // 4 minutes memory limit
        
        // Callbacks
        this.onStart = callbacks.onStart || (() => {});
        this.onInterim = callbacks.onInterim || (() => {});
        this.onFinal = callbacks.onFinal || (() => {});
        this.onError = callbacks.onError || (() => {});
        this.onEnd = callbacks.onEnd || (() => {});

        // Context Bridging variables
        this.lastInterimBeforeEnd = '';
        this.isFirstResultAfterRestart = false;

        this.init();
    }

    init() {
        if (!('webkitSpeechRecognition' in window)) {
            console.warn('[SpeechService] Browser not supported');
            return false;
        }
        
        this.recognition = new webkitSpeechRecognition();
        this.recognition.continuous = true;
        this.recognition.interimResults = true;

        this.recognition.onstart = () => {
            this.isRecording = true;
            this.resetPeriodicRestart();
            this.onStart();
        };

        this.recognition.onresult = (event) => this.handleResult(event);
        
        this.recognition.onerror = (event) => {
            console.warn('[SpeechService] Error:', event.error);
            this.onError(event.error);
        };

        this.recognition.onend = () => {
            this.isRecording = false;
            
            if (this.shouldRestart) {
                this.isFirstResultAfterRestart = true;
                setTimeout(() => {
                    if (this.shouldRestart) {
                        try { this.recognition.start(); } catch(e) {}
                    }
                }, 300);
            } else {
                this.stopPeriodicRestart();
                this.onEnd();
            }
        };

        return true;
    }

    handleResult(event) {
        let interimText = '';
        let finalText = '';

        for (let i = event.resultIndex; i < event.results.length; i++) {
            const transcript = event.results[i][0].transcript;
            if (event.results[i].isFinal) {
                finalText += transcript;
            } else {
                interimText += transcript;
            }
        }

        if (interimText) {
            this.lastInterimBeforeEnd = interimText;
        }

        if (finalText) {
            if (this.isFirstResultAfterRestart && this.lastInterimBeforeEnd) {
                // Determine if we need to trim overlapping text from the bridge
                const savedWords = this.lastInterimBeforeEnd.trim().split(/\s+/).slice(-8).join(' ').toLowerCase();
                const newWords = finalText.trim().toLowerCase();
                if (savedWords && newWords.startsWith(savedWords.split(' ')[0])) {
                    console.log('[Context Bridge] Seamless continuation detected');
                }
                this.isFirstResultAfterRestart = false;
                this.lastInterimBeforeEnd = ''; 
            }
            this.onFinal(finalText);
        }
        
        if (interimText) {
            this.onInterim(interimText);
        }
    }

    resetPeriodicRestart() {
        if (this.periodicRestartTimer) clearInterval(this.periodicRestartTimer);
        this.periodicRestartTimer = setInterval(() => {
            if (this.isRecording && this.recognition) {
                console.log('[SpeechService] Triggering memory restart...');
                this.recognition.stop();
            }
        }, this.RESTART_INTERVAL_MS);
    }

    stopPeriodicRestart() {
        if (this.periodicRestartTimer) clearInterval(this.periodicRestartTimer);
        this.periodicRestartTimer = null;
    }

    start(lang = 'vi-VN') {
        if (!this.recognition) return;
        this.recognition.lang = lang;
        this.shouldRestart = true;
        try {
            this.recognition.start();
        } catch (e) {
            this.recognition.stop();
            setTimeout(() => {
                try { this.recognition.start(); } catch (err) {}
            }, 300);
        }
    }

    stop() {
        this.shouldRestart = false;
        if (this.isRecording && this.recognition) {
            try { this.recognition.stop(); } catch (e) {}
        }
    }
}
