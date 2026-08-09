// =========================================================
// TASK TRACKER - CLOUD USER SYSTEM
// =========================================================

(function () {
    "use strict";

    const CURRENT_USER_KEY = "tt_current_user";
    const USER_CACHE_KEY = "tt_user_profile";
    let hydrating = false;
    let cloudReady = false;

    function getCurrentUserId() {
        return localStorage.getItem(CURRENT_USER_KEY);
    }

    function getCurrentUser() {
        try {
            return JSON.parse(localStorage.getItem(USER_CACHE_KEY) || "null");
        } catch (_) {
            return null;
        }
    }

    function setUser(user) {
        localStorage.setItem(CURRENT_USER_KEY, user.userId);
        localStorage.setItem(USER_CACHE_KEY, JSON.stringify(user));
    }

    function clearUser() {
        localStorage.removeItem(CURRENT_USER_KEY);
        localStorage.removeItem(USER_CACHE_KEY);
    }

    async function createAccount(name) {
        const user = await createRemoteUser(name);
        setUser(user);
        await hydrateTasks(user.userId);
        return user;
    }

    async function login(userId) {
        const user = await loginRemoteUser(userId);
        setUser(user);
        await hydrateTasks(user.userId);
        return user;
    }

    async function hydrateTasks(userId) {
        const tasks = await fetchRemoteTasks(userId);
        localStorage.setItem("tasks", JSON.stringify(Array.isArray(tasks) ? tasks : []));
    }

    async function syncTasks(taskList) {
        const userId = getCurrentUserId();
        if (!userId || !Array.isArray(taskList) || !cloudReady) return;

        try {
            await replaceRemoteTasks(userId, taskList);
        } catch (error) {
            console.warn("Task sync failed. Local cache is still available.", error);
        }
    }

    function logout() {
        clearUser();
        location.reload();
    }

    function injectUserStyles() {
        if (document.getElementById("tt-cloud-user-style")) return;

        const style = document.createElement("style");
        style.id = "tt-cloud-user-style";
        style.textContent = `
            #tt-cloud-auth {
                position: fixed;
                inset: 0;
                z-index: 100000;
                display: flex;
                align-items: center;
                justify-content: center;
                padding: 20px;
                background: rgba(15,23,42,.58);
                backdrop-filter: blur(7px);
                font-family: inherit;
            }

            #tt-cloud-auth-card {
                width: min(430px, 100%);
                padding: 30px;
                border-radius: 16px;
                background: #fff;
                border: 1px solid #e5e7eb;
                box-shadow: 0 28px 80px rgba(15,23,42,.25);
            }

            #tt-cloud-auth-card h2 {
                margin: 0 0 7px;
                color: #17213d;
                font-size: 24px;
            }

            #tt-cloud-auth-card p {
                margin: 0 0 20px;
                color: #64748b;
                font-size: 13px;
                line-height: 1.55;
            }

            #tt-cloud-auth-card label {
                display: block;
                margin: 14px 0 7px;
                color: #334155;
                font-size: 12px;
                font-weight: 700;
            }

            #tt-cloud-auth-card input {
                width: 100%;
                height: 44px;
                padding: 0 13px;
                box-sizing: border-box;
                border: 1px solid #d7ddea;
                border-radius: 9px;
                outline: 0;
                font: inherit;
            }

            #tt-cloud-auth-card input:focus {
                border-color: #5664e8;
                box-shadow: 0 0 0 3px rgba(86,100,232,.12);
            }

            .tt-cloud-primary,
            .tt-cloud-secondary {
                width: 100%;
                height: 44px;
                border-radius: 9px;
                font: inherit;
                font-weight: 700;
                cursor: pointer;
            }

            .tt-cloud-primary {
                margin-top: 16px;
                border: 0;
                color: #fff;
                background: linear-gradient(90deg,#5664e8,#4654dc);
            }

            .tt-cloud-secondary {
                margin-top: 10px;
                border: 1px solid #e0e4ee;
                color: #5664e8;
                background: #fff;
            }

            #tt-cloud-msg {
                min-height: 18px;
                margin-top: 10px;
                color: #dc4248;
                font-size: 12px;
            }

            #tt-cloud-profile {
                display: flex;
                align-items: center;
                gap: 8px;
                min-height: 40px;
                padding: 4px 7px 4px 5px;
                border: 1px solid rgba(148,163,184,.20);
                border-radius: 10px;
                background: rgba(255,255,255,.08);
            }

            #tt-cloud-profile .avatar {
                width: 31px;
                height: 31px;
                display: grid;
                place-items: center;
                border-radius: 50%;
                background: #eef1ff;
                color: #5362e8;
                font-weight: 800;
            }

            #tt-cloud-profile .info {
                display: flex;
                flex-direction: column;
                min-width: 65px;
            }

            #tt-cloud-profile strong {
                color: inherit;
                font-size: 11px;
                white-space: nowrap;
                overflow: hidden;
                text-overflow: ellipsis;
            }

            #tt-cloud-profile small {
                margin-top: 2px;
                color: #94a3b8;
                font-size: 8px;
                white-space: nowrap;
            }

            #tt-cloud-profile button {
                border: 0;
                background: transparent;
                color: #6572ee;
                cursor: pointer;
                font-size: 10px;
                font-weight: 700;
            }

            @media (max-width: 520px) {
                #tt-cloud-auth-card { padding: 23px; }
                #tt-cloud-profile .info { display: flex; max-width: 78px; }
                #tt-cloud-profile { max-width: 150px; }
            }
        `;
        document.head.appendChild(style);
    }

    function showAuth() {
        injectUserStyles();

        const overlay = document.createElement("div");
        overlay.id = "tt-cloud-auth";
        overlay.innerHTML = `
            <div id="tt-cloud-auth-card">
                <h2 id="tt-cloud-title">Welcome to Task Tracker</h2>
                <p id="tt-cloud-subtitle">
                    Create your account and receive a unique User ID. Your tasks will be available on any device.
                </p>

                <div id="tt-cloud-create">
                    <label for="tt-cloud-name">Your Name</label>
                    <input id="tt-cloud-name" type="text" placeholder="Enter your name" maxlength="120">
                    <button class="tt-cloud-primary" id="tt-cloud-create-btn">Create Account</button>
                </div>

                <div id="tt-cloud-login" style="display:none">
                    <label for="tt-cloud-id">User ID</label>
                    <input id="tt-cloud-id" type="text" placeholder="Example: TT-A8F42K" maxlength="9">
                    <button class="tt-cloud-primary" id="tt-cloud-login-btn">Login</button>
                </div>

                <div id="tt-cloud-msg"></div>

                <button class="tt-cloud-secondary" id="tt-cloud-switch">
                    I already have a User ID
                </button>
            </div>
        `;

        document.body.appendChild(overlay);

        const create = overlay.querySelector("#tt-cloud-create");
        const loginBox = overlay.querySelector("#tt-cloud-login");
        const switchBtn = overlay.querySelector("#tt-cloud-switch");
        const title = overlay.querySelector("#tt-cloud-title");
        const subtitle = overlay.querySelector("#tt-cloud-subtitle");
        const msg = overlay.querySelector("#tt-cloud-msg");

        let loginMode = false;

        switchBtn.onclick = () => {
            loginMode = !loginMode;
            create.style.display = loginMode ? "none" : "block";
            loginBox.style.display = loginMode ? "block" : "none";
            title.textContent = loginMode ? "Welcome Back" : "Welcome to Task Tracker";
            subtitle.textContent = loginMode
                ? "Enter your User ID to open your tasks from the cloud."
                : "Create your account and receive a unique User ID.";
            switchBtn.textContent = loginMode
                ? "Create a New Account"
                : "I already have a User ID";
            msg.textContent = "";
        };

        overlay.querySelector("#tt-cloud-create-btn").onclick = async () => {
            const name = overlay.querySelector("#tt-cloud-name").value.trim();
            if (!name) {
                msg.textContent = "Please enter your name.";
                return;
            }

            const button = overlay.querySelector("#tt-cloud-create-btn");
            button.disabled = true;
            button.textContent = "Creating...";

            try {
                const user = await createAccount(name);
                msg.style.color = "#159669";
                msg.innerHTML = `Account created. Your User ID is <strong>${user.userId}</strong>. Save it for future login.`;
                button.textContent = "Continue";
                button.disabled = false;
                button.onclick = () => location.reload();
            } catch (error) {
                msg.style.color = "#dc4248";
                msg.textContent = error.message || "Unable to create account. Is the backend running?";
                button.disabled = false;
                button.textContent = "Create Account";
            }
        };

        overlay.querySelector("#tt-cloud-login-btn").onclick = async () => {
            const id = overlay.querySelector("#tt-cloud-id").value.trim().toUpperCase();
            if (!id) {
                msg.textContent = "Please enter your User ID.";
                return;
            }

            const button = overlay.querySelector("#tt-cloud-login-btn");
            button.disabled = true;
            button.textContent = "Logging in...";

            try {
                await login(id);
                location.reload();
            } catch (error) {
                msg.style.color = "#dc4248";
                msg.textContent = error.message || "User ID not found.";
                button.disabled = false;
                button.textContent = "Login";
            }
        };
    }

    function addProfileToHeader() {
        const user = getCurrentUser();
        if (!user) return;

        injectUserStyles();

        const profile = document.createElement("div");
        profile.id = "tt-cloud-profile";
        profile.innerHTML = `
            <div class="avatar">✓</div>
            <div class="info">
                <strong>${escapeHtml(user.name)}</strong>
                <small>${escapeHtml(user.userId)}</small>
            </div>
            <button type="button" id="tt-cloud-logout">Logout</button>
        `;

        const target =
            document.querySelector(".header-actions") ||
            document.querySelector(".header-right") ||
            document.querySelector(".top-actions") ||
            document.querySelector("header .header-controls") ||
            document.querySelector("header");

        if (target) {
            target.appendChild(profile);
        } else {
            document.body.appendChild(profile);
        }

        profile.querySelector("#tt-cloud-logout").onclick = logout;
    }

    function escapeHtml(value) {
        return String(value).replace(/[&<>"']/g, char => ({
            "&":"&amp;", "<":"&lt;", ">":"&gt;", '"':"&quot;", "'":"&#039;"
        }[char]));
    }

    window.TaskTrackerCloud = {
        getCurrentUser,
        getCurrentUserId,
        createAccount,
        login,
        logout,
        syncTasks
    };

    document.addEventListener("DOMContentLoaded", async () => {
        const user = getCurrentUser();

        if (!user) {
            showAuth();
            return;
        }

        // On the first page load after login, refresh the local cache from MySQL.
        // The app keeps using its existing synchronous task code after hydration.
        if (!sessionStorage.getItem("tt_cloud_hydrated")) {
            sessionStorage.setItem("tt_cloud_hydrated", "1");
            try {
                await hydrateTasks(user.userId);
                cloudReady = true;
                location.reload();
                return;
            } catch (error) {
                console.warn("Cloud load failed. Continuing with local cache.", error);
                // If the backend is temporarily unavailable, allow local mode.
                cloudReady = false;
            }
        } else {
            cloudReady = true;
        }

        addProfileToHeader();
    });
})();
