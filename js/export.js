// =========================================================
// TASK TRACKER - EXPORT REPORT
// =========================================================
// Uses the browser's native print engine.
// Choose "Save as PDF" in the print dialog to create a PDF.
// No external library or CDN is required.

function escapeReportHTML(value) {
    return String(value ?? "")
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#039;");
}

function exportTasks() {

    if (!Array.isArray(tasks) || tasks.length === 0) {
        showToast("No tasks to export.");
        return;
    }

    const total = tasks.length;
    const completed = tasks.filter(task => task.completed).length;
    const pending = total - completed;

    const overdue = tasks.filter(task =>
        !task.completed &&
        typeof getTaskDateStatus === "function" &&
        getTaskDateStatus(task.dueDate) === "overdue"
    ).length;

    const today = tasks.filter(task =>
        !task.completed &&
        typeof getTaskDateStatus === "function" &&
        getTaskDateStatus(task.dueDate) === "today"
    ).length;

    const pinned = tasks.filter(task =>
        !task.completed && task.pinned
    ).length;

    const progress = total === 0
        ? 0
        : Math.round((completed / total) * 100);

    const categoryCounts = {};

    tasks.forEach(task => {
        const category = task.category || "Other";
        categoryCounts[category] =
            (categoryCounts[category] || 0) + 1;
    });

    const generatedAt = new Date().toLocaleString();

    const categoryRows = Object.entries(categoryCounts)
        .map(([category, count]) => {
            const percent = total
                ? Math.round((count / total) * 100)
                : 0;

            return `
                <tr>
                    <td>${escapeReportHTML(category)}</td>
                    <td>${count}</td>
                    <td>${percent}%</td>
                </tr>
            `;
        })
        .join("");

    const taskRows = tasks.map((task, index) => {

        const title = task.title || "Untitled Task";

        const due = task.dueDate
            ? (
                typeof formatDueDate === "function"
                    ? formatDueDate(task.dueDate)
                    : task.dueDate
            )
            : "No Due Date";

        const priority = task.priority || "Medium";
        const category = task.category || "Other";
        const status = task.completed
            ? "Completed"
            : "Pending";

        let markers = "";

        if (task.pinned) {
            markers += " • PINNED";
        }

        if (
            !task.completed &&
            typeof getTaskDateStatus === "function"
        ) {
            const dateStatus = getTaskDateStatus(task.dueDate);

            if (dateStatus === "overdue") {
                markers += " • OVERDUE";
            } else if (dateStatus === "today") {
                markers += " • TODAY";
            }
        }

        return `
            <tr>
                <td>${index + 1}</td>
                <td>
                    <strong>${escapeReportHTML(title)}</strong>
                </td>
                <td>${escapeReportHTML(due)}</td>
                <td>${escapeReportHTML(priority)}</td>
                <td>${escapeReportHTML(category)}</td>
                <td>${escapeReportHTML(status + markers)}</td>
            </tr>
        `;
    }).join("");

    const reportHTML = `
<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">

<title>Task Tracker Productivity Report</title>

<style>

    * {
        box-sizing: border-box;
    }

    body {
        margin: 0;
        padding: 32px;
        font-family: Arial, Helvetica, sans-serif;
        color: #172033;
        background: #ffffff;
    }

    .report {
        max-width: 1100px;
        margin: 0 auto;
    }

    h1 {
        margin: 0 0 6px;
        font-size: 30px;
    }

    .subtitle {
        margin: 0 0 4px;
        color: #667085;
    }

    .generated {
        margin-bottom: 28px;
        color: #667085;
        font-size: 13px;
    }

    h2 {
        margin: 28px 0 12px;
        font-size: 18px;
    }

    .summary {
        display: grid;
        grid-template-columns: repeat(4, 1fr);
        gap: 10px;
    }

    .stat {
        border: 1px solid #d8dee9;
        border-radius: 10px;
        padding: 14px;
        background: #f8fafc;
    }

    .stat-label {
        display: block;
        color: #667085;
        font-size: 12px;
        margin-bottom: 5px;
    }

    .stat-value {
        font-size: 20px;
        font-weight: 700;
    }

    table {
        width: 100%;
        border-collapse: collapse;
        margin-top: 10px;
    }

    th,
    td {
        border: 1px solid #d8dee9;
        padding: 9px 10px;
        text-align: left;
        vertical-align: top;
        font-size: 12px;
    }

    th {
        background: #eef2f7;
        font-weight: 700;
    }

    tr {
        break-inside: avoid;
    }

    .footer {
        margin-top: 30px;
        padding-top: 12px;
        border-top: 1px solid #d8dee9;
        color: #667085;
        font-size: 11px;
    }

    @media print {

        body {
            padding: 12mm;
        }

        .report {
            max-width: none;
        }

        h2 {
            break-after: avoid;
        }

        .summary {
            grid-template-columns: repeat(4, 1fr);
        }

        @page {
            size: A4;
            margin: 12mm;
        }

    }

    @media (max-width: 700px) {

        body {
            padding: 16px;
        }

        .summary {
            grid-template-columns: repeat(2, 1fr);
        }

    }

</style>
</head>

<body>

<div class="report">

    <h1>Task Tracker</h1>

    <p class="subtitle">
        Productivity &amp; task management report
    </p>

    <p class="generated">
        Generated: ${escapeReportHTML(generatedAt)}
    </p>

    <h2>Executive Summary</h2>

    <div class="summary">

        <div class="stat">
            <span class="stat-label">Total Tasks</span>
            <span class="stat-value">${total}</span>
        </div>

        <div class="stat">
            <span class="stat-label">Completed</span>
            <span class="stat-value">${completed}</span>
        </div>

        <div class="stat">
            <span class="stat-label">Pending</span>
            <span class="stat-value">${pending}</span>
        </div>

        <div class="stat">
            <span class="stat-label">Completion Rate</span>
            <span class="stat-value">${progress}%</span>
        </div>

        <div class="stat">
            <span class="stat-label">Overdue</span>
            <span class="stat-value">${overdue}</span>
        </div>

        <div class="stat">
            <span class="stat-label">Due Today</span>
            <span class="stat-value">${today}</span>
        </div>

        <div class="stat">
            <span class="stat-label">Pinned Pending</span>
            <span class="stat-value">${pinned}</span>
        </div>

    </div>

    <h2>Category Breakdown</h2>

    <table>
        <thead>
            <tr>
                <th>Category</th>
                <th>Tasks</th>
                <th>Percentage</th>
            </tr>
        </thead>
        <tbody>
            ${categoryRows}
        </tbody>
    </table>

    <h2>Task Details</h2>

    <table>
        <thead>
            <tr>
                <th>#</th>
                <th>Task</th>
                <th>Due Date</th>
                <th>Priority</th>
                <th>Category</th>
                <th>Status</th>
            </tr>
        </thead>

        <tbody>
            ${taskRows}
        </tbody>
    </table>

    <div class="footer">
        Task Tracker • Productivity Report
    </div>

</div>

<script>
    window.addEventListener("load", function () {
        window.focus();
        window.print();
    });
</script>

</body>
</html>
`;

    const reportWindow = window.open(
        "",
        "_blank",
        "width=1100,height=800"
    );

    if (!reportWindow) {
        showToast("Please allow pop-ups to export the report.");
        return;
    }

    reportWindow.document.open();
    reportWindow.document.write(reportHTML);
    reportWindow.document.close();

    showToast("Export report opened. Choose 'Save as PDF' to create the PDF.");
}
