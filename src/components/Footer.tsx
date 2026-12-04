interface FooterProps {
  onNavigateHomeSection: (sectionId: string) => void;
  onNavigateView: (view: 'home' | 'bookings') => void;
}

export function Footer({ onNavigateHomeSection, onNavigateView }: FooterProps) {
  return (
    <footer className="border-t border-slate-200 bg-white">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          <div className="md:col-span-2">
            <a
              href="#/"
              onClick={(e) => {
                e.preventDefault();
                onNavigateView('home');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className="font-display text-lg font-extrabold tracking-tight text-navy"
            >
              Micten
            </a>
            <p className="mt-3 text-sm text-slate-600 max-w-md leading-relaxed">
              Technical service marketplace connecting households and businesses in Nepal with
              skilled electrical, plumbing, appliance, and AC repair technicians.
            </p>
            <p className="mt-3 text-xs text-slate-500">
              Kathmandu · Lalitpur · Bhaktapur · Pokhara
            </p>
          </div>

          <div>
            <h3 className="text-sm font-semibold text-slate-900">Marketplace</h3>
            <ul className="mt-3 space-y-2 text-sm text-slate-600">
              <li>
                <button
                  type="button"
                  onClick={() => onNavigateHomeSection('services')}
                  className="hover:text-navy transition-colors cursor-pointer"
                >
                  Service Catalog
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigateHomeSection('technicians')}
                  className="hover:text-navy transition-colors cursor-pointer"
                >
                  Technicians
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigateHomeSection('book')}
                  className="hover:text-navy transition-colors cursor-pointer"
                >
                  Book a Technician
                </button>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-sm font-semibold text-slate-900">Operations</h3>
            <ul className="mt-3 space-y-2 text-sm text-slate-600">
              <li>
                <button
                  type="button"
                  onClick={() => onNavigateView('bookings')}
                  className="hover:text-navy transition-colors cursor-pointer"
                >
                  Customer Bookings
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigateView('bookings')}
                  className="hover:text-navy transition-colors cursor-pointer"
                >
                  Technician & Admin Portal
                </button>
              </li>
              <li>
                <span className="text-slate-500">support@micten.com.np</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 pt-6 border-t border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-xs text-slate-500">
          <p>© {new Date().getFullYear()} Micten Technical Service Marketplace. Nepal.</p>
          <p>Privacy Policy · Terms of Service · Transparent 10% platform commission</p>
        </div>
      </div>
    </footer>
  );
}
