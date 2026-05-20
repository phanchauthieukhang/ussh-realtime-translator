// --- FIRESTORE SERVICE ---
// Handles cloud storage operations

import { db } from '../core/firebase-config.js';

/**
 * Save a new lecture transcript to Firestore
 */
export async function saveLecture(userId, lang, transcript, duration) {
    if (!transcript || !transcript.trim()) return null;

    const record = {
        userId: userId,
        timestamp: firebase.firestore.FieldValue.serverTimestamp(),
        lang: lang,
        transcript: transcript.trim(),
        duration: duration
    };

    return await db.collection('lectures').add(record);
}

/**
 * Get saved lectures for a user
 */
export async function getSavedLectures(userId) {
    const snapshot = await db.collection('lectures')
        .where('userId', '==', userId)
        .orderBy('timestamp', 'desc')
        .get();
    
    const results = [];
    snapshot.forEach(doc => {
        results.push({ id: doc.id, ...doc.data() });
    });
    
    return results;
}

/**
 * Delete a specific lecture
 */
export async function deleteLecture(lectureId) {
    await db.collection('lectures').doc(lectureId).delete();
}

// --- TRANSLATOR MODULE OPERATIONS ---

export async function saveSession(userId, speakerName, inputLang, outputLang, messages) {
    if (!messages || messages.length === 0) return null;
    const sessionObj = {
        userId: userId,
        timestamp: firebase.firestore.FieldValue.serverTimestamp(),
        speakerName: speakerName,
        inputLang: inputLang,
        outputLang: outputLang,
        messages: messages
    };
    return await db.collection("sessions").add(sessionObj);
}

export async function getSavedSessions(userId) {
    const snapshot = await db.collection("sessions")
        .where("userId", "==", userId)
        .get();
    
    let docsArray = [];
    snapshot.forEach(doc => docsArray.push({ id: doc.id, data: doc.data() }));

    docsArray.sort((a, b) => {
        const timeA = a.data.timestamp ? a.data.timestamp.toMillis() : 0;
        const timeB = b.data.timestamp ? b.data.timestamp.toMillis() : 0;
        return timeB - timeA;
    });
    return docsArray;
}

export async function deleteSession(sessionId) {
    await db.collection("sessions").doc(sessionId).delete();
}
