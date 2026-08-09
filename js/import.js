// =========================================================
// TASK TRACKER - IMPORT TASKS
// =========================================================

const MAX_IMPORT_TASKS = 1000;
const MAX_TASK_TITLE_LENGTH = 500;

function normalizeImportedTask(task) {

    if (!task || typeof task !== "object" || Array.isArray(task)) {
        return null;
    }

    const title = String(task.title ?? "").trim();

    if (!title || title.length > MAX_TASK_TITLE_LENGTH) {
        return null;
    }

    const allowedPriorities = ["High", "Medium", "Low"];
    const allowedCategories = ["Study", "Work", "Personal", "Shopping", "Other"];

    const priority = allowedPriorities.includes(task.priority)
        ? task.priority
        : "Medium";

    const category = allowedCategories.includes(task.category)
        ? task.category
        : "Other";

    const dueDate =
        typeof task.dueDate === "string" && isValidDateKey(task.dueDate)
            ? task.dueDate
            : "";

    const recurrence =
        dueDate && ["none", "daily", "weekly", "monthly"].includes(task.recurrence)
            ? task.recurrence
            : "none";

    const now = new Date().toISOString();

    return {
        id: generateTaskId(),
        title: title.slice(0, MAX_TASK_TITLE_LENGTH),
        dueDate,
        priority,
        category,
        recurrence,
        completed: Boolean(task.completed),
        pinned: Boolean(task.pinned),
        createdAt: typeof task.createdAt === "string" ? task.createdAt : now,
        updatedAt: now,
        completedAt: typeof task.completedAt === "string" ? task.completedAt : null,
        completionCount: Number.isFinite(Number(task.completionCount)) ? Number(task.completionCount) : 0
    };

}

function importTasks(file) {

    if (!file) {
        showToast("No file selected.");
        return;
    }

    if (!file.name.toLowerCase().endsWith(".json")) {
        showToast("Please select a JSON file.");
        return;
    }

    const reader = new FileReader();

    reader.onload = function(event) {

        try {

            const data = JSON.parse(event.target.result);

            let rawTasks;

            if (Array.isArray(data)) {
                rawTasks = data;
            } else if (data && Array.isArray(data.tasks)) {
                rawTasks = data.tasks;
            } else {
                throw new Error("Invalid task format.");
            }

            if (rawTasks.length === 0) {
                showToast("The JSON file contains no tasks.");
                return;
            }

            if (rawTasks.length > MAX_IMPORT_TASKS) {
                showToast(`Import is limited to ${MAX_IMPORT_TASKS} tasks at a time.`);
                return;
            }

            const importedTasks = rawTasks.map(normalizeImportedTask).filter(Boolean);
            const rejectedCount = rawTasks.length - importedTasks.length;

            if (importedTasks.length === 0) {
                showToast("No valid tasks were found in the JSON file.");
                return;
            }

            window.pendingImportedTasks = importedTasks;
            window.pendingImportRejectedCount = rejectedCount;

            const importModal = document.getElementById("importModal");
            const importMessage = document.getElementById("importMessage");

            if (importMessage) {

                const rejectedText = rejectedCount > 0
                    ? ` ${rejectedCount} invalid task(s) will be skipped.`
                    : "";

                importMessage.textContent =
                    `${importedTasks.length} valid task(s) found.${rejectedText} Add them to your existing tasks?`;

            }

            if (importModal) {
                importModal.classList.add("show");
            } else {
                addImportedTasks();
            }

        } catch (error) {

            showToast("Invalid JSON file.");

        }

    };

    reader.onerror = function() {
        showToast("Unable to read the file.");
    };

    reader.readAsText(file);

}

function addImportedTasks() {

    const importedTasks = window.pendingImportedTasks;

    if (!Array.isArray(importedTasks) || importedTasks.length === 0) {
        return;
    }

    tasks = [...tasks, ...importedTasks];

    sortPinnedTasks(tasks);
    saveTasks(tasks);

    if (typeof renderCalendar === "function") renderCalendar();

    if (typeof applyFilters === "function") {
        applyFilters();
    } else {
        renderTasks(tasks);
    }

    const rejectedCount = Number(window.pendingImportRejectedCount || 0);

    closeImportModal();

    window.pendingImportedTasks = null;
    window.pendingImportRejectedCount = 0;

    if (rejectedCount > 0) {
        showToast(
            `${importedTasks.length} task(s) imported. ${rejectedCount} invalid task(s) skipped.`
        );
    } else {
        showToast(`${importedTasks.length} task(s) imported successfully!`);
    }

}

function closeImportModal() {

    const importModal = document.getElementById("importModal");

    if (importModal) {
        importModal.classList.remove("show");
    }

    window.pendingImportedTasks = null;
    window.pendingImportRejectedCount = 0;

}
