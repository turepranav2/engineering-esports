# Project Setup Instructions

## ✅ Changes Made

1. **Removed demo credentials** from AdminLogin page
2. **Created admin user creation script** at `backend/scripts/create-admin.ts`
3. **Updated package.json** with `create-admin` script

## 🚀 How to Run the Project

### Step 1: Install Dependencies

**Backend:**
```bash
cd backend
npm install
```

**Frontend:**
```bash
# From project root
npm install
```

### Step 2: Set Up Database

1. Make sure your PostgreSQL database is running
2. Verify your `.env` file in the `backend` directory has:
   - `DATABASE_URL` - Your PostgreSQL connection string
   - `JWT_SECRET` - A strong random secret (min 32 characters)
   - Other required environment variables

3. Run Prisma migrations:
   ```bash
   cd backend
   npm run prisma:generate
   npm run prisma:migrate
   ```

### Step 3: Create Your First Admin User

**Option A: Using the Create Admin Script (Recommended)**

```bash
cd backend
npm run create-admin
```

Follow the prompts:
- Enter your email address
- Enter your password (must be at least 6 characters)
- Enter your name (optional)

**Option B: Using Prisma Seed**

The seed file creates a default admin. You can modify `backend/prisma/seed.ts` to change the credentials, then run:

```bash
cd backend
npm run prisma:seed
```

**Note:** The seed creates:
- Email: `admin@esports.com`
- Password: `admin123`

**⚠️ Change these in production!**

### Step 4: Start the Backend Server

```bash
cd backend
npm run dev
```

The backend will start on `http://localhost:3000`

### Step 5: Start the Frontend Server

Open a new terminal:

```bash
# From project root
npm run dev
```

The frontend will start on `http://localhost:5173` (or the port shown in terminal)

### Step 6: Access the Admin Dashboard

1. Open your browser and go to: `http://localhost:5173/admin/login`
2. Enter the email and password you created
3. You'll be redirected to the admin dashboard

## 📝 Creating Additional Admin Users

You can create more admin users anytime using:

```bash
cd backend
npm run create-admin
```

## 🔐 Security Notes

- **Never commit passwords or credentials to version control**
- Use strong passwords (at least 12 characters)
- Change default passwords immediately
- In production, use environment variables for sensitive data
- The JWT token is stored in browser localStorage

## 🐛 Troubleshooting

### "Invalid credentials" error
- Make sure the admin user exists in the database
- Verify you're using the correct email and password
- Check that your database connection is working

### "Authentication required" error
- Make sure you're logged in
- Clear browser localStorage and try logging in again
- Verify your backend JWT_SECRET is set correctly

### Database connection issues
- Verify your `.env` file has the correct `DATABASE_URL`
- Make sure your database server is running
- Check that Prisma migrations have been run

### Port already in use
- Change the `PORT` in your `.env` file
- Or kill the process using the port

## 📚 Additional Resources

- See `ADMIN_SETUP.md` for detailed admin setup instructions
- See `backend/README.md` for backend API documentation
- See `BACKEND_GUIDE.md` for comprehensive backend guide

