# Complete Step-by-Step Guide: Save Admin Login in Database

## 🎯 Goal
Create an admin user account and save it in your PostgreSQL database so you can login to the admin dashboard.

---

## 📋 Step-by-Step Instructions

### **STEP 1: Navigate to Backend Directory**

Open your terminal/command prompt and run:

```bash
cd "C:\Users\PC\New folder\engineering-esports\backend"
```

Or if you're already in the project root:
```bash
cd backend
```

---

### **STEP 2: Install Dependencies (if not done)**

```bash
npm install
```

This installs all required packages including Prisma, bcrypt, etc.

---

### **STEP 3: Set Up Database Connection**

Make sure your `backend/.env` file has your database connection:

```env
DATABASE_URL="postgresql://username:password@localhost:5432/database_name"
JWT_SECRET="your-secret-key-here-min-32-characters"
```

**Important:** Replace `username`, `password`, and `database_name` with your actual PostgreSQL credentials.

---

### **STEP 4: Generate Prisma Client**

This creates the database client code:

```bash
npm run prisma:generate
```

**Expected output:** Should complete without errors.

---

### **STEP 5: Run Database Migrations**

This creates all tables in your database (including `admin_users` table):

```bash
npm run prisma:migrate
```

**What happens:**
- Creates all database tables
- Creates the `admin_users` table where your login will be stored
- You may be prompted to name the migration (just press Enter for default)

**Expected output:** Should show "Migration applied successfully"

---

### **STEP 6: Create Your Admin User**

You have **2 options**:

#### **Option A: Simple Script (Easiest - Recommended)**

1. **Open the file**: `backend/scripts/create-admin-simple.ts`

2. **Edit lines 8-10** with your credentials:
   ```typescript
   const email = 'your-email@example.com';  // ← Your email
   const password = 'YourSecurePassword123';  // ← Your password (min 6 chars)
   const name = 'Your Name';  // ← Your name
   ```

3. **Save the file**

4. **Run the script**:
   ```bash
   npm run create-admin-simple
   ```

5. **You should see:**
   ```
   ✅ Admin user created successfully!
      Email: your-email@example.com
      Name: Your Name
      ID: 1
   ```

#### **Option B: Interactive Script**

Run:
```bash
npm run create-admin
```

Then follow the prompts:
- Enter your email
- Enter your password
- Enter your name (optional)

---

### **STEP 7: Verify Admin User Created**

**Method 1: Using Prisma Studio (Visual)**
```bash
npm run prisma:studio
```
- Browser will open automatically
- Click on `AdminUser` table
- You should see your admin user

**Method 2: Try Logging In**
1. Start your backend: `npm run dev`
2. Start your frontend: `npm run dev` (from project root)
3. Go to: `http://localhost:5173/admin/login`
4. Enter your email and password
5. You should be logged in!

---

## ✅ Quick Checklist

Before creating admin user, make sure:

- [ ] PostgreSQL database is running
- [ ] `DATABASE_URL` is set in `backend/.env`
- [ ] Dependencies installed (`npm install`)
- [ ] Prisma Client generated (`npm run prisma:generate`)
- [ ] Migrations run (`npm run prisma:migrate`)

---

## 🐛 Troubleshooting

### Error: "Cannot connect to database"

**Solution:**
1. Check your `DATABASE_URL` in `backend/.env`
2. Make sure PostgreSQL is running
3. Test connection: Try connecting with pgAdmin or psql

### Error: "Table 'admin_users' does not exist"

**Solution:**
```bash
npm run prisma:migrate
```

### Error: "Module '@prisma/client' not found"

**Solution:**
```bash
npm install
npm run prisma:generate
```

### Error: "Invalid email address" or "Password too short"

**Solution:**
- Email must contain `@`
- Password must be at least 6 characters

---

## 📝 Example Credentials

Here's an example of what you might use:

```typescript
const email = 'admin@engineersesports.com';
const password = 'SecureAdmin123!';
const name = 'Admin User';
```

**⚠️ Security Note:** Use a strong password in production!

---

## 🎉 Success!

Once you see the success message, your admin user is saved in the database. You can now:

1. Login at `/admin/login`
2. Access the admin dashboard
3. Manage tournaments, registrations, and payments

---

## 📞 Need Help?

If you encounter any issues:
1. Check the error message carefully
2. Verify your database connection
3. Make sure all steps above are completed
4. Check the troubleshooting section

