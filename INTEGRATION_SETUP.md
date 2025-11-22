# Engineers Esports - Integration Setup Guide

## 🚀 Current Status

✅ **Backend Server**: http://localhost:3000  
✅ **Frontend Server**: http://localhost:8080  
✅ **Code Integrations**: Cloudinary, Cashfree, NeonDB  

⏳ **Pending**: Add credentials to `.env` files

---

## 📋 Step-by-Step Configuration

### 1️⃣ **Cloudinary Setup** (Image Upload)

**Get Your Credentials:**
1. Go to https://cloudinary.com/
2. Sign up (free tier available)
3. Go to Dashboard → Settings → API Keys
4. Copy: `Cloud Name`, `API Key`, `API Secret`

**Update `backend/.env`:**
```env
CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_api_key
CLOUDINARY_API_SECRET=your_api_secret
```

---

### 2️⃣ **Cashfree Payment Gateway** (Payments)

**Get Your Credentials:**
1. Go to https://cashfree.com/
2. Sign up for merchant account
3. Go to Merchant Dashboard → Settings → API Keys
4. Copy: `Client ID`, `Client Secret`
5. Use `TEST` mode for development

**Update `backend/.env`:**
```env
CASHFREE_CLIENT_ID=your_cashfree_client_id
CASHFREE_CLIENT_SECRET=your_cashfree_client_secret
CASHFREE_MODE=TEST
```

---

### 3️⃣ **NeonDB Setup** (Database)

**Create Free NeonDB Instance:**
1. Go to https://neon.tech/
2. Sign up with GitHub/email
3. Create new project → Get Connection String
4. Connection format: `postgresql://user:password@host/dbname?sslmode=require`

**Update `backend/.env`:**
```env
DATABASE_URL=postgresql://neondb_user:password@ep-XXXX.us-east-1.neon.tech/eresports_db?sslmode=require
```

---

## ⚙️ **Backend Setup**

### Files Modified:
- ✅ `backend/.env` - Added environment variables
- ✅ `backend/package.json` - Added cloudinary, axios, multer-storage-cloudinary
- ✅ `backend/src/config/env.ts` - Added Cloudinary & Cashfree config
- ✅ `backend/src/middleware/cloudinary.middleware.ts` - NEW: Cloudinary upload handler
- ✅ `backend/src/services/cashfree.service.ts` - NEW: Cashfree payment service
- ✅ `backend/src/controllers/payment.controller.ts` - Updated for Cashfree
- ✅ `backend/src/controllers/upload.controller.ts` - Updated for Cloudinary URLs
- ✅ `backend/src/routes/upload.routes.ts` - Uses Cloudinary middleware

### Prisma & Database:
Current schema is compatible with PostgreSQL/NeonDB. Run migrations when ready:

```bash
cd backend
npx prisma migrate dev
npx prisma generate
```

---

## 🎨 **Frontend Setup**

### Files Modified:
- ✅ `.env` - Added `VITE_API_URL=http://localhost:3000`
- ✅ `src/lib/api.ts` - Centralized API helper
- ✅ `src/components/PaymentGateway.tsx` - Converted to Cashfree SDK integration
- ✅ `src/pages/TournamentDetail.tsx` - Uses API_BASE
- ✅ `src/pages/AdminEventManagement.tsx` - Uses API_BASE + Cloudinary URLs
- ✅ `src/pages/AdminPaymentTracking.tsx` - Uses API_BASE

### Image Handling:
- Poster images now upload to **Cloudinary** instead of local storage
- URLs are returned as secure Cloudinary links
- Frontend automatically displays from Cloudinary CDN

---

## ✅ **Verification Steps**

### 1. Test Backend Health
```bash
curl http://localhost:3000/health
```
Expected response:
```json
{
  "success": true,
  "data": { "status": "ok" },
  "message": "Server is healthy"
}
```

### 2. Test File Upload (after adding Cloudinary credentials)
- Go to http://localhost:8080/admin
- Try uploading tournament poster
- Check if image appears (should be from Cloudinary URL)

### 3. Test Payment Flow (after adding Cashfree credentials)
- Register for tournament
- Click "Pay Now"
- Should redirect to Cashfree payment page
- Test with Cashfree test cards

---

## 📝 **Payment Flow**

1. **User Registration** → Creates registration record
2. **Payment Initiation** → Frontend calls `POST /api/payment/create`
3. **Cashfree Order** → Backend creates order in Cashfree
4. **User Payment** → User completes payment on Cashfree
5. **Verification** → Frontend calls `POST /api/payment/verify`
6. **Update Status** → Payment status updated in database
7. **Registration Confirmed** → Team registered successfully

---

## 📸 **Upload Flow**

1. **User Selects Image** → Tournament poster upload
2. **Frontend Sends** → Multipart form data to `/upload`
3. **Cloudinary Middleware** → Handles file upload
4. **Cloudinary Returns** → Secure CDN URL (`https://res.cloudinary.com/...`)
5. **Backend Stores** → Cloudinary URL in database
6. **Frontend Displays** → Direct image load from Cloudinary

---

## 🔄 **How to Restart After Config Changes**

```bash
# Terminal 1 - Backend
cd backend
npm run dev

# Terminal 2 - Frontend  
npm run dev
```

Both servers will auto-reload on file changes!

---

## 📚 **API Endpoints Reference**

### Tournaments
- `GET /tournaments` - List all
- `POST /tournaments` - Create
- `PUT /tournaments/:id` - Update
- `DELETE /tournaments/:id` - Delete

### Registrations
- `GET /registrations` - List all
- `POST /registrations` - Create registration
- `PUT /registrations/:id` - Update

### Payments
- `POST /api/payment/create` - Create Cashfree order
- `POST /api/payment/verify` - Verify payment
- `GET /api/payment/status/:orderId` - Check status
- `GET /api/payments/export` - Export CSV

### Upload
- `POST /upload` - Upload to Cloudinary

---

## ⚠️ **Important Notes**

1. **Database**: NeonDB is free but you need to add connection URL
2. **Cloudinary**: Free tier allows 25GB bandwidth/month
3. **Cashfree**: TEST mode for development, PROD for live
4. **Images**: All uploaded to Cloudinary, not stored locally
5. **Credentials**: Never commit `.env` files with real credentials

---

## 🆘 **Troubleshooting**

### "Cloudinary not configured"
→ Add CLOUDINARY_* to backend/.env and restart backend

### "Payment gateway error"
→ Check CASHFREE credentials, ensure CASHFREE_MODE=TEST for testing

### "Database connection failed"
→ Verify NeonDB URL in DATABASE_URL, ensure sslmode=require

### "Image upload fails"
→ Check Cloudinary credentials, file size < 10MB

---

## 📞 **Quick Help**

| Issue | Solution |
|-------|----------|
| Pages not loading | Check frontend on http://localhost:8080 |
| API calls failing | Check backend on http://localhost:3000/health |
| Images not showing | Verify Cloudinary credentials |
| Payment gateway not loading | Check Cashfree credentials & CASHFREE_MODE |
| Database errors | Check DATABASE_URL and NeonDB is running |

---

**Setup completed! Add your credentials and you're ready to go! 🎉**
