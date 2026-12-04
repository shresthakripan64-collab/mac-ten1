import { Menu, X } from 'lucide-react';
import { useState } from 'react';

interface HeaderProps {
  currentView: 'home' | 'bookings';
  onNavigateHomeSection: (sectionId: string) => void;
  onNavigateView: (view: 'home' | 'bookings') => void;
}

export function Header({
  currentView,
  onNavigateHomeSection,
  onNavigateView,
}: HeaderProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleSectionClick = (sectionId: string) => {
    setMobileMenuOpen(false);
    onNavigateHomeSection(sectionId);
  };

  const handleViewClick = (view: 'home' | 'bookings') => {
    setMobileMenuOpen(false);
    onNavigateView(view);
  };

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-sm border-b border-slate-200">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-8">
        {/* Zone 1: Single text element wordmark */}
        <a
          href="#/"
          onClick={(e) => {
            e.preventDefault();
            handleViewClick('home');
          }}
          className="font-display text-xl font-extrabold tracking-tight text-navy whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-volt rounded"
        >
          Micten
        </a>

        {/* Zone 2: 4 concise single-line navigation links */}
        <nav
          aria-label="Primary navigation"
          className="hidden md:flex items-center gap-7 text-sm font-medium text-slate-600"
        >
          <a
            href="#/#services"
            onClick={(e) => {
              e.preventDefault();
              handleSectionClick('services');
            }}
            className="hover:text-navy hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
          >
            Services
          </a>
          <a
            href="#/#technicians"
            onClick={(e) => {
              e.preventDefault();
              handleSectionClick('technicians');
            }}
            className="hover:text-navy hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
          >
            Technicians
          </a>
          <a
            href="#/#how-it-works"
            onClick={(e) => {
              e.preventDefault();
              handleSectionClick('how-it-works');
            }}
            className="hover:text-navy hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
          >
            How It Works
          </a>
          <a
            href="#/bookings"
            onClick={(e) => {
              e.preventDefault();
              handleViewClick('bookings');
            }}
            className={`transition-colors whitespace-nowrap shrink-0 ${
              currentView === 'bookings'
                ? 'text-volt font-semibold underline underline-offset-4'
                : 'hover:text-navy hover:underline underline-offset-4'
            }`}
          >
            Bookings
          </a>
        </nav>

        {/* Zone 3: 1 primary action */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={() => handleSectionClick('book')}
            className="hidden sm:inline-flex items-center justify-center px-4 py-2 text-sm font-semibold text-white bg-volt rounded-lg hover:bg-blue-700 transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-volt"
          >
            Book a Technician
          </button>

          <button
            type="button"
            aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileMenuOpen}
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            className="md:hidden inline-flex items-center justify-center w-11 h-11 rounded-lg border border-slate-200 text-slate-700 hover:bg-slate-100 transition-colors cursor-pointer"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {mobileMenuOpen && (
        <div className="md:hidden border-t border-slate-200 bg-white px-4 py-4 space-y-2">
          <button
            type="button"
            onClick={() => handleSectionClick('services')}
            className="block w-full text-left px-3 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50 rounded-lg cursor-pointer"
          >
            Services
          </button>
          <button
            type="button"
            onClick={() => handleSectionClick('technicians')}
            className="block w-full text-left px-3 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50 rounded-lg cursor-pointer"
          >
            Technicians
          </button>
          <button
            type="button"
            onClick={() => handleSectionClick('how-it-works')}
            className="block w-full text-left px-3 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50 rounded-lg cursor-pointer"
          >
            How It Works
          </button>
          <button
            type="button"
            onClick={() => handleViewClick('bookings')}
            className="block w-full text-left px-3 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50 rounded-lg cursor-pointer"
          >
            Bookings & Dashboard
          </button>
          <button
            type="button"
            onClick={() => handleSectionClick('book')}
            className="w-full mt-2 px-4 py-2.5 text-sm font-semibold text-white bg-volt rounded-lg hover:bg-blue-700 transition-colors cursor-pointer"
          >
            Book a Technician
          </button>
        </div>
      )}
    </header>
  );
}
