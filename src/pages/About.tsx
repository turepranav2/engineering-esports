import { useState, useEffect } from 'react';
import { API_BASE, fetchJSON } from '@/lib/api';

interface TeamMember {
  id: number;
  name: string;
  role: string;
  email: string;
  contact?: string | null;
  photoUrl?: string | null;
}

const About = () => {
  const [teamMembers, setTeamMembers] = useState<TeamMember[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchTeamMembers();
  }, []);

  const fetchTeamMembers = async () => {
    try {
      setLoading(true);
      const response = await fetchJSON(`${API_BASE}/team-members`);
      // API returns { success: true, data: [...], message: "..." }
      const data = response?.data || response;
      if (Array.isArray(data)) {
        setTeamMembers(data);
      } else {
        console.warn('Unexpected response format:', response);
        setTeamMembers([]);
      }
    } catch (error: any) {
      console.error('Failed to fetch team members:', error);
      // Set empty array on error to prevent loading issues
      setTeamMembers([]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="pt-16">
      {/* Introduction Section */}
      <section className="section-dark py-20">
        <div className="container mx-auto px-6">
          <div className="max-w-4xl mx-auto text-center">
            <h1 className="text-5xl font-bold mb-8 text-esports-white">
              About <span className="text-esports-grey">Engineers Esports</span>
            </h1>
            <p className="text-xl text-esports-grey-light leading-relaxed mb-8">
              Founded by passionate engineers and gaming enthusiasts, Engineers Esports 
              represents the perfect fusion of technical excellence and competitive gaming spirit.
            </p>
            <p className="text-lg text-esports-grey leading-relaxed">
              We believe that the future of esports lies in precision, innovation, and community. 
              Our mission is to create world-class tournament experiences that showcase the 
              incredible talent within India's BGMI community while setting new standards 
              for competitive integrity and production quality.
            </p>
          </div>
        </div>
      </section>

      {/* Core Team Section */}
      <section className="section-light py-20">
        <div className="container mx-auto px-6">
          <h2 className="text-4xl font-bold text-center mb-4 text-esports-black">
            Our <span className="text-esports-grey">Core Team</span>
          </h2>
          <p className="text-center text-esports-grey-dark mb-16 text-lg">
            Meet the engineers behind the esports revolution
          </p>

          {/* Team Grid */}
          {loading ? (
            <div className="text-center py-12">
              <p className="text-esports-grey-dark text-lg">Loading team members...</p>
            </div>
          ) : teamMembers.length === 0 ? (
            <div className="text-center py-12">
              <p className="text-esports-grey-dark text-lg">
                Team members will be displayed here once added through the admin panel.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
              {teamMembers.map((member) => (
                <div 
                  key={member.id}
                  className="bg-white rounded-xl p-6 text-center shadow-lg hover:shadow-xl transition-all duration-300 hover:scale-105"
                >
                <div className="w-24 h-24 mx-auto mb-4 rounded-full overflow-hidden bg-esports-grey-light">
                  {member.photoUrl && member.photoUrl !== '/placeholder.svg' ? (
                    <img 
                      src={member.photoUrl} 
                      alt={member.name}
                      className="w-full h-full object-cover filter grayscale hover:grayscale-0 transition-all duration-300"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center bg-esports-grey-light">
                      <span className="text-2xl font-bold text-esports-grey">
                        {member.name.charAt(0)}
                      </span>
                    </div>
                  )}
                </div>
                  <h3 className="text-lg font-bold text-esports-black mb-1">
                    {member.name}
                  </h3>
                  <p className="text-esports-grey font-medium">
                    {member.role}
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Mission & Values */}
      <section className="section-dark py-20">
        <div className="container mx-auto px-6">
          <div className="grid md:grid-cols-2 gap-12 items-center">
            <div>
              <h2 className="text-4xl font-bold mb-6 text-esports-white">
                Our <span className="text-esports-grey">Vision</span>
              </h2>
              <p className="text-lg text-esports-grey-light leading-relaxed mb-6">
                To become India's premier esports organization, known for innovation, 
                integrity, and world-class tournament production.
              </p>
              <ul className="space-y-3 text-esports-grey-light">
                <li className="flex items-center">
                  <span className="w-2 h-2 bg-esports-white rounded-full mr-3"></span>
                  Excellence in tournament organization
                </li>
                <li className="flex items-center">
                  <span className="w-2 h-2 bg-esports-white rounded-full mr-3"></span>
                  Community-first approach
                </li>
                <li className="flex items-center">
                  <span className="w-2 h-2 bg-esports-white rounded-full mr-3"></span>
                  Innovation in gaming technology
                </li>
                <li className="flex items-center">
                  <span className="w-2 h-2 bg-esports-white rounded-full mr-3"></span>
                  Transparent and fair competition
                </li>
              </ul>
            </div>
            <div className="text-center">
              <div className="card-premium p-8 rounded-xl">
                <h3 className="text-2xl font-bold text-esports-white mb-4">Our Impact</h3>
                <p className="text-esports-grey-light leading-relaxed">
                  We're committed to creating world-class esports experiences that bring together 
                  passionate gamers, innovative technology, and a thriving community. Every tournament 
                  we organize is a step towards building India's premier esports ecosystem.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Final Statement */}
      <section className="section-light py-16">
        <div className="container mx-auto px-6 text-center">
          <h2 className="text-3xl font-bold text-esports-black mb-4">
            "Together, we build the future of <span className="text-esports-grey">esports</span>."
          </h2>
          <p className="text-esports-grey-dark text-lg">
            Join us on our journey to elevate Indian esports to global standards.
          </p>
        </div>
      </section>
    </div>
  );
};

export default About;