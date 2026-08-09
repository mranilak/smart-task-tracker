// =========================================================
// TASK TRACKER - SORTING
// =========================================================

function sortPinnedTasks(taskArray = tasks) {
    taskArray.sort(
        (a, b) =>
            Number(Boolean(b.pinned)) -
            Number(Boolean(a.pinned))
    );
    return taskArray;
}

function compareDueDates(a, b) {
    if (!a.dueDate && !b.dueDate) return 0;
    if (!a.dueDate) return 1;
    if (!b.dueDate) return -1;
    return a.dueDate.localeCompare(b.dueDate);
}

function comparePriority(a, b) {
    const priorityOrder = {
        High: 1,
        Medium: 2,
        Low: 3
    };

    return (
        (priorityOrder[a.priority] || 99) -
        (priorityOrder[b.priority] || 99)
    );
}

function pinFirst(a, b) {
    return Number(Boolean(b.pinned)) - Number(Boolean(a.pinned));
}

// The selected sort controls the order.
// Only "default" and "pinned" intentionally put pinned tasks first.
// Date/priority/category/name no longer force pinned tasks to the top.
function sortFilteredTasks(taskArray, sortType) {

    const sorted = [...taskArray];

    switch (sortType) {

        case "date":
            return sorted.sort((a, b) => compareDueDates(a, b));

        case "priority":
            return sorted.sort((a, b) => comparePriority(a, b));

        case "category":
            return sorted.sort((a, b) =>
                (a.category || "Other").localeCompare(
                    b.category || "Other",
                    undefined,
                    { sensitivity: "base" }
                )
            );

        case "name":
            return sorted.sort((a, b) =>
                (a.title || "").localeCompare(
                    b.title || "",
                    undefined,
                    { sensitivity: "base" }
                )
            );

        case "pinned":
            return sorted.sort(pinFirst);

        case "default":
        default:
            return sorted.sort(pinFirst);
    }
}

function sortTasks(sortType) {
    currentSort = sortType || "default";

    if (typeof applyFilters === "function") {
        applyFilters();
    } else {
        renderTasks(sortFilteredTasks(tasks, currentSort));
    }
}

function setCurrentSort(sortValue) {
    currentSort = sortValue || "default";
    return currentSort;
}

function getCurrentSort() {
    return currentSort;
}
