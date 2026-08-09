// =========================================================
// TASK TRACKER - KEYBOARD SHORTCUTS + ACCESSIBILITY
// =========================================================

(function () {

    let lastFocusedElement = null;

    function isTypingTarget(element) {
        if (!element) return false;
        const tag = element.tagName;
        return tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT" || element.isContentEditable;
    }

    function getOpenModal() {
        return document.querySelector(".modal.show");
    }

    function closeAllModals() {
        const closeFunctions = [
            typeof closeEditModal === "function" ? closeEditModal : null,
            typeof closeDeleteModal === "function" ? closeDeleteModal : null,
            typeof closeImportModal === "function" ? closeImportModal : null,
            typeof closeReminderPermissionModal === "function" ? closeReminderPermissionModal : null,
            closeShortcutsModal
        ];

        closeFunctions.forEach(fn => {
            if (typeof fn === "function") fn();
        });
    }

    function openShortcutsModal() {
        const modal = document.getElementById("shortcutsModal");
        if (!modal) return;
        lastFocusedElement = document.activeElement;
        modal.classList.add("show");
        modal.setAttribute("aria-hidden", "false");
        const close = document.getElementById("closeShortcutsModal");
        if (close) close.focus();
    }

    function closeShortcutsModal() {
        const modal = document.getElementById("shortcutsModal");
        if (!modal) return;
        modal.classList.remove("show");
        modal.setAttribute("aria-hidden", "true");
        if (lastFocusedElement && typeof lastFocusedElement.focus === "function") {
            lastFocusedElement.focus();
        }
        lastFocusedElement = null;
    }

    window.closeShortcutsModal = closeShortcutsModal;

    document.addEventListener("keydown", event => {

        if (event.key === "Escape") {
            const modal = getOpenModal();
            if (modal) {
                closeAllModals();
                event.preventDefault();
            }
            return;
        }

        if (event.ctrlKey && event.key.toLowerCase() === "k") {
            const search = document.getElementById("search");
            if (search) {
                event.preventDefault();
                search.focus();
                search.select();
            }
            return;
        }

        if (event.ctrlKey && event.key === "Enter") {
            if (!isTypingTarget(document.activeElement) || document.activeElement === document.getElementById("taskInput")) {
                if (typeof addNewTask === "function") {
                    event.preventDefault();
                    addNewTask();
                }
            }
            return;
        }

        if (event.key === "?" && !isTypingTarget(document.activeElement)) {
            event.preventDefault();
            openShortcutsModal();
        }
    });

    document.addEventListener("DOMContentLoaded", () => {
        const close = document.getElementById("closeShortcutsModal");
        const closeButton = document.getElementById("closeShortcutsButton");
        const shortcutsButton = document.getElementById("shortcutsBtn");
        const modal = document.getElementById("shortcutsModal");

        if (shortcutsButton) shortcutsButton.addEventListener("click", openShortcutsModal);
        if (close) close.addEventListener("click", closeShortcutsModal);
        if (closeButton) closeButton.addEventListener("click", closeShortcutsModal);

        if (modal) {
            modal.addEventListener("click", event => {
                if (event.target === modal) closeShortcutsModal();
            });
        }
    });

})();
