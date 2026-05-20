// --- MULTILINGUAL (i18n) MODULE ---
// Từ điển đa ngôn ngữ dùng chung cho toàn bộ platform

export let currentUiLang = localStorage.getItem('uiLang') || 'en';

export const i18n = {
    en: {
        // Shared / Global
        userNamePlaceholder: "Username",
        logoutBtn: "Logout",
        loginBtn: "Login with Google",
        platformName: "USSH Sound Toolkit",
        featureTranslator: "Real-time Translator",
        featureSummarizer: "Text Summarizer (Coming Soon)",
        featureTranscription: "Audio Transcription",
        featureBilingual: "Bilingual Conversation",
        cancelBtn: "Cancel",
        openFeatureBtn: "Start Conversation",
        introTitle: "Feature Introduction:",
        introTranslator: "Real-time translation via microphone with ultra-low latency. Supports real-time connection, Cloud session storage, and a floating subtitle mode (PiP) ideal for presentations.",
        introBilingual: "Push-to-Talk mode helps two people speaking different languages communicate rapidly in turns. The two conversation streams are completely separated into two distinct halves of the screen.",

        // Bilingual-specific
        lang1Label: "Language 1:",
        lang2Label: "Language 2:",
        instructionBilingual: "Hold Left Shift to speak Language 1, Right Shift for Language 2",
        startBilingualBtn: "Start Conversation",
        autoTTS: "Auto-read translation",

        // Translator-specific
        translationSettings: "Translation Settings",
        speakerNameLabel: "Speaker's Name:",
        inputLangLabel: "Input Language:",
        outputLangLabel: "Output Language:",
        startSessionBtn: "Start Session",
        stopSessionBtn: "Stop Session",
        pipBtn: "Subtitle Mode (Floating)",
        saveSessionBtn: "Save Session",
        clearSessionBtn: "Clear Session",
        viewSessionsBtn: "View Saved Session Storage",
        sessionInfoNotConnected: "Not connected",
        fullscreenBtn: "⛶ Full Screen",
        statusBarReady: "Ready. Configure and press 'Start Session'.",
        confirmDeletionTitle: "Confirm Deletion",
        confirmDeletionText: "Are you sure you want to delete all content from the previous session? This action cannot be undone.",
        deleteAnywayBtn: "Delete Anyway",
        savedSessionsTitle: "Saved Sessions",
        noSessionsFound: "No saved sessions found.",

        // JS runtime strings
        errBrowserNotSupported: "Browser not supported. Use Chrome or Edge!",
        alertLoginBeforeSave: "Please login before saving!",
        alertLoginBeforeView: "You need to log in with a Google account to view your saved sessions!",
        alertErrorSaving: "Error saving to Cloud.",
        statusSaving: "Saving...",
        statusSaved: "Saved!",
        statusListening: "Listening to microphone...",
        statusStopped: "Session stopped. You can change the settings.",
        statusDisconnected: "Session disconnected",
        translating: "Translating...",
        downloadText: "Download (.txt)",
        deleteText: "Delete",
        justNow: "Just now",
        spokenStr: "Spoken",
        messagesStr: "Messages",
        confirmDeleteSession: "Are you sure you want to permanently delete this session from the Cloud?",
        errorLoadingData: "Error loading data. Please try again.",
        loadingData: "Loading data...",
        loginError: "Login error: ",

        // Transcriber-specific
        transcribeLangLabel: "Recording Language:",
        introTranscriber: "Convert speech to text in real-time. Ideal for recording lectures, meetings, or interviews. Supports unlimited continuous recording.",
        transcribeReady: "Ready",
        transcribeListening: "Listening...",
        transcribeStopped: "Stopped",
        transcribeCopy: "Copy",
        transcribeDownload: "Download (.txt)",
        transcribeClear: "Clear",
        transcribeEmptyHint: "Press the record button below to start transcribing...",
        transcribeDownloadAudio: "Download Audio",
        transcribeSaveCloud: "Save to Cloud",
        transcribeViewSaved: "Records",
        transcribeSavedTitle: "Lecture Records",
        transcribeNoSaved: "No saved lectures found.",
        transcribeSavingCloud: "Saving...",
        transcribeSavedCloud: "Saved!",
        transcribeUnsavedWarning: "You have an unsaved transcript. Do you want to leave without saving?",
        transcribeNewSessionWarning: "Starting a new session will permanently delete the current recording and transcript. Are you sure?"
    },
    vi: {
        // Shared / Global
        userNamePlaceholder: "Tên người dùng",
        logoutBtn: "Đăng xuất",
        loginBtn: "Đăng nhập bằng Google",
        platformName: "USSH Sound Toolkit",
        featureTranslator: "Dịch Thời gian thực - Hội nghị, Tọa đàm",
        featureSummarizer: "Tóm tắt Văn bản (Sắp ra mắt)",
        featureTranscription: "Gỡ băng Âm thanh",
        featureBilingual: "Dịch Đối thoại 2 chiều",
        cancelBtn: "Hủy",
        openFeatureBtn: "Mở tính năng",
        introTitle: "Giới thiệu tính năng:",
        introTranslator: "Dịch thuật trực tiếp qua micro với độ trễ cực thấp. Hỗ trợ kết nối thời gian thực, lưu trữ toàn bộ phiên làm việc lên đám mây (Cloud) và chế độ phụ đề nổi (PiP) tiện lợi cho việc thuyết trình.",
        introBilingual: "Chế độ bộ đàm (Push-to-Talk) giúp 2 người nói 2 ngôn ngữ khác nhau giao tiếp luân phiên cực kỳ nhanh chóng. Tách biệt hoàn toàn 2 luồng hội thoại ở 2 nửa màn hình riêng biệt.",

        // Bilingual-specific
        lang1Label: "Ngôn ngữ 1:",
        lang2Label: "Ngôn ngữ 2:",
        instructionBilingual: "Giữ phím Shift Trái để nói Ngôn ngữ 1, Shift Phải để nói Ngôn ngữ 2",
        startBilingualBtn: "Mở tính năng",
        autoTTS: "Tự động phát âm bản dịch",

        // Translator-specific
        translationSettings: "Cài đặt Dịch thuật",
        speakerNameLabel: "Tên người nói:",
        inputLangLabel: "Ngôn ngữ nói:",
        outputLangLabel: "Ngôn ngữ dịch ra:",
        startSessionBtn: "Bắt đầu thu âm",
        stopSessionBtn: "Dừng thu âm",
        pipBtn: "Chế độ Phụ đề (Nổi)",
        saveSessionBtn: "Lưu phiên dịch",
        clearSessionBtn: "Xóa nội dung",
        viewSessionsBtn: "Tủ hồ sơ (Phiên đã lưu)",
        sessionInfoNotConnected: "Chưa kết nối",
        fullscreenBtn: "⛶ Toàn màn hình",
        statusBarReady: "Sẵn sàng. Hãy cấu hình và bấm 'Bắt đầu thu âm'.",
        confirmDeletionTitle: "Xác nhận Xóa",
        confirmDeletionText: "Bạn có chắc chắn muốn xóa sạch nội dung của phiên trước không? Hành động này không thể hoàn tác.",
        deleteAnywayBtn: "Xóa luôn",
        savedSessionsTitle: "Phiên dịch đã lưu",
        noSessionsFound: "Chưa có phiên dịch nào được lưu.",

        // JS runtime strings
        errBrowserNotSupported: "Trình duyệt không hỗ trợ. Hãy dùng Chrome hoặc Edge!",
        alertLoginBeforeSave: "Vui lòng đăng nhập trước khi lưu!",
        alertLoginBeforeView: "Bạn cần đăng nhập bằng tài khoản Google để xem tủ hồ sơ của mình!",
        alertErrorSaving: "Có lỗi xảy ra khi lưu lên Cloud.",
        statusSaving: "Đang lưu...",
        statusSaved: "Đã lưu!",
        statusListening: "Đang nghe từ micro...",
        statusStopped: "Đã dừng. Bạn có thể thay đổi cài đặt.",
        statusDisconnected: "Đã ngắt kết nối phiên",
        translating: "Đang dịch...",
        downloadText: "Tải về (.txt)",
        deleteText: "Xóa",
        justNow: "Vừa xong",
        spokenStr: "Nói",
        messagesStr: "Số tin nhắn",
        confirmDeleteSession: "Bạn có chắc muốn xóa phiên này vĩnh viễn khỏi Cloud?",
        errorLoadingData: "Lỗi tải dữ liệu. Vui lòng thử lại.",
        loadingData: "Đang tải dữ liệu...",
        loginError: "Lỗi đăng nhập: ",

        // Transcriber-specific
        transcribeLangLabel: "Ngôn ngữ thu âm:",
        introTranscriber: "Chuyển đổi giọng nói thành văn bản thời gian thực. Thích hợp cho việc ghi chép bài giảng, cuộc họp hoặc phỏng vấn. Hỗ trợ thu âm liên tục không giới hạn thời gian.",
        transcribeReady: "Sẵn sàng",
        transcribeListening: "Đang nghe...",
        transcribeStopped: "Đã dừng",
        transcribeCopy: "Sao chép",
        transcribeDownload: "Tải về (.txt)",
        transcribeClear: "Xóa",
        transcribeEmptyHint: "Nhấn nút ghi âm bên dưới để bắt đầu gỡ băng...",
        transcribeDownloadAudio: "Tải Audio",
        transcribeSaveCloud: "Lưu lên Cloud",
        transcribeViewSaved: "Hồ sơ",
        transcribeSavedTitle: "Hồ sơ Bài giảng",
        transcribeNoSaved: "Chưa có bài giảng nào được lưu.",
        transcribeSavingCloud: "Đang lưu...",
        transcribeSavedCloud: "Đã lưu!",
        transcribeUnsavedWarning: "Bạn có nội dung chưa lưu. Bạn có chắc muốn rời đi không?",
        transcribeNewSessionWarning: "Bắt đầu phiên mới sẽ xóa hoàn toàn ghi âm và transcript hiện tại. Bạn có chắc không?"
    }
};

export function applyLanguage(lang) {
    currentUiLang = lang;
    localStorage.setItem('uiLang', lang);

    const uiLangToggle = document.getElementById('ui-lang-toggle');
    if (uiLangToggle) uiLangToggle.checked = (lang === 'vi');

    document.querySelectorAll('[data-i18n]').forEach(el => {
        const key = el.getAttribute('data-i18n');
        if (i18n[lang] && i18n[lang][key]) {
            el.innerText = i18n[lang][key];
        }
    });

    const langEn = document.getElementById('lang-en');
    const langVi = document.getElementById('lang-vi');
    if (langEn && langVi) {
        if (lang === 'en') {
            langEn.classList.add('active');
            langVi.classList.remove('active');
        } else {
            langVi.classList.add('active');
            langEn.classList.remove('active');
        }
    }

    // Update placeholder (translator-specific, but safe to call globally)
    const speakerInput = document.getElementById('speaker-name');
    if (speakerInput) {
        speakerInput.placeholder = lang === 'vi' ? 'Ví dụ: Tôi, Đối tác...' : 'e.g.: Me, Partner...';
    }

    // Update runtime strings if needed
    const statusBar = document.getElementById('status-bar');
    if (statusBar && (statusBar.innerText.includes("Ready") || statusBar.innerText.includes("Sẵn sàng"))) {
        statusBar.innerText = i18n[lang].statusBarReady;
    }
    const sessionInfo = document.getElementById('session-info');
    if (sessionInfo && (sessionInfo.innerText.includes("disconnected") || sessionInfo.innerText.includes("kết nối"))) {
        sessionInfo.innerText = i18n[lang].statusDisconnected;
    }
}

// --- INIT LANGUAGE TOGGLE ---
export function initLanguageToggle() {
    const uiLangToggle = document.getElementById('ui-lang-toggle');
    const langEn = document.getElementById('lang-en');
    const langVi = document.getElementById('lang-vi');

    if (uiLangToggle) {
        uiLangToggle.addEventListener('change', (e) => {
            applyLanguage(e.target.checked ? 'vi' : 'en');
        });
    }
    if (langEn) langEn.addEventListener('click', () => applyLanguage('en'));
    if (langVi) langVi.addEventListener('click', () => applyLanguage('vi'));

    applyLanguage(currentUiLang);
}
