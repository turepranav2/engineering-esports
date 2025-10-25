// Add these routes to your index.js file

const QRCode = require('qrcode');
const crypto = require('crypto');

// In-memory storage for payment sessions (use Redis in production)
const paymentSessions = new Map();

// Payment API endpoints

// Create payment order
app.post('/api/payment/create', async (req, res) => {
  try {
    const { orderId, amount, teamName } = req.body;
    
    // Generate payment ID
    const paymentId = `PAY${Date.now()}${Math.random().toString(36).substr(2, 9)}`;
    
    // UPI details (replace with your actual UPI ID)
    const upiId = 'eesports@paytm'; // Replace with your UPI ID
    const upiLink = `upi://pay?pa=${upiId}&pn=EESports&am=${amount}&cu=INR&tn=Registration ${orderId}`;
    
    // Generate QR code
    const qrCode = await QRCode.toDataURL(upiLink);
    
    // Store payment session
    paymentSessions.set(paymentId, {
      orderId,
      amount,
      teamName,
      status: 'pending',
      createdAt: new Date(),
      upiId,
      upiLink
    });
    
    res.json({
      success: true,
      paymentId,
      qrCode,
      upiId,
      upiLink
    });
  } catch (error) {
    console.error('Payment creation error:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});

// Check payment status
app.get('/api/payment/status/:paymentId', (req, res) => {
  const { paymentId } = req.params;
  const session = paymentSessions.get(paymentId);
  
  if (!session) {
    return res.status(404).json({ success: false, error: 'Payment not found' });
  }
  
  res.json({
    success: true,
    status: session.status,
    orderId: session.orderId,
    amount: session.amount
  });
});

// Verify payment (manual verification endpoint)
app.post('/api/payment/verify', async (req, res) => {
  try {
    const { paymentId, orderId } = req.body;
    
    const session = paymentSessions.get(paymentId);
    
    if (!session) {
      return res.status(404).json({ success: false, error: 'Payment session not found' });
    }
    
    // In production, verify with payment gateway API
    // For now, we'll check if payment exists in database
    db.query(
      'SELECT * FROM payments WHERE payment_id = ? AND order_id = ?',
      [paymentId, orderId],
      (err, results) => {
        if (err) {
          return res.status(500).json({ success: false, error: err.message });
        }
        
        if (results.length > 0 && results[0].status === 'success') {
          session.status = 'success';
          paymentSessions.set(paymentId, session);
          return res.json({ success: true, status: 'success' });
        }
        
        // If not found, mark as pending for manual verification
        res.json({ success: false, status: 'pending', message: 'Payment verification pending' });
      }
    );
  } catch (error) {
    console.error('Payment verification error:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});

// Webhook endpoint for payment gateway (implement based on your payment provider)
app.post('/api/payment/webhook', (req, res) => {
  try {
    // Verify webhook signature (implement based on your payment provider)
    const signature = req.headers['x-webhook-signature'];
    
    // Verify signature here
    // const isValid = verifySignature(req.body, signature);
    // if (!isValid) return res.status(401).json({ error: 'Invalid signature' });
    
    const { paymentId, status, orderId, transactionId } = req.body;
    
    // Update payment status in database
    db.query(
      'INSERT INTO payments (payment_id, order_id, transaction_id, status, amount, created_at) VALUES (?, ?, ?, ?, ?, NOW()) ON DUPLICATE KEY UPDATE status = ?, transaction_id = ?',
      [paymentId, orderId, transactionId, status, 0, status, transactionId],
      (err) => {
        if (err) {
          console.error('Webhook processing error:', err);
          return res.status(500).json({ error: err.message });
        }
        
        // Update session status
        const session = paymentSessions.get(paymentId);
        if (session) {
          session.status = status;
          paymentSessions.set(paymentId, session);
        }
        
        // Update registration payment status
        db.query(
          'UPDATE registrations SET payment_status = ? WHERE order_id = ?',
          [status === 'success' ? 'Paid' : 'Failed', orderId],
          (err) => {
            if (err) console.error('Registration update error:', err);
          }
        );
        
        res.json({ success: true });
      }
    );
  } catch (error) {
    console.error('Webhook error:', error);
    res.status(500).json({ error: error.message });
  }
});

// Update registration endpoint to include payment details
app.post('/registrations', (req, res) => {
  const { 
    tournament_id, team_name, captain_name, 
    player1, player2, player3, player4, player5, 
    contact_number, email, amount, payment_status, 
    payment_id, order_id 
  } = req.body;
  
  const sql = `INSERT INTO registrations 
    (tournament_id, team_name, captain_name, player1, player2, player3, player4, player5, 
     contact_number, email, amount, payment_status, payment_id, order_id, created_at) 
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, NOW())`;
  
  const values = [
    tournament_id, team_name, captain_name, 
    player1, player2, player3, player4, player5, 
    contact_number, email, amount, payment_status, 
    payment_id, order_id
  ];
  
  db.query(sql, values, (err, result) => {
    if (err) return res.status(500).json({ error: err.message });
    
    // Record payment
    db.query(
      'INSERT INTO payments (payment_id, order_id, registration_id, amount, status, created_at) VALUES (?, ?, ?, ?, ?, NOW())',
      [payment_id, order_id, result.insertId, amount, payment_status === 'Paid' ? 'success' : 'pending'],
      (err) => {
        if (err) console.error('Payment record error:', err);
      }
    );
    
    res.json({ message: 'Registration added', id: result.insertId });
  });
});

// Update registration payment status
app.put('/registrations/:id/payment', (req, res) => {
  const { id } = req.params;
  const { payment_status } = req.body;
  
  db.query(
    'UPDATE registrations SET payment_status = ? WHERE id = ?',
    [payment_status, id],
    (err) => {
      if (err) return res.status(500).json({ error: err.message });
      res.json({ message: 'Payment status updated' });
    }
  );
});

// Export payments data
app.get('/api/payments/export', (req, res) => {
  const { format = 'csv' } = req.query;
  
  db.query(`
    SELECT 
      r.id, r.team_name, r.captain_name, r.contact_number, r.email,
      t.name as tournament_name, r.amount, r.payment_status, r.payment_id,
      r.order_id, r.created_at
    FROM registrations r
    LEFT JOIN tournaments t ON r.tournament_id = t.id
    ORDER BY r.created_at DESC
  `, (err, results) => {
    if (err) return res.status(500).json({ error: err.message });
    
    if (format === 'csv') {
      // Generate CSV
      const headers = 'ID,Team Name,Captain,Contact,Email,Tournament,Amount,Payment Status,Payment ID,Order ID,Date\n';
      const rows = results.map(r => 
        `${r.id},"${r.team_name}","${r.captain_name}","${r.contact_number}","${r.email}","${r.tournament_name}",${r.amount},"${r.payment_status}","${r.payment_id}","${r.order_id}","${r.created_at}"`
      ).join('\n');
      
      res.setHeader('Content-Type', 'text/csv');
      res.setHeader('Content-Disposition', 'attachment; filename=payments.csv');
      res.send(headers + rows);
    } else {
      res.json(results);
    }
  });
});

// Retry failed payment
app.post('/api/payment/retry/:registrationId', async (req, res) => {
  try {
    const { registrationId } = req.params;
    
    // Get registration details
    db.query(
      'SELECT * FROM registrations WHERE id = ?',
      [registrationId],
      async (err, results) => {
        if (err) return res.status(500).json({ error: err.message });
        if (results.length === 0) return res.status(404).json({ error: 'Registration not found' });
        
        const registration = results[0];
        
        // Generate new payment order
        const newOrderId = `ORD${Date.now()}`;
        const paymentId = `PAY${Date.now()}${Math.random().toString(36).substr(2, 9)}`;
        const upiId = 'eesports@paytm';
        const upiLink = `upi://pay?pa=${upiId}&pn=EESports&am=${registration.amount}&cu=INR&tn=Registration ${newOrderId}`;
        const qrCode = await QRCode.toDataURL(upiLink);
        
        // Store payment session
        paymentSessions.set(paymentId, {
          orderId: newOrderId,
          amount: registration.amount,
          teamName: registration.team_name,
          status: 'pending',
          createdAt: new Date(),
          upiId,
          upiLink
        });
        
        // Update registration with new order
        db.query(
          'UPDATE registrations SET order_id = ?, payment_id = ? WHERE id = ?',
          [newOrderId, paymentId, registrationId],
          (err) => {
            if (err) return res.status(500).json({ error: err.message });
            
            res.json({
              success: true,
              paymentId,
              orderId: newOrderId,
              qrCode,
              upiId,
              upiLink
            });
          }
        );
      }
    );
  } catch (error) {
    console.error('Payment retry error:', error);
    res.status(500).json({ error: error.message });
  }
});
