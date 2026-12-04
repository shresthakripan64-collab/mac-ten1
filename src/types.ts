export type ServiceCategory = 'electrical' | 'plumbing' | 'ac' | 'appliance';

export type BookingStatus = 'Pending' | 'Assigned' | 'Completed' | 'Cancelled';

export type UserRole = 'customer' | 'technician' | 'admin';

export interface ServiceItem {
  id: string;
  title: string;
  category: ServiceCategory;
  categoryLabel: string;
  summary: string;
  inspectionFeeNpr: number;
  estimatedDuration: string;
  commissionRatePct: number | null;
  featured?: boolean;
}

export interface TechnicianProfile {
  id: string;
  fullName: string;
  specialty: ServiceCategory;
  specialtyLabel: string;
  city: string;
  experienceYears: number;
  completedJobs: number;
  avatarUrl: string;
  bio: string;
  isSample: boolean;
  isVerified: boolean;
}

export interface BookingRecord {
  id: string;
  customerName: string;
  customerPhone: string;
  cityArea: string;
  serviceId: string;
  serviceTitle: string;
  technicianId: string | null;
  technicianName: string | null;
  preferredDate: string;
  issueNotes: string;
  status: BookingStatus;
  serviceAmountNpr: number | null;
  commissionRatePct: number | null;
  commissionAmountNpr: number | null;
  technicianEarningsNpr: number | null;
  createdAt: string;
}

export interface SessionUser {
  id: string;
  fullName: string;
  email: string;
  role: UserRole;
}

export interface AdminSettings {
  defaultCommissionPct: number;
}
