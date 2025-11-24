import { useState, useEffect } from 'react';
import { useParams, useNavigate, useSearchParams } from 'react-router-dom';
import { Calendar, MapPin, Trophy, Users, ArrowLeft, CreditCard } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useToast } from '@/hooks/use-toast';
import { API_BASE, fetchJSON } from '@/lib/api';
import PaymentGateway from '@/components/PaymentGateway';

interface Tournament {
  id: string;
  name: string;
  date: string;
  time: string;
  location: string;
  prizePool: string;
  registrationFee: number;
  description: string;
  rules: string;
  status: string;
  poster: string;
  registeredTeams?: number;
}

const TournamentDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { toast } = useToast();
  const [tournament, setTournament] = useState<Tournament | null>(null);
  const [showSuccessMessage, setShowSuccessMessage] = useState(false);
  
  useEffect(() => {
    if (id) {
      fetchTournament(id);
    }
    
    // Check if payment was successful
    const orderId = searchParams.get('order_id');
    const paymentStatus = searchParams.get('payment_status');
    if (orderId && paymentStatus === 'SUCCESS') {
      setShowSuccessMessage(true);
      // Verify payment and show success message
      verifyPaymentAndShowSuccess(orderId);
    }
  }, [id, searchParams]);
  
  const verifyPaymentAndShowSuccess = async (orderId: string) => {
    try {
      const response = await fetchJSON(`${API_BASE}/api/payment/verify`, {
        method: 'POST',
        body: JSON.stringify({ orderId })
      });
      
      if (response.success) {
        toast({
          title: "Registration Successful!",
          description: `Thank you for registering for ${tournament?.name || 'the tournament'}. Please check your mailbox for more info.`,
        });
        // Clear URL params
        navigate(`/tournament/${id}`, { replace: true });
      }
    } catch (error) {
      console.error('Payment verification failed:', error);
    }
  };

  const fetchTournament = async (tournamentId: string) => {
    try {
      const response = await fetchJSON(`${API_BASE}/tournaments/${tournamentId}`);
      const data = response?.data || response;
      const backendOrigin = API_BASE.replace(/\/$/, '');
      const posterUrl = data.posterUrl || data.poster_url;
      const normalizedPoster = posterUrl?.startsWith('http') 
        ? posterUrl
        : (posterUrl ? `${backendOrigin}/${posterUrl.replace(/^\/+/, '')}` : '/placeholder.svg');

      // Convert registrationFee to number if it's a string
      const registrationFee = data.registrationFee || data.registration_fee;
      const feeAsNumber = typeof registrationFee === 'number' 
        ? registrationFee 
        : parseFloat(String(registrationFee).replace(/[₹,]/g, '')) || 0;

      setTournament({
        id: String(data.id),
        name: data.name,
        date: data.date,
        time: data.time,
        location: data.location,
        prizePool: data.prizePool || data.prize_pool,
        registrationFee: feeAsNumber,
        description: data.description || '',
        rules: data.rules || '',
        status: data.status,
        poster: normalizedPoster,
        registeredTeams: data.teamsRegistered || data.teams_registered || 0
      });
    } catch (error) {
      toast({
        title: 'Error',
        description: 'Failed to load tournament',
        variant: 'destructive'
      });
    }
  };
  
  const [formData, setFormData] = useState({
    // Team Leader Details
    teamName: '',
    captainName: '',
    captainEmail: '',
    captainPhone: '',
    // Player 1
    player1Name: '',
    player1Ingame: '',
    player1UID: '',
    // Player 2
    player2Name: '',
    player2Ingame: '',
    player2UID: '',
    // Player 3
    player3Name: '',
    player3Ingame: '',
    player3UID: '',
    // Player 4
    player4Name: '',
    player4Ingame: '',
    player4UID: '',
    // Substitute (Optional)
    substituteName: '',
    substituteIngame: '',
    substituteUID: ''
  });

  const [showPayment, setShowPayment] = useState(false);
  const [orderId, setOrderId] = useState('');
  const [isInitializingPayment, setIsInitializingPayment] = useState(false);
  const [preInitializedSession, setPreInitializedSession] = useState<string | null>(null);

  if (!tournament) {
    return (
      <div className="pt-16 min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-foreground mb-4">Tournament Not Found</h1>
          <Button onClick={() => navigate('/events')}>Back to Events</Button>
        </div>
      </div>
    );
  }

  // Pre-initialize payment session and SDK in parallel for faster loading
  const initializePaymentSession = async (orderId: string): Promise<void> => {
    // Load Cashfree SDK (parallel, non-blocking)
    const loadSDK = new Promise<void>((resolve) => {
      if (window.Cashfree) {
        resolve();
        return;
      }

      const existingScript = document.querySelector('script[src="https://sdk.cashfree.com/js/cashfree.js"]');
      if (existingScript) {
        const checkCashfree = setInterval(() => {
          if (window.Cashfree) {
            clearInterval(checkCashfree);
            resolve();
          }
        }, 50);
        setTimeout(() => {
          clearInterval(checkCashfree);
          resolve(); // Don't fail, just continue
        }, 2000);
        return;
      }

      const script = document.createElement('script');
      script.src = 'https://sdk.cashfree.com/js/cashfree.js';
      script.async = true;
      script.onload = () => {
        setTimeout(() => resolve(), 100); // Faster check
      };
      script.onerror = () => resolve(); // Don't block on error
      document.head.appendChild(script);
    });

    // Create payment session (parallel)
    const createSession = async (): Promise<string> => {
      const response = await fetch(`${API_BASE}/api/payment/create`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          orderId,
          amount: tournament!.registrationFee,
          teamName: formData.teamName,
          tournamentId: typeof tournament!.id === 'number' 
            ? tournament!.id 
            : parseInt(String(tournament!.id), 10),
          customerName: formData.captainName,
          customerEmail: formData.captainEmail,
          customerPhone: formData.captainPhone,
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

      const sessionToken = data.data?.paymentSessionId 
        || data.data?.sessionToken 
        || data.data?.order_token
        || data.paymentSessionId
        || data.sessionToken
        || data.order_token;
      
      if (!sessionToken) {
        throw new Error('Payment session ID not received');
      }

      return sessionToken;
    };

    // Run both in parallel for maximum speed
    const sessionToken = await createSession();
    await loadSDK; // Wait for SDK but don't block on it
    
    setPreInitializedSession(sessionToken);
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleFormSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    // Basic validation
    const requiredFields = [
      'teamName', 'captainName', 'captainEmail', 'captainPhone',
      'player1Name', 'player1Ingame', 'player1UID',
      'player2Name', 'player2Ingame', 'player2UID',
      'player3Name', 'player3Ingame', 'player3UID',
      'player4Name', 'player4Ingame', 'player4UID'
    ];
    const missingFields = requiredFields.filter(field => !formData[field as keyof typeof formData]);
    
    if (missingFields.length > 0) {
      toast({
        title: "Missing Information",
        description: "Please fill in all required fields.",
        variant: "destructive"
      });
      return;
    }

    // Create order ID
    const newOrderId = `ORD${Date.now()}`;
    setOrderId(newOrderId);
    
    // Pre-initialize payment session BEFORE showing gateway
    setIsInitializingPayment(true);
    
    try {
      // Pre-initialize payment session and SDK in parallel (fast!)
      await initializePaymentSession(newOrderId);
      
      // Show gateway immediately - session is ready!
      setIsInitializingPayment(false);
      setShowPayment(true);
    } catch (error: any) {
      setIsInitializingPayment(false);
      toast({
        title: 'Payment Initialization Failed',
        description: error.message || 'Failed to initialize payment. Please try again.',
        variant: 'destructive'
      });
    }
  };

  const handlePaymentSuccess = async (paymentId: string) => {
    if (!tournament) return;

    try {
      // NOW create registration after payment is successful
      const response = await fetchJSON(`${API_BASE}/registrations`, {
        method: 'POST',
        body: JSON.stringify({
          tournamentId: typeof tournament.id === 'number' 
            ? tournament.id 
            : parseInt(String(tournament.id), 10),
          teamName: formData.teamName,
          captainName: formData.captainName,
          captainEmail: formData.captainEmail,
          captainPhone: formData.captainPhone,
          player1Name: formData.player1Name,
          player1Ingame: formData.player1Ingame,
          player1UID: formData.player1UID,
          player2Name: formData.player2Name,
          player2Ingame: formData.player2Ingame,
          player2UID: formData.player2UID,
          player3Name: formData.player3Name,
          player3Ingame: formData.player3Ingame,
          player3UID: formData.player3UID,
          player4Name: formData.player4Name,
          player4Ingame: formData.player4Ingame,
          player4UID: formData.player4UID,
          substituteName: formData.substituteName || null,
          substituteIngame: formData.substituteIngame || null,
          substituteUID: formData.substituteUID || null,
          contactNumber: formData.captainPhone,
          email: formData.captainEmail,
          amount: typeof tournament.registrationFee === 'number' 
            ? tournament.registrationFee 
            : parseFloat(String(tournament.registrationFee).replace(/[₹,]/g, '')) || 0,
          paymentStatus: 'Paid',
          paymentId: paymentId,
          orderId: orderId
        })
      });

      // Show success message
      toast({
        title: "Registration Successful!",
        description: `Thank you for registering for ${tournament.name}. Please check your mailbox for more info.`,
      });
      
      // Reset form
      setFormData({
        teamName: '',
        captainName: '',
        captainEmail: '',
        captainPhone: '',
        player1Name: '',
        player1Ingame: '',
        player1UID: '',
        player2Name: '',
        player2Ingame: '',
        player2UID: '',
        player3Name: '',
        player3Ingame: '',
        player3UID: '',
        player4Name: '',
        player4Ingame: '',
        player4UID: '',
        substituteName: '',
        substituteIngame: '',
        substituteUID: ''
      });
      setShowPayment(false);
      setOrderId('');
      
      // Redirect after a moment
      setTimeout(() => {
        navigate(`/events?registered=${tournament.id}`);
      }, 2000);
    } catch (error: any) {
      console.error('Registration save error:', error);
      let errorMessage = 'Failed to save registration';
      
      if (error.body) {
        if (error.body.details && Array.isArray(error.body.details)) {
          const validationErrors = error.body.details.map((e: any) => e.message).join(', ');
          errorMessage = `Validation Error: ${validationErrors}`;
        } else if (error.body.error) {
          errorMessage = error.body.error;
        } else if (error.body.message) {
          errorMessage = error.body.message;
        }
      } else if (error.message) {
        errorMessage = error.message;
      }
      
      toast({
        title: 'Registration Save Failed',
        description: errorMessage + '. Payment was successful but registration could not be saved. Please contact support.',
        variant: 'destructive'
      });
    }
  };

  const handlePaymentCancel = () => {
    setShowPayment(false);
    setOrderId('');
  };

  return (
    <div className="pt-16 min-h-screen bg-background">
      {/* Header */}
      <section className="py-6 border-b">
        <div className="container mx-auto px-6">
          <Button 
            variant="ghost" 
            onClick={() => navigate('/events')}
            className="mb-4"
          >
            <ArrowLeft className="mr-2 h-4 w-4" />
            Back to Events
          </Button>
        </div>
      </section>

      {/* Tournament Poster */}
      <section className="relative">
        <div className="aspect-[21/9] overflow-hidden">
          <img 
            src={tournament.poster} 
            alt={tournament.name}
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-black/40 flex items-end">
            <div className="container mx-auto px-6 py-12">
              <h1 className="text-5xl font-bold text-white hero-text mb-4">
                {tournament.name}
              </h1>
              <div className="flex flex-wrap gap-6 text-white/90">
                <div className="flex items-center gap-2">
                  <Calendar size={20} />
                  <span className="text-lg">{tournament.date} at {tournament.time}</span>
                </div>
                <div className="flex items-center gap-2">
                  <MapPin size={20} />
                  <span className="text-lg">{tournament.location}</span>
                </div>
                <div className="flex items-center gap-2">
                  <Trophy size={20} />
                  <span className="text-lg font-bold">{tournament.prizePool}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Tournament Info and Registration */}
      <section className="py-20">
        <div className="container mx-auto px-6">
          <div className="grid lg:grid-cols-3 gap-12">
            
            {/* Tournament Info */}
            <div className="lg:col-span-2 space-y-8">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center justify-between">
                    Tournament Details
                    <span className={`px-4 py-2 rounded-full text-sm font-semibold ${
                      tournament.status === 'Registration Open' || tournament.status === 'Coming Soon'
                        ? 'bg-green-100 text-green-800' 
                        : 'bg-gray-100 text-gray-800'
                    }`}>
                      {tournament.status}
                    </span>
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-6">
                  <p className="text-muted-foreground leading-relaxed">
                    {tournament.description}
                  </p>
                  
                  <div className="grid md:grid-cols-2 gap-6">
                    <div className="space-y-3">
                      <div className="flex items-center gap-3">
                        <Users className="text-muted-foreground" size={20} />
                        <div>
                          <div className="font-semibold">Teams Registered</div>
                          <div className="text-muted-foreground">{tournament.registeredTeams || 0} teams</div>
                        </div>
                      </div>
                      <div className="flex items-center gap-3">
                        <CreditCard className="text-muted-foreground" size={20} />
                        <div>
                          <div className="font-semibold">Registration Fee</div>
                          <div className="text-muted-foreground">₹{tournament.registrationFee} per team</div>
                        </div>
                      </div>
                    </div>
                  </div>

                  {tournament.rules && tournament.rules.trim().length > 0 && (
                    <div>
                      <h3 className="font-semibold mb-3">Tournament Rules</h3>
                      <ul className="space-y-2 text-muted-foreground">
                        {tournament.rules.split('\n').filter(r => r.trim()).map((rule, index) => (
                          <li key={index} className="flex items-start gap-2">
                            <span className="text-primary mt-1.5 text-xs">●</span>
                            <span>{rule}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>

            {/* Registration Form */}
            {tournament.status === 'Registration Open' || tournament.status === 'Coming Soon' ? (
              <div className="lg:col-span-1">
                <Card className="sticky top-24">
                  <CardHeader>
                    <CardTitle>Team Registration</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <form onSubmit={handleFormSubmit} className="space-y-6 max-h-[80vh] overflow-y-auto pr-2">
                      {/* Team Leader Section */}
                      <div className="space-y-4 border-b pb-4">
                        <h3 className="font-semibold text-lg">Team Leader Details</h3>
                        <div>
                          <Label htmlFor="teamName">Team Name *</Label>
                          <Input
                            id="teamName"
                            name="teamName"
                            value={formData.teamName}
                            onChange={handleInputChange}
                            placeholder="Enter team name"
                            required
                          />
                        </div>
                        <div>
                          <Label htmlFor="captainName">Team Leader Name *</Label>
                          <Input
                            id="captainName"
                            name="captainName"
                            value={formData.captainName}
                            onChange={handleInputChange}
                            placeholder="Full name"
                            required
                          />
                        </div>
                        <div>
                          <Label htmlFor="captainPhone">Team Leader Mobile Number *</Label>
                          <Input
                            id="captainPhone"
                            name="captainPhone"
                            type="tel"
                            value={formData.captainPhone}
                            onChange={handleInputChange}
                            placeholder="+91 9876543210"
                            required
                          />
                        </div>
                        <div>
                          <Label htmlFor="captainEmail">Team Leader Email ID *</Label>
                          <Input
                            id="captainEmail"
                            name="captainEmail"
                            type="email"
                            value={formData.captainEmail}
                            onChange={handleInputChange}
                            placeholder="leader@example.com"
                            required
                          />
                        </div>
                      </div>

                      {/* Player 1 */}
                      <div className="space-y-3 border-b pb-4">
                        <h3 className="font-semibold">Player 1 *</h3>
                        <div>
                          <Label htmlFor="player1Name">Full Name</Label>
                          <Input
                            id="player1Name"
                            name="player1Name"
                            value={formData.player1Name}
                            onChange={handleInputChange}
                            placeholder="Player 1 full name"
                            required
                          />
                        </div>
                        <div>
                          <Label htmlFor="player1Ingame">In-Game Name</Label>
                          <Input
                            id="player1Ingame"
                            name="player1Ingame"
                            value={formData.player1Ingame}
                            onChange={handleInputChange}
                            placeholder="Player 1 IGN"
                            required
                          />
                        </div>
                        <div>
                          <Label htmlFor="player1UID">In-Game UID</Label>
                          <Input
                            id="player1UID"
                            name="player1UID"
                            value={formData.player1UID}
                            onChange={handleInputChange}
                            placeholder="Player 1 UID"
                            required
                          />
                        </div>
                      </div>

                      {/* Player 2 */}
                      <div className="space-y-3 border-b pb-4">
                        <h3 className="font-semibold">Player 2 *</h3>
                        <div>
                          <Label htmlFor="player2Name">Full Name</Label>
                          <Input
                            id="player2Name"
                            name="player2Name"
                            value={formData.player2Name}
                            onChange={handleInputChange}
                            placeholder="Player 2 full name"
                            required
                          />
                        </div>
                        <div>
                          <Label htmlFor="player2Ingame">In-Game Name</Label>
                          <Input
                            id="player2Ingame"
                            name="player2Ingame"
                            value={formData.player2Ingame}
                            onChange={handleInputChange}
                            placeholder="Player 2 IGN"
                            required
                          />
                        </div>
                        <div>
                          <Label htmlFor="player2UID">In-Game UID</Label>
                          <Input
                            id="player2UID"
                            name="player2UID"
                            value={formData.player2UID}
                            onChange={handleInputChange}
                            placeholder="Player 2 UID"
                            required
                          />
                        </div>
                      </div>

                      {/* Player 3 */}
                      <div className="space-y-3 border-b pb-4">
                        <h3 className="font-semibold">Player 3 *</h3>
                        <div>
                          <Label htmlFor="player3Name">Full Name</Label>
                          <Input
                            id="player3Name"
                            name="player3Name"
                            value={formData.player3Name}
                            onChange={handleInputChange}
                            placeholder="Player 3 full name"
                            required
                          />
                        </div>
                        <div>
                          <Label htmlFor="player3Ingame">In-Game Name</Label>
                          <Input
                            id="player3Ingame"
                            name="player3Ingame"
                            value={formData.player3Ingame}
                            onChange={handleInputChange}
                            placeholder="Player 3 IGN"
                            required
                          />
                        </div>
                        <div>
                          <Label htmlFor="player3UID">In-Game UID</Label>
                          <Input
                            id="player3UID"
                            name="player3UID"
                            value={formData.player3UID}
                            onChange={handleInputChange}
                            placeholder="Player 3 UID"
                            required
                          />
                        </div>
                      </div>

                      {/* Player 4 */}
                      <div className="space-y-3 border-b pb-4">
                        <h3 className="font-semibold">Player 4 *</h3>
                        <div>
                          <Label htmlFor="player4Name">Full Name</Label>
                          <Input
                            id="player4Name"
                            name="player4Name"
                            value={formData.player4Name}
                            onChange={handleInputChange}
                            placeholder="Player 4 full name"
                            required
                          />
                        </div>
                        <div>
                          <Label htmlFor="player4Ingame">In-Game Name</Label>
                          <Input
                            id="player4Ingame"
                            name="player4Ingame"
                            value={formData.player4Ingame}
                            onChange={handleInputChange}
                            placeholder="Player 4 IGN"
                            required
                          />
                        </div>
                        <div>
                          <Label htmlFor="player4UID">In-Game UID</Label>
                          <Input
                            id="player4UID"
                            name="player4UID"
                            value={formData.player4UID}
                            onChange={handleInputChange}
                            placeholder="Player 4 UID"
                            required
                          />
                        </div>
                      </div>

                      {/* Substitute (Optional) */}
                      <div className="space-y-3">
                        <h3 className="font-semibold">Substitute (Optional)</h3>
                        <div>
                          <Label htmlFor="substituteName">Full Name</Label>
                          <Input
                            id="substituteName"
                            name="substituteName"
                            value={formData.substituteName}
                            onChange={handleInputChange}
                            placeholder="Substitute full name"
                          />
                        </div>
                        <div>
                          <Label htmlFor="substituteIngame">In-Game Name</Label>
                          <Input
                            id="substituteIngame"
                            name="substituteIngame"
                            value={formData.substituteIngame}
                            onChange={handleInputChange}
                            placeholder="Substitute IGN"
                          />
                        </div>
                        <div>
                          <Label htmlFor="substituteUID">In-Game UID</Label>
                          <Input
                            id="substituteUID"
                            name="substituteUID"
                            value={formData.substituteUID}
                            onChange={handleInputChange}
                            placeholder="Substitute UID"
                          />
                        </div>
                      </div>

                      <Button type="submit" className="w-full mt-6">
                        Submit & Proceed to Payment - ₹{tournament.registrationFee}
                      </Button>
                    </form>
                  </CardContent>
                </Card>
              </div>
            ) : null}
          </div>
        </div>
      </section>

      {/* Payment Initialization Loading */}
      {isInitializingPayment && (
        <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 backdrop-blur-sm">
          <Card className="w-full max-w-md">
            <CardContent className="p-8 text-center">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
              <h3 className="text-lg font-semibold mb-2">Initializing Payment</h3>
              <p className="text-sm text-muted-foreground">Setting up secure payment gateway...</p>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Payment Gateway */}
      {showPayment && tournament && (
        <PaymentGateway
          amount={tournament.registrationFee}
          orderId={orderId}
          teamName={formData.teamName}
          preInitializedSession={preInitializedSession}
          onSuccess={handlePaymentSuccess}
          onCancel={handlePaymentCancel}
        />
      )}
    </div>
  );
};

export default TournamentDetail;