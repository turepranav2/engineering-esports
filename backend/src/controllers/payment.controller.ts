import { Request, Response, NextFunction } from 'express';
import { CashfreePaymentService } from '../services/cashfree.service';
import { AppError, ApiResponse } from '../middleware/error.middleware';
import { createPaymentSchema, verifyPaymentSchema } from '../utils/validators';
import { prisma } from '../config/database';
import { env } from '../config/env';

const cashfreeService = new CashfreePaymentService();

export const createPayment = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const validatedData = createPaymentSchema.parse(req.body);

    // Find or create registration
    const registration = await prisma.registration.findFirst({
      where: {
        OR: [
          { orderId: validatedData.orderId },
          { teamName: validatedData.teamName },
        ],
      },
    });

    if (!registration) {
      throw new AppError(404, 'Registration not found');
    }

    // Create order in Cashfree
    const cashfreeOrder = await cashfreeService.createOrder({
      order_id: validatedData.orderId,
      order_amount: validatedData.amount,
      order_currency: 'INR',
      customer_details: {
        customer_id: `cust_${registration.id}`,
        customer_name: registration.captainName,
        customer_email: registration.email,
        customer_phone: registration.contactNumber,
      },
      order_meta: {
        return_url: `${env.FRONTEND_URL}/tournament/${registration.tournamentId}?order_id=${validatedData.orderId}`,
        notify_url: `${env.FRONTEND_URL.replace('http:', 'https:')}/api/payment/webhook`,
      },
      order_note: `Registration for ${validatedData.teamName}`,
    });

    // Create or update payment record in database
    let payment = await prisma.payment.findUnique({
      where: { orderId: validatedData.orderId },
    });

    if (!payment) {
      payment = await prisma.payment.create({
        data: {
          registrationId: registration.id,
          orderId: validatedData.orderId,
          amount: validatedData.amount,
          status: 'Pending',
        },
      });
    }

    const response: ApiResponse = {
      success: true,
      data: {
        paymentId: payment.id,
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
        verifiedAt: paymentStatus.status === 'PAID' ? new Date() : null,
      },
      include: { registration: true },
    });

    // Update registration payment status
    if (paymentStatus.status === 'PAID') {
      await prisma.registration.update({
        where: { id: payment.registrationId },
        data: { paymentStatus: 'Paid' },
      });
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

    const payment = await prisma.payment.update({
      where: { orderId },
      data: {
        status: paymentStatus.status === 'PAID' ? 'Paid' : 'Failed',
        verifiedAt: paymentStatus.status === 'PAID' ? new Date() : null,
      },
    });

    // Update registration if payment successful
    if (paymentStatus.status === 'PAID') {
      await prisma.registration.update({
        where: { id: payment.registrationId },
        data: { paymentStatus: 'Paid' },
      });
    }

    const response: ApiResponse = {
      success: paymentStatus.status === 'PAID',
      data: payment,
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

