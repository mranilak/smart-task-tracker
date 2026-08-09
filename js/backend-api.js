// =========================================================
// TASK TRACKER - BACKEND API BRIDGE
// =========================================================
// Local development:
//   http://localhost:8080/api
//
// For Vercel production, change API_BASE_URL to your deployed
// Spring Boot backend URL, for example:
//   https://your-backend.example.com/api
// =========================================================

const API_BASE_URL =
    window.TASK_TRACKER_API_URL ||
    "https://smart-task-tracker-1f8q.onrender.com/api";

async function apiRequest(path, options = {}) {
    const response = await fetch(`${API_BASE_URL}${path}`, {
        ...options,
        headers: {
            "Content-Type": "application/json",
            ...(options.headers || {})
        }
    });

    let data = null;
    try {
        data = await response.json();
    } catch (_) {}

    if (!response.ok) {
        const message =
            data?.message ||
            data?.error ||
            `API request failed (${response.status})`;
        throw new Error(message);
    }

    return data;
}

async function createRemoteUser(name) {
    return apiRequest("/users", {
        method: "POST",
        body: JSON.stringify({ name })
    });
}

async function loginRemoteUser(userId) {
    return apiRequest("/auth/login", {
        method: "POST",
        body: JSON.stringify({ userId })
    });
}

async function fetchRemoteTasks(userId) {
    return apiRequest(`/users/${encodeURIComponent(userId)}/tasks`);
}

async function replaceRemoteTasks(userId, tasks) {
    return apiRequest(`/users/${encodeURIComponent(userId)}/tasks`, {
        method: "PUT",
        body: JSON.stringify(tasks)
    });
}
