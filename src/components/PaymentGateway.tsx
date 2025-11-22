import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';
import { CreditCard, CheckCircle, XCircle, Clock } from 'lucide-react';
import { API_BASE } from '@/lib/api';

interface PaymentGatewayProps {
  amount: number;
  orderId: string;
  teamName: string;
  onSuccess: (paymentId: string) => void;
  onCancel: () => void;
}

declare global {
  interface Window {
    Cashfree: any;
  }
}

const PaymentGateway = ({ amount, orderId, teamName, onSuccess, onCancel }: PaymentGatewayProps) => {
  const { toast } = useToast();
  const [paymentStatus, setPaymentStatus] = useState<'pending' | 'processing' | 'success' | 'failed'>('pending');
  const [sessionToken, setSessionToken] = useState('');
  const [paymentSessionId, setPaymentSessionId] = useState('');
  const [timeLeft, setTimeLeft] = useState(600); // 10 minutes timer
  const [isInitializing, setIsInitializing] = useState(true);

  useEffect(() => {
    // Load Cashfree SDK
    loadCashfreeSDK();

    // Start countdown timer
    const timer = setInterval(() => {
      setTimeLeft(prev => {
        if (prev <= 1) {
          clearInterval(timer);
          handlePaymentTimeout();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, []);

  const loadCashfreeSDK = async () => {
    // Load Cashfree SDK script
    const script = document.createElement('script');
    script.src = 'https://sdk.cashfree.com/js/cashfree.js';
    script.async = true;
    script.onload = () => {
      initializeCashfree();
    };
    script.onerror = () => {
      toast({
        title: 'Error',
        description: 'Failed to load payment gateway',
        variant: 'destructive',
      });
      setIsInitializing(false);
    };
    document.head.appendChild(script);
  };

  const initializeCashfree = async () => {
    try {
      setIsInitializing(true);
      
      // Create payment order
      const response = await fetch(`${API_BASE}/api/payment/create`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          orderId,
          amount,
          teamName,
        }),
      });

      const data = await response.json();
      
      if (!data.success || !data.data.sessionToken) {
        throw new Error(data.message || 'Failed to create payment session');
      }

      setSessionToken(data.data.sessionToken);
      setPaymentSessionId(data.data.paymentSessionId);
      setIsInitializing(false);
    } catch (error: any) {
      toast({
        title: 'Error',
        description: error.message || 'Failed to initialize payment',
        variant: 'destructive',
      });
      setIsInitializing(false);
    }
  };

  const handlePaymentClick = async () => {
    if (!sessionToken || !window.Cashfree) {
      toast({
        title: 'Error',
        description: 'Payment gateway not initialized',
        variant: 'destructive',
      });
      return;
    }

    setPaymentStatus('processing');

    try {
      const checkoutOptions = {
        paymentSessionId: sessionToken,
        redirectTarget: '_self',
      };

      // Initialize Cashfree checkout
      await window.Cashfree?.Checkout?.redirect?.(checkoutOptions);
    } catch (error) {
      setPaymentStatus('failed');
      toast({
        title: 'Error',
        description: 'Failed to open payment page',
        variant: 'destructive',
      });
    }
  };

  const handlePaymentTimeout = () => {
    setPaymentStatus('failed');
    toast({
      title: 'Payment Timeout',
      description: 'Payment session expired. Please try again.',
      variant: 'destructive',
    });
  };

  const handleManualVerification = async () => {
    setPaymentStatus('processing');
    try {
      const response = await fetch(`${API_BASE}/api/payment/verify`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ orderId }),
      });

      const data = await response.json();
      
      if (data.success) {
        setPaymentStatus('success');
        setTimeout(() => onSuccess(data.data.id), 2000);
      } else {
        setPaymentStatus('failed');
        toast({
          title: 'Payment Not Completed',
          description: 'Payment verification failed. Please try again.',
          variant: 'destructive',
        });
      }
    } catch (error: any) {
      setPaymentStatus('failed');
      toast({
        title: 'Error',
        description: error.message || 'Failed to verify payment',
        variant: 'destructive',
      });
    }
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 p-4 backdrop-blur-sm">
      <Card className="w-full max-w-2xl max-h-[90vh] overflow-y-auto">
        <CardHeader className="border-b">
          <CardTitle className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <CreditCard className="h-5 w-5" />
              Payment Gateway
            </div>
            <div className="flex items-center gap-2 text-sm font-normal">
              <Clock className="h-4 w-4" />
              <span className={timeLeft < 60 ? 'text-destructive' : 'text-muted-foreground'}>
                {formatTime(timeLeft)}
              </span>
            </div>
          </CardTitle>
        </CardHeader>

        <CardContent className="space-y-6 p-6">
          {/* Status Display */}
          {paymentStatus === 'success' && (
            <div className="text-center py-8">
              <CheckCircle className="h-16 w-16 text-green-500 mx-auto mb-4" />
              <h3 className="text-2xl font-bold text-foreground mb-2">Payment Successful!</h3>
              <p className="text-muted-foreground">Your registration is confirmed. Redirecting...</p>
            </div>
          )}

          {paymentStatus === 'failed' && (
            <div className="text-center py-8">
              <XCircle className="h-16 w-16 text-destructive mx-auto mb-4" />
              <h3 className="text-2xl font-bold text-foreground mb-2">Payment Failed</h3>
              <p className="text-muted-foreground mb-4">Please try again or contact support</p>
              <Button onClick={onCancel}>Go Back</Button>
            </div>
          )}

          {(paymentStatus === 'pending' || paymentStatus === 'processing') && (
            <>
              {/* Payment Details */}
              <div className="bg-primary/5 border border-primary/20 rounded-lg p-4">
                <div className="flex justify-between items-center mb-2">
                  <span className="text-muted-foreground">Team Name</span>
                  <span className="font-semibold">{teamName}</span>
                </div>
                <div className="flex justify-between items-center mb-2">
                  <span className="text-muted-foreground">Order ID</span>
                  <span className="font-mono text-sm">{orderId}</span>
                </div>
                <div className="flex justify-between items-center pt-2 border-t border-primary/20">
                  <span className="text-lg font-semibold">Amount to Pay</span>
                  <span className="text-2xl font-bold text-primary">₹{amount}</span>
                </div>
              </div>

              {isInitializing ? (
                <div className="text-center py-8">
                  <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
                  <p className="text-muted-foreground">Loading payment gateway...</p>
                </div>
              ) : (
                <>
                  <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                    <p className="text-sm text-blue-900">
                      🔒 Your payment is secured by Cashfree Payment Gateway. Click "Pay Now" to proceed with secure payment.
                    </p>
                  </div>

                  {/* Action Buttons */}
                  <div className="flex gap-3 pt-4 border-t">
                    <Button 
                      variant="outline" 
                      onClick={onCancel}
                      className="flex-1"
                      disabled={paymentStatus === 'processing'}
                    >
                      Cancel
                    </Button>
                    <Button 
                      onClick={handlePaymentClick}
                      className="flex-1"
                      disabled={paymentStatus === 'processing'}
                    >
                      {paymentStatus === 'processing' ? 'Processing...' : 'Pay Now'}
                    </Button>
                  </div>

                  <div className="flex gap-2 pt-2">
                    <Button 
                      variant="outline" 
                      onClick={handleManualVerification}
                      className="flex-1 text-sm"
                    >
                      Verify Payment
                    </Button>
                  </div>

                  <p className="text-xs text-center text-muted-foreground">
                    After completing payment on Cashfree, click "Verify Payment" to confirm.
                  </p>
                </>
              )}
            </>
          )}
        </CardContent>
      </Card>
    </div>
  );
};

export default PaymentGateway;
