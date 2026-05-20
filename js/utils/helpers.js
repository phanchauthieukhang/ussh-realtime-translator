// --- HELPERS ---

/**
 * Format milliseconds into MM:SS string
 */
export function formatTime(ms) {
    const totalSec = Math.floor(ms / 1000);
    const mins = String(Math.floor(totalSec / 60)).padStart(2, '0');
    const secs = String(totalSec % 60).padStart(2, '0');
    return `${mins}:${secs}`;
}

/**
 * Capitalize first letter of a string
 */
export function capitalizeFirst(str) {
    if (!str) return '';
    return str.charAt(0).toUpperCase() + str.slice(1);
}

/**
 * Get the last N words from a string
 */
export function getLastWords(str, n = 8) {
    if (!str) return '';
    return str.trim().split(/\s+/).slice(-n).join(' ').toLowerCase();
}

/**
 * Remove stuttering and filler words from Vietnamese text
 */
export function smoothTranscript(text) {
    if (!text) return '';
    
    function autoCorrectStutters(str) {
        let words = str.split(' ');
        for (let len = 5; len >= 2; len--) {
            for (let i = 0; i <= words.length - len * 2; i++) {
                let seq1 = words.slice(i, i + len).join(' ');
                let maxJ = Math.min(i + len + 4, words.length - len);
                for (let j = i + len; j <= maxJ; j++) {
                    let seq2 = words.slice(j, j + len).join(' ');
                    if (seq1.toLowerCase() === seq2.toLowerCase()) {
                        words.splice(i, j - i);
                        return autoCorrectStutters(words.join(' '));
                    }
                }
            }
        }
        return str;
    }

    let smoothed = autoCorrectStutters(text);
    // Remove immediate duplicate words
    smoothed = smoothed.replace(/\b(\w+)(?:\s+\1\b)+/gi, '$1');

    const fillerWords = ['ờ', 'ừm', 'ừ', 'thì là', 'kiểu như'];
    fillerWords.forEach(word => {
        const regex = new RegExp(`\\b${word}\\b`, 'gi');
        smoothed = smoothed.replace(regex, '');
    });

    return smoothed.replace(/\s+/g, ' ').trim();
}

/**
 * Fetch translation from Google Translate API
 */
export async function fetchTranslation(text, source, target) {
    if (!text || !text.trim()) return '';
    const url = `https://translate.googleapis.com/translate_a/single?client=gtx&sl=${source}&tl=${target}&dt=t&q=${encodeURIComponent(text)}`;
    try {
        const res = await fetch(url);
        const data = await res.json();
        return data[0].map(item => item[0]).join('');
    } catch(e) {
        console.warn("[Translation Error]", e);
        return "...";
    }
}
