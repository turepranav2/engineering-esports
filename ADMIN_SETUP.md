# Admin User Setup Guide

## Creating an Admin User

After setting up your database and running migrations, you need to create an admin user to access the admin dashboard.

### Method 1: Using the Create Admin Script (Recommended)

1. Navigate to the backend directory:
   ```bash
   cd backend
   ```

2. Run the create-admin script:
   ```bash
   npm run create-admin
   ```

3. Follow the prompts:
   - Enter your email address
   - Enter your password (must be at least 6 characters)
   - Enter your name (optional)

4. The script will create the admin user in your database.

### Method 2: Using Prisma Seed (Alternative)

If you want to use the seed file, you can modify `backend/prisma/seed.ts` and run:

```bash
cd backend
npm run prisma:seed
```

**Note:** The seed file currently creates a default admin with:
- Email: `admin@esports.com`
- Password: `admin123`

**Important:** Change these credentials in production!

### Method 3: Using Prisma Studio (GUI)

1. Open Prisma Studio:
   ```bash
   cd backend
   npm run prisma:studio
   ```

2. Navigate to the `AdminUser` table
3. Click "Add record"
4. Fill in:
   - `email`: Your email address
   - `passwordHash`: You need to hash the password first using bcrypt
   - `name`: Your name (optional)

**Note:** For password hashing, you can use Node.js:
```javascript
const bcrypt = require('bcryptjs');
const hash = await bcrypt.hash('your-password', 10);
console.log(hash);
```

### Method 4: Direct Database Query

If you have direct database access, you can insert directly:

```sql
-- First, hash your password using bcrypt (you can use an online tool or Node.js)
-- Then insert:
INSERT INTO admin_users (email, password_hash, name, created_at)
VALUES ('your-email@example.com', 'hashed-password-here', 'Your Name', NOW());
```

## Logging In

1. Start your backend server:
   ```bash
   cd backend
   npm run dev
   ```

2. Start your frontend server:
   ```bash
   npm run dev
   ```

3. Navigate to `http://localhost:5173/admin/login` (or your frontend URL)

4. Enter the email and password you created

5. You'll be redirected to the admin dashboard upon successful login

## Security Notes

- **Never commit passwords or credentials to version control**
- Use strong passwords (at least 12 characters, mix of letters, numbers, symbols)
- Change default passwords immediately
- In production, use environment variables for sensitive data
- Consider implementing password reset functionality
- Use HTTPS in production

## Troubleshooting

### "Invalid credentials" error
- Make sure the admin user exists in the database
- Verify the password is correctly hashed
- Check that your database connection is working

### "Authentication required" error
- Make sure you're logged in
- Check that the JWT token is being stored in localStorage
- Verify your backend JWT_SECRET is set correctly

### Database connection issues
- Verify your `.env` file has the correct `DATABASE_URL`
- Make sure your database server is running
- Check that Prisma migrations have been run: `npm run prisma:migrate`

