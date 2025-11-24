# Registration Flow Setup Guide

## 🚀 Quick Setup Steps

### 1. Install Nodemailer

```bash
cd backend
npm install nodemailer @types/nodemailer
```

### 2. Run Database Migration

```bash
cd backend
npm run prisma:migrate
# When prompted, enter: "add_player_details_and_whatsapp_link"
npm run prisma:generate
```

### 3. Configure Email (Gmail Example)

Add to `backend/.env`:

```env
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your-email@gmail.com
SMTP_PASS=your-16-char-app-password
```

**Get Gmail App Password:**
1. Go to: https://myaccount.google.com/apppasswords
2. Select "Mail" → "Other (Custom name)"
3. Enter "Engineers Esports"
4. Copy the 16-character password
5. Use as `SMTP_PASS`

### 4. Restart Backend

```bash
cd backend
npm run dev
```

---

## ✅ What's New

### Registration Form:
- Team leader details (name, email, phone)
- 4 players with full details (name, IGN, UID each)
- Optional substitute
- Scrollable form with sectioned layout

### Payment Flow:
- Registration created before payment
- Cashfree integration
- Automatic payment verification
- Success message with thank you

### Email Service:
- Professional HTML email
- All registration details
- Tournament information
- Rules and regulations
- WhatsApp group link

### Admin Panel:
- WhatsApp link field in event form
- Link saved with tournament
- Link included in confirmation email

---

## 🧪 Test the Flow

1. **Add Event with WhatsApp Link:**
   - Go to `/admin/events`
   - Create tournament
   - Add WhatsApp group link
   - Save

2. **Register as User:**
   - Go to `/events`
   - Click tournament
   - Fill complete registration form
   - Submit → Payment opens
   - Complete payment
   - See success message
   - Check email inbox

3. **Verify:**
   - Registration saved in database
   - Payment status: Paid
   - Email received with all details
   - WhatsApp link in email

---

## 📝 Form Fields

**Required (19 fields):**
- Team Name
- Team Leader Name
- Team Leader Mobile
- Team Leader Email
- Player 1: Name, IGN, UID
- Player 2: Name, IGN, UID
- Player 3: Name, IGN, UID
- Player 4: Name, IGN, UID

**Optional (3 fields):**
- Substitute: Name, IGN, UID

---

## 🎯 Success Flow

1. Form submitted → Registration created (Pending)
2. Payment gateway opens
3. Payment completed → Redirected back
4. Payment verified → Status updated (Paid)
5. Email sent automatically
6. Success message shown

---

## ⚠️ Important

- **Migration Required:** Must run Prisma migration before use
- **Email Setup:** Configure SMTP or emails won't send
- **WhatsApp Link:** Optional but recommended for team communication

---

## ✅ Ready to Use!

Your complete registration and payment flow is now implemented! 🎉

