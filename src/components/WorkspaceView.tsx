import { Check, ShieldCheck, X } from 'lucide-react';
import { useState, type FormEvent } from 'react';
import { isSupabaseConfigured, supabase } from '../lib/supabase';
import type {
  BookingRecord,
  BookingStatus,
  ServiceItem,
  SessionUser,
  TechnicianProfile,
  UserRole,
} from '../types';

interface WorkspaceViewProps {
  bookings: BookingRecord[];
  technicians: TechnicianProfile[];
  services: ServiceItem[];
  defaultCommissionPct: number;
  sessionUser: SessionUser | null;
  backendMode: 'supabase' | 'local';
  onUpdateSessionUser: (user: SessionUser | null) => void;
  onAssignBooking: (bookingId: string, technicianId: string) => Promise<void>;
  onCompleteBooking: (bookingId: string, finalAmountNpr: number) => Promise<void>;
  onCancelBooking: (bookingId: string) => Promise<void>;
  onToggleTechnicianVerification: (technicianId: string) => Promise<void>;
  onUpdateDefaultCommission: (ratePct: number) => Promise<void>;
  onUpdateServiceCommission: (serviceId: string, ratePct: number | null) => Promise<void>;
  onGoToBookingForm: () => void;
}

export function WorkspaceView({
  bookings,
  technicians,
  services,
  defaultCommissionPct,
  sessionUser,
  backendMode,
  onUpdateSessionUser,
  onAssignBooking,
  onCompleteBooking,
  onCancelBooking,
  onToggleTechnicianVerification,
  onUpdateDefaultCommission,
  onUpdateServiceCommission,
  onGoToBookingForm,
}: WorkspaceViewProps) {
  const [activeTab, setActiveTab] = useState<'customer' | 'technician' | 'admin'>('customer');
  const [statusFilter, setStatusFilter] = useState<'All' | BookingStatus>('All');
  const [completionAmounts, setCompletionAmounts] = useState<Record<string, string>>({});
  const [completionError, setCompletionError] = useState<string>('');
  const [commissionDraft, setCommissionDraft] = useState<string>(String(defaultCommissionPct));

  // Auth form state
  const [authMode, setAuthMode] = useState<'signin' | 'signup'>('signin');
  const [authName, setAuthName] = useState('');
  const [authEmail, setAuthEmail] = useState('');
  const [authPassword, setAuthPassword] = useState('');
  const [authMessage, setAuthMessage] = useState('');
  const [authError, setAuthError] = useState('');
  const [authBusy, setAuthBusy] = useState(false);

  const filteredBookings =
    statusFilter === 'All'
      ? bookings
      : bookings.filter((b) => b.status === statusFilter);

  const completedBookings = bookings.filter((b) => b.status === 'Completed');
  const totalGrossNpr = completedBookings.reduce(
    (sum, item) => sum + (item.serviceAmountNpr ?? 0),
    0,
  );
  const totalCommissionNpr = completedBookings.reduce(
    (sum, item) => sum + (item.commissionAmountNpr ?? 0),
    0,
  );
  const totalTechEarningsNpr = completedBookings.reduce(
    (sum, item) => sum + (item.technicianEarningsNpr ?? 0),
    0,
  );

  const handleAuthSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setAuthError('');
    setAuthMessage('');

    if (!authEmail.includes('@')) {
      setAuthError('Enter a valid email address.');
      return;
    }
    if (authPassword.length < 6) {
      setAuthError('Password must be at least 6 characters.');
      return;
    }

    if (isSupabaseConfigured && supabase) {
      setAuthBusy(true);
      try {
        if (authMode === 'signup') {
          const { data, error } = await supabase.auth.signUp({
            email: authEmail.trim(),
            password: authPassword,
            options: {
              data: {
                full_name: authName.trim() || authEmail.split('@')[0],
                role: 'customer',
              },
            },
          });
          if (error) throw error;
          if (data.user) {
            onUpdateSessionUser({
              id: data.user.id,
              fullName: authName.trim() || authEmail.split('@')[0],
              email: authEmail.trim(),
              role: 'customer',
            });
            setAuthMessage('Account created and signed in.');
          } else {
            setAuthMessage('Check your email inbox to confirm your registration.');
          }
        } else {
          const { data, error } = await supabase.auth.signInWithPassword({
            email: authEmail.trim(),
            password: authPassword,
          });
          if (error) throw error;
          if (data.user) {
            const { data: profile } = await supabase
              .from('profiles')
              .select('full_name, role')
              .eq('id', data.user.id)
              .maybeSingle();

            onUpdateSessionUser({
              id: data.user.id,
              fullName: String(profile?.full_name ?? authEmail.split('@')[0]),
              email: authEmail.trim(),
              role: (profile?.role as UserRole) ?? 'customer',
            });
            setAuthMessage('Signed in successfully.');
          }
        }
      } catch (err) {
        setAuthError(err instanceof Error ? err.message : 'Authentication failed.');
      } finally {
        setAuthBusy(false);
      }
      return;
    }

    // Local session mode when Supabase env vars are not yet configured
    onUpdateSessionUser({
      id: `local-${Date.now()}`,
      fullName: authName.trim() || authEmail.split('@')[0],
      email: authEmail.trim(),
      role: 'customer',
    });
    setAuthMessage('Signed in to local workspace session.');
  };

  const handleSignOut = async () => {
    if (isSupabaseConfigured && supabase) {
      await supabase.auth.signOut();
    }
    onUpdateSessionUser(null);
    setAuthMessage('');
  };

  const handleCompleteSubmit = async (bookingId: string) => {
    setCompletionError('');
    const rawVal = completionAmounts[bookingId] ?? '';
    const amount = Number(rawVal);
    if (!Number.isFinite(amount) || amount <= 0) {
      setCompletionError(`Enter a valid final repair amount in NPR for ${bookingId}.`);
      return;
    }
    await onCompleteBooking(bookingId, Math.round(amount));
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-10 sm:py-12">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-8 border-b border-slate-200">
        <div>
          <p className="text-xs font-medium text-slate-500">
            Micten Workspace · {backendMode === 'supabase' ? 'Supabase Connected' : 'Local Preview Mode'}
          </p>
          <h1 className="mt-2 font-display text-2xl sm:text-3xl font-bold text-navy tracking-tight">
            Bookings, Dispatch & Commission Ledger
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div
            role="tablist"
            aria-label="Workspace role view"
            className="inline-flex items-center gap-1 p-1 bg-slate-200/70 rounded-lg"
          >
            {(
              [
                ['customer', 'Customer Bookings'],
                ['technician', 'Technician Jobs'],
                ['admin', 'Admin & Approvals'],
              ] as const
            ).map(([key, label]) => (
              <button
                key={key}
                type="button"
                role="tab"
                aria-selected={activeTab === key}
                onClick={() => setActiveTab(key)}
                className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  activeTab === key
                    ? 'bg-white text-navy shadow-sm'
                    : 'text-slate-600 hover:text-navy'
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={onGoToBookingForm}
            className="px-4 py-2 text-xs font-semibold text-white bg-volt rounded-lg hover:bg-blue-700 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            New Booking
          </button>
        </div>
      </div>

      {/* Account Bar */}
      <div className="mt-6 bg-white border border-slate-200 rounded-xl p-5">
        {sessionUser ? (
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <p className="text-sm font-semibold text-navy">
                Signed in as {sessionUser.fullName}
              </p>
              <p className="text-xs text-slate-500 mt-0.5">
                {sessionUser.email} · Role: {sessionUser.role}
              </p>
            </div>
            <button
              type="button"
              onClick={handleSignOut}
              className="px-3.5 py-2 text-xs font-semibold text-slate-700 bg-slate-100 rounded-lg hover:bg-slate-200 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Sign Out
            </button>
          </div>
        ) : (
          <form
            onSubmit={handleAuthSubmit}
            className="grid grid-cols-1 md:grid-cols-12 gap-3 items-end"
            noValidate
          >
            <div className="md:col-span-3">
              <div className="flex items-center justify-between mb-1">
                <span className="text-xs font-semibold text-slate-700">
                  {authMode === 'signin' ? 'Sign In' : 'Register Account'}
                </span>
                <button
                  type="button"
                  onClick={() => {
                    setAuthMode((m) => (m === 'signin' ? 'signup' : 'signin'));
                    setAuthError('');
                  }}
                  className="text-xs font-medium text-volt hover:underline cursor-pointer"
                >
                  {authMode === 'signin' ? 'Need an account?' : 'Have an account?'}
                </button>
              </div>
              {authMode === 'signup' ? (
                <input
                  type="text"
                  value={authName}
                  onChange={(e) => setAuthName(e.target.value)}
                  placeholder="Full name"
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-volt"
                />
              ) : (
                <p className="text-xs text-slate-500 py-2">
                  {backendMode === 'supabase'
                    ? 'Authenticate via Supabase Auth'
                    : 'Local session active (connect Supabase in .env.local or GitHub Secrets)'}
                </p>
              )}
            </div>

            <div className="md:col-span-3">
              <label htmlFor="auth-email" className="block text-xs font-semibold text-slate-700 mb-1">
                Email
              </label>
              <input
                id="auth-email"
                type="email"
                value={authEmail}
                onChange={(e) => setAuthEmail(e.target.value)}
                placeholder="you@example.com"
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-volt"
              />
            </div>

            <div className="md:col-span-3">
              <label htmlFor="auth-pass" className="block text-xs font-semibold text-slate-700 mb-1">
                Password
              </label>
              <input
                id="auth-pass"
                type="password"
                value={authPassword}
                onChange={(e) => setAuthPassword(e.target.value)}
                placeholder="Min 6 characters"
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-volt"
              />
            </div>

            <div className="md:col-span-3 flex items-center gap-2">
              <button
                type="submit"
                disabled={authBusy}
                className="w-full px-4 py-2 text-sm font-semibold text-white bg-navy rounded-lg hover:bg-volt disabled:opacity-60 transition-colors cursor-pointer"
              >
                {authBusy
                  ? 'Working...'
                  : authMode === 'signin'
                    ? 'Sign In'
                    : 'Create Account'}
              </button>
            </div>

            {(authError || authMessage) && (
              <div className="md:col-span-12">
                {authError && <p className="text-xs font-medium text-red-700">{authError}</p>}
                {authMessage && <p className="text-xs font-medium text-emerald-700">{authMessage}</p>}
              </div>
            )}
          </form>
        )}
      </div>

      {/* Customer Bookings Tab */}
      {activeTab === 'customer' && (
        <section className="mt-8 space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <h2 className="font-display text-lg font-bold text-navy">
              Service Requests ({filteredBookings.length})
            </h2>
            <div className="inline-flex flex-wrap items-center gap-1 p-1 bg-slate-200/70 rounded-lg">
              {(['All', 'Pending', 'Assigned', 'Completed', 'Cancelled'] as const).map(
                (st) => (
                  <button
                    key={st}
                    type="button"
                    onClick={() => setStatusFilter(st)}
                    className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
                      statusFilter === st
                        ? 'bg-white text-navy shadow-sm'
                        : 'text-slate-600 hover:text-navy'
                    }`}
                  >
                    {st}
                  </button>
                ),
              )}
            </div>
          </div>

          {filteredBookings.length === 0 ? (
            <div className="bg-white border border-slate-200 rounded-xl p-10 text-center">
              <p className="text-sm font-medium text-slate-700">
                No bookings match the "{statusFilter}" filter.
              </p>
              <button
                type="button"
                onClick={onGoToBookingForm}
                className="mt-4 px-4 py-2 text-xs font-semibold text-white bg-volt rounded-lg hover:bg-blue-700 transition-colors cursor-pointer"
              >
                Create a Service Request
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-4">
              {filteredBookings.map((booking) => (
                <article
                  key={booking.id}
                  className="bg-white border border-slate-200 rounded-xl p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-6"
                >
                  <div className="space-y-1.5">
                    <p className="text-xs text-slate-500 tabular-nums">
                      {booking.id} · Visit: {booking.preferredDate} · Status:{' '}
                      <strong
                        className={
                          booking.status === 'Completed'
                            ? 'text-emerald-800'
                            : booking.status === 'Cancelled'
                              ? 'text-slate-500'
                              : booking.status === 'Assigned'
                                ? 'text-volt'
                                : 'text-amber-800'
                        }
                      >
                        {booking.status}
                      </strong>
                    </p>
                    <h3 className="font-display text-base font-bold text-navy">
                      {booking.serviceTitle}
                    </h3>
                    <p className="text-sm text-slate-600">{booking.issueNotes}</p>
                    <p className="text-xs text-slate-500 tabular-nums">
                      Customer: {booking.customerName} ({booking.customerPhone}) ·{' '}
                      {booking.cityArea} · Technician:{' '}
                      {booking.technicianName ?? 'Awaiting assignment'}
                    </p>
                  </div>

                  <div className="flex flex-col sm:flex-row sm:items-center gap-4 shrink-0">
                    {booking.status === 'Completed' && booking.serviceAmountNpr !== null && (
                      <div className="text-left sm:text-right tabular-nums">
                        <p className="text-sm font-bold text-navy">
                          Total NPR {booking.serviceAmountNpr.toLocaleString()}
                        </p>
                        <p className="text-xs text-slate-500">
                          Commission ({booking.commissionRatePct}%): NPR{' '}
                          {(booking.commissionAmountNpr ?? 0).toLocaleString()}
                        </p>
                      </div>
                    )}

                    {(booking.status === 'Pending' || booking.status === 'Assigned') && (
                      <button
                        type="button"
                        onClick={() => onCancelBooking(booking.id)}
                        className="px-3.5 py-2 text-xs font-semibold text-slate-700 bg-slate-100 rounded-lg hover:bg-red-50 hover:text-red-700 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                      >
                        Cancel Booking
                      </button>
                    )}
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>
      )}

      {/* Technician Jobs Tab */}
      {activeTab === 'technician' && (
        <section className="mt-8 space-y-6">
          <div>
            <h2 className="font-display text-lg font-bold text-navy">
              Dispatch & Job Completion
            </h2>
            <p className="mt-1 text-sm text-slate-600">
              Assign a technician to pending requests or mark an assigned job Completed with
              the final service amount (NPR) to compute commission and technician earnings.
            </p>
          </div>

          {completionError && (
            <p role="alert" className="text-sm font-medium text-red-700">
              {completionError}
            </p>
          )}

          <div className="grid grid-cols-1 gap-4">
            {bookings.map((booking) => (
              <article
                key={booking.id}
                className="bg-white border border-slate-200 rounded-xl p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-6"
              >
                <div className="space-y-1.5">
                  <p className="text-xs text-slate-500 tabular-nums">
                    {booking.id} · {booking.preferredDate} · Status:{' '}
                    <strong className="text-navy">{booking.status}</strong>
                  </p>
                  <h3 className="font-display text-base font-bold text-navy">
                    {booking.serviceTitle}
                  </h3>
                  <p className="text-sm text-slate-600">{booking.issueNotes}</p>
                  <p className="text-xs text-slate-500">
                    {booking.cityArea} · Assigned to:{' '}
                    {booking.technicianName ?? 'Unassigned'}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-3 shrink-0">
                  {booking.status === 'Pending' && (
                    <select
                      aria-label={`Assign technician to ${booking.id}`}
                      defaultValue=""
                      onChange={(e) => {
                        if (e.target.value) {
                          void onAssignBooking(booking.id, e.target.value);
                        }
                      }}
                      className="px-3 py-2 text-xs font-medium bg-white border border-slate-300 rounded-lg focus:outline-none focus:border-volt"
                    >
                      <option value="">Assign technician...</option>
                      {technicians.map((t) => (
                        <option key={t.id} value={t.id}>
                          {t.fullName} ({t.city})
                        </option>
                      ))}
                    </select>
                  )}

                  {booking.status === 'Assigned' && (
                    <div className="flex items-center gap-2">
                      <input
                        type="number"
                        min={100}
                        step={50}
                        aria-label={`Final amount in NPR for ${booking.id}`}
                        value={completionAmounts[booking.id] ?? ''}
                        onChange={(e) =>
                          setCompletionAmounts((prev) => ({
                            ...prev,
                            [booking.id]: e.target.value,
                          }))
                        }
                        placeholder="Final NPR (e.g. 2500)"
                        className="w-40 px-3 py-2 text-xs bg-white border border-slate-300 rounded-lg focus:outline-none focus:border-volt tabular-nums"
                      />
                      <button
                        type="button"
                        onClick={() => void handleCompleteSubmit(booking.id)}
                        className="px-3.5 py-2 text-xs font-semibold text-white bg-emerald-700 rounded-lg hover:bg-emerald-800 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                      >
                        Mark Completed
                      </button>
                    </div>
                  )}

                  {booking.status === 'Completed' && (
                    <div className="text-right tabular-nums">
                      <p className="text-sm font-bold text-emerald-800">
                        Technician Earned NPR{' '}
                        {(booking.technicianEarningsNpr ?? 0).toLocaleString()}
                      </p>
                      <p className="text-xs text-slate-500">
                        Gross NPR {(booking.serviceAmountNpr ?? 0).toLocaleString()} ·{' '}
                        {booking.commissionRatePct}% commission
                      </p>
                    </div>
                  )}
                </div>
              </article>
            ))}
          </div>
        </section>
      )}

      {/* Admin & Approvals Tab */}
      {activeTab === 'admin' && (
        <section className="mt-8 space-y-8">
          {/* Summary KPI strip */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="bg-white border border-slate-200 rounded-xl p-5">
              <p className="text-xs text-slate-500">Completed Job Volume</p>
              <p className="mt-1 font-display text-2xl font-bold text-navy tabular-nums">
                NPR {totalGrossNpr.toLocaleString()}
              </p>
            </div>
            <div className="bg-white border border-slate-200 rounded-xl p-5">
              <p className="text-xs text-slate-500">Platform Commission Recorded</p>
              <p className="mt-1 font-display text-2xl font-bold text-volt tabular-nums">
                NPR {totalCommissionNpr.toLocaleString()}
              </p>
            </div>
            <div className="bg-white border border-slate-200 rounded-xl p-5">
              <p className="text-xs text-slate-500">Net Technician Payouts</p>
              <p className="mt-1 font-display text-2xl font-bold text-navy tabular-nums">
                NPR {totalTechEarningsNpr.toLocaleString()}
              </p>
            </div>
          </div>

          {/* Technician Approvals */}
          <div className="bg-white border border-slate-200 rounded-xl p-6">
            <h2 className="font-display text-lg font-bold text-navy">
              Technician Verification Approvals
            </h2>
            <p className="mt-1 text-sm text-slate-600">
              Approve technicians to display “Verified by Micten” across the public directory.
            </p>

            <div className="mt-5 divide-y divide-slate-200">
              {technicians.map((tech) => (
                <div
                  key={tech.id}
                  className="py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                >
                  <div>
                    <p className="font-semibold text-navy">{tech.fullName}</p>
                    <p className="text-xs text-slate-500 tabular-nums">
                      {tech.specialtyLabel} · {tech.city} · {tech.experienceYears} yrs
                      experience
                    </p>
                  </div>

                  <div className="flex items-center gap-4">
                    <span className="inline-flex items-center gap-1.5 text-xs font-medium">
                      {tech.isVerified ? (
                        <>
                          <ShieldCheck className="w-4 h-4 text-emerald-700" />
                          <span className="text-emerald-800">Verified by Micten</span>
                        </>
                      ) : (
                        <span className="text-amber-800">
                          {tech.isSample
                            ? 'Sample profile · Pending verification'
                            : 'Pending verification'}
                        </span>
                      )}
                    </span>

                    <button
                      type="button"
                      onClick={() => void onToggleTechnicianVerification(tech.id)}
                      className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                        tech.isVerified
                          ? 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                          : 'bg-volt text-white hover:bg-blue-700'
                      }`}
                    >
                      {tech.isVerified ? (
                        <>
                          <X className="w-3.5 h-3.5" />
                          Revoke
                        </>
                      ) : (
                        <>
                          <Check className="w-3.5 h-3.5" />
                          Approve Technician
                        </>
                      )}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Commission Settings */}
          <div className="bg-white border border-slate-200 rounded-xl p-6">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-5 border-b border-slate-200">
              <div>
                <h2 className="font-display text-lg font-bold text-navy">
                  Commission Rates
                </h2>
                <p className="mt-1 text-sm text-slate-600">
                  Default rate applies to all services unless an individual service override
                  is specified.
                </p>
              </div>

              <div className="flex items-center gap-2">
                <label
                  htmlFor="default-comm"
                  className="text-xs font-semibold text-slate-700 whitespace-nowrap"
                >
                  Default %:
                </label>
                <input
                  id="default-comm"
                  type="number"
                  min={0}
                  max={50}
                  value={commissionDraft}
                  onChange={(e) => setCommissionDraft(e.target.value)}
                  className="w-20 px-3 py-2 text-sm border border-slate-300 rounded-lg tabular-nums focus:outline-none focus:border-volt"
                />
                <button
                  type="button"
                  onClick={() => {
                    const num = Number(commissionDraft);
                    if (Number.isFinite(num) && num >= 0 && num <= 50) {
                      void onUpdateDefaultCommission(num);
                    }
                  }}
                  className="px-3.5 py-2 text-xs font-semibold text-white bg-navy rounded-lg hover:bg-volt transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  Save Default
                </button>
              </div>
            </div>

            <div className="mt-4 overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-slate-200 text-xs text-slate-500">
                    <th className="py-2.5 pr-4 font-semibold">Service</th>
                    <th className="py-2.5 pr-4 font-semibold">Category</th>
                    <th className="py-2.5 pr-4 font-semibold">Inspection Fee</th>
                    <th className="py-2.5 font-semibold">Commission Override (%)</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {services.map((srv) => (
                    <tr key={srv.id}>
                      <td className="py-3 pr-4 font-medium text-navy">{srv.title}</td>
                      <td className="py-3 pr-4 text-slate-600">{srv.categoryLabel}</td>
                      <td className="py-3 pr-4 text-slate-700 tabular-nums">
                        NPR {srv.inspectionFeeNpr}
                      </td>
                      <td className="py-3">
                        <input
                          type="number"
                          min={0}
                          max={50}
                          aria-label={`Commission rate override for ${srv.title}`}
                          value={srv.commissionRatePct ?? ''}
                          placeholder={`Default (${defaultCommissionPct}%)`}
                          onChange={(e) => {
                            const val = e.target.value.trim();
                            if (val === '') {
                              void onUpdateServiceCommission(srv.id, null);
                            } else {
                              const parsed = Number(val);
                              if (Number.isFinite(parsed) && parsed >= 0 && parsed <= 50) {
                                void onUpdateServiceCommission(srv.id, parsed);
                              }
                            }
                          }}
                          className="w-36 px-3 py-1.5 text-xs border border-slate-300 rounded-lg tabular-nums focus:outline-none focus:border-volt"
                        />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </section>
      )}
    </div>
  );
}
