// =========================================================
// TASK TRACKER - REMINDER SYSTEM
// =========================================================

const REMINDER_STORAGE_KEY = "taskReminderNotified";

let reminderIntervalId = null;

// =========================================================
// Get Reminder Records
// =========================================================

function getNotifiedReminders() {

    try {

        const stored =
            localStorage.getItem(
                REMINDER_STORAGE_KEY
            );

        if (!stored) {

            return {};

        }

        const parsed =
            JSON.parse(stored);

        return parsed &&
            typeof parsed === "object" &&
            !Array.isArray(parsed)
            ? parsed
            : {};

    }

    catch (error) {

        return {};

    }

}

// =========================================================
// Save Reminder Records
// =========================================================

function saveNotifiedReminders(data) {

    try {

        localStorage.setItem(
            REMINDER_STORAGE_KEY,
            JSON.stringify(data)
        );

    }

    catch (error) {

    }

}

// =========================================================
// Remove Reminder Records For One Task
// =========================================================

function removeReminderRecordsForTask(id) {

    const notified =
        getNotifiedReminders();

    const prefix =
        `${String(id)}-`;

    let changed = false;

    Object.keys(notified).forEach(key => {

        if (key.startsWith(prefix)) {

            delete notified[key];

            changed = true;

        }

    });

    if (changed) {

        saveNotifiedReminders(notified);

    }

}

// =========================================================
// Notification Support
// =========================================================

function notificationsSupported() {

    return (
        "Notification" in window
    );

}

// =========================================================
// Request Permission
// =========================================================

async function requestNotificationPermission() {

    if (!notificationsSupported()) {

        showToast(
            "Browser notifications are not supported."
        );

        return false;

    }

    if (Notification.permission === "granted") {

        return true;

    }

    if (Notification.permission === "denied") {

        showToast(
            "Notifications are blocked. Allow them in browser settings."
        );

        return false;

    }

    try {

        const permission =
            await Notification.requestPermission();

        return permission === "granted";

    }

    catch (error) {

        return false;

    }

}

// =========================================================
// Send Browser Notification
// =========================================================

function sendTaskNotification(task, type) {

    let message = "";

    if (type === "today") {
        message = `"${task.title}" is due today.`;
    } else if (type === "overdue") {
        message = `"${task.title}" is overdue.`;
    } else {
        return false;
    }

    if (typeof addInAppNotification === "function") {
        addInAppNotification(
            type === "overdue" ? "Overdue task" : "Task due today",
            message,
            type
        );
    }

    if (
        !notificationsSupported() ||
        Notification.permission !== "granted"
    ) {
        return false;
    }

    try {
        if (typeof playNotificationSound === "function") {
            playNotificationSound();
        }

        new Notification(
            "Task Tracker",
            {
                body: message,
                icon: "assets/icons/favicon.svg",
                tag: `task-${task.id}-${type}`
            }
        );

        return true;
    } catch (error) {
        return false;
    }

}

// =========================================================
// Find Reminder Tasks
// =========================================================

function getReminderTasks() {

    const today =
        getTodayDate();

    return tasks.filter(task => {

        if (
            task.completed ||
            !task.dueDate
        ) {

            return false;

        }

        return (
            task.dueDate === today ||
            task.dueDate < today
        );

    });

}

// =========================================================
// Check Automatic Reminders
// =========================================================

function checkAutomaticReminders() {

    if (
        !notificationsSupported() ||
        Notification.permission !== "granted"
    ) {

        return;

    }

    const today =
        getTodayDate();

    const notified =
        getNotifiedReminders();

    let changed = false;

    tasks.forEach(task => {

        if (
            task.completed ||
            !task.dueDate
        ) {

            return;

        }

        let type = null;

        if (task.dueDate === today) {

            type = "today";

        }

        else if (task.dueDate < today) {

            type = "overdue";

        }

        if (!type) {

            return;

        }

        const key =
            `${task.id}-${type}`;

        if (notified[key]) {

            return;

        }

        const sent =
            sendTaskNotification(
                task,
                type
            );

        // Only mark it as notified when
        // the browser notification was sent.
        if (sent) {

            notified[key] = {
                date: today,
                type: type
            };

            changed = true;

        }

    });

    if (changed) {

        saveNotifiedReminders(notified);

    }

}

// =========================================================
// Start Automatic Reminder System
// =========================================================

function startReminderSystem() {

    // Prevent multiple setInterval() timers.
    if (reminderIntervalId !== null) {

        clearInterval(
            reminderIntervalId
        );

    }

    checkAutomaticReminders();

    reminderIntervalId =
        setInterval(
            checkAutomaticReminders,
            60 * 1000
        );

}

// =========================================================
// Stop Automatic Reminder System
// =========================================================

function stopReminderSystem() {

    if (reminderIntervalId !== null) {

        clearInterval(
            reminderIntervalId
        );

        reminderIntervalId = null;

    }

}

// =========================================================
// Reminder Modal
// =========================================================

function showReminders() {

    const reminderModal =
        document.getElementById(
            "reminderModal"
        );

    const reminderList =
        document.getElementById(
            "reminderList"
        );

    const reminderStatus =
        document.getElementById(
            "reminderStatus"
        );

    const enableButton =
        document.getElementById(
            "enableReminder"
        );

    if (!reminderModal || !reminderList) {

        return;

    }

    reminderList.innerHTML = "";

    const reminderTasks =
        getReminderTasks();

    if (reminderTasks.length === 0) {

        const empty =
            document.createElement("p");

        empty.className =
            "reminder-empty";

        empty.textContent =
            "You have no due or overdue pending tasks.";

        reminderList.appendChild(empty);

    }

    else {

        reminderTasks.forEach(task => {

            const item =
                document.createElement("div");

            item.className =
                "reminder-item";

            const icon =
                createIcon(
                    task.dueDate === getTodayDate()
                        ? "assets/icons/calendar.svg"
                        : "assets/icons/notification.svg",
                    "Reminder",
                    "reminder-item-icon"
                );

            const content =
                document.createElement("div");

            content.className =
                "reminder-item-content";

            const title =
                document.createElement("strong");

            title.textContent =
                task.title || "Untitled Task";

            const date =
                document.createElement("span");

            if (
                task.dueDate === getTodayDate()
            ) {

                date.textContent =
                    "Due today";

            }

            else {

                date.textContent =
                    `Overdue since ${task.dueDate}`;

            }

            content.append(
                title,
                date
            );

            item.append(
                icon,
                content
            );

            reminderList.appendChild(item);

        });

    }

    if (reminderStatus) {

        if (!notificationsSupported()) {

            reminderStatus.textContent =
                "Browser notifications are not supported.";

        }

        else if (
            Notification.permission === "granted"
        ) {

            reminderStatus.textContent =
                "Automatic browser notifications are enabled.";

        }

        else if (
            Notification.permission === "denied"
        ) {

            reminderStatus.textContent =
                "Notifications are blocked in your browser settings.";

        }

        else {

            reminderStatus.textContent =
                "Enable notifications to receive automatic reminders.";

        }

    }

    if (enableButton) {

        enableButton.disabled =
            !notificationsSupported() ||
            Notification.permission === "granted";

        enableButton.textContent =
            Notification.permission === "granted"
                ? "Notifications Enabled"
                : "Enable Notifications";

    }

    reminderModal.classList.add("show");

}

// =========================================================
// Open Reminder Modal
// =========================================================

function openReminderModal() {

    showReminders();

}

// =========================================================
// Close Reminder Modal
// =========================================================

function closeReminderPermissionModal() {

    const reminderModal =
        document.getElementById(
            "reminderModal"
        );

    if (reminderModal) {

        reminderModal.classList.remove("show");

    }

}

// =========================================================
// Enable Automatic Reminders
// =========================================================

async function enableAutomaticReminders() {

    const granted =
        await requestNotificationPermission();

    if (!granted) {

        showReminders();

        return;

    }

    startReminderSystem();

    showReminders();

    showToast(
        "Automatic reminders enabled."
    );

}

// =========================================================
// Start If Permission Already Exists
// =========================================================

function initializeReminderSystem() {

    if (
        notificationsSupported() &&
        Notification.permission === "granted"
    ) {

        startReminderSystem();

    }

}
