// =========================================================
// TASK TRACKER - EDIT MODAL
// =========================================================

let editingTaskId = null;

// =========================================================
// Open Edit Modal
// =========================================================

function openEditModal(id) {

    const task =
        tasks.find(task => task.id === id);

    if (!task) {

        return;

    }

    editingTaskId = id;

    const editTaskInput =
        document.getElementById("editTaskInput");

    const editDueDate =
        document.getElementById("editDueDate");

    const editPriority =
        document.getElementById("editPriority");

    const editCategory =
        document.getElementById("editCategory");

    const editRecurrence =
        document.getElementById("editRecurrence");

    const editModal =
        document.getElementById("editModal");

    if (!editTaskInput || !editDueDate ||
        !editPriority || !editCategory || !editModal) {

        return;

    }

    editTaskInput.value = task.title || "";
    editDueDate.value = task.dueDate || "";
    editPriority.value = task.priority || "Medium";
    editCategory.value = task.category || "Other";
    if (editRecurrence) editRecurrence.value = task.recurrence || "none";

    editModal.classList.add("show");

    setTimeout(() => {

        editTaskInput.focus();

    }, 0);

}

// =========================================================
// Save Edited Task
// =========================================================

function saveEditedTask() {

    if (editingTaskId === null) {

        return;

    }

    const task =
        tasks.find(task => task.id === editingTaskId);

    if (!task) {

        closeEditModal();

        return;

    }

    const editTaskInput =
        document.getElementById("editTaskInput");

    const editDueDate =
        document.getElementById("editDueDate");

    const editPriority =
        document.getElementById("editPriority");

    const editCategory =
        document.getElementById("editCategory");

    const editRecurrence =
        document.getElementById("editRecurrence");

    const title =
        editTaskInput.value.trim();

    if (title === "") {

        showToast("Task name cannot be empty.");

        editTaskInput.focus();

        return;

    }

    if (title.length > 500) {

        showToast("Task name cannot exceed 500 characters.");
        editTaskInput.focus();
        return;

    }

    if (editDueDate.value && !isValidDateKey(editDueDate.value)) {

        showToast("Please select a valid due date.");
        editDueDate.focus();
        return;

    }

    const recurrenceValue = editRecurrence?.value || "none";

    if (recurrenceValue !== "none" && !editDueDate.value) {

        showToast("A due date is required for recurring tasks.");
        editDueDate.focus();
        return;

    }

    task.title = title.slice(0, 500);
    task.dueDate = isValidDateKey(editDueDate.value)
        ? editDueDate.value
        : "";
    task.priority = ["High", "Medium", "Low"].includes(editPriority.value)
        ? editPriority.value
        : "Medium";
    task.category = ["Study", "Work", "Personal", "Shopping", "Other"].includes(editCategory.value)
        ? editCategory.value
        : "Other";
    task.recurrence = ["none", "daily", "weekly", "monthly"].includes(recurrenceValue)
        ? recurrenceValue
        : "none";
    task.updatedAt = new Date().toISOString();

    // If the due date changed, allow the reminder system
    // to evaluate the task again.
    removeReminderRecordsForTask(task.id);

    saveTasks(tasks);

    closeEditModal();

    if (typeof renderCalendar === "function") renderCalendar();

    if (typeof applyFilters === "function") {

        applyFilters();

    } else {

        renderTasks(tasks);

    }

    showToast("Task updated successfully!");

}

// =========================================================
// Close Edit Modal
// =========================================================

function closeEditModal() {

    const editModal =
        document.getElementById("editModal");

    if (editModal) {

        editModal.classList.remove("show");

    }

    editingTaskId = null;

}

// =========================================================
// Reset Modal
// =========================================================

function resetModal() {

    const editTaskInput =
        document.getElementById("editTaskInput");

    const editDueDate =
        document.getElementById("editDueDate");

    const editPriority =
        document.getElementById("editPriority");

    const editCategory =
        document.getElementById("editCategory");
    const editRecurrence =
        document.getElementById("editRecurrence");

    if (editTaskInput) editTaskInput.value = "";
    if (editDueDate) editDueDate.value = "";
    if (editPriority) editPriority.value = "Medium";
    if (editCategory) editCategory.value = "Other";
    if (editRecurrence) editRecurrence.value = "none";

    editingTaskId = null;

}
