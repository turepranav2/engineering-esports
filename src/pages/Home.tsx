import { Link } from 'react-router-dom';
import { ChevronRight, Trophy, Users, Calendar } from 'lucide-react';
import { useState, useEffect } from 'react';
import { API_BASE, fetchJSON } from '@/lib/api';
import heroImage from '@/assets/hero-bg.jpg';

interface Tournament {
  id: string;
  name: string;
  date: string;
  time: string;
  location: string;
  prizePool?: string;
  prize_pool?: string;
  teamsRegistered?: number;
  teams_registered?: number;
  status: string;
  posterUrl?: string;
  poster_url?: string;
  maxTeams?: number;
  max_teams?: number;
}

const Home = () => {
  const [nextEvent, setNextEvent] = useState<Tournament | null>(null);
  const [featuredEvents, setFeaturedEvents] = useState<Tournament[]>([]);
  const [totalPrizePool, setTotalPrizePool] = useState<string>('₹0');
  const [totalTeams, setTotalTeams] = useState<number>(0);
  const [daysUntilEvent, setDaysUntilEvent] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    try {
      setLoading(true);
      const response = await fetchJSON(`${API_BASE}/tournaments`);
      // API returns { success: true, data: [...] } or just array
      const data = response?.data || response;
      const tournaments: Tournament[] = Array.isArray(data) ? data : [];
      
      // Find next upcoming event
      const upcoming = tournaments
        .filter(t => t.status === 'Registration Open' || t.status === 'Coming Soon')
        .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime())[0];
      
      if (upcoming) {
        setNextEvent(upcoming);
        const eventDate = new Date(upcoming.date);
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        eventDate.setHours(0, 0, 0, 0);
        const diffTime = eventDate.getTime() - today.getTime();
        const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
        setDaysUntilEvent(diffDays > 0 ? diffDays : 0);
      }

      // Get featured events (upcoming, sorted by date, limit to 3 most recent)
      const featured = tournaments
        .filter(t => t.status === 'Registration Open' || t.status === 'Coming Soon')
        .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime())
        .slice(0, 3);
      setFeaturedEvents(featured);

      // Calculate total prize pool (sum of all upcoming tournaments)
      const totalPool = tournaments
        .filter(t => t.status === 'Registration Open' || t.status === 'Coming Soon')
        .reduce((sum, t) => {
          const poolStr = t.prizePool || t.prize_pool || '0';
          const pool = parseInt(poolStr.toString().replace(/[₹,]/g, '')) || 0;
          return sum + pool;
        }, 0);
      setTotalPrizePool(`₹${totalPool.toLocaleString('en-IN')}`);

      // Calculate total registered teams
      const total = tournaments.reduce((sum, t) => sum + (t.teamsRegistered || t.teams_registered || 0), 0);
      setTotalTeams(total);
    } catch (error) {
      console.error('Failed to fetch stats:', error);
    } finally {
      setLoading(false);
    }
  };
  
  return (
    <>
      {/* Hero Section */}
      <section 
        className="section-hero flex items-center justify-center relative overflow-hidden"
        style={{
          backgroundImage: `linear-gradient(rgba(0, 0, 0, 0.7), rgba(0, 0, 0, 0.8)), url(${heroImage})`,
          backgroundSize: 'cover',
          backgroundPosition: 'center',
        }}
      >
        <div className="container mx-auto px-6 text-center relative z-10">
          <h1 className="hero-text text-5xl md:text-7xl text-esports-white mb-6">
            Engineered to Win.
            <br />
            <span className="text-esports-grey">Built to Last.</span>
          </h1>
          <p className="text-xl md:text-2xl text-esports-grey-light mb-8 max-w-3xl mx-auto">
            Pioneering the future of BGMI tournaments and esports events.
          </p>
          <Link 
            to="/events" 
            className="btn-hero inline-flex items-center gap-2 rounded-lg"
          >
            Join the Action
            <ChevronRight size={20} />
          </Link>
        </div>
      </section>

      {/* Highlights Section */}
      <section className="section-dark py-20">
        <div className="container mx-auto px-6">
          <h2 className="text-4xl font-bold text-center mb-12 text-esports-white">
            Tournament <span className="text-esports-grey">Highlights</span>
          </h2>
          
          <div className="grid md:grid-cols-3 gap-8 mb-16">
            {/* Upcoming Event Card */}
            <div className="card-premium p-8 rounded-xl text-center">
              <Calendar className="w-12 h-12 text-esports-white mx-auto mb-4" />
              <h3 className="text-xl font-bold text-esports-white mb-2">Next Event</h3>
              {loading ? (
                <div className="text-esports-grey">Loading...</div>
              ) : nextEvent ? (
                <>
                  <p className="text-esports-grey mb-4">{nextEvent.name}</p>
                  <div className="text-2xl font-bold text-esports-white">
                    {daysUntilEvent !== null ? `${daysUntilEvent} Days` : 'TBA'}
                  </div>
                  <p className="text-esports-grey-light text-sm">to go</p>
                </>
              ) : (
                <>
                  <p className="text-esports-grey mb-4">No upcoming events</p>
                  <div className="text-2xl font-bold text-esports-white">-</div>
                  <p className="text-esports-grey-light text-sm">Check back soon</p>
                </>
              )}
            </div>

            {/* Prize Pool Card */}
            <div className="card-premium p-8 rounded-xl text-center">
              <Trophy className="w-12 h-12 text-esports-white mx-auto mb-4" />
              <h3 className="text-xl font-bold text-esports-white mb-2">Prize Pool</h3>
              <p className="text-esports-grey mb-4">Total Rewards</p>
              <div className="text-2xl font-bold text-esports-white">
                {loading ? '...' : totalPrizePool}
              </div>
              <p className="text-esports-grey-light text-sm">and growing</p>
            </div>

            {/* Teams Card */}
            <div className="card-premium p-8 rounded-xl text-center">
              <Users className="w-12 h-12 text-esports-white mx-auto mb-4" />
              <h3 className="text-xl font-bold text-esports-white mb-2">Teams</h3>
              <p className="text-esports-grey mb-4">Registered Teams</p>
              <div className="text-2xl font-bold text-esports-white">
                {loading ? '...' : totalTeams > 0 ? `${totalTeams}+` : '0'}
              </div>
              <p className="text-esports-grey-light text-sm">and counting</p>
            </div>
          </div>

          {/* Featured Events Section */}
          {featuredEvents.length > 0 && (
            <div className="mt-16">
              <h3 className="text-3xl font-bold text-center mb-8 text-esports-white">
                Featured <span className="text-esports-grey">Events</span>
              </h3>
              <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6 max-w-7xl mx-auto">
                {featuredEvents.map((event) => {
                  const posterUrl = event.posterUrl || event.poster_url || '/placeholder.svg';
                  const prizePool = event.prizePool || event.prize_pool || '₹0';
                  const teamsRegistered = event.teamsRegistered || event.teams_registered || 0;
                  const maxTeams = event.maxTeams || event.max_teams || 64;
                  
                  return (
                    <Link 
                      key={event.id} 
                      to={`/tournament/${event.id}`}
                      className="card-premium rounded-xl overflow-hidden hover:scale-[1.02] transition-all duration-300"
                    >
                      <div className="aspect-video overflow-hidden">
                        <img 
                          src={posterUrl} 
                          alt={event.name}
                          className="w-full h-full object-cover"
                          onError={(e) => {
                            (e.target as HTMLImageElement).src = '/placeholder.svg';
                          }}
                        />
                      </div>
                      <div className="p-6">
                        <h4 className="text-xl font-bold text-esports-white mb-3">{event.name}</h4>
                        <div className="space-y-2 text-sm text-esports-grey-light mb-4">
                          <div className="flex items-center gap-2">
                            <Calendar size={14} />
                            <span>{new Date(event.date).toLocaleDateString()} at {event.time}</span>
                          </div>
                          <div className="flex items-center gap-2">
                            <Trophy size={14} />
                            <span>{prizePool}</span>
                          </div>
                          <div className="flex items-center gap-2">
                            <Users size={14} />
                            <span>{teamsRegistered}/{maxTeams} Teams</span>
                          </div>
                        </div>
                        <div className="flex items-center justify-between">
                          <span className={`px-3 py-1 rounded-full text-xs font-semibold ${
                            event.status === 'Registration Open' 
                              ? 'bg-green-500/20 text-green-300' 
                              : 'bg-yellow-500/20 text-yellow-300'
                          }`}>
                            {event.status}
                          </span>
                          <ChevronRight size={18} className="text-esports-grey" />
                        </div>
                      </div>
                    </Link>
                  );
                })}
              </div>
            </div>
          )}

          {/* CTA Section */}
          <div className="text-center mt-12">
            <Link 
              to="/events" 
              className="btn-outline inline-flex items-center gap-2 rounded-lg"
            >
              View All Events
              <ChevronRight size={18} />
            </Link>
          </div>
        </div>
      </section>

      {/* Core Message Section */}
      <section className="section-light py-20">
        <div className="container mx-auto px-6 text-center">
          <h2 className="text-4xl font-bold mb-8 text-esports-black">
            Our <span className="text-esports-grey">Mission</span>
          </h2>
          <p className="text-xl text-esports-grey-dark max-w-4xl mx-auto leading-relaxed">
            At Engineers Esports, we're not just organizing tournaments – we're building 
            the future of competitive gaming in India. Our commitment to excellence, 
            innovation, and community drives every event we create.
          </p>
          <div className="mt-12">
            <Link 
              to="/about" 
              className="inline-flex items-center gap-2 text-esports-black border-2 border-esports-black px-6 py-3 rounded-lg font-bold hover:bg-esports-black hover:text-esports-white transition-all duration-300"
            >
              Learn More About Us
              <ChevronRight size={18} />
            </Link>
          </div>
        </div>
      </section>
    </>
  );
};

export default Home;