import { ArrowRight, CheckCircle2, ShieldCheck, Wrench } from 'lucide-react';
import { useEffect, useState, type FormEvent } from 'react';
import { HERO_IMAGE_URL, NEPAL_SERVICE_AREAS } from '../data/marketplaceData';
import type {
  BookingRecord,
  ServiceCategory,
  ServiceItem,
  TechnicianProfile,
} from '../types';

interface HomeViewProps {
  services: ServiceItem[];
  technicians: TechnicianProfile[];
  defaultCommissionPct: number;
  preselectedServiceId: string;
  preselectedTechnicianId: string;
  onCreateBooking: (input: {
    customerName: string;
    customerPhone: string;
    cityArea: string;
    serviceId: string;
    technicianId: string | null;
    preferredDate: string;
    issueNotes: string;
  }) => Promise<BookingRecord>;
  onOpenBookingsView: () => void;
}

export function HomeView({
  services,
  technicians,
  defaultCommissionPct,
  preselectedServiceId,
  preselectedTechnicianId,
  onCreateBooking,
  onOpenBookingsView,
}: HomeViewProps) {
  const [serviceFilter, setServiceFilter] = useState<'all' | ServiceCategory>('all');
  const [techFilter, setTechFilter] = useState<'all' | ServiceCategory>('all');
  const [heroImageFailed, setHeroImageFailed] = useState(false);
  const [failedAvatars, setFailedAvatars] = useState<Record<string, boolean>>({});

  // Booking form state
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [cityArea, setCityArea] = useState(NEPAL_SERVICE_AREAS[0]);
  const [serviceId, setServiceId] = useState(preselectedServiceId || services[0]?.id || '');
  const [technicianId, setTechnicianId] = useState(preselectedTechnicianId || '');
  const [preferredDate, setPreferredDate] = useState(() => {
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    return tomorrow.toISOString().slice(0, 10);
  });
  const [issueNotes, setIssueNotes] = useState('');
  const [formError, setFormError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submittedBooking, setSubmittedBooking] = useState<BookingRecord | null>(null);

  useEffect(() => {
    if (preselectedServiceId) {
      setServiceId(preselectedServiceId);
    }
  }, [preselectedServiceId]);

  useEffect(() => {
    if (preselectedTechnicianId) {
      setTechnicianId(preselectedTechnicianId);
    }
  }, [preselectedTechnicianId]);

  const filteredServices =
    serviceFilter === 'all'
      ? services
      : services.filter((item) => item.category === serviceFilter);

  const filteredTechnicians =
    techFilter === 'all'
      ? technicians
      : technicians.filter((tech) => tech.specialty === techFilter);

  const scrollToBook = (selectedSrvId?: string, selectedTechId?: string) => {
    if (selectedSrvId) setServiceId(selectedSrvId);
    if (selectedTechId !== undefined) setTechnicianId(selectedTechId);
    const el = document.getElementById('book');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setFormError('');

    const cleanName = customerName.trim();
    const cleanPhone = customerPhone.replace(/[\s-]/g, '');
    const cleanNotes = issueNotes.trim();

    if (cleanName.length < 2) {
      setFormError('Enter your full name so the technician knows who to ask for.');
      return;
    }

    if (!/^(\+?977)?9[678]\d{8}$/.test(cleanPhone) && !/^\d{7,12}$/.test(cleanPhone)) {
      setFormError('Enter a valid Nepal mobile or landline number (e.g., 9841000000).');
      return;
    }

    if (!serviceId) {
      setFormError('Select a service category before submitting.');
      return;
    }

    if (cleanNotes.length < 8) {
      setFormError('Briefly describe the fault or repair needed (at least 8 characters).');
      return;
    }

    setSubmitting(true);
    try {
      const created = await onCreateBooking({
        customerName: cleanName,
        customerPhone: cleanPhone,
        cityArea,
        serviceId,
        technicianId: technicianId || null,
        preferredDate,
        issueNotes: cleanNotes,
      });
      setSubmittedBooking(created);
      setIssueNotes('');
    } catch (err) {
      setFormError(
        err instanceof Error ? err.message : 'Could not submit booking. Please try again.',
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div>
      {/* Hero Section */}
      <section className="bg-white border-b border-slate-200">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-12 lg:py-16">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-stretch">
            <div className="lg:col-span-6 flex flex-col justify-center">
              <p className="text-xs font-medium text-slate-500">
                Kathmandu Valley & Pokhara · Electrical, Plumbing, Appliance & AC Repair
              </p>
              <h1
                className="mt-4 font-display font-extrabold text-navy tracking-tight leading-[1.08]"
                style={{
                  fontSize: 'clamp(2.25rem, 4vw, 3.5rem)',
                  textWrap: 'balance',
                }}
              >
                Your Problem. Our Technician. One Solution.
              </h1>
              <p className="mt-5 text-base sm:text-lg text-slate-600 leading-relaxed max-w-xl">
                Book vetted electrical, plumbing, appliance, and AC specialists across Nepal
                with upfront inspection fees and transparent repair quotes before work begins.
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-5">
                <button
                  type="button"
                  onClick={() => scrollToBook()}
                  className="inline-flex items-center gap-2 px-6 py-3 text-sm font-semibold text-white bg-volt rounded-lg hover:bg-blue-700 transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-volt"
                >
                  Book a Technician
                  <ArrowRight className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => {
                    document
                      .getElementById('technicians')
                      ?.scrollIntoView({ behavior: 'smooth' });
                  }}
                  className="text-sm font-semibold text-navy hover:text-volt underline underline-offset-4 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  Browse Technicians
                </button>
              </div>
            </div>

            <div className="lg:col-span-6">
              <div className="h-full min-h-[280px] lg:min-h-[380px] rounded-xl overflow-hidden border border-slate-200 bg-slate-100">
                {!heroImageFailed ? (
                  <img
                    src={HERO_IMAGE_URL}
                    alt="Micten electrical technician inspecting a residential breaker panel in Kathmandu"
                    referrerPolicy="no-referrer"
                    onError={() => setHeroImageFailed(true)}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full flex flex-col items-center justify-center p-8 text-center bg-gradient-to-br from-slate-100 to-slate-200">
                    <Wrench className="w-10 h-10 text-navy mb-3" />
                    <p className="font-display font-bold text-navy">
                      On-Site Technical Diagnostics
                    </p>
                    <p className="mt-1 text-sm text-slate-600">
                      Electrical panels, plumbing lines, inverter AC & home appliances
                    </p>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Full-width 4-column transparent metrics strip */}
          <div className="mt-12 pt-8 border-t border-slate-200 grid grid-cols-2 lg:grid-cols-4 gap-6">
            <div>
              <p className="font-display text-2xl font-bold text-navy tabular-nums">
                NPR 400
              </p>
              <p className="mt-1 text-sm text-slate-600">Starting inspection fee</p>
            </div>
            <div>
              <p className="font-display text-2xl font-bold text-navy tabular-nums">
                4 Trades
              </p>
              <p className="mt-1 text-sm text-slate-600">
                Electrical, Plumbing, AC & Appliances
              </p>
            </div>
            <div>
              <p className="font-display text-2xl font-bold text-navy tabular-nums">
                {defaultCommissionPct}% Flat
              </p>
              <p className="mt-1 text-sm text-slate-600">
                Transparent marketplace commission
              </p>
            </div>
            <div>
              <p className="font-display text-2xl font-bold text-navy tabular-nums">
                Same Day
              </p>
              <p className="mt-1 text-sm text-slate-600">
                Kathmandu, Lalitpur & Bhaktapur dispatch
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Services Bento Section */}
      <section id="services" className="max-w-6xl mx-auto px-4 sm:px-6 py-16">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div>
            <p className="text-xs font-medium text-slate-500">Service Catalog</p>
            <h2
              className="mt-2 font-display text-2xl sm:text-3xl font-bold text-navy tracking-tight"
              style={{ textWrap: 'balance' }}
            >
              Practical repairs priced clearly before work begins
            </h2>
          </div>

          {/* Interactive Filter Tabs */}
          <div
            role="tablist"
            aria-label="Filter services by trade"
            className="inline-flex flex-wrap items-center gap-1 p-1 bg-slate-200/70 rounded-lg"
          >
            {(
              [
                ['all', 'All Services'],
                ['electrical', 'Electrical'],
                ['plumbing', 'Plumbing'],
                ['ac', 'AC & HVAC'],
                ['appliance', 'Appliances'],
              ] as const
            ).map(([key, label]) => (
              <button
                key={key}
                type="button"
                role="tab"
                aria-selected={serviceFilter === key}
                onClick={() => setServiceFilter(key)}
                className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  serviceFilter === key
                    ? 'bg-white text-navy shadow-sm'
                    : 'text-slate-600 hover:text-navy'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        <div className="mt-10 grid grid-cols-1 md:grid-cols-3 gap-6">
          {filteredServices.map((service, index) => (
            <article
              key={service.id}
              className={`bg-white border border-slate-200 rounded-xl p-6 flex flex-col justify-between transition-colors hover:border-slate-300 ${
                service.featured && serviceFilter === 'all' ? 'md:col-span-2' : 'md:col-span-1'
              }`}
            >
              <div>
                <div className="flex items-center justify-between gap-4 text-xs text-slate-500">
                  <span>
                    {service.categoryLabel} · {service.estimatedDuration}
                  </span>
                  <span className="tabular-nums font-medium text-slate-700">
                    Inspection NPR {service.inspectionFeeNpr.toLocaleString()}
                  </span>
                </div>
                <h3 className="mt-3 font-display text-lg font-bold text-navy">
                  {String(index + 1).padStart(2, '0')}. {service.title}
                </h3>
                <p className="mt-2 text-sm text-slate-600 leading-relaxed">
                  {service.summary}
                </p>
              </div>

              <div className="mt-6 pt-4 border-t border-slate-100 flex items-center justify-between gap-4">
                <span className="text-xs text-slate-500 tabular-nums">
                  Platform commission:{' '}
                  {service.commissionRatePct ?? defaultCommissionPct}%
                </span>
                <button
                  type="button"
                  onClick={() => scrollToBook(service.id)}
                  className="px-4 py-2 text-xs font-semibold text-navy bg-slate-100 rounded-lg hover:bg-volt hover:text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  Select Service
                </button>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* How It Works & Quality Standard */}
      <section id="how-it-works" className="bg-navy text-white">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-16">
          <div className="max-w-2xl">
            <p className="text-xs font-medium text-slate-300">How Micten Works</p>
            <h2
              className="mt-2 font-display text-2xl sm:text-3xl font-bold tracking-tight"
              style={{ textWrap: 'balance' }}
            >
              Clear dispatch from inspection to completed invoice
            </h2>
          </div>

          <div className="mt-10 grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="border border-white/15 rounded-xl p-6 bg-white/5">
              <p className="font-display text-sm font-bold text-accent tabular-nums">
                01. Request
              </p>
              <h3 className="mt-2 font-display text-lg font-semibold">
                Describe the fault and neighborhood
              </h3>
              <p className="mt-2 text-sm text-slate-300 leading-relaxed">
                Pick electrical, plumbing, AC, or appliance repair, choose your Kathmandu
                Valley or Pokhara area, and submit your preferred visit date.
              </p>
            </div>

            <div className="border border-white/15 rounded-xl p-6 bg-white/5">
              <p className="font-display text-sm font-bold text-accent tabular-nums">
                02. Inspect
              </p>
              <h3 className="mt-2 font-display text-lg font-semibold">
                On-site diagnosis before repair
              </h3>
              <p className="mt-2 text-sm text-slate-300 leading-relaxed">
                Your assigned technician inspects the issue and provides a total labor and
                parts estimate before starting repair work.
              </p>
            </div>

            <div className="border border-white/15 rounded-xl p-6 bg-white/5">
              <p className="font-display text-sm font-bold text-accent tabular-nums">
                03. Settle
              </p>
              <h3 className="mt-2 font-display text-lg font-semibold">
                Tracked completion & commission split
              </h3>
              <p className="mt-2 text-sm text-slate-300 leading-relaxed">
                Once marked Completed with the final amount, Micten logs technician
                earnings and the flat {defaultCommissionPct}% marketplace commission.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Technicians Directory */}
      <section id="technicians" className="max-w-6xl mx-auto px-4 sm:px-6 py-16">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div>
            <p className="text-xs font-medium text-slate-500">Technician Roster</p>
            <h2
              className="mt-2 font-display text-2xl sm:text-3xl font-bold text-navy tracking-tight"
              style={{ textWrap: 'balance' }}
            >
              Specialists ready for dispatch
            </h2>
            <p className="mt-2 text-sm text-slate-600 max-w-2xl">
              “Verified by Micten” is shown only after an administrator approves a profile in
              the Admin dashboard. Unapproved seed profiles remain marked pending verification.
            </p>
          </div>

          <div
            role="tablist"
            aria-label="Filter technicians by specialty"
            className="inline-flex flex-wrap items-center gap-1 p-1 bg-slate-200/70 rounded-lg"
          >
            {(
              [
                ['all', 'All Trades'],
                ['electrical', 'Electrical'],
                ['plumbing', 'Plumbing'],
                ['ac', 'AC & Appliance'],
              ] as const
            ).map(([key, label]) => (
              <button
                key={key}
                type="button"
                role="tab"
                aria-selected={techFilter === key}
                onClick={() => setTechFilter(key)}
                className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  techFilter === key
                    ? 'bg-white text-navy shadow-sm'
                    : 'text-slate-600 hover:text-navy'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        <div className="mt-10 grid grid-cols-1 md:grid-cols-3 gap-6">
          {filteredTechnicians.map((tech) => (
            <article
              key={tech.id}
              className="bg-white border border-slate-200 rounded-xl overflow-hidden flex flex-col justify-between"
            >
              <div>
                <div className="aspect-square bg-slate-100 overflow-hidden">
                  {!failedAvatars[tech.id] ? (
                    <img
                      src={tech.avatarUrl}
                      alt={`${tech.fullName} – ${tech.specialtyLabel}`}
                      referrerPolicy="no-referrer"
                      onError={() =>
                        setFailedAvatars((prev) => ({ ...prev, [tech.id]: true }))
                      }
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center bg-slate-100 text-navy font-display text-3xl font-bold">
                      {tech.fullName.charAt(0)}
                    </div>
                  )}
                </div>

                <div className="p-6">
                  <p className="text-xs text-slate-500 tabular-nums">
                    {tech.city} · {tech.experienceYears} yrs experience · {tech.completedJobs}{' '}
                    jobs
                  </p>
                  <h3 className="mt-2 font-display text-lg font-bold text-navy">
                    {tech.fullName}
                  </h3>
                  <p className="text-sm font-medium text-volt">{tech.specialtyLabel}</p>
                  <p className="mt-3 text-sm text-slate-600 leading-relaxed">{tech.bio}</p>
                </div>
              </div>

              <div className="px-6 pb-6 pt-4 border-t border-slate-100 flex items-center justify-between gap-3">
                <div className="flex items-center gap-1.5 text-xs font-medium">
                  {tech.isVerified ? (
                    <>
                      <ShieldCheck className="w-4 h-4 text-emerald-700 shrink-0" />
                      <span className="text-emerald-800">Verified by Micten</span>
                    </>
                  ) : (
                    <span className="text-amber-800">
                      {tech.isSample
                        ? 'Sample profile · Pending verification'
                        : 'Pending verification'}
                    </span>
                  )}
                </div>

                <button
                  type="button"
                  onClick={() => {
                    const matchingService = services.find(
                      (s) => s.category === tech.specialty,
                    );
                    scrollToBook(matchingService?.id, tech.id);
                  }}
                  className="px-3.5 py-2 text-xs font-semibold text-white bg-navy rounded-lg hover:bg-volt transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  Request
                </button>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* Booking Form Section */}
      <section id="book" className="bg-white border-t border-slate-200">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-16">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
            <div className="lg:col-span-5">
              <p className="text-xs font-medium text-slate-500">Schedule a Visit</p>
              <h2
                className="mt-2 font-display text-2xl sm:text-3xl font-bold text-navy tracking-tight"
                style={{ textWrap: 'balance' }}
              >
                Request a technician visit
              </h2>
              <p className="mt-3 text-sm sm:text-base text-slate-600 leading-relaxed">
                Submit your repair details below. You can track booking status, assign or
                complete jobs, and verify technicians directly inside the Bookings portal.
              </p>

              <div className="mt-8 space-y-4 border-t border-slate-200 pt-6 text-sm text-slate-600">
                <p>
                  <strong className="text-navy">Upfront inspection fee:</strong> Confirmed
                  before dispatch; waived or adjusted into major repairs where applicable.
                </p>
                <p>
                  <strong className="text-navy">Service areas:</strong> Kathmandu, Lalitpur,
                  Bhaktapur, and Pokhara urban wards.
                </p>
              </div>
            </div>

            <div className="lg:col-span-7 bg-slate-50 border border-slate-200 rounded-xl p-6 sm:p-8">
              {submittedBooking && (
                <div
                  role="status"
                  className="mb-6 p-4 rounded-lg bg-emerald-50 border border-emerald-200 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                >
                  <div className="flex items-start gap-3">
                    <CheckCircle2 className="w-5 h-5 text-emerald-700 shrink-0 mt-0.5" />
                    <div>
                      <p className="text-sm font-semibold text-emerald-950">
                        Booking {submittedBooking.id} created
                      </p>
                      <p className="text-xs text-emerald-900 mt-0.5">
                        {submittedBooking.serviceTitle} · {submittedBooking.cityArea} ·{' '}
                        {submittedBooking.preferredDate}
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={onOpenBookingsView}
                    className="px-3.5 py-2 text-xs font-semibold text-white bg-emerald-800 rounded-lg hover:bg-emerald-900 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    View in Bookings
                  </button>
                </div>
              )}

              <form onSubmit={handleSubmit} className="space-y-5" noValidate>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label
                      htmlFor="bk-name"
                      className="block text-xs font-semibold text-slate-700 mb-1.5"
                    >
                      Your Name
                    </label>
                    <input
                      id="bk-name"
                      type="text"
                      required
                      value={customerName}
                      onChange={(e) => setCustomerName(e.target.value)}
                      placeholder="e.g., Aarav Shrestha"
                      className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:border-volt"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="bk-phone"
                      className="block text-xs font-semibold text-slate-700 mb-1.5"
                    >
                      Phone Number (Nepal)
                    </label>
                    <input
                      id="bk-phone"
                      type="tel"
                      required
                      value={customerPhone}
                      onChange={(e) => setCustomerPhone(e.target.value)}
                      placeholder="9841000000"
                      className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:border-volt tabular-nums"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label
                      htmlFor="bk-area"
                      className="block text-xs font-semibold text-slate-700 mb-1.5"
                    >
                      City & Neighborhood
                    </label>
                    <select
                      id="bk-area"
                      value={cityArea}
                      onChange={(e) => setCityArea(e.target.value)}
                      className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:border-volt"
                    >
                      {NEPAL_SERVICE_AREAS.map((area) => (
                        <option key={area} value={area}>
                          {area}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label
                      htmlFor="bk-date"
                      className="block text-xs font-semibold text-slate-700 mb-1.5"
                    >
                      Preferred Visit Date
                    </label>
                    <input
                      id="bk-date"
                      type="date"
                      required
                      value={preferredDate}
                      onChange={(e) => setPreferredDate(e.target.value)}
                      className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:border-volt tabular-nums"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label
                      htmlFor="bk-service"
                      className="block text-xs font-semibold text-slate-700 mb-1.5"
                    >
                      Service Needed
                    </label>
                    <select
                      id="bk-service"
                      value={serviceId}
                      onChange={(e) => setServiceId(e.target.value)}
                      className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:border-volt"
                    >
                      {services.map((srv) => (
                        <option key={srv.id} value={srv.id}>
                          {srv.title} (NPR {srv.inspectionFeeNpr})
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label
                      htmlFor="bk-tech"
                      className="block text-xs font-semibold text-slate-700 mb-1.5"
                    >
                      Preferred Technician (Optional)
                    </label>
                    <select
                      id="bk-tech"
                      value={technicianId}
                      onChange={(e) => setTechnicianId(e.target.value)}
                      className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:border-volt"
                    >
                      <option value="">Assign earliest available</option>
                      {technicians.map((tech) => (
                        <option key={tech.id} value={tech.id}>
                          {tech.fullName} – {tech.specialtyLabel} ({tech.city})
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="bk-notes"
                    className="block text-xs font-semibold text-slate-700 mb-1.5"
                  >
                    Problem Description
                  </label>
                  <textarea
                    id="bk-notes"
                    rows={3}
                    required
                    value={issueNotes}
                    onChange={(e) => setIssueNotes(e.target.value)}
                    placeholder="Describe symptoms, appliance brand, or exact location in the house..."
                    className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:border-volt"
                  />
                </div>

                {formError && (
                  <p role="alert" className="text-sm font-medium text-red-700">
                    {formError}
                  </p>
                )}

                <div className="flex items-center justify-between gap-4 pt-2">
                  <p className="text-xs text-slate-500">
                    No advance payment required to request a visit.
                  </p>
                  <button
                    type="submit"
                    disabled={submitting}
                    className="px-6 py-2.5 text-sm font-semibold text-white bg-volt rounded-lg hover:bg-blue-700 disabled:opacity-60 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    {submitting ? 'Submitting...' : 'Confirm Booking Request'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
