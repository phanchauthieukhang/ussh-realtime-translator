// --- AUDIO SERVICE ---
// Handles audio capture via MediaRecorder

let mediaRecorder = null;
let audioChunks = [];
let audioBlob = null;

// Pick the best supported audio MIME type
const AUDIO_MIME_TYPE = [
    'audio/webm;codecs=opus',
    'audio/webm',
    'audio/ogg;codecs=opus',
    'audio/mp4'
].find(t => MediaRecorder.isTypeSupported(t)) || '';

/**
 * Initializes and starts the MediaRecorder
 * @param {Function} onReady Callback triggered when audio is ready after stopping
 */
export async function startAudioCapture(onReady) {
    stopAudioCapture(); // Ensure clean slate
    audioChunks = [];
    audioBlob = null;

    try {
        const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        const options = AUDIO_MIME_TYPE ? { mimeType: AUDIO_MIME_TYPE } : {};
        mediaRecorder = new MediaRecorder(stream, options);

        mediaRecorder.ondataavailable = (e) => {
            if (e.data && e.data.size > 0) audioChunks.push(e.data);
        };

        mediaRecorder.onstop = () => {
            const mimeType = mediaRecorder.mimeType || 'audio/webm';
            audioBlob = new Blob(audioChunks, { type: mimeType });
            console.log('[AudioService] Audio ready:', audioBlob.size, 'bytes | type:', mimeType);
            if (onReady) onReady(audioBlob);
        };

        mediaRecorder.start(1000); // Collect 1-second chunks
        console.log('[AudioService] Started | MIME:', mediaRecorder.mimeType);
    } catch (e) {
        console.warn('[AudioService] Capture unavailable:', e.message);
    }
}

/**
 * Stops the audio capture and releases the microphone
 */
export function stopAudioCapture() {
    if (mediaRecorder && mediaRecorder.state !== 'inactive') {
        mediaRecorder.stop();
        if (mediaRecorder.stream) {
            mediaRecorder.stream.getTracks().forEach(t => t.stop());
        }
    }
    mediaRecorder = null;
}

/**
 * Helper to download the generated audio blob
 */
export function downloadAudio(blob, filenamePrefix = 'lecture_audio') {
    if (!blob) return;
    const now = new Date();
    const dateStr = now.toISOString().slice(0, 10);
    const timeStr = now.toTimeString().slice(0, 5).replace(':', '-');
    const filename = `${filenamePrefix}_${dateStr}_${timeStr}.webm`;
    
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
}
