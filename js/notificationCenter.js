/* ==========================================
   IN-APP NOTIFICATION CENTER
   ========================================== */

const IN_APP_NOTIFICATIONS_KEY = "taskTrackerNotifications";
const MAX_IN_APP_NOTIFICATIONS = 50;

let appNotifications = loadAppNotifications();

function loadAppNotifications() {
    try {
        const raw = localStorage.getItem(IN_APP_NOTIFICATIONS_KEY);
        const parsed = raw ? JSON.parse(raw) : [];
        return Array.isArray(parsed) ? parsed : [];
    } catch (_) {
        return [];
    }
}

function saveAppNotifications() {
    localStorage.setItem(
        IN_APP_NOTIFICATIONS_KEY,
        JSON.stringify(appNotifications.slice(0, MAX_IN_APP_NOTIFICATIONS))
    );
}

function addInAppNotification(title, message, type = "reminder") {
    const item = {
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
        title,
        message,
        type,
        createdAt: new Date().toISOString(),
        read: false
    };

    appNotifications.unshift(item);
    appNotifications = appNotifications.slice(0, MAX_IN_APP_NOTIFICATIONS);
    saveAppNotifications();
    renderNotificationCenter();

    return item;
}

function getUnreadNotificationCount() {
    return appNotifications.filter(item => !item.read).length;
}

function markNotificationsRead() {
    appNotifications.forEach(item => {
        item.read = true;
    });
    saveAppNotifications();
    renderNotificationCenter();
}

function clearAppNotifications() {
    appNotifications = [];
    saveAppNotifications();
    renderNotificationCenter();
}

function formatNotificationTime(iso) {
    const date = new Date(iso);
    if (Number.isNaN(date.getTime())) return "";

    return date.toLocaleString([], {
        dateStyle: "short",
        timeStyle: "short"
    });
}

function renderNotificationCenter() {
    const badge = document.getElementById("notificationBadge");
    const list = document.getElementById("notificationList");
    const empty = document.getElementById("notificationEmpty");

    if (!badge || !list) return;

    const unread = getUnreadNotificationCount();

    badge.textContent = unread > 99 ? "99+" : String(unread);
    badge.hidden = unread === 0;

    const button = document.getElementById("notificationButton");
    if (button) {
        button.classList.toggle("has-unread", unread > 0);
    }

    list.querySelectorAll(".notification-item").forEach(item => item.remove());

    if (empty) {
        empty.hidden = appNotifications.length !== 0;
    }

    appNotifications.forEach(item => {
        const row = document.createElement("div");
        row.className = "notification-item";

        if (!item.read) {
            row.style.background = "rgba(127, 127, 127, 0.07)";
        }

        const title = document.createElement("div");
        title.className = "notification-item-title";
        title.textContent = item.title;

        const message = document.createElement("div");
        message.className = "notification-item-text";
        message.textContent = item.message;

        const time = document.createElement("div");
        time.className = "notification-item-time";
        time.textContent = formatNotificationTime(item.createdAt);

        row.append(title, message, time);
        list.appendChild(row);
    });
}

function setupNotificationCenter() {
    const button = document.getElementById("notificationButton");
    const panel = document.getElementById("notificationPanel");
    const clearButton = document.getElementById("clearNotificationsButton");
    const remindersButton = document.getElementById("viewRemindersButton");
    const closeButton = document.getElementById("closeNotificationButton");

    if (!button || !panel) return;

    button.addEventListener("click", () => {
        const opening = panel.hidden;
        panel.hidden = !opening;
        button.setAttribute("aria-expanded", String(opening));

        if (opening) {
            markNotificationsRead();
        }
    });

    clearButton?.addEventListener("click", () => {
        clearAppNotifications();
    });

    closeButton?.addEventListener("click", () => {
        panel.hidden = true;
        button.setAttribute("aria-expanded", "false");
        button.focus();
    });

    remindersButton?.addEventListener("click", () => {
        panel.hidden = true;
        button.setAttribute("aria-expanded", "false");

        if (typeof showReminders === "function") {
            showReminders();
        } else {
            const reminderModal = document.getElementById("reminderModal");
            if (reminderModal) {
                reminderModal.style.display = "flex";
            }
        }
    });

    document.addEventListener("keydown", event => {
        if (event.key === "Escape" && !panel.hidden) {
            panel.hidden = true;
            button.setAttribute("aria-expanded", "false");
            button.focus();
        }
    });

    document.addEventListener("click", event => {
        const center = document.getElementById("notificationCenter");
        if (
            center &&
            !center.contains(event.target) &&
            !panel.hidden
        ) {
            panel.hidden = true;
            button.setAttribute("aria-expanded", "false");
        }
    });

    renderNotificationCenter();
}

window.addInAppNotification = addInAppNotification;
window.renderNotificationCenter = renderNotificationCenter;

document.addEventListener("DOMContentLoaded", setupNotificationCenter);
