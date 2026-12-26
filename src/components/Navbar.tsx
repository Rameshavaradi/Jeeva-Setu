import { Menu, X } from 'lucide-react';
import { useState } from 'react';
import { AppView, UserProfile } from '../types';

interface NavbarProps {
  currentUser: UserProfile | null;
  onNavigate: (view: AppView) => void;
  onOpenEmergency: () => void;
}

export function Navbar({
  currentUser,
  onNavigate,
  onOpenEmergency,
}: NavbarProps) {
  const [menuOpen, setMenuOpen] = useState(false);

  const handlePortalClick = () => {
    if (!currentUser) {
      onNavigate('login');
      return;
    }
    if (currentUser.role === 'hospital') onNavigate('hospital-dashboard');
    else if (currentUser.role === 'police') onNavigate('police-dashboard');
    else if (currentUser.role === 'admin') onNavigate('admin-dashboard');
    else onNavigate('user-dashboard');
  };

  return (
    <header className="sticky top-0 z-40 w-full bg-white/95 backdrop-blur-md border-b border-slate-200">
      <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between gap-8">
        {/* Zone 1: Single-element brand wordmark */}
        <a
          href="#top"
          onClick={(e) => {
            e.preventDefault();
            onNavigate('landing');
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
          className="font-display text-xl font-bold tracking-tight text-navy-900 whitespace-nowrap shrink-0"
        >
          RakshaGrid AI
        </a>

        {/* Zone 2: 5 concise single-line nav links */}
        <nav
          aria-label="Primary navigation"
          className="hidden md:flex items-center gap-7 text-sm font-medium text-slate-600"
        >
          <a
            href="#capabilities"
            className="hover:text-navy-900 transition-colors whitespace-nowrap shrink-0"
          >
            Platform
          </a>
          <a
            href="#detection"
            className="hover:text-navy-900 transition-colors whitespace-nowrap shrink-0"
          >
            Detection
          </a>
          <a
            href="#workflow"
            className="hover:text-navy-900 transition-colors whitespace-nowrap shrink-0"
          >
            How It Works
          </a>
          <button
            type="button"
            onClick={handlePortalClick}
            className="hover:text-navy-900 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            {currentUser ? 'Dashboard' : 'Login'}
          </button>
          <a
            href="#contact"
            className="hover:text-navy-900 transition-colors whitespace-nowrap shrink-0"
          >
            Contact
          </a>
        </nav>

        {/* Zone 3: 1 primary action */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={onOpenEmergency}
            className="px-4 py-2 text-sm font-semibold text-white bg-emergency-600 hover:bg-emergency-700 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            Report Emergency
          </button>
          <button
            type="button"
            aria-label={menuOpen ? 'Close menu' : 'Open menu'}
            onClick={() => setMenuOpen((prev) => !prev)}
            className="md:hidden p-2 text-navy-900 hover:bg-slate-100 rounded-lg"
          >
            {menuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile drawer */}
      {menuOpen && (
        <div className="md:hidden border-t border-slate-200 bg-white px-6 py-4 space-y-3">
          {[
            { label: 'Platform', href: '#capabilities' },
            { label: 'Detection', href: '#detection' },
            { label: 'How It Works', href: '#workflow' },
            { label: 'Contact', href: '#contact' },
          ].map((item) => (
            <a
              key={item.href}
              href={item.href}
              onClick={() => setMenuOpen(false)}
              className="block py-2 text-sm font-medium text-slate-700 hover:text-navy-900"
            >
              {item.label}
            </a>
          ))}
          <button
            type="button"
            onClick={() => {
              setMenuOpen(false);
              handlePortalClick();
            }}
            className="block w-full text-left py-2 text-sm font-semibold text-teal-700"
          >
            {currentUser ? 'Open Dashboard' : 'Login / Register'}
          </button>
        </div>
      )}
    </header>
  );
}
