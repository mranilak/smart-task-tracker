// =========================================================
// TASK TRACKER - FILTER + SEARCH
// =========================================================

let currentFilter = "all";
let currentSearch = "";
let currentSort = "default";

// =========================================================
// Search Helpers
// =========================================================

function getTaskSearchText(task) {

    const status = task.completed ? "completed done" : "pending incomplete";
    const pinStatus = task.pinned ? "pinned" : "unpinned";
    const dateStatus = getTaskDateStatus(task.dueDate);

    return [
        task.title || "",
        task.category || "Other",
        task.priority || "Medium",
        task.dueDate || "",
        status,
        pinStatus,
        dateStatus
    ]
        .join(" ")
        .toLowerCase();

}

// =========================================================
// Filter Predicate
// =========================================================

function matchesCurrentFilter(task) {

    const dateStatus = getTaskDateStatus(task.dueDate);

    switch (currentFilter) {

        case "pending":
            return !task.completed;

        case "completed":
            return Boolean(task.completed);

        case "pinned":
            return Boolean(task.pinned);

        case "today":
            return !task.completed && dateStatus === "today";

        case "upcoming":
            return !task.completed && dateStatus === "upcoming";

        case "overdue":
            return !task.completed && dateStatus === "overdue";

        case "all":
        default:
            return true;

    }

}

// =========================================================
// Apply All Controls
// =========================================================

function applyFilters() {

    let filteredTasks = [...tasks];

    const keyword = currentSearch.trim().toLowerCase();

    if (keyword !== "") {

        filteredTasks = filteredTasks.filter(task =>
            getTaskSearchText(task).includes(keyword)
        );

    }

    filteredTasks = filteredTasks.filter(matchesCurrentFilter);

    filteredTasks = sortFilteredTasks(
        filteredTasks,
        currentSort
    );

    renderTasks(filteredTasks);

}

// =========================================================
// Set Search
// =========================================================

function setSearchFilter(value) {

    currentSearch = String(value || "");
    applyFilters();

}

// =========================================================
// Set Filter
// =========================================================

function setStatusFilter(value) {

    const allowedFilters = [
        "all",
        "pending",
        "completed",
        "pinned",
        "today",
        "upcoming",
        "overdue"
    ];

    currentFilter = allowedFilters.includes(value)
        ? value
        : "all";

    applyFilters();

}

// =========================================================
// Set Sort
// =========================================================

function setSortFilter(value) {

    const allowedSorts = [
        "default",
        "date",
        "priority",
        "category",
        "name",
        "pinned"
    ];

    currentSort = allowedSorts.includes(value)
        ? value
        : "default";

    const sortControl =
        document.getElementById("sortTasks");

    if (sortControl && sortControl.value !== currentSort) {
        sortControl.value = currentSort;
    }

    applyFilters();

}
