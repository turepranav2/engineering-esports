# Setting Up on a New PC (Tables Already Exist)

## ✅ What You DON'T Need to Do

- ❌ **DO NOT run `prisma:migrate`** - Tables already exist in your database
- ❌ **DO NOT create tables again** - This could cause errors

## ✅ What You DO Need to Do

Since you're on a new PC, you only need to:

1. **Generate Prisma Client** (for this machine)
2. **Create your admin user** (using the script)

---

## 📝 Exact Steps

### **Step 1: Navigate to Backend**
```powershell
cd "C:\Users\PC\New folder\engineering-esports\backend"
```

### **Step 2: Install Dependencies (if not done)**
```powershell
npm install
```

### **Step 3: Generate Prisma Client Only**
```powershell
npm run prisma:generate
```

**This generates the Prisma Client code on your new PC. It does NOT touch your database.**

### **Step 4: Create Admin User**
```powershell
npm run create-admin-simple
```

**You've already edited the script with your credentials, so this will create your admin user!**

---

## ✅ That's It!

You should see:
```
✅ Admin user created successfully!
   Email: turepranav2@gmail.com
   Name: turepranav2
   ID: 1
```

---

## ⚠️ Important Notes

- **Don't run `prisma:migrate`** - Your tables already exist
- **Only run `prisma:generate`** - This just generates code, doesn't touch database
- **Your database connection** - Make sure `DATABASE_URL` in `.env` is correct

---

## 🧪 Test It

After creating admin user:

1. **Start backend:**
   ```powershell
   npm run dev
   ```

2. **Start frontend** (new terminal):
   ```powershell
   cd "C:\Users\PC\New folder\engineering-esports"
   npm run dev
   ```

3. **Login at:** `http://localhost:5173/admin/login`
   - Email: `turepranav2@gmail.com`
   - Password: `2272004@Pat`

---

## 🐛 If You Get Errors

### "Cannot connect to database"
- Check `DATABASE_URL` in `backend/.env`
- Make sure you can connect to your database from this PC

### "Module not found"
- Run: `npm install`

### "Prisma Client not generated"
- Run: `npm run prisma:generate`

