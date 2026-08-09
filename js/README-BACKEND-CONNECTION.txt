LOCAL DEVELOPMENT
=================
1. Start Spring Boot backend on http://localhost:8080
2. Start this frontend with VS Code Live Server
3. Create a user or log in with the User ID
4. Tasks are loaded from and synchronized to MySQL

PRODUCTION
==========
Set window.TASK_TRACKER_API_URL before backend-api.js to the public Spring Boot URL + /api.
Example:
window.TASK_TRACKER_API_URL = "https://YOUR-BACKEND-DOMAIN/api";

Do not put database credentials in frontend JavaScript.
