// =========================================================
// TASK TRACKER - UI
// =========================================================

function createIcon(src, alt, className = "") {

    const img = document.createElement("img");
    img.src = src;
    img.alt = alt;

    if (className) {
        img.className = className;
    }

    return img;

}

function createTaskButton(className, label, icon, handler) {

    const button = document.createElement("button");

    button.type = "button";
    button.className = className;
    button.title = label;
    button.setAttribute("aria-label", label);

    button.appendChild(
        createIcon(`assets/icons/${icon}`, label, "btn-icon")
    );

    const span = document.createElement("span");
    span.textContent = label;
    button.appendChild(span);

    button.addEventListener("click", handler);

    return button;

}

function createDateStatus(task) {

    const status = getTaskDateStatus(task.dueDate);

    if (task.completed) return "completed";
    return status;

}

function renderTasks(taskArray) {

    const taskList = document.getElementById("taskList");

    if (!taskList) return;

    taskList.innerHTML = "";

    if (!Array.isArray(taskArray) || taskArray.length === 0) {

        const empty = document.createElement("div");
        empty.className = "empty";

        const image = createIcon(
            "assets/icons/empty.svg",
            "No Tasks",
            "empty-image"
        );

        const heading = document.createElement("h2");
        const paragraph = document.createElement("p");

        const hasSearch = currentSearch.trim() !== "";
        const hasFilter = currentFilter !== "all";

        if (hasSearch || hasFilter) {
            heading.textContent = "No Matching Tasks";
            paragraph.textContent =
                "Try changing your search or selected filter.";
        } else {
            heading.textContent = "No Tasks Yet";
            paragraph.textContent =
                "Create your first task and stay productive!";
        }

        empty.append(image, heading, paragraph);
        taskList.appendChild(empty);

        updateStats();
        updateVisibleTaskCount(0);
        return;

    }

    taskArray.forEach(task => {

        const priority = ["High", "Medium", "Low"].includes(task.priority)
            ? task.priority
            : "Medium";

        const category = ["Study", "Work", "Personal", "Shopping", "Other"].includes(task.category)
            ? task.category
            : "Other";

        const li = document.createElement("li");

        if (task.completed) li.classList.add("completed");
        if (task.pinned) li.classList.add("pinned");

        const dateStatus = createDateStatus(task);

        if (dateStatus === "overdue") li.classList.add("overdue");
        if (dateStatus === "today") li.classList.add("due-today");

        // Header
        const header = document.createElement("div");
        header.className = "task-header";

        const checkbox = document.createElement("input");
        checkbox.type = "checkbox";
        checkbox.checked = Boolean(task.completed);
        checkbox.title = task.completed ? "Mark as pending" : "Mark as completed";
        checkbox.setAttribute("aria-label", checkbox.title);
        checkbox.addEventListener("change", () => toggleTask(task.id));

        const titleWrapper = document.createElement("div");
        titleWrapper.className = "task-title";

        const title = document.createElement("h3");
        title.textContent = task.title || "Untitled Task";
        titleWrapper.appendChild(title);

        if (task.pinned) {
            titleWrapper.appendChild(
                createIcon("assets/icons/pin.svg", "Pinned", "pinned-icon")
            );
        }

        header.append(checkbox, titleWrapper);

        // Due date
        const due = document.createElement("p");
        due.className = "due-date";

        due.appendChild(
            createIcon(
                "assets/icons/calendar.svg",
                "Due date",
                "calendar-icon"
            )
        );

        const dueText = document.createElement("span");
        dueText.textContent = formatDueDate(task.dueDate);
        due.appendChild(dueText);

        if (dateStatus === "overdue") {
            dueText.textContent += " • Overdue";
        } else if (dateStatus === "today") {
            dueText.textContent += " • Today";
        } else if (dateStatus === "upcoming") {
            dueText.textContent += " • Upcoming";
        }

        // Tags
        const tags = document.createElement("div");
        tags.className = "task-tags";

        const priorityTag = document.createElement("span");
        priorityTag.className = `priority ${priority.toLowerCase()}`;
        priorityTag.appendChild(
            createIcon(
                `assets/icons/${priority.toLowerCase()}.svg`,
                priority,
                "priority-icon"
            )
        );

        const priorityText = document.createElement("span");
        priorityText.textContent = priority;
        priorityTag.appendChild(priorityText);

        const categoryTag = document.createElement("span");
        categoryTag.className = `category ${category.toLowerCase()}`;
        categoryTag.appendChild(
            createIcon(
                `assets/icons/${category.toLowerCase()}.svg`,
                category,
                "category-icon"
            )
        );

        const categoryText = document.createElement("span");
        categoryText.textContent = category;
        categoryTag.appendChild(categoryText);

        tags.append(priorityTag, categoryTag);

        if (task.recurrence && task.recurrence !== "none") {
            const repeatTag = document.createElement("span");
            repeatTag.className = "recurrence-tag";
            repeatTag.textContent = { daily: "↻ Daily", weekly: "↻ Weekly", monthly: "↻ Monthly" }[task.recurrence] || "↻ Repeat";
            tags.appendChild(repeatTag);
        }

        // Buttons
        const buttons = document.createElement("div");
        buttons.className = "task-buttons";

        buttons.append(
            createTaskButton(
                "edit-btn",
                "Edit",
                "edit.svg",
                () => openEditModal(task.id)
            ),
            createTaskButton(
                "delete-btn",
                "Delete",
                "delete.svg",
                () => deleteTask(task.id)
            ),
            createTaskButton(
                "pin-btn",
                task.pinned ? "Unpin" : "Pin",
                "pin.svg",
                () => pinTask(task.id)
            )
        );

        li.append(header, due, tags, buttons);
        taskList.appendChild(li);

    });

    updateStats();
    updateVisibleTaskCount(taskArray.length);

}

// =========================================================
// Statistics
// =========================================================

function updateStats() {

    const total = tasks.length;
    const completed = tasks.filter(task => task.completed).length;
    const pending = total - completed;

    const totalElement = document.getElementById("totalTasks");
    const completedElement = document.getElementById("completedTasks");
    const pendingElement = document.getElementById("pendingTasks");
    const rateElement = document.getElementById("completionRate");
    const progressBar = document.getElementById("progress");

    if (totalElement) totalElement.textContent = total;
    if (completedElement) completedElement.textContent = completed;
    if (pendingElement) pendingElement.textContent = pending;

    const progress = total === 0 ? 0 : (completed / total) * 100;

    if (progressBar) {
        progressBar.style.width = `${progress}%`;
        progressBar.textContent = `${Math.round(progress)}%`;
    }

    if (rateElement) {
        rateElement.textContent = `${Math.round(progress)}%`;
    }

    if (typeof updateDashboardInsights === "function") {
        updateDashboardInsights();
    }

}

// =========================================================
// Visible Count
// =========================================================

function updateVisibleTaskCount(count) {

    const countElement = document.getElementById("visibleTaskCount");

    if (!countElement) return;

    const total = tasks.length;

    if (total === count) {
        countElement.textContent = `${total} task${total === 1 ? "" : "s"}`;
    } else {
        countElement.textContent = `Showing ${count} of ${total} tasks`;
    }

}

// =========================================================
// Toast
// =========================================================

function showToast(message) {

    const toast = document.getElementById("toast");

    if (!toast) return;

    toast.textContent = message;
    toast.classList.add("show");

    clearTimeout(showToast.timeoutId);

    showToast.timeoutId = setTimeout(() => {
        toast.classList.remove("show");
    }, 2500);

}

function searchTasks(keyword) {
    setSearchFilter(keyword);
}

function filterTasks(filter) {
    setStatusFilter(filter);
}
