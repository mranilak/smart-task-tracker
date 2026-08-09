# Task Tracker Backend

Spring Boot + MySQL REST API for the Task Tracker frontend.

## Start on Windows PowerShell

From this folder:

```powershell
.\start-backend.ps1
```

The script asks for your MySQL root password without saving it in the project.

Manual alternative:

```powershell
$env:DB_PASSWORD="YOUR_MYSQL_PASSWORD"
mvn spring-boot:run
```

## Database

```sql
CREATE DATABASE IF NOT EXISTS task_tracker;
```

The backend uses:

- URL: `jdbc:mysql://localhost:3306/task_tracker`
- Username: `root`
- Password: `DB_PASSWORD` environment variable
- Port: `8080`

## Health check

Open:

`http://localhost:8080/api/health`

Expected:

```json
{"status":"UP"}
```
