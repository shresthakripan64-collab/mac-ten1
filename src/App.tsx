import { useEffect, useState } from 'react';
import { Footer } from './components/Footer';
import { Header } from './components/Header';
import { HomeView } from './components/HomeView';
import { WorkspaceView } from './components/WorkspaceView';
import {
  INITIAL_ADMIN_SETTINGS,
  INITIAL_BOOKINGS,
  INITIAL_SERVICES,
  INITIAL_TECHNICIANS,
} from './data/marketplaceData';
import {
  bootstrapMarketplace,
  calculateCommissionBreakdown,
  saveLocalState,
  type MarketplaceState,
} from './lib/store';
import { isSupabaseConfigured, supabase } from './lib/supabase';
import type { BookingRecord, SessionUser } from './types';

function resolveRouteFromHash(): { view: 'home' | 'bookings'; sectionId: string | null } {
  const hash = window.location.hash || '#/';
  if (hash.startsWith('#/bookings')) {
    return { view: 'bookings', sectionId: null };
  }
  const sectionMatch = hash.match(/^#\/?#([a-z-]+)$/i);
  if (sectionMatch) {
    return { view: 'home', sectionId: sectionMatch[1] };
  }
  return { view: 'home', sectionId: null };
}

export default function App() {
  const [route, setRoute] = useState(resolveRouteFromHash);
  const [backendMode, setBackendMode] = useState<'supabase' | 'local'>('local');
  const [preselectedServiceId, setPreselectedServiceId] = useState('');
  const [preselectedTechnicianId, setPreselectedTechnicianId] = useState('');

  const [state, setState] = useState<MarketplaceState>({
    services: INITIAL_SERVICES,
    technicians: INITIAL_TECHNICIANS,
    bookings: INITIAL_BOOKINGS,
    adminSettings: INITIAL_ADMIN_SETTINGS,
    sessionUser: null,
  });

  useEffect(() => {
    let active = true;
    void bootstrapMarketplace().then(({ state: loaded, backendMode: mode }) => {
      if (!active) return;
      setState(loaded);
      setBackendMode(mode);
    });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    const onHashChange = () => {
      const next = resolveRouteFromHash();
      setRoute(next);
      if (next.sectionId) {
        setTimeout(() => {
          document.getElementById(next.sectionId!)?.scrollIntoView({ behavior: 'smooth' });
        }, 50);
      }
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  const updateAndPersist = (updater: (prev: MarketplaceState) => MarketplaceState) => {
    setState((prev) => {
      const next = updater(prev);
      saveLocalState(next);
      return next;
    });
  };

  const navigateView = (view: 'home' | 'bookings') => {
    window.location.hash = view === 'bookings' ? '#/bookings' : '#/';
    setRoute({ view, sectionId: null });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const navigateHomeSection = (sectionId: string) => {
    if (route.view !== 'home') {
      window.location.hash = `#/#${sectionId}`;
      setRoute({ view: 'home', sectionId });
      setTimeout(() => {
        document.getElementById(sectionId)?.scrollIntoView({ behavior: 'smooth' });
      }, 60);
    } else {
      window.location.hash = `#/#${sectionId}`;
      document.getElementById(sectionId)?.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const handleCreateBooking = async (input: {
    customerName: string;
    customerPhone: string;
    cityArea: string;
    serviceId: string;
    technicianId: string | null;
    preferredDate: string;
    issueNotes: string;
  }): Promise<BookingRecord> => {
    const matchedService = state.services.find((s) => s.id === input.serviceId);
    const matchedTech = input.technicianId
      ? state.technicians.find((t) => t.id === input.technicianId)
      : undefined;

    const newBooking: BookingRecord = {
      id: `BK-${Math.floor(2402 + Math.random() * 7500)}`,
      customerName: input.customerName,
      customerPhone: input.customerPhone,
      cityArea: input.cityArea,
      serviceId: input.serviceId,
      serviceTitle: matchedService?.title ?? 'Technical Service',
      technicianId: matchedTech?.id ?? null,
      technicianName: matchedTech?.fullName ?? null,
      preferredDate: input.preferredDate,
      issueNotes: input.issueNotes,
      status: matchedTech ? 'Assigned' : 'Pending',
      serviceAmountNpr: null,
      commissionRatePct: null,
      commissionAmountNpr: null,
      technicianEarningsNpr: null,
      createdAt: new Date().toISOString(),
    };

    if (isSupabaseConfigured && supabase && state.sessionUser) {
      await supabase.from('bookings').insert({
        customer_id: state.sessionUser.id,
        customer_name: newBooking.customerName,
        customer_phone: newBooking.customerPhone,
        city_area: newBooking.cityArea,
        service_id: newBooking.serviceId,
        service_title: newBooking.serviceTitle,
        technician_id: newBooking.technicianId,
        technician_name: newBooking.technicianName,
        preferred_date: newBooking.preferredDate,
        issue_notes: newBooking.issueNotes,
        status: newBooking.status,
      });
    }

    updateAndPersist((prev) => ({
      ...prev,
      bookings: [newBooking, ...prev.bookings],
    }));

    setPreselectedServiceId('');
    setPreselectedTechnicianId('');
    return newBooking;
  };

  const handleAssignBooking = async (bookingId: string, technicianId: string) => {
    const tech = state.technicians.find((t) => t.id === technicianId);
    if (!tech) return;

    if (isSupabaseConfigured && supabase) {
      await supabase
        .from('bookings')
        .update({
          technician_id: tech.id,
          technician_name: tech.fullName,
          status: 'Assigned',
        })
        .eq('id', bookingId);
    }

    updateAndPersist((prev) => ({
      ...prev,
      bookings: prev.bookings.map((b) =>
        b.id === bookingId
          ? {
              ...b,
              technicianId: tech.id,
              technicianName: tech.fullName,
              status: 'Assigned',
            }
          : b,
      ),
    }));
  };

  const handleCompleteBooking = async (bookingId: string, finalAmountNpr: number) => {
    const target = state.bookings.find((b) => b.id === bookingId);
    if (!target) return;
    const service = state.services.find((s) => s.id === target.serviceId);
    const { commissionRatePct, commissionAmountNpr, technicianEarningsNpr } =
      calculateCommissionBreakdown(
        finalAmountNpr,
        service,
        state.adminSettings.defaultCommissionPct,
      );

    if (isSupabaseConfigured && supabase) {
      await supabase
        .from('bookings')
        .update({
          status: 'Completed',
          service_amount: finalAmountNpr,
        })
        .eq('id', bookingId);
    }

    updateAndPersist((prev) => ({
      ...prev,
      bookings: prev.bookings.map((b) =>
        b.id === bookingId
          ? {
              ...b,
              status: 'Completed',
              serviceAmountNpr: finalAmountNpr,
              commissionRatePct,
              commissionAmountNpr,
              technicianEarningsNpr,
            }
          : b,
      ),
      technicians: prev.technicians.map((t) =>
        t.id === target.technicianId
          ? { ...t, completedJobs: t.completedJobs + 1 }
          : t,
      ),
    }));
  };

  const handleCancelBooking = async (bookingId: string) => {
    if (isSupabaseConfigured && supabase) {
      await supabase
        .from('bookings')
        .update({ status: 'Cancelled' })
        .eq('id', bookingId);
    }

    updateAndPersist((prev) => ({
      ...prev,
      bookings: prev.bookings.map((b) =>
        b.id === bookingId ? { ...b, status: 'Cancelled' } : b,
      ),
    }));
  };

  const handleToggleTechnicianVerification = async (technicianId: string) => {
    const target = state.technicians.find((t) => t.id === technicianId);
    if (!target) return;
    const nextVerified = !target.isVerified;

    if (isSupabaseConfigured && supabase) {
      await supabase
        .from('profiles')
        .update({ is_verified: nextVerified })
        .eq('id', technicianId);
    }

    updateAndPersist((prev) => ({
      ...prev,
      technicians: prev.technicians.map((t) =>
        t.id === technicianId ? { ...t, isVerified: nextVerified } : t,
      ),
    }));
  };

  const handleUpdateDefaultCommission = async (ratePct: number) => {
    if (isSupabaseConfigured && supabase) {
      await supabase
        .from('admin_settings')
        .update({ default_commission_rate: ratePct })
        .neq('id', '');
    }

    updateAndPersist((prev) => ({
      ...prev,
      adminSettings: { ...prev.adminSettings, defaultCommissionPct: ratePct },
    }));
  };

  const handleUpdateServiceCommission = async (
    serviceId: string,
    ratePct: number | null,
  ) => {
    if (isSupabaseConfigured && supabase) {
      await supabase
        .from('services')
        .update({ commission_rate: ratePct })
        .eq('id', serviceId);
    }

    updateAndPersist((prev) => ({
      ...prev,
      services: prev.services.map((s) =>
        s.id === serviceId ? { ...s, commissionRatePct: ratePct } : s,
      ),
    }));
  };

  const handleUpdateSessionUser = (user: SessionUser | null) => {
    updateAndPersist((prev) => ({
      ...prev,
      sessionUser: user,
    }));
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900">
      <Header
        currentView={route.view}
        onNavigateHomeSection={navigateHomeSection}
        onNavigateView={navigateView}
      />

      <main className="flex-1">
        {route.view === 'home' ? (
          <HomeView
            services={state.services}
            technicians={state.technicians}
            defaultCommissionPct={state.adminSettings.defaultCommissionPct}
            preselectedServiceId={preselectedServiceId}
            preselectedTechnicianId={preselectedTechnicianId}
            onCreateBooking={handleCreateBooking}
            onOpenBookingsView={() => navigateView('bookings')}
          />
        ) : (
          <WorkspaceView
            bookings={state.bookings}
            technicians={state.technicians}
            services={state.services}
            defaultCommissionPct={state.adminSettings.defaultCommissionPct}
            sessionUser={state.sessionUser}
            backendMode={backendMode}
            onUpdateSessionUser={handleUpdateSessionUser}
            onAssignBooking={handleAssignBooking}
            onCompleteBooking={handleCompleteBooking}
            onCancelBooking={handleCancelBooking}
            onToggleTechnicianVerification={handleToggleTechnicianVerification}
            onUpdateDefaultCommission={handleUpdateDefaultCommission}
            onUpdateServiceCommission={handleUpdateServiceCommission}
            onGoToBookingForm={() => navigateHomeSection('book')}
          />
        )}
      </main>

      <Footer
        onNavigateHomeSection={navigateHomeSection}
        onNavigateView={navigateView}
      />
    </div>
  );
}
