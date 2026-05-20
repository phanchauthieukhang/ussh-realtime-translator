// --- GLOBAL SIDEBAR MODULE ---
// Logic mở/đóng menu tổng — dùng chung cho toàn platform

export function initGlobalSidebar() {
    const globalMenuBtn = document.getElementById('global-menu-btn');
    const globalSidebar = document.getElementById('global-sidebar');
    const globalOverlay = document.getElementById('global-overlay');
    const closeGlobalSidebarBtn = document.getElementById('close-global-sidebar-btn');

    function openGlobalSidebar() {
        if (globalSidebar) globalSidebar.classList.add('open');
        if (globalOverlay) globalOverlay.classList.remove('hidden');
    }

    function closeGlobalSidebar() {
        if (globalSidebar) globalSidebar.classList.remove('open');
        if (globalOverlay) globalOverlay.classList.add('hidden');
    }

    if (globalMenuBtn) globalMenuBtn.addEventListener('click', openGlobalSidebar);
    if (closeGlobalSidebarBtn) closeGlobalSidebarBtn.addEventListener('click', closeGlobalSidebar);
    if (globalOverlay) globalOverlay.addEventListener('click', closeGlobalSidebar);

    // Đóng sidebar khi nhấn ESC
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && globalSidebar && globalSidebar.classList.contains('open')) {
            closeGlobalSidebar();
        }
    });
}
