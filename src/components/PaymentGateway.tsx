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
  preInitializedSession?: string | null;
  onSuccess: (paymentId: string) => void;
  onCancel: () => void;
}

declare global {
  interface Window {
    Cashfree: any;
  }
}

const PaymentGateway = ({ amount, orderId, teamName, preInitializedSession, onSuccess, onCancel }: PaymentGatewayProps) => {
  const { toast } = useToast();
  const [paymentStatus, setPaymentStatus] = useState<'pending' | 'processing' | 'success' | 'failed'>('pending');
  const [sessionToken, setSessionToken] = useState(preInitializedSession || '');
  const [paymentSessionId, setPaymentSessionId] = useState(preInitializedSession || '');
  const [timeLeft, setTimeLeft] = useState(600); // 10 minutes timer
  const [isInitializing, setIsInitializing] = useState(!preInitializedSession);

  useEffect(() => {
    // If session is pre-initialized, we're ready!
    if (preInitializedSession) {
      setSessionToken(preInitializedSession);
      setPaymentSessionId(preInitializedSession);
      setIsInitializing(false);
      
      // Just ensure SDK is loaded
      if (!window.Cashfree) {
        loadCashfreeSDK();
      }
    } else {
      // Fallback: Load Cashfree SDK if not pre-initialized
      loadCashfreeSDK();
    }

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
  }, [preInitializedSession]);

  const loadCashfreeSDK = async () => {
    // Check if already loaded
    if (window.Cashfree) {
      return;
    }

    // Check if script already exists
    const existingScript = document.querySelector('script[src="https://sdk.cashfree.com/js/cashfree.js"]');
    if (existingScript) {
      // Wait for it to load (faster polling)
      const checkCashfree = setInterval(() => {
        if (window.Cashfree) {
          clearInterval(checkCashfree);
        }
      }, 50);
      
      // Timeout after 5 seconds (reduced from 10)
      setTimeout(() => {
        clearInterval(checkCashfree);
      }, 5000);
      return;
    }

    // Load Cashfree SDK script
    const script = document.createElement('script');
    script.src = 'https://sdk.cashfree.com/js/cashfree.js';
    script.async = true;
    script.onload = () => {
      // Faster initialization check
      setTimeout(() => {
        if (!window.Cashfree) {
          console.warn('Cashfree SDK loaded but not initialized yet');
        }
      }, 100);
    };
    script.onerror = () => {
      console.error('Failed to load Cashfree SDK');
    };
    document.head.appendChild(script);
  };

  // Only initialize if not pre-initialized
  const initializeCashfree = async () => {
    if (preInitializedSession) {
      setIsInitializing(false);
      return;
    }

    try {
      setIsInitializing(true);
      
      // Create payment order (without registration - will be created after payment)
      const response = await fetch(`${API_BASE}/api/payment/create`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          orderId,
          amount,
          teamName,
        }),
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({ error: 'Failed to create payment' }));
        throw new Error(errorData.error || errorData.message || `Server error: ${response.status}`);
      }

      const data = await response.json();
      
      if (!data.success) {
        throw new Error(data.message || data.error || 'Failed to create payment session');
      }

      // Cashfree returns order_token as the session token
      const sessionTokenValue = data.data?.paymentSessionId 
        || data.data?.sessionToken 
        || data.data?.order_token
        || data.paymentSessionId
        || data.sessionToken
        || data.order_token;
      
      if (!sessionTokenValue) {
        console.error('Payment response data:', data);
        throw new Error('Payment session ID not received from server');
      }

      setSessionToken(sessionTokenValue);
      setPaymentSessionId(sessionTokenValue);
      setIsInitializing(false);
    } catch (error: any) {
      console.error('Payment initialization error:', error);
      toast({
        title: 'Error',
        description: error.message || 'Failed to initialize payment',
        variant: 'destructive',
      });
      setIsInitializing(false);
    }
  };

  const handlePaymentClick = async () => {
    if (!sessionToken) {
      // Try to wait a bit and check again
      await new Promise(resolve => setTimeout(resolve, 500));
      if (!sessionToken) {
        toast({
          title: 'Please Wait',
          description: 'Payment is initializing. Please wait a moment...',
          variant: 'default',
        });
        return;
      }
    }

    // Wait for Cashfree SDK if not ready (with retry)
    if (!window.Cashfree) {
      let retries = 0;
      while (!window.Cashfree && retries < 10) {
        await new Promise(resolve => setTimeout(resolve, 200));
        retries++;
      }
      
      if (!window.Cashfree) {
        toast({
          title: 'Loading Payment Gateway',
          description: 'Please wait a moment for the payment gateway to load...',
          variant: 'default',
        });
        return;
      }
    }

    setPaymentStatus('processing');

    try {
      const checkoutOptions = {
        paymentSessionId: sessionToken,
        redirectTarget: '_self',
      };

      // Initialize Cashfree checkout with retry
      if (window.Cashfree?.Checkout?.redirect) {
        window.Cashfree.Checkout.redirect(checkoutOptions);
      } else {
        // Wait a bit and try once more
        await new Promise(resolve => setTimeout(resolve, 300));
        if (window.Cashfree?.Checkout?.redirect) {
          window.Cashfree.Checkout.redirect(checkoutOptions);
        } else {
          throw new Error('Payment gateway is not ready. Please refresh and try again.');
        }
      }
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
      
      if (data.success && data.data?.status === 'Paid') {
        setPaymentStatus('success');
        // Pass paymentId or orderId to success handler
        setTimeout(() => onSuccess(data.data.paymentId || orderId), 2000);
      } else {
        setPaymentStatus('failed');
        toast({
          title: 'Payment Not Completed',
          description: data.message || 'Payment verification failed. Please try again.',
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
                  <p className="text-muted-foreground mb-2">Preparing secure payment...</p>
                  <p className="text-xs text-muted-foreground">This will only take a moment</p>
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
