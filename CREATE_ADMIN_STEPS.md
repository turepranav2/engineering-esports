# Step-by-Step Guide: Create Admin User in Database

## Prerequisites Check

Before creating an admin user, make sure:

1. ✅ Your `.env` file in the `backend` folder has `DATABASE_URL` configured
2. ✅ PostgreSQL database is running
3. ✅ Prisma migrations have been run

## Step-by-Step Instructions

### Step 1: Navigate to Backend Directory

```bash
cd backend
```

### Step 2: Generate Prisma Client (if not done)

```bash
npm run prisma:generate
```

### Step 3: Run Database Migrations (if not done)

```bash
npm run prisma:migrate
```

This creates all the tables including `admin_users` table.

### Step 4: Create Admin User

Run the create-admin script:

```bash
npm run create-admin
```

You'll be prompted to enter:
- **Email**: Your admin email (e.g., `admin@example.com`)
- **Password**: Your password (minimum 6 characters)
- **Name**: Your name (optional)

The script will:
- ✅ Hash your password securely
- ✅ Save it to the `admin_users` table in your database
- ✅ Show you a confirmation message

### Step 5: Verify Admin User Created

You can verify by:

**Option A: Using Prisma Studio**
```bash
npm run prisma:studio
```
Then navigate to `AdminUser` table to see your admin user.

**Option B: Check Database Directly**
Connect to your PostgreSQL database and run:
```sql
SELECT id, email, name, created_at FROM admin_users;
```

## Alternative: Quick Script Method

If you prefer, I can create a quick script that you can modify with your credentials and run directly.

## Troubleshooting

### Error: "Cannot find module '@prisma/client'"
Run: `npm install` in the backend directory

### Error: "Database connection failed"
- Check your `DATABASE_URL` in `.env` file
- Make sure PostgreSQL is running
- Verify database credentials

### Error: "Table 'admin_users' does not exist"
Run: `npm run prisma:migrate` to create tables

