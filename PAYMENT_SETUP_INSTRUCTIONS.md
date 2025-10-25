# Payment Gateway Setup Instructions

## Overview
This payment system supports UPI payments including PhonePe, Google Pay, Paytm, and any UPI-enabled app with QR code generation.

## Backend Setup

### 1. Install Required Dependencies
```bash
npm install qrcode
```

### 2. Update MySQL Database

Run the SQL commands in `database-schema.sql` to add payment tracking tables:

```bash
mysql -u root -p eesports_db < database-schema.sql
```

### 3. Add Payment Routes to Backend

Copy all routes from `backend-payment-routes.js` and add them to your `index.js` file.

**IMPORTANT:** Update the UPI ID in the payment routes:
```javascript
const upiId = 'your-upi-id@provider'; // Replace with your actual UPI ID
```

### 4. Configure UPI Payment Receiver

Update your UPI ID in the following locations in `index.js`:
- `/api/payment/create` endpoint
- `/api/payment/retry/:registrationId` endpoint

Example UPI IDs:
- `youremail@paytm`
- `9876543210@ybl` (PhonePe)
- `youremail@oksbi` (Google Pay)

## Frontend Setup

All frontend files are already created:
- ✅ `src/components/PaymentGateway.tsx` - Payment UI component
- ✅ `src/pages/TournamentDetail.tsx` - Updated with payment flow
- ✅ `src/pages/AdminPaymentTracking.tsx` - Payment management dashboard

## Payment Flow

### User Registration Flow:
1. User fills registration form
2. Clicks "Register Now" button
3. Payment Gateway modal appears with:
   - UPI QR Code for scanning
   - Quick pay buttons (PhonePe, Google Pay, Paytm, Other UPI)
   - Manual UPI ID for copy-paste
   - 10-minute payment timer
4. User completes payment via their preferred UPI app
5. System polls for payment verification (every 3 seconds)
6. On success, registration is saved to database
7. User redirected to events page with success message

### Admin Management:
1. View all registrations with payment status
2. Filter by status (Paid/Pending/Failed)
3. Search by team name, captain, email, or order ID
4. Export payment data to CSV
5. Retry failed payments (generates new payment link)
6. Manually mark pending payments as paid
7. View revenue statistics

## Payment Verification

### Automatic Verification:
- Frontend polls `/api/payment/status/:paymentId` every 3 seconds
- Payment status updates automatically when webhook is received

### Manual Verification:
- User can click "I Have Paid" button
- Admin can manually mark payments as paid
- Use this for offline/cash payments

## Webhook Integration

For automatic payment verification with a real payment gateway:

1. **Register webhook URL:** `https://yourdomain.com/api/payment/webhook`

2. **Implement signature verification** in the webhook endpoint based on your payment provider:

```javascript
// Example for Razorpay
const crypto = require('crypto');
const expectedSignature = crypto
  .createHmac('sha256', 'your_webhook_secret')
  .update(JSON.stringify(req.body))
  .digest('hex');
  
if (signature !== expectedSignature) {
  return res.status(401).json({ error: 'Invalid signature' });
}
```

3. **Test webhook locally** using tools like ngrok:
```bash
ngrok http 3000
# Use the ngrok URL in your payment gateway webhook settings
```

## Testing Payment Flow

### Test Mode:
1. Start backend: `node index.js`
2. Start frontend: `npm run dev`
3. Navigate to any tournament
4. Fill registration form
5. Test payment gateway UI
6. For testing, use "I Have Paid" button to simulate payment

### Production:
- Replace test UPI ID with your actual business UPI ID
- Implement proper webhook signature verification
- Add payment gateway integration (Razorpay, PhonePe Business, etc.)
- Enable HTTPS for webhook endpoints
- Set up proper error logging and monitoring

## Security Considerations

1. **Webhook Security:**
   - Always verify webhook signatures
   - Use HTTPS for all payment endpoints
   - Implement rate limiting

2. **Payment Data:**
   - Never store sensitive payment details (card numbers, UPI PINs)
   - Store only payment IDs and transaction references
   - Implement proper access controls for admin panel

3. **Database:**
   - Use prepared statements (already implemented)
   - Regular backups of payment records
   - Encrypt sensitive customer data

## Export Features

### CSV Export:
- Navigate to Admin > Payment Tracking
- Click "Export CSV" button
- Downloads file with format: `payments-YYYY-MM-DD.csv`
- Includes: Team name, Captain, Contact, Email, Tournament, Amount, Status, Payment ID, Order ID, Date

### Excel Export:
To add Excel export:
1. Install: `npm install exceljs`
2. Add export route to backend (similar to CSV)
3. Add Excel button in AdminPaymentTracking.tsx

## Support & Troubleshooting

### Payment Not Detected:
1. Check if webhook is properly configured
2. Verify payment gateway is in production mode
3. Check backend logs for errors
4. Use manual verification ("I Have Paid" button)

### QR Code Not Generating:
1. Verify qrcode package is installed
2. Check UPI ID format
3. Review backend console for errors

### Database Errors:
1. Verify all migrations are run
2. Check database permissions
3. Ensure columns exist in registrations table

## Next Steps

1. ✅ Copy payment routes to index.js
2. ✅ Update UPI ID with your actual ID
3. ✅ Run database migrations
4. ✅ Test payment flow
5. ⬜ Integrate with payment gateway (Razorpay/PhonePe Business)
6. ⬜ Set up webhook endpoint
7. ⬜ Deploy to production
8. ⬜ Configure HTTPS
9. ⬜ Monitor payments

## Contact & Support

For payment integration support:
- Razorpay: https://razorpay.com/docs
- PhonePe: https://developer.phonepe.com
- PayTM: https://business.paytm.com/docs

---

**Note:** This system is designed for UPI payments popular in India. For international payments, consider integrating Stripe or PayPal.
