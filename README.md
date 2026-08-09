# Task Tracker

A responsive, browser-based task management application built with HTML, CSS and vanilla JavaScript.

## Features

- Create, edit, complete, delete and pin tasks
- Due dates with Today, Upcoming and Overdue views
- High / Medium / Low priorities
- Study / Work / Personal / Shopping / Other categories
- Daily, weekly and monthly recurring tasks
- Monthly calendar view with task navigation
- Search, filters and sorting
- Productivity statistics and category insights
- Light / dark theme
- Browser reminder notifications when supported
- JSON import and export
- Keyboard shortcuts
- Responsive desktop, tablet and mobile UI
- SVG icons and accessible labels
- LocalStorage persistence

## Project Structure

```text
task-tracker/
├── index.html
├── README.md
├── assets/
│   └── icons/
├── css/
│   ├── main.css
│   ├── layout.css
│   ├── form.css
│   ├── task.css
│   ├── modal.css
│   ├── toast.css
│   ├── progress.css
│   ├── calendar.css
│   ├── theme.css
│   ├── sort.css
│   ├── animation.css
│   └── responsive.css
└── js/
    ├── storage.js
    ├── calendar.js
    ├── task.js
    ├── ui.js
    ├── theme.js
    ├── export.js
    ├── import.js
    ├── sort.js
    ├── modal.js
    ├── reminder.js
    ├── filter.js
    ├── dashboard.js
    ├── shortcuts.js
    └── app.js
```

## Running

Open `index.html` in a modern browser. No build step or server is required.

For the best notification behavior, use a browser context that permits notifications. Browser notifications cannot be guaranteed after the page/browser is fully closed.

## Data

Tasks are stored locally in the browser using `localStorage`. Export your tasks as JSON before clearing browser data or changing browsers.

## Import

The importer accepts either a JSON array of tasks or an object containing a `tasks` array. Invalid task records are skipped safely.

## Export

The Export Tasks action opens the browser print dialog so the current task data can be saved/printed as PDF.


## Optimization Notes
- Removed unused static SVG assets (`logo.svg`, `filter.svg`).
- Kept dynamically loaded priority/category icons because they are selected by JavaScript at runtime.
- Kept all CSS/JS modules that are actively linked or required by the application.
- Calendar and recurring-task modules are integrated and loaded.
- Import refresh is fixed so imported tasks appear immediately.
