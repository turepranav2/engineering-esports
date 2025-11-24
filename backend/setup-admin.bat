@echo off
echo ========================================
echo   Admin User Setup Script
echo ========================================
echo.

REM Check if node_modules exists
if not exist "node_modules" (
    echo Installing dependencies...
    call npm install
    echo.
)

REM Generate Prisma Client
echo Step 1: Generating Prisma Client...
call npm run prisma:generate
echo.

REM Run migrations
echo Step 2: Running database migrations...
call npm run prisma:migrate
echo.

REM Create admin user
echo Step 3: Creating admin user...
echo.
echo Please edit backend\scripts\create-admin-simple.ts first!
echo Change the email, password, and name on lines 8-10
echo.
pause
call npm run create-admin-simple

echo.
echo ========================================
echo   Setup Complete!
echo ========================================
pause

