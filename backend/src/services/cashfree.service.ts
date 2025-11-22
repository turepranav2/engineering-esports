import axios from 'axios';
import { env } from '../config/env';
import { AppError } from '../middleware/error.middleware';

interface CashfreeOrder {
  order_id: string;
  order_amount: number;
  order_currency: string;
  customer_details: {
    customer_id: string;
    customer_name: string;
    customer_email: string;
    customer_phone: string;
  };
  order_meta: {
    return_url: string;
    notify_url?: string;
  };
  order_note?: string;
}

interface CashfreePaymentResponse {
  cf_order_id: number;
  order_id: string;
  entity: string;
  order_status: string;
  order_amount: number;
  order_currency: string;
  order_token?: string;
  payment_session_id?: string;
  settlements?: any;
  created_at: string;
}

export class CashfreePaymentService {
  private apiUrl = env.CASHFREE_MODE === 'PROD' 
    ? 'https://api.cashfree.com/pg'
    : 'https://sandbox.cashfree.com/pg';
  
  private clientId = env.CASHFREE_CLIENT_ID;
  private clientSecret = env.CASHFREE_CLIENT_SECRET;

  private axiosInstance = axios.create({
    baseURL: this.apiUrl,
    headers: {
      'X-Client-Id': this.clientId,
      'X-Client-Secret': this.clientSecret,
      'Content-Type': 'application/json',
    },
  });

  /**
   * Create a payment order in Cashfree
   */
  async createOrder(orderData: CashfreeOrder): Promise<CashfreePaymentResponse> {
    try {
      const response = await this.axiosInstance.post<CashfreePaymentResponse>(
        '/orders',
        orderData
      );
      return response.data;
    } catch (error: any) {
      const message = error.response?.data?.message || 'Failed to create Cashfree order';
      throw new AppError(500, message);
    }
  }

  /**
   * Get payment session for the order
   */
  async getPaymentSession(orderId: string): Promise<any> {
    try {
      const response = await this.axiosInstance.get(
        `/orders/${orderId}/payments`
      );
      return response.data;
    } catch (error: any) {
      const message = error.response?.data?.message || 'Failed to get payment session';
      throw new AppError(500, message);
    }
  }

  /**
   * Verify payment using order ID
   */
  async verifyPayment(orderId: string): Promise<any> {
    try {
      const response = await this.axiosInstance.get(
        `/orders/${orderId}`,
        {
          headers: {
            'X-API-VERSION': '2023-08-01',
          },
        }
      );
      
      if (!response.data) {
        throw new AppError(404, 'Order not found');
      }

      return {
        orderId: response.data.order_id,
        status: response.data.order_status,
        amount: response.data.order_amount,
        paymentId: response.data.cf_order_id,
      };
    } catch (error: any) {
      const message = error.response?.data?.message || 'Failed to verify payment';
      throw new AppError(500, message);
    }
  }

  /**
   * Verify webhook signature (for webhook verification)
   */
  verifyWebhookSignature(requestBody: any, signature: string): boolean {
    const crypto = require('crypto');
    const payload = JSON.stringify(requestBody);
    const hash = crypto
      .createHmac('sha256', this.clientSecret)
      .update(payload)
      .digest('base64');
    
    return hash === signature;
  }
}

export default new CashfreePaymentService();
