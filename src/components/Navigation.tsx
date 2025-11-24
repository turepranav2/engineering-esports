import { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Menu, X } from 'lucide-react';

const Navigation = () => {
  const [isOpen, setIsOpen] = useState(false);
  const location = useLocation();

  const navItems = [
    { name: 'Home', path: '/' },
    { name: 'About', path: '/about' },
    { name: 'Events', path: '/events' },
    { name: 'Contact', path: '/contact' },
  ];

  const isActive = (path: string) => location.pathname === path;

  return (
    <nav className="fixed top-0 w-full z-50 bg-esports-black/95 backdrop-blur-md border-b border-white/10">
      <div className="container mx-auto px-6">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <Link to="/" className="flex items-center gap-2 hover:opacity-90 transition-opacity">
            <img 
              src="/logo.png" 
              alt="Engineers Esports" 
              className="h-9 w-auto object-contain flex-shrink-0"
              onError={(e) => {
                // Hide image if it fails to load, text will show
                (e.target as HTMLImageElement).style.display = 'none';
              }}
            />
            <div className="hidden sm:flex items-baseline gap-1">
              <span className="text-esports-white text-base font-bold tracking-tight">ENGINEERS</span>
              <span className="text-esports-grey text-base font-medium">eSports</span>
            </div>
          </Link>

          {/* Desktop Navigation */}
          <div className="hidden md:flex space-x-8">
            {navItems.map((item) => (
              <Link
                key={item.name}
                to={item.path}
                className={`font-semibold tracking-wide transition-all duration-300 ${
                  isActive(item.path)
                    ? 'text-esports-white border-b-2 border-esports-white pb-1'
                    : 'text-esports-grey hover:text-esports-white'
                }`}
              >
                {item.name}
              </Link>
            ))}
          </div>

          {/* Mobile Menu Button */}
          <button
            className="md:hidden text-esports-white"
            onClick={() => setIsOpen(!isOpen)}
          >
            {isOpen ? <X size={24} /> : <Menu size={24} />}
          </button>
        </div>

        {/* Mobile Navigation */}
        {isOpen && (
          <div className="md:hidden py-4 border-t border-white/10">
            {navItems.map((item) => (
              <Link
                key={item.name}
                to={item.path}
                className={`block py-3 font-semibold tracking-wide transition-all duration-300 ${
                  isActive(item.path)
                    ? 'text-esports-white'
                    : 'text-esports-grey hover:text-esports-white'
                }`}
                onClick={() => setIsOpen(false)}
              >
                {item.name}
              </Link>
            ))}
          </div>
        )}
      </div>
    </nav>
  );
};

export default Navigation;