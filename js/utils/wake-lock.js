// --- WAKE LOCK UTILITY ---
// Prevents the screen from turning off during long sessions

let wakeLock = null;

export async function requestWakeLock() {
    try {
        if ('wakeLock' in navigator) {
            wakeLock = await navigator.wakeLock.request('screen');
            console.log('[WakeLock] Acquired successfully');
        }
    } catch (e) {
        console.warn('[WakeLock] Not available or denied:', e.message);
    }
}

export function releaseWakeLock() {
    if (wakeLock) {
        wakeLock.release();
        wakeLock = null;
        console.log('[WakeLock] Released');
    }
}
