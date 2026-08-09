// =========================================================
// TASK TRACKER - CALENDAR VIEW
// =========================================================

let calendarDate = new Date();

function formatCalendarKey(date) {
    return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
}

function openCalendarTask(id) {
    openEditModal(id);
}

function renderCalendar() {
    const grid = document.getElementById("calendarGrid");
    const title = document.getElementById("calendarTitle");
    if (!grid || !title) return;

    const year = calendarDate.getFullYear();
    const month = calendarDate.getMonth();
    title.textContent = getMonthLabel(year, month);
    grid.innerHTML = "";

    const todayKey = getTodayDate();
    const cells = getCalendarDays(year, month);

    cells.forEach(({ date, outside }) => {
        const key = formatCalendarKey(date);
        const cell = document.createElement("div");
        cell.className = "calendar-cell";
        if (outside) cell.classList.add("outside");
        if (key === todayKey) cell.classList.add("today");
        cell.setAttribute("role", "gridcell");
        cell.setAttribute("aria-label", date.toLocaleDateString(undefined, { day: "numeric", month: "long", year: "numeric" }));

        const number = document.createElement("span");
        number.className = "calendar-day-number";
        number.textContent = date.getDate();
        cell.appendChild(number);

        const dayTasks = tasks.filter(task => task.dueDate === key);
        const taskStack = document.createElement("div");
        taskStack.className = "calendar-task-stack";

        dayTasks.slice(0, 3).forEach(task => {
            const item = document.createElement("button");
            item.type = "button";
            item.className = `calendar-task ${task.completed ? "done" : ""}`;
            item.title = task.title || "Untitled Task";
            item.setAttribute("aria-label", `Edit task: ${task.title || "Untitled Task"}`);
            item.textContent = task.title || "Untitled Task";
            item.addEventListener("click", event => {
                event.stopPropagation();
                openCalendarTask(task.id);
            });
            taskStack.appendChild(item);
        });

        if (dayTasks.length > 3) {
            const more = document.createElement("span");
            more.className = "calendar-more";
            more.textContent = `+${dayTasks.length - 3} more`;
            taskStack.appendChild(more);
        }

        cell.appendChild(taskStack);
        grid.appendChild(cell);
    });
}

function shiftCalendar(monthOffset) {
    calendarDate = new Date(calendarDate.getFullYear(), calendarDate.getMonth() + monthOffset, 1);
    renderCalendar();
}

function jumpCalendarToday() {
    const today = new Date();
    calendarDate = new Date(today.getFullYear(), today.getMonth(), 1);
    renderCalendar();
}

document.addEventListener("DOMContentLoaded", () => {
    document.getElementById("prevMonth")?.addEventListener("click", () => shiftCalendar(-1));
    document.getElementById("nextMonth")?.addEventListener("click", () => shiftCalendar(1));
    document.getElementById("todayCalendar")?.addEventListener("click", jumpCalendarToday);
    renderCalendar();
});
