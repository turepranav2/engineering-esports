import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Users, Calendar, CreditCard, TrendingUp, Trophy, UserCheck, DollarSign } from 'lucide-react';
import { useState, useEffect } from 'react';
import { API_BASE, fetchJSON } from '@/lib/api';

interface Tournament {
  id: string;
  name: string;
  teams_registered?: number;
  status: string;
}

interface Registration {
  id: string;
  team_name: string;
  tournament_id: string;
  amount: number;
  payment_status: string;
  created_at: string;
}

const AdminDashboard = () => {
  const [loading, setLoading] = useState(true);
  const [totalEvents, setTotalEvents] = useState(0);
  const [totalRegistrations, setTotalRegistrations] = useState(0);
  const [totalRevenue, setTotalRevenue] = useState(0);
  const [paidCount, setPaidCount] = useState(0);
  const [pendingCount, setPendingCount] = useState(0);
  const [recentEvents, setRecentEvents] = useState<Array<{ name: string; registrations: number; revenue: string }>>([]);
  const [recentRegistrations, setRecentRegistrations] = useState<Array<{ teamName: string; event: string; amount: string; status: string }>>([]);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      
      // Fetch tournaments and registrations in parallel
      const [tournamentsRes, registrationsRes] = await Promise.all([
        fetchJSON(`${API_BASE}/tournaments`).catch(() => ({ data: [] })),
        fetchJSON(`${API_BASE}/registrations`).catch(() => ({ data: [] }))
      ]);

      // Extract data from response
      const tournaments = Array.isArray(tournamentsRes) ? tournamentsRes : (tournamentsRes?.data || []);
      const registrations = Array.isArray(registrationsRes) ? registrationsRes : (registrationsRes?.data || []);

      // Calculate stats
      setTotalEvents(tournaments.length || 0);
      setTotalRegistrations(registrations.length || 0);
      
      const paidRegistrations = registrations.filter((r: Registration) => r.payment_status === 'Paid');
      const pendingRegistrations = registrations.filter((r: Registration) => r.payment_status === 'Pending');
      setPaidCount(paidRegistrations.length);
      setPendingCount(pendingRegistrations.length);
      
      const revenue = paidRegistrations.reduce((sum: number, r: Registration) => sum + (Number(r.amount) || 0), 0);
      setTotalRevenue(revenue);

      // Get recent events with registration counts
      const eventsWithRegs = tournaments.map((t: Tournament) => {
        const regs = registrations.filter((r: Registration) => String(r.tournament_id) === String(t.id));
        const paidRegs = regs.filter((r: Registration) => r.payment_status === 'Paid');
        const revenue = paidRegs.reduce((sum: number, r: Registration) => sum + (Number(r.amount) || 0), 0);
        return {
          name: t.name,
          registrations: regs.length,
          revenue: `₹${revenue.toLocaleString('en-IN')}`
        };
      }).sort((a, b) => b.registrations - a.registrations).slice(0, 3);

      setRecentEvents(eventsWithRegs);

      // Get recent registrations
      const recentRegs = registrations
        .sort((a: Registration, b: Registration) => 
          new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
        )
        .slice(0, 4)
        .map((r: Registration) => {
          const tournament = tournaments.find((t: Tournament) => String(t.id) === String(r.tournament_id));
          return {
            teamName: r.team_name,
            event: tournament?.name || 'Unknown Tournament',
            amount: `₹${Number(r.amount).toLocaleString('en-IN')}`,
            status: r.payment_status
          };
        });

      setRecentRegistrations(recentRegs);
    } catch (error) {
      console.error('Failed to fetch dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  const paymentSuccessRate = totalRegistrations > 0 
    ? ((paidCount / totalRegistrations) * 100).toFixed(1) 
    : '0';

  const stats = [
    {
      title: 'Total Events',
      value: totalEvents.toString(),
      change: 'All tournaments',
      icon: Calendar,
      color: 'text-blue-600'
    },
    {
      title: 'Registered Teams', 
      value: totalRegistrations.toString(),
      change: 'Total registrations',
      icon: UserCheck,
      color: 'text-purple-600'
    },
    {
      title: 'Total Revenue',
      value: `₹${totalRevenue.toLocaleString('en-IN')}`,
      change: `${paidCount} paid, ${pendingCount} pending`,
      icon: CreditCard,
      color: 'text-green-600'
    },
    {
      title: 'Payment Success Rate',
      value: `${paymentSuccessRate}%`,
      change: `${paidCount} paid, ${pendingCount} pending`,
      icon: TrendingUp,
      color: 'text-orange-600'
    }
  ];

  return (
    <div className="space-y-6">
      {/* Welcome Section */}
      <div>
        <h1 className="text-3xl font-bold text-foreground">Dashboard</h1>
        <p className="text-muted-foreground">Welcome to Engineers Esports Admin Panel</p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {loading ? (
          <div className="col-span-3 text-center py-8">
            <p className="text-muted-foreground">Loading dashboard data...</p>
          </div>
        ) : (
          stats.map((stat) => {
            const Icon = stat.icon;
            return (
              <Card key={stat.title}>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium text-muted-foreground">
                    {stat.title}
                  </CardTitle>
                  <Icon className={`h-5 w-5 ${stat.color}`} />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold text-foreground">{stat.value}</div>
                  <p className="text-xs text-muted-foreground mt-1">{stat.change}</p>
                </CardContent>
              </Card>
            );
          })
        )}
      </div>

      {/* Recent Activity Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recent Events */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Trophy className="h-5 w-5" />
              Recent Events
            </CardTitle>
          </CardHeader>
          <CardContent>
            {loading ? (
              <div className="text-center py-8">
                <p className="text-muted-foreground">Loading...</p>
              </div>
            ) : recentEvents.length === 0 ? (
              <div className="text-center py-8">
                <p className="text-muted-foreground">No events yet</p>
              </div>
            ) : (
              <div className="space-y-4">
                {recentEvents.map((event) => (
                  <div key={event.name} className="flex justify-between items-center p-3 rounded-lg bg-muted/50">
                    <div>
                      <p className="font-medium text-foreground">{event.name}</p>
                      <p className="text-sm text-muted-foreground">
                        {event.registrations} teams registered
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="font-semibold text-foreground">{event.revenue}</p>
                      <p className="text-xs text-muted-foreground">Revenue</p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Recent Registrations */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <TrendingUp className="h-5 w-5" />
              Recent Registrations
            </CardTitle>
          </CardHeader>
          <CardContent>
            {loading ? (
              <div className="text-center py-8">
                <p className="text-muted-foreground">Loading...</p>
              </div>
            ) : recentRegistrations.length === 0 ? (
              <div className="text-center py-8">
                <p className="text-muted-foreground">No registrations yet</p>
              </div>
            ) : (
              <div className="space-y-4">
                {recentRegistrations.map((registration, index) => (
                  <div key={index} className="flex justify-between items-center p-3 rounded-lg bg-muted/50">
                    <div>
                      <p className="font-medium text-foreground">{registration.teamName}</p>
                      <p className="text-sm text-muted-foreground">{registration.event}</p>
                    </div>
                    <div className="text-right">
                      <p className="font-semibold text-foreground">{registration.amount}</p>
                      <span className={`text-xs px-2 py-1 rounded-full ${
                        registration.status === 'Paid' 
                          ? 'bg-green-100 text-green-800' 
                          : 'bg-yellow-100 text-yellow-800'
                      }`}>
                        {registration.status}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default AdminDashboard;