# Task Tracker Backend Launcher
# Prompts for your local MySQL password without saving it in the project.

$securePassword = Read-Host "Enter MySQL root password" -AsSecureString
$ptr = [Runtime.InteropServices.Marshal]::SecureStringToBSTR($securePassword)
try {
    $env:DB_PASSWORD = [Runtime.InteropServices.Marshal]::PtrToStringBSTR($ptr)
}
finally {
    [Runtime.InteropServices.Marshal]::ZeroFreeBSTR($ptr)
}

Write-Host "Starting Task Tracker backend on http://localhost:8080 ..." -ForegroundColor Cyan
mvn spring-boot:run
