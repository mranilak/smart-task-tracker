// =========================================================
// TASK TRACKER - TASK OPERATIONS
// =========================================================

function generateTaskId() {

    if (
        typeof crypto !== "undefined" &&
        typeof crypto.randomUUID === "function"
    ) {
        return crypto.randomUUID();
    }

    return (
        Date.now().toString(36) +
        "-" +
        Math.random().toString(36).slice(2, 10)
    );

}

// =========================================================
// Create Task
// =========================================================

function createTask(title, dueDate, priority, category, recurrence = "none") {

    const now = new Date().toISOString();

    return {
        id: generateTaskId(),
        title: title.trim().slice(0, 500),
        dueDate: isValidDateKey(dueDate) ? dueDate : "",
        priority: ["High", "Medium", "Low"].includes(priority)
            ? priority
            : "Medium",
        category: ["Study", "Work", "Personal", "Shopping", "Other"].includes(category)
            ? category
            : "Other",
        recurrence: isValidDateKey(dueDate) && ["none", "daily", "weekly", "monthly"].includes(recurrence)
            ? recurrence
            : "none",
        completed: false,
        pinned: false,
        createdAt: now,
        updatedAt: now,
        completedAt: null,
        completionCount: 0
    };

}

function refreshTaskView() {

    if (typeof renderCalendar === "function") renderCalendar();

    if (typeof applyFilters === "function") {
        applyFilters();
    } else {
        renderTasks(tasks);
    }

}

function addNewTask() {

    const title = taskInput.value.trim();

    if (title === "") {
        showToast("Please enter a task.");
        taskInput.focus();
        return;
    }

    if (title.length > 500) {
        showToast("Task name cannot exceed 500 characters.");
        taskInput.focus();
        return;
    }

    if (dueDate.value && !isValidDateKey(dueDate.value)) {
        showToast("Please select a valid due date.");
        dueDate.focus();
        return;
    }

    const recurrenceValue =
        document.getElementById("recurrence")?.value || "none";

    if (recurrenceValue !== "none" && !dueDate.value) {
        showToast("A due date is required for recurring tasks.");
        dueDate.focus();
        return;
    }

    const task = createTask(
        title,
        dueDate.value,
        priority.value,
        category.value,
        recurrenceValue
    );

    tasks.push(task);
    saveTasks(tasks);
    refreshTaskView();

    showToast("Task added successfully!");

    taskInput.value = "";
    dueDate.value = "";
    priority.value = "Medium";
    category.value = "Other";
    const recurrenceSelect = document.getElementById("recurrence");
    if (recurrenceSelect) recurrenceSelect.value = "none";
    taskInput.focus();

}

// =========================================================
// Delete Task
// =========================================================

let taskToDelete = null;

function deleteTask(id) {

    const task = tasks.find(task => task.id === id);

    if (!task) return;

    taskToDelete = id;

    const deleteModal = document.getElementById("deleteModal");
    const deleteMessage = document.getElementById("deleteMessage");

    if (deleteMessage) {
        deleteMessage.textContent =
            `Are you sure you want to delete "${task.title}"? This cannot be undone.`;
    }

    if (deleteModal) {
        deleteModal.classList.add("show");
    }

}

function confirmDeleteTask() {

    if (taskToDelete === null) return;

    const deletedTask = tasks.find(task => task.id === taskToDelete);

    tasks = tasks.filter(task => task.id !== taskToDelete);

    saveTasks(tasks);
    removeReminderRecordsForTask(taskToDelete);
    refreshTaskView();

    taskToDelete = null;
    closeDeleteModal();

    if (deletedTask) {
        showToast("Task deleted successfully!");
    }

}

function closeDeleteModal() {

    const deleteModal = document.getElementById("deleteModal");

    if (deleteModal) {
        deleteModal.classList.remove("show");
    }

    taskToDelete = null;

}

// =========================================================
// Pin / Unpin
// =========================================================

function pinTask(id) {

    const task = tasks.find(task => task.id === id);

    if (!task) return;

    task.pinned = !task.pinned;
    task.updatedAt = new Date().toISOString();

    saveTasks(tasks);
    refreshTaskView();

    showToast(task.pinned ? "Task pinned." : "Task unpinned.");

}

// =========================================================
// Complete / Uncomplete
// =========================================================

function toggleTask(id) {

    const task = tasks.find(task => task.id === id);

    if (!task) return;

    if (!task.completed && task.recurrence && task.recurrence !== "none" && task.dueDate) {
        task.completedAt = new Date().toISOString();
        task.completionCount = Number(task.completionCount || 0) + 1;
        task.dueDate = getNextRecurringDate(task.dueDate, task.recurrence);
        task.completed = false;
        task.updatedAt = new Date().toISOString();

        saveTasks(tasks);
        refreshTaskView();
        removeReminderRecordsForTask(task.id);
        showToast(`Recurring task rescheduled to ${formatDueDate(task.dueDate)}.`);
        return;
    }

    task.completed = !task.completed;
    task.completedAt = task.completed ? new Date().toISOString() : null;
    task.completionCount = task.completed
        ? Number(task.completionCount || 0) + 1
        : Number(task.completionCount || 0);
    task.updatedAt = new Date().toISOString();

    saveTasks(tasks);
    refreshTaskView();

    showToast(
        task.completed
            ? "Task completed!"
            : "Task marked as pending."
    );

}
