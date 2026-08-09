// =========================================================
// TASK TRACKER - PRODUCTIVITY INSIGHTS
// =========================================================

function updateDashboardInsights() {

    if (!Array.isArray(tasks)) return;

    const pending = tasks.filter(task => !task.completed);
    const overdue = pending.filter(task => getTaskDateStatus(task.dueDate) === "overdue").length;
    const today = pending.filter(task => getTaskDateStatus(task.dueDate) === "today").length;
    const pinned = pending.filter(task => task.pinned).length;
    const high = pending.filter(task => task.priority === "High").length;
    const recurring = pending.filter(task => task.recurrence && task.recurrence !== "none").length;

    setInsightValue("insightOverdue", overdue);
    setInsightValue("insightToday", today);
    setInsightValue("insightPinned", pinned);
    setInsightValue("insightHigh", high);
    setInsightValue("insightRecurring", recurring);

    const total = tasks.length;
    const completed = tasks.filter(task => task.completed).length;
    const summary = document.getElementById("insightSummary");
    if (summary) {
        summary.textContent = total === 0
            ? "Create a task to see your workload"
            : `${completed} completed • ${pending.length} pending • ${total} total`;
    }

    const categoryCounts = {
        Study: 0,
        Work: 0,
        Personal: 0,
        Shopping: 0,
        Other: 0
    };

    tasks.forEach(task => {
        const category = Object.prototype.hasOwnProperty.call(categoryCounts, task.category)
            ? task.category
            : "Other";
        categoryCounts[category] += 1;
    });

    const categoryTotal = document.getElementById("categoryTotal");
    if (categoryTotal) {
        categoryTotal.textContent = `${total} task${total === 1 ? "" : "s"}`;
    }

    renderCategoryBars(categoryCounts, total);
}

function setInsightValue(id, value) {
    const element = document.getElementById(id);
    if (element) element.textContent = value;
}

function renderCategoryBars(counts, total) {

    const container = document.getElementById("categoryBars");
    if (!container) return;

    container.innerHTML = "";

    Object.entries(counts).forEach(([category, count]) => {

        const row = document.createElement("div");
        row.className = "category-bar-row";

        const label = document.createElement("div");
        label.className = "category-bar-label";

        const name = document.createElement("span");
        name.textContent = category;

        const value = document.createElement("strong");
        value.textContent = count;

        label.append(name, value);

        const track = document.createElement("div");
        track.className = "category-bar-track";
        track.setAttribute("role", "progressbar");
        track.setAttribute("aria-label", `${category} tasks`);
        track.setAttribute("aria-valuemin", "0");
        track.setAttribute("aria-valuemax", String(Math.max(total, 1)));
        track.setAttribute("aria-valuenow", String(count));

        const fill = document.createElement("div");
        fill.className = "category-bar-fill";
        fill.style.width = total === 0 ? "0%" : `${(count / total) * 100}%`;

        track.appendChild(fill);
        row.append(label, track);
        container.appendChild(row);
    });
}
