import { Request, Response, NextFunction } from 'express';
import { CashfreePaymentService } from '../services/cashfree.service';
import { EmailService } from '../services/email.service';
import { AppError, ApiResponse } from '../middleware/error.middleware';
import { createPaymentSchema, verifyPaymentSchema } from '../utils/validators';
import { prisma } from '../config/database';
import { env } from '../config/env';

const cashfreeService = new CashfreePaymentService();
const emailService = new EmailService();

export const createPayment = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const validatedData = createPaymentSchema.parse(req.body);

    // Check if registration already exists (shouldn't exist yet, but check anyway)
    const existingRegistration = await prisma.registration.findFirst({
      where: {
        orderId: validatedData.orderId,
      },
    });

    // Get tournament ID from request body if available, or use a placeholder
    // Registration will be created after payment succeeds
    const tournamentId = (req.body as any).tournamentId || 0;

    // Helper function to ensure HTTPS URL for Cashfree (required even in sandbox)
    const ensureHttpsUrl = (url: string): string => {
      // Cashfree requires HTTPS even for localhost in sandbox mode
      // For localhost development, you need to:
      // 1. Use ngrok or similar service to get HTTPS URL
      // 2. Or set FRONTEND_URL to your ngrok URL in .env
      // 3. Or use a placeholder URL (won't work for redirects)
      
      // Check if it's localhost
      if (url.includes('localhost') || url.includes('127.0.0.1')) {
        // Check if there's a ngrok URL or HTTPS URL in environment
        const ngrokUrl = process.env.NGROK_URL || process.env.FRONTEND_HTTPS_URL;
        if (ngrokUrl) {
          // Use ngrok URL for localhost
          return `${ngrokUrl}/tournament/${tournamentId}?order_id=${validatedData.orderId}&payment_status=SUCCESS`;
        }
        // For localhost without ngrok, convert to https (requires SSL setup)
        // This will fail if SSL is not configured, but it's the only way
        return url.replace('http://', 'https://');
      }
      // For non-localhost, ensure https
      return url.replace('http://', 'https://');
    };

    // Get frontend URL and ensure it's HTTPS for Cashfree
    const frontendUrl = env.FRONTEND_URL || 'http://localhost:8080';
    const returnUrl = ensureHttpsUrl(`${frontendUrl}/tournament/${tournamentId}?order_id=${validatedData.orderId}&payment_status=SUCCESS`);
    
    // For notify_url, use backend URL if available, otherwise frontend
    const backendUrl = env.BACKEND_URL || frontendUrl;
    const notifyUrl = ensureHttpsUrl(`${backendUrl}/api/payment/webhook`);

    // Create order in Cashfree (without requiring registration to exist)
    const cashfreeOrder = await cashfreeService.createOrder({
      order_id: validatedData.orderId,
      order_amount: validatedData.amount,
      order_currency: 'INR',
      customer_details: {
        customer_id: existingRegistration ? `cust_${existingRegistration.id}` : `cust_temp_${validatedData.orderId}`,
        customer_name: (req.body as any).customerName || validatedData.teamName,
        customer_email: (req.body as any).customerEmail || 'temp@example.com',
        customer_phone: (req.body as any).customerPhone || '0000000000',
      },
      order_meta: {
        return_url: returnUrl,
        notify_url: notifyUrl,
      },
      order_note: `Registration for ${validatedData.teamName}`,
    });

    // Don't create payment record in database yet
    // Payment record requires registrationId which doesn't exist until payment succeeds
    // We'll create both registration and payment records together after payment verification

    const response: ApiResponse = {
      success: true,
      data: {
        orderId: cashfreeOrder.order_id,
        amount: cashfreeOrder.order_amount,
        sessionToken: cashfreeOrder.order_token,
        paymentSessionId: cashfreeOrder.payment_session_id,
        status: cashfreeOrder.order_status,
        cfOrderId: cashfreeOrder.cf_order_id,
      },
      message: 'Payment order created successfully',
    };
    res.status(201).json(response);
  } catch (error) {
    next(error);
  }
};

export const getPaymentStatus = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const orderId = req.params.orderId;

    if (!orderId) {
      throw new AppError(400, 'Order ID is required');
    }

    // Verify payment with Cashfree
    const paymentStatus = await cashfreeService.verifyPayment(orderId);

    // Update payment record in database
    const payment = await prisma.payment.update({
      where: { orderId },
      data: {
        status: paymentStatus.status === 'PAID' ? 'Paid' : paymentStatus.status === 'FAILED' ? 'Failed' : 'Pending',
        paymentId: paymentStatus.paymentId ? String(paymentStatus.paymentId) : null,
        verifiedAt: paymentStatus.status === 'PAID' ? new Date() : null,
      },
      include: { 
        registration: {
          include: {
            tournament: true,
          },
        },
      },
    });

    // Update registration payment status and send email
    if (paymentStatus.status === 'PAID') {
      const registration = await prisma.registration.update({
        where: { id: payment.registrationId },
        data: { 
          paymentStatus: 'Paid',
          paymentId: paymentStatus.paymentId ? String(paymentStatus.paymentId) : null,
        },
        include: {
          tournament: true,
        },
      });

      // Send registration confirmation email
      await emailService.sendRegistrationConfirmation(
        {
          teamName: registration.teamName,
          captainName: registration.captainName,
          captainEmail: registration.email,
          captainPhone: registration.contactNumber,
          player1Name: registration.player1Name,
          player1Ingame: registration.player1Ingame,
          player1UID: registration.player1UID,
          player2Name: registration.player2Name,
          player2Ingame: registration.player2Ingame,
          player2UID: registration.player2UID,
          player3Name: registration.player3Name,
          player3Ingame: registration.player3Ingame,
          player3UID: registration.player3UID,
          player4Name: registration.player4Name,
          player4Ingame: registration.player4Ingame,
          player4UID: registration.player4UID,
          substituteName: registration.substituteName,
          substituteIngame: registration.substituteIngame,
          substituteUID: registration.substituteUID,
        },
        {
          name: registration.tournament.name,
          date: registration.tournament.date.toISOString(),
          time: registration.tournament.time,
          location: registration.tournament.location,
          prizePool: registration.tournament.prizePool,
          rules: registration.tournament.rules,
          whatsappLink: registration.tournament.whatsappLink,
        }
      );
    }

    const response: ApiResponse = {
      success: true,
      data: {
        orderId: payment.orderId,
        amount: payment.amount,
        status: payment.status,
        verifiedAt: payment.verifiedAt,
      },
      message: 'Payment status retrieved successfully',
    };
    res.json(response);
  } catch (error) {
    next(error);
  }
};

export const verifyPayment = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { orderId } = req.body;

    if (!orderId) {
      throw new AppError(400, 'Order ID is required');
    }

    const paymentStatus = await cashfreeService.verifyPayment(orderId);

    // Find registration by orderId (should exist now after frontend creates it)
    const registration = await prisma.registration.findFirst({
      where: { orderId },
      include: { tournament: true },
    });

    if (!registration) {
      // Registration not created yet - frontend should create it
      // Return success so frontend can create registration
      const response: ApiResponse = {
        success: paymentStatus.status === 'PAID',
        data: {
          orderId,
          status: paymentStatus.status,
          paymentId: paymentStatus.paymentId,
          message: paymentStatus.status === 'PAID' 
            ? 'Payment verified. Please create registration now.' 
            : 'Payment not completed',
        },
        message: paymentStatus.status === 'PAID' 
          ? 'Payment verified successfully' 
          : 'Payment not completed',
      };
      res.json(response);
      return;
    }

    // Registration exists - update it and create payment record
    if (paymentStatus.status === 'PAID') {
      // Update registration
      await prisma.registration.update({
        where: { id: registration.id },
        data: { 
          paymentStatus: 'Paid',
          paymentId: paymentStatus.paymentId ? String(paymentStatus.paymentId) : null,
        },
      });

      // Create payment record (if it doesn't exist)
      const existingPayment = await prisma.payment.findUnique({
        where: { orderId },
      });

      if (!existingPayment) {
        await prisma.payment.create({
          data: {
            registrationId: registration.id,
            orderId: orderId,
            amount: registration.amount,
            status: 'Paid',
            paymentId: paymentStatus.paymentId ? String(paymentStatus.paymentId) : null,
            verifiedAt: new Date(),
          },
        });
      } else {
        // Update existing payment record
        await prisma.payment.update({
          where: { orderId },
          data: {
            registrationId: registration.id,
            status: 'Paid',
            paymentId: paymentStatus.paymentId ? String(paymentStatus.paymentId) : null,
            verifiedAt: new Date(),
          },
        });
      }

      // Send registration confirmation email
      await emailService.sendRegistrationConfirmation(
        {
          teamName: registration.teamName,
          captainName: registration.captainName,
          captainEmail: registration.email,
          captainPhone: registration.contactNumber,
          player1Name: registration.player1Name,
          player1Ingame: registration.player1Ingame,
          player1UID: registration.player1UID,
          player2Name: registration.player2Name,
          player2Ingame: registration.player2Ingame,
          player2UID: registration.player2UID,
          player3Name: registration.player3Name,
          player3Ingame: registration.player3Ingame,
          player3UID: registration.player3UID,
          player4Name: registration.player4Name,
          player4Ingame: registration.player4Ingame,
          player4UID: registration.player4UID,
          substituteName: registration.substituteName,
          substituteIngame: registration.substituteIngame,
          substituteUID: registration.substituteUID,
        },
        {
          name: registration.tournament.name,
          date: registration.tournament.date.toISOString(),
          time: registration.tournament.time,
          location: registration.tournament.location,
          prizePool: registration.tournament.prizePool,
          rules: registration.tournament.rules,
          whatsappLink: registration.tournament.whatsappLink,
        }
      );
    }

    const response: ApiResponse = {
      success: paymentStatus.status === 'PAID',
      data: {
        orderId,
        status: paymentStatus.status === 'PAID' ? 'Paid' : 'Failed',
        paymentId: paymentStatus.paymentId,
        registrationId: registration?.id,
      },
      message: paymentStatus.status === 'PAID' ? 'Payment verified successfully' : 'Payment not completed',
    };
    res.json(response);
  } catch (error) {
    next(error);
  }
};

export const exportPayments = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const payments = await prisma.payment.findMany({
      include: {
        registration: {
          include: {
            tournament: true,
          },
        },
      },
      orderBy: { createdAt: 'desc' },
    });

    // Generate CSV
    const headers = [
      'Payment ID',
      'Order ID',
      'Team Name',
      'Tournament',
      'Amount',
      'Status',
      'Verified At',
      'Created At',
    ];

    const rows = payments.map((payment) => [
      payment.id.toString(),
      payment.orderId,
      payment.registration.teamName,
      payment.registration.tournament.name,
      payment.amount.toString(),
      payment.status,
      payment.verifiedAt?.toISOString() || '',
      payment.createdAt.toISOString(),
    ]);

    const csvContent = [
      headers.join(','),
      ...rows.map((row) => row.map((cell) => `"${cell}"`).join(',')),
    ].join('\n');

    res.setHeader('Content-Type', 'text/csv');
    res.setHeader(
      'Content-Disposition',
      `attachment; filename="payments-${new Date().toISOString().split('T')[0]}.csv"`
    );
    res.send(csvContent);
  } catch (error) {
    next(error);
  }
};

