import {
  INITIAL_ADMIN_SETTINGS,
  INITIAL_BOOKINGS,
  INITIAL_SERVICES,
  INITIAL_TECHNICIANS,
} from '../data/marketplaceData';
import { isSupabaseConfigured, supabase } from './supabase';
import type {
  AdminSettings,
  BookingRecord,
  BookingStatus,
  ServiceItem,
  SessionUser,
  TechnicianProfile,
  UserRole,
} from '../types';

const STORAGE_KEY = 'micten_marketplace_state_v1';

export interface MarketplaceState {
  services: ServiceItem[];
  technicians: TechnicianProfile[];
  bookings: BookingRecord[];
  adminSettings: AdminSettings;
  sessionUser: SessionUser | null;
}

function loadLocalState(): MarketplaceState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return {
        services: INITIAL_SERVICES,
        technicians: INITIAL_TECHNICIANS,
        bookings: INITIAL_BOOKINGS,
        adminSettings: INITIAL_ADMIN_SETTINGS,
        sessionUser: null,
      };
    }
    const parsed = JSON.parse(raw) as Partial<MarketplaceState>;
    return {
      services: parsed.services?.length ? parsed.services : INITIAL_SERVICES,
      technicians: parsed.technicians?.length ? parsed.technicians : INITIAL_TECHNICIANS,
      bookings: Array.isArray(parsed.bookings) ? parsed.bookings : INITIAL_BOOKINGS,
      adminSettings: parsed.adminSettings ?? INITIAL_ADMIN_SETTINGS,
      sessionUser: parsed.sessionUser ?? null,
    };
  } catch {
    return {
      services: INITIAL_SERVICES,
      technicians: INITIAL_TECHNICIANS,
      bookings: INITIAL_BOOKINGS,
      adminSettings: INITIAL_ADMIN_SETTINGS,
      sessionUser: null,
    };
  }
}

export function saveLocalState(state: MarketplaceState): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota errors in private browsing
  }
}

export async function bootstrapMarketplace(): Promise<{
  state: MarketplaceState;
  backendMode: 'supabase' | 'local';
}> {
  const local = loadLocalState();

  if (!isSupabaseConfigured || !supabase) {
    return { state: local, backendMode: 'local' };
  }

  try {
    const [{ data: servicesData }, { data: techData }, { data: settingsData }, { data: authData }] =
      await Promise.all([
        supabase.from('services').select('*').order('title', { ascending: true }),
        supabase.from('profiles').select('*').eq('role', 'technician'),
        supabase.from('admin_settings').select('*').limit(1).maybeSingle(),
        supabase.auth.getUser(),
      ]);

    const nextState: MarketplaceState = { ...local };

    if (Array.isArray(servicesData) && servicesData.length > 0) {
      nextState.services = servicesData.map((row: Record<string, unknown>) => ({
        id: String(row.id),
        title: String(row.title ?? 'Service'),
        category: (row.category as ServiceItem['category']) ?? 'electrical',
        categoryLabel: String(row.category_label ?? row.category ?? 'General'),
        summary: String(row.description ?? ''),
        inspectionFeeNpr: Number(row.inspection_fee ?? 500),
        estimatedDuration: String(row.estimated_duration ?? '45–90 min'),
        commissionRatePct:
          row.commission_rate !== null && row.commission_rate !== undefined
            ? Number(row.commission_rate)
            : null,
      }));
    }

    if (Array.isArray(techData) && techData.length > 0) {
      nextState.technicians = techData.map((row: Record<string, unknown>, index: number) => ({
        id: String(row.id),
        fullName: String(row.full_name ?? 'Technician'),
        specialty: (row.specialty as TechnicianProfile['specialty']) ?? 'electrical',
        specialtyLabel: String(row.specialty_label ?? 'Technical Specialist'),
        city: String(row.city ?? 'Kathmandu'),
        experienceYears: Number(row.experience_years ?? 5),
        completedJobs: Number(row.completed_jobs ?? 0),
        avatarUrl:
          typeof row.avatar_url === 'string' && row.avatar_url.length > 0
            ? row.avatar_url
            : INITIAL_TECHNICIANS[index % INITIAL_TECHNICIANS.length].avatarUrl,
        bio: String(row.bio ?? 'Verified technical service provider.'),
        isSample: Boolean(row.is_sample ?? false),
        isVerified: Boolean(row.is_verified ?? false),
      }));
    }

    if (settingsData && typeof settingsData.default_commission_rate === 'number') {
      nextState.adminSettings = {
        defaultCommissionPct: settingsData.default_commission_rate,
      };
    }

    if (authData?.user) {
      const { data: profileRow } = await supabase
        .from('profiles')
        .select('id, full_name, email, role')
        .eq('id', authData.user.id)
        .maybeSingle();

      nextState.sessionUser = {
        id: authData.user.id,
        fullName: String(profileRow?.full_name ?? authData.user.email ?? 'User'),
        email: String(authData.user.email ?? ''),
        role: (profileRow?.role as UserRole) ?? 'customer',
      };

      const { data: bookingsData } = await supabase
        .from('bookings')
        .select('*')
        .order('created_at', { ascending: false });

      if (Array.isArray(bookingsData)) {
        nextState.bookings = bookingsData.map((row: Record<string, unknown>) => ({
          id: String(row.id),
          customerName: String(row.customer_name ?? 'Customer'),
          customerPhone: String(row.customer_phone ?? ''),
          cityArea: String(row.city_area ?? 'Kathmandu'),
          serviceId: String(row.service_id ?? ''),
          serviceTitle: String(row.service_title ?? 'Service Request'),
          technicianId: row.technician_id ? String(row.technician_id) : null,
          technicianName: row.technician_name ? String(row.technician_name) : null,
          preferredDate: String(row.preferred_date ?? ''),
          issueNotes: String(row.issue_notes ?? ''),
          status: (row.status as BookingStatus) ?? 'Pending',
          serviceAmountNpr:
            row.service_amount !== null && row.service_amount !== undefined
              ? Number(row.service_amount)
              : null,
          commissionRatePct:
            row.commission_rate_used !== null && row.commission_rate_used !== undefined
              ? Number(row.commission_rate_used)
              : null,
          commissionAmountNpr:
            row.commission_amount !== null && row.commission_amount !== undefined
              ? Number(row.commission_amount)
              : null,
          technicianEarningsNpr:
            row.technician_earnings !== null && row.technician_earnings !== undefined
              ? Number(row.technician_earnings)
              : null,
          createdAt: String(row.created_at ?? new Date().toISOString()),
        }));
      }
    }

    return { state: nextState, backendMode: 'supabase' };
  } catch {
    return { state: local, backendMode: 'local' };
  }
}

export function calculateCommissionBreakdown(
  serviceAmountNpr: number,
  service: ServiceItem | undefined,
  defaultCommissionPct: number,
): {
  commissionRatePct: number;
  commissionAmountNpr: number;
  technicianEarningsNpr: number;
} {
  const rate =
    service?.commissionRatePct !== null && service?.commissionRatePct !== undefined
      ? service.commissionRatePct
      : defaultCommissionPct;
  const commissionAmountNpr = Math.round((serviceAmountNpr * rate) / 100);
  const technicianEarningsNpr = Math.max(0, serviceAmountNpr - commissionAmountNpr);
  return {
    commissionRatePct: rate,
    commissionAmountNpr,
    technicianEarningsNpr,
  };
}
