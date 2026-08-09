// =========================================================
// TASK TRACKER - APPLICATION
// =========================================================

// =========================================================
// DOM ELEMENTS
// =========================================================

const taskInput =
    document.getElementById("taskInput");

const dueDate =
    document.getElementById("dueDate");

const priority =
    document.getElementById("priority");

const category =
    document.getElementById("category");

const recurrence =
    document.getElementById("recurrence");

const addTaskBtn =
    document.getElementById("addTask");

const searchInput =
    document.getElementById("search");

const clearSearchBtn =
    document.getElementById("clearSearch");

const filterButtons =
    document.querySelectorAll(".filter");

filterButtons.forEach(button => {
    button.setAttribute("aria-pressed", button.classList.contains("active") ? "true" : "false");
});

const themeBtn =
    document.getElementById("themeToggle");

const exportBtn =
    document.getElementById("exportTasks");

const importBtn =
    document.getElementById("importTasks");

const importInput =
    document.getElementById("importFile");

const reminderBtn =
    document.getElementById("notifyBtn");

const sortSelect =
    document.getElementById("sortTasks");

const saveEditBtn =
    document.getElementById("saveEdit");

const cancelEditBtn =
    document.getElementById("cancelEdit");

const closeEditModalBtn =
    document.getElementById("closeEditModal");

const confirmDeleteBtn =
    document.getElementById("confirmDelete");

const cancelDeleteBtn =
    document.getElementById("cancelDelete");

const closeDeleteModalBtn =
    document.getElementById("closeDeleteModal");

// =========================================================
// Import Modal Elements
// =========================================================

const importModal =
    document.getElementById("importModal");

const confirmImportBtn =
    document.getElementById("confirmImport");

const cancelImportBtn =
    document.getElementById("cancelImport");

// =========================================================
// Reminder Modal Elements
// =========================================================

const reminderModal =
    document.getElementById("reminderModal");

const enableReminderBtn =
    document.getElementById("enableReminder");

const cancelReminderBtn =
    document.getElementById("cancelReminder");

const closeReminderModalBtn =
    document.getElementById("closeReminderModal");

// =========================================================
// Load + Normalize Existing Tasks
// =========================================================

let tasks = getTasks();

tasks = tasks
    .filter(
        task =>
            task &&
            typeof task === "object"
    )
    .map(task => ({

        ...task,

        id:
            task.id ??
            generateTaskId(),

        title:
            String(
                task.title ??
                "Untitled Task"
            ).trim(),

        dueDate:
            typeof task.dueDate === "string"
                ? task.dueDate
                : "",

        priority:
            ["High", "Medium", "Low"]
                .includes(task.priority)
                ? task.priority
                : "Medium",

        category:
            ["Study", "Work", "Personal", "Shopping", "Other"]
                .includes(task.category)
                ? task.category
                : "Other",

        completed:
            Boolean(task.completed),

        pinned:
            Boolean(task.pinned),

        recurrence:
            ["none", "daily", "weekly", "monthly"].includes(task.recurrence)
                ? task.recurrence
                : "none",

        createdAt:
            typeof task.createdAt === "string" ? task.createdAt : new Date().toISOString(),

        updatedAt:
            typeof task.updatedAt === "string" ? task.updatedAt : new Date().toISOString(),

        completedAt:
            typeof task.completedAt === "string" ? task.completedAt : null,

        completionCount:
            Number.isFinite(Number(task.completionCount)) ? Number(task.completionCount) : 0

    }));

saveTasks(tasks);

// =========================================================
// Initial Render
// =========================================================

if (typeof renderCalendar === "function") renderCalendar();

if (typeof applyFilters === "function") {

    applyFilters();

} else {

    renderTasks(tasks);

}

// =========================================================
// Add Task
// =========================================================

if (addTaskBtn) {

    addTaskBtn.addEventListener(
        "click",
        addNewTask
    );

}

if (taskInput) {

    taskInput.addEventListener(
        "keydown",
        event => {

            if (event.key === "Enter") {

                event.preventDefault();

                addNewTask();

            }

        }
    );

}

// =========================================================
// Search
// =========================================================

if (searchInput) {

    searchInput.addEventListener(
        "input",
        () => {

            setSearchFilter(
                searchInput.value
            );

        }
    );

}

if (clearSearchBtn) {

    clearSearchBtn.addEventListener("click", () => {

        if (!searchInput) return;

        searchInput.value = "";
        setSearchFilter("");
        searchInput.focus();

    });

}

// =========================================================
// Status Filters
// =========================================================

filterButtons.forEach(button => {

    button.addEventListener(
        "click",
        () => {

            filterButtons.forEach(btn => {

                btn.classList.remove("active");

            });

            button.classList.add("active");

            filterButtons.forEach(btn => {
                btn.setAttribute("aria-pressed", btn === button ? "true" : "false");
            });

            setStatusFilter(
                button.dataset.filter || "all"
            );

        }
    );

});

// =========================================================
// Edit Modal
// =========================================================

if (saveEditBtn) {

    saveEditBtn.addEventListener(
        "click",
        saveEditedTask
    );

}

if (cancelEditBtn) {

    cancelEditBtn.addEventListener(
        "click",
        closeEditModal
    );

}

if (closeEditModalBtn) {

    closeEditModalBtn.addEventListener(
        "click",
        closeEditModal
    );

}

// =========================================================
// Theme
// =========================================================

if (typeof loadTheme === "function") {

    loadTheme();

}

if (themeBtn) {

    themeBtn.addEventListener(
        "click",
        toggleTheme
    );

}

// =========================================================
// Export PDF
// =========================================================

if (exportBtn) {

    exportBtn.addEventListener(
        "click",
        exportTasks
    );

}

// =========================================================
// Import JSON
// =========================================================

if (importBtn && importInput) {

    importBtn.addEventListener(
        "click",
        () => {

            importInput.click();

        }
    );

    importInput.addEventListener(
        "change",
        event => {

            const file =
                event.target.files[0];

            if (file) {

                importTasks(file);

            }

            // Allow selecting the same file again.
            importInput.value = "";

        }
    );

}

if (confirmImportBtn) {

    confirmImportBtn.addEventListener(
        "click",
        addImportedTasks
    );

}

if (cancelImportBtn) {

    cancelImportBtn.addEventListener(
        "click",
        closeImportModal
    );

}

// =========================================================
// Reminder
// =========================================================

if (reminderBtn) {

    reminderBtn.addEventListener(
        "click",
        openReminderModal
    );

}

if (enableReminderBtn) {

    enableReminderBtn.addEventListener(
        "click",
        enableAutomaticReminders
    );

}

if (cancelReminderBtn) {

    cancelReminderBtn.addEventListener(
        "click",
        closeReminderPermissionModal
    );

}

if (closeReminderModalBtn) {

    closeReminderModalBtn.addEventListener(
        "click",
        closeReminderPermissionModal
    );

}

// Start automatically when permission was
// already granted.
initializeReminderSystem();

// =========================================================
// Sorting
// =========================================================

if (sortSelect) {

    // Keep the selected sort when switching between
    // All / Pending / Completed / Pinned / Today / Upcoming / Overdue.
    sortSelect.addEventListener(
        "change",
        () => {

            setSortFilter(
                sortSelect.value
            );

        }
    );

}

// =========================================================
// Delete Confirmation
// =========================================================

if (confirmDeleteBtn) {

    confirmDeleteBtn.addEventListener(
        "click",
        confirmDeleteTask
    );

}

if (cancelDeleteBtn) {

    cancelDeleteBtn.addEventListener(
        "click",
        closeDeleteModal
    );

}

if (closeDeleteModalBtn) {

    closeDeleteModalBtn.addEventListener(
        "click",
        closeDeleteModal
    );

}

// =========================================================
// Close Modals By Clicking Overlay
// =========================================================

window.addEventListener(
    "click",
    event => {

        if (
            importModal &&
            event.target === importModal
        ) {

            closeImportModal();

        }

        if (
            reminderModal &&
            event.target === reminderModal
        ) {

            closeReminderPermissionModal();

        }

        const editModal =
            document.getElementById("editModal");

        if (
            editModal &&
            event.target === editModal
        ) {

            closeEditModal();

        }

        const deleteModal =
            document.getElementById("deleteModal");

        if (
            deleteModal &&
            event.target === deleteModal
        ) {

            closeDeleteModal();

        }

    }
);

// =========================================================
// ESC Key - Close Any Open Modal
// =========================================================

window.addEventListener(
    "keydown",
    event => {

        if (event.key !== "Escape") {

            return;

        }

        closeEditModal();
        closeDeleteModal();
        closeImportModal();
        closeReminderPermissionModal();

    }
);

// =========================================================
// Re-check Reminders When Page Becomes Visible
// =========================================================

document.addEventListener(
    "visibilitychange",
    () => {

        if (
            document.visibilityState === "visible" &&
            typeof checkAutomaticReminders === "function"
        ) {

            checkAutomaticReminders();

        }

    }
);

// =========================================================
// Re-check Reminders When Window Gets Focus
// =========================================================

window.addEventListener(
    "focus",
    () => {

        if (
            typeof checkAutomaticReminders === "function"
        ) {

            checkAutomaticReminders();

        }

    }
);
