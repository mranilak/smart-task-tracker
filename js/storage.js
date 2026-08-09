// =========================================================
// TASK TRACKER - STORAGE + DATE HELPERS
// =========================================================

const STORAGE_KEY = "tasks";

// =========================================================
// Date Helpers
// =========================================================

function getTodayDate() {

    const now = new Date();

    const year = now.getFullYear();
    const month = String(now.getMonth() + 1).padStart(2, "0");
    const day = String(now.getDate()).padStart(2, "0");

    return `${year}-${month}-${day}`;

}

function isValidDateKey(value) {

    if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) {
        return false;
    }

    const [year, month, day] = value.split("-").map(Number);
    const date = new Date(year, month - 1, day);

    return (
        date.getFullYear() === year &&
        date.getMonth() === month - 1 &&
        date.getDate() === day
    );

}

function getTaskDateStatus(dueDate) {

    if (!isValidDateKey(dueDate)) {
        return "none";
    }

    const today = getTodayDate();

    if (dueDate < today) {
        return "overdue";
    }

    if (dueDate === today) {
        return "today";
    }

    return "upcoming";

}

function formatDueDate(dueDate) {

    if (!isValidDateKey(dueDate)) {
        return "No Due Date";
    }

    const [year, month, day] = dueDate.split("-").map(Number);
    const date = new Date(year, month - 1, day);

    return date.toLocaleDateString(undefined, {
        day: "2-digit",
        month: "short",
        year: "numeric"
    });

}

function getNextRecurringDate(dateKey, recurrence) {
    if (!isValidDateKey(dateKey)) return dateKey;
    if (!["daily", "weekly", "monthly"].includes(recurrence)) return dateKey;

    let [year, month, day] = dateKey.split("-").map(Number);
    let date = new Date(year, month - 1, day);
    const today = getTodayDate();
    let safety = 0;

    do {
        if (recurrence === "daily") {
            date.setDate(date.getDate() + 1);
        } else if (recurrence === "weekly") {
            date.setDate(date.getDate() + 7);
        } else {
            const originalDay = date.getDate();
            date.setDate(1);
            date.setMonth(date.getMonth() + 1);
            const lastDay = new Date(date.getFullYear(), date.getMonth() + 1, 0).getDate();
            date.setDate(Math.min(originalDay, lastDay));
        }
        safety++;
    } while (formatDateKey(date) <= today && safety < 100);

    return formatDateKey(date);
}

function formatDateKey(date) {
    return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
}

function getMonthLabel(year, monthIndex) {
    return new Date(year, monthIndex, 1).toLocaleDateString(undefined, { month: "long", year: "numeric" });
}

function getCalendarDays(year, monthIndex) {
    const firstDay = new Date(year, monthIndex, 1);
    const startOffset = firstDay.getDay();
    const daysInMonth = new Date(year, monthIndex + 1, 0).getDate();
    const previousMonthDays = new Date(year, monthIndex, 0).getDate();
    const cells = [];

    for (let i = startOffset - 1; i >= 0; i--) {
        const day = previousMonthDays - i;
        const date = new Date(year, monthIndex - 1, day);
        cells.push({ date, outside: true });
    }

    for (let day = 1; day <= daysInMonth; day++) {
        cells.push({ date: new Date(year, monthIndex, day), outside: false });
    }

    let nextDay = 1;
    while (cells.length < 42) {
        cells.push({ date: new Date(year, monthIndex + 1, nextDay++), outside: true });
    }

    return cells;
}

// =========================================================
// Local Cache + Backend Synchronization
// =========================================================

function getTasks() {

    try {

        const stored = localStorage.getItem(STORAGE_KEY);

        if (!stored) {
            return [];
        }

        const parsed = JSON.parse(stored);

        return Array.isArray(parsed) ? parsed : [];

    } catch (error) {

        return [];

    }

}

function saveTasks(taskList) {

    const safeTasks = Array.isArray(taskList) ? taskList : [];

    try {
        localStorage.setItem(
            STORAGE_KEY,
            JSON.stringify(safeTasks)
        );
    } catch (error) {
        return false;
    }

    // Keep the local cache for fast UI updates, while syncing the
    // authoritative copy to MySQL through the Spring Boot API.
    if (typeof TaskTrackerCloud !== "undefined") {
        TaskTrackerCloud.syncTasks(safeTasks);
    }

    return true;
}

function clearTasks() {

    try {
        localStorage.removeItem(STORAGE_KEY);
    } catch (error) {}

}

function hasTasks() {
    return getTasks().length > 0;
}
