import heroTechnicianImg from '../assets/images/micten_hero_technician_1796382386888.jpg';
import techBholaImg from '../assets/images/tech_bhola_1796382387806.jpg';
import techKrishnaImg from '../assets/images/tech_krishna_1796382387156.jpg';
import techRamPrasadImg from '../assets/images/tech_ram_prasad_1796382387160.jpg';
import type { AdminSettings, BookingRecord, ServiceItem, TechnicianProfile } from '../types';

export const HERO_IMAGE_URL = heroTechnicianImg;

export const NEPAL_SERVICE_AREAS = [
  'Kathmandu – Baneshwor / Koteshwor',
  'Kathmandu – Lazimpat / Maharajgunj',
  'Kathmandu – Kalanki / Swayambhu',
  'Lalitpur – Patan / Jawalakhel / Jhamsikhel',
  'Bhaktapur – Suryabinayak / Thimi',
  'Pokhara – Lakeside / New Road',
];

export const INITIAL_ADMIN_SETTINGS: AdminSettings = {
  defaultCommissionPct: 10,
};

export const INITIAL_SERVICES: ServiceItem[] = [
  {
    id: 'srv-electrical-panel',
    title: 'Circuit Breaker, Inverter & House Wiring',
    category: 'electrical',
    categoryLabel: 'Electrical',
    summary:
      'MCB distribution board fault tracing, inverter/UPS backup wiring, earthing inspection, and load balancing for homes and offices.',
    inspectionFeeNpr: 500,
    estimatedDuration: '45–90 min',
    commissionRatePct: null,
    featured: true,
  },
  {
    id: 'srv-ac-service',
    title: 'Split & Inverter AC Servicing and Gas Refill',
    category: 'ac',
    categoryLabel: 'AC & HVAC',
    summary:
      'Jet-wash coil cleaning, drain-line unclogging, refrigerant pressure check, and compressor fault diagnostics.',
    inspectionFeeNpr: 700,
    estimatedDuration: '60–120 min',
    commissionRatePct: null,
    featured: true,
  },
  {
    id: 'srv-plumbing-leak',
    title: 'Leak Detection, Mixer Tap & Pump Fitting',
    category: 'plumbing',
    categoryLabel: 'Plumbing',
    summary:
      'Concealed pipe leak isolation, water motor & pressure pump installation, geyser piping, and bathroom fixture replacement.',
    inspectionFeeNpr: 450,
    estimatedDuration: '45–90 min',
    commissionRatePct: null,
  },
  {
    id: 'srv-appliance-repair',
    title: 'Washing Machine, Fridge & Geyser Repair',
    category: 'appliance',
    categoryLabel: 'Appliances',
    summary:
      'PCB board troubleshooting, drum bearing replacement, refrigerator thermostat repair, and solar/electric water heater servicing.',
    inspectionFeeNpr: 600,
    estimatedDuration: '60–90 min',
    commissionRatePct: 12,
  },
  {
    id: 'srv-lighting-sockets',
    title: 'Switchboard, Ceiling Fan & Fixture Installation',
    category: 'electrical',
    categoryLabel: 'Electrical',
    summary:
      'Modular switchboard upgrades, ceiling fan mounting, short-circuit isolation, and outdoor weatherproof lighting.',
    inspectionFeeNpr: 400,
    estimatedDuration: '30–60 min',
    commissionRatePct: null,
  },
  {
    id: 'srv-tank-cleaning',
    title: 'Overhead Tank Valve & Drainage Unblocking',
    category: 'plumbing',
    categoryLabel: 'Plumbing',
    summary:
      'Float valve replacement, high-pressure kitchen/bathroom drain clearing, and PPR/CPVC pipeline repairs.',
    inspectionFeeNpr: 500,
    estimatedDuration: '45–75 min',
    commissionRatePct: null,
  },
];

export const INITIAL_TECHNICIANS: TechnicianProfile[] = [
  {
    id: 'tech-ram-prasad',
    fullName: 'Ram Prasad',
    specialty: 'electrical',
    specialtyLabel: 'Electrical & Wiring',
    city: 'Kathmandu',
    experienceYears: 11,
    completedJobs: 142,
    avatarUrl: techRamPrasadImg,
    bio: 'Specializes in three-phase distribution boards, inverter/UPS backup systems, and residential earthing audits.',
    isSample: true,
    isVerified: false,
  },
  {
    id: 'tech-bhola',
    fullName: 'Bhola',
    specialty: 'plumbing',
    specialtyLabel: 'Plumbing & Pipe Fitting',
    city: 'Lalitpur',
    experienceYears: 9,
    completedJobs: 98,
    avatarUrl: techBholaImg,
    bio: 'Handles CPVC/PPR line installations, submersible water pumps, pressure boosters, and concealed leak repair.',
    isSample: true,
    isVerified: false,
  },
  {
    id: 'tech-krishna',
    fullName: 'Krishna',
    specialty: 'ac',
    specialtyLabel: 'AC & Appliance Repair',
    city: 'Bhaktapur',
    experienceYears: 7,
    completedJobs: 116,
    avatarUrl: techKrishnaImg,
    bio: 'Certified in inverter split AC servicing, refrigerant recovery, front-load washing machines, and refrigerators.',
    isSample: true,
    isVerified: false,
  },
];

export const INITIAL_BOOKINGS: BookingRecord[] = [
  {
    id: 'BK-2401',
    customerName: 'Suman Adhikari',
    customerPhone: '9841203491',
    cityArea: 'Kathmandu – Baneshwor / Koteshwor',
    serviceId: 'srv-electrical-panel',
    serviceTitle: 'Circuit Breaker, Inverter & House Wiring',
    technicianId: 'tech-ram-prasad',
    technicianName: 'Ram Prasad',
    preferredDate: '2026-12-05',
    issueNotes: 'Main MCB trips whenever the kitchen geyser and microwave run together.',
    status: 'Assigned',
    serviceAmountNpr: null,
    commissionRatePct: null,
    commissionAmountNpr: null,
    technicianEarningsNpr: null,
    createdAt: '2026-12-04T08:15:00.000Z',
  },
  {
    id: 'BK-2400',
    customerName: 'Prativa Maharjan',
    customerPhone: '9851187420',
    cityArea: 'Lalitpur – Patan / Jawalakhel / Jhamsikhel',
    serviceId: 'srv-ac-service',
    serviceTitle: 'Split & Inverter AC Servicing and Gas Refill',
    technicianId: 'tech-krishna',
    technicianName: 'Krishna',
    preferredDate: '2026-12-03',
    issueNotes: '1.5 ton split unit blowing warm air and dripping indoors.',
    status: 'Completed',
    serviceAmountNpr: 3200,
    commissionRatePct: 10,
    commissionAmountNpr: 320,
    technicianEarningsNpr: 2880,
    createdAt: '2026-12-02T11:30:00.000Z',
  },
];
