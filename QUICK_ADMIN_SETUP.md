# Quick Admin Setup Guide

## 🚀 Fastest Way to Create Admin User

### Method 1: Edit and Run Simple Script (Easiest)

1. **Open the file**: `backend/scripts/create-admin-simple.ts`

2. **Edit these lines** (around line 8-10):
   ```typescript
   const email = 'admin@example.com';  // ← Change to your email
   const password = 'your-password-here';  // ← Change to your password
   const name = 'Admin User';  // ← Change to your name
   ```

3. **Save the file**

4. **Run the script**:
   ```bash
   cd backend
   npm run create-admin-simple
   ```

5. **Done!** Your admin user is now in the database.

### Method 2: Interactive Script (Recommended)

1. **Run the interactive script**:
   ```bash
   cd backend
   npm run create-admin
   ```

2. **Follow the prompts**:
   - Enter your email
   - Enter your password
   - Enter your name (optional)

3. **Done!** Your admin user is created.

## 📋 Prerequisites (Do These First!)

Before creating admin user, make sure:

### 1. Database is Set Up

```bash
cd backend

# Generate Prisma Client
npm run prisma:generate

# Run migrations (creates tables)
npm run prisma:migrate
```

### 2. Environment Variables

Make sure `backend/.env` has:
```
DATABASE_URL="postgresql://user:password@localhost:5432/dbname"
```

### 3. Database is Running

Make sure your PostgreSQL database server is running.

## ✅ Verify Admin User Created

**Option 1: Using Prisma Studio**
```bash
cd backend
npm run prisma:studio
```
Open browser, go to `AdminUser` table.

**Option 2: Check in Code**
After creating, try logging in at: `http://localhost:5173/admin/login`

## 🔧 Troubleshooting

### "Cannot connect to database"
- Check `DATABASE_URL` in `backend/.env`
- Make sure PostgreSQL is running
- Verify database credentials

### "Table does not exist"
Run: `npm run prisma:migrate`

### "Module not found"
Run: `npm install` in backend directory

