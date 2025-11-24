import { Calendar, MapPin, Trophy, Users } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { useState, useEffect } from 'react';
import { API_BASE, fetchJSON } from '@/lib/api';

interface Tournament {
  id: string;
  name: string;
  date: string;
  time: string;
  location: string;
  prize_pool: string;
  registration_fee: number;
  description: string;
  rules: string;
  poster_url: string;
  status: string;
  teams_registered?: number;
  max_teams?: number;
}

const Events = () => {
  const [tournaments, setTournaments] = useState<Tournament[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchTournaments();
  }, []);

  const fetchTournaments = async () => {
    try {
      setLoading(true);
      const response = await fetchJSON(`${API_BASE}/tournaments`);
      // API returns { success: true, data: [...] } or just array
      const data = response?.data || response;
      const tournamentsArray = Array.isArray(data) ? data : [];
      
      // Normalize field names and poster URLs
      const normalized = tournamentsArray.map((t: any) => {
        const posterUrl = t.posterUrl || t.poster_url;
        const prizePool = t.prizePool || t.prize_pool || '₹0';
        const teamsRegistered = t.teamsRegistered || t.teams_registered || 0;
        const maxTeams = t.maxTeams || t.max_teams || 64;
        const registrationFee = t.registrationFee || t.registration_fee || 0;
        
        return {
          id: t.id,
          name: t.name,
          date: t.date,
          time: t.time,
          location: t.location,
          prize_pool: prizePool,
          registration_fee: registrationFee,
          description: t.description || '',
          rules: t.rules || '',
          poster_url: posterUrl?.startsWith('http') 
            ? posterUrl 
            : (posterUrl ? `${API_BASE.replace(/\/$/, '')}/${posterUrl.replace(/^\/+/, '')}` : '/placeholder.svg'),
          status: t.status || 'Coming Soon',
          teams_registered: teamsRegistered,
          max_teams: maxTeams
        };
      });
      setTournaments(normalized);
    } catch (error) {
      console.error('Failed to fetch tournaments:', error);
      setTournaments([]);
    } finally {
      setLoading(false);
    }
  };

  const upcomingEvents = tournaments.filter(t => t.status === 'Registration Open' || t.status === 'Coming Soon');
  const pastEvents = tournaments.filter(t => t.status === 'Completed');

  return (
    <div className="pt-16 min-h-screen bg-background">
      {/* Hero Section */}
      <section className="section-dark py-20">
        <div className="container mx-auto px-6 text-center">
          <h1 className="text-5xl font-bold mb-6 text-esports-white hero-text">
            Tournament <span className="text-esports-grey">Events</span>
          </h1>
          <p className="text-xl text-esports-grey-light max-w-3xl mx-auto">
            Join the most competitive BGMI tournaments in India. 
            Battle for glory, prizes, and the chance to become legends.
          </p>
        </div>
      </section>

      {/* Upcoming Events */}
      <section className="section-light py-20">
        <div className="container mx-auto px-6">
          <h2 className="text-4xl font-bold text-center mb-12 text-esports-black">
            Upcoming <span className="text-esports-grey">Tournaments</span>
          </h2>
          
          {loading ? (
            <div className="text-center py-12">
              <p className="text-muted-foreground">Loading tournaments...</p>
            </div>
          ) : upcomingEvents.length === 0 ? (
            <div className="text-center py-12">
              <p className="text-muted-foreground">No upcoming tournaments at the moment. Check back soon!</p>
            </div>
          ) : (
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8 max-w-7xl mx-auto">
              {upcomingEvents.map((event) => (
                <Card key={event.id} className="overflow-hidden hover:scale-[1.02] transition-all duration-300 card-premium">
                  <div className="aspect-video overflow-hidden">
                    <img 
                      src={event.poster_url || '/placeholder.svg'} 
                      alt={event.name}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <CardContent className="p-6">
                    <h3 className="text-xl font-bold text-card-foreground mb-2">{event.name}</h3>
                    <div className="space-y-2 text-sm text-muted-foreground mb-4">
                      <div className="flex items-center gap-2">
                        <Calendar size={16} />
                        <span>{new Date(event.date).toLocaleDateString()} at {event.time}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <MapPin size={16} />
                        <span>{event.location}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <Trophy size={16} />
                        <span>{event.prize_pool}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <Users size={16} />
                        <span>{event.teams_registered || 0}/{event.max_teams || 64} Teams</span>
                      </div>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className={`px-3 py-1 rounded-full text-xs font-semibold ${
                        event.status === 'Registration Open' 
                          ? 'bg-green-100 text-green-800' 
                          : 'bg-yellow-100 text-yellow-800'
                      }`}>
                        {event.status === 'Registration Open' ? 'Registration Open' : 'Coming Soon'}
                      </span>
                      <Link to={`/tournament/${event.id}`}>
                        <Button variant="default" size="sm">
                          View Details
                        </Button>
                      </Link>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Past Events */}
      <section className="section-dark py-20">
        <div className="container mx-auto px-6">
          <h2 className="text-4xl font-bold text-center mb-12 text-esports-white">
            Past <span className="text-esports-grey">Tournaments</span>
          </h2>
          
          {pastEvents.length === 0 ? (
            <div className="text-center py-12">
              <p className="text-muted-foreground">No past tournaments to display.</p>
            </div>
          ) : (
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8 max-w-7xl mx-auto">
              {pastEvents.map((event) => (
                <Card key={event.id} className="overflow-hidden hover:scale-[1.02] transition-all duration-300 card-premium bg-card/50">
                  <div className="aspect-video overflow-hidden">
                    <img 
                      src={event.poster_url || '/placeholder.svg'} 
                      alt={event.name}
                      className="w-full h-full object-cover opacity-75"
                    />
                  </div>
                  <CardContent className="p-6">
                    <h3 className="text-xl font-bold text-card-foreground mb-2">{event.name}</h3>
                    <div className="space-y-2 text-sm text-muted-foreground mb-4">
                      <div className="flex items-center gap-2">
                        <Calendar size={16} />
                        <span>{new Date(event.date).toLocaleDateString()}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <MapPin size={16} />
                        <span>{event.location}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <Trophy size={16} />
                        <span>{event.prize_pool}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <Users size={16} />
                        <span>{event.teams_registered || 0} Teams Participated</span>
                      </div>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="px-3 py-1 rounded-full text-xs font-semibold bg-gray-100 text-gray-800">
                        Completed
                      </span>
                      <Link to={`/tournament/${event.id}`}>
                        <Button variant="outline" size="sm">
                          View Results
                        </Button>
                      </Link>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </div>
      </section>
    </div>
  );
};

export default Events;