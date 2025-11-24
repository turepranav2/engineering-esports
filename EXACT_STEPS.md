# Exact Steps to Save Admin Login in Database

## 🎯 What We're Doing

We're going to:
1. Set up the database tables
2. Create an admin user account
3. Save it in your PostgreSQL database

---

## 📝 Exact Commands to Run

### **Open PowerShell or Command Prompt**

Then run these commands **one by one**:

### **1. Go to Backend Folder**
```powershell
cd "C:\Users\PC\New folder\engineering-esports\backend"
```

### **2. Install Packages (if needed)**
```powershell
npm install
```

### **3. Generate Prisma Client**s
```powershell
npm run prisma:generate
```

### **4. Create Database Tables**
```powershell
npm run prisma:migrate
```
*(Press Enter if asked for migration name)*

### **5. Edit Admin Script**

**Open this file in your editor:**
```
backend\scripts\create-admin-simple.ts
```

**Change these 3 lines (around line 8-10):**
```typescript
const email = 'admin@example.com';        // ← PUT YOUR EMAIL HERE
const password = 'your-password-here';     // ← PUT YOUR PASSWORD HERE (min 6 chars)
const name = 'Admin User';                 // ← PUT YOUR NAME HERE
```

**Example:**
```typescript
const email = 'john@engineersesports.com';
const password = 'MySecurePass123';
const name = 'John Doe';
```

**Save the file!**

### **6. Create Admin User**
```powershell
npm run create-admin-simple
```

### **7. Done! ✅**

You should see:
```
✅ Admin user created successfully!
   Email: your-email@example.com
   Name: Your Name
   ID: 1
```

---

## 🧪 Test Your Login

### **Start Backend:**
```powershell
npm run dev
```

### **Start Frontend (in new terminal):**
```powershell
cd "C:\Users\PC\New folder\engineering-esports"
npm run dev
```

### **Login:**
1. Open browser: `http://localhost:5173/admin/login`
2. Enter your email and password
3. Click Login

---

## ⚠️ Common Issues

### **"Cannot connect to database"**
- Check `backend/.env` file has correct `DATABASE_URL`
- Make sure PostgreSQL is running

### **"Table does not exist"**
- Run: `npm run prisma:migrate`

### **"Module not found"**
- Run: `npm install`

---

## 📋 Quick Reference

| Step | Command |
|------|---------|
| Install | `npm install` |
| Generate Prisma | `npm run prisma:generate` |
| Create Tables | `npm run prisma:migrate` |
| Create Admin | `npm run create-admin-simple` |
| Start Backend | `npm run dev` |
| Start Frontend | `npm run dev` (from root) |

---

## ✅ Success Checklist

- [ ] Dependencies installed
- [ ] Prisma Client generated
- [ ] Database migrations run
- [ ] Admin script edited with your credentials
- [ ] Admin user created successfully
- [ ] Can login at `/admin/login`

---

**That's it! Your admin login is now saved in your database! 🎉**

