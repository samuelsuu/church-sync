export type MemberStatus = "Active" | "Visitor" | "Inactive" | "Pending";
export type Department =
  | "Worship"
  | "Youth"
  | "Children"
  | "Hospitality"
  | "Media"
  | "Outreach"
  | "Prayer"
  | "Eldership";

export interface Member {
  id: string;
  name: string;
  email: string;
  phone: string;
  joined: string;
  status: MemberStatus;
  department: Department;
  campus: "Main" | "North" | "South" | "East";
  givingTier: "Seed" | "Anchor" | "Pillar";
}

const firstNames = [
  "Aaron",
  "Naomi",
  "David",
  "Esther",
  "Daniel",
  "Hannah",
  "Joshua",
  "Ruth",
  "Caleb",
  "Mary",
  "Solomon",
  "Lydia",
  "Isaiah",
  "Rachel",
  "Levi",
  "Sarah",
  "Eli",
  "Tabitha",
  "Micah",
  "Priscilla",
  "Gabriel",
  "Abigail",
  "Nathan",
  "Deborah",
];
const lastNames = [
  "Bekele",
  "Adeyemi",
  "Mensah",
  "Okafor",
  "Diallo",
  "Owusu",
  "Mwangi",
  "Cohen",
  "Romero",
  "Patel",
  "Nguyen",
  "Tan",
  "Park",
  "Kim",
  "Silva",
  "Costa",
  "Bauer",
  "Lindgren",
  "Hartley",
  "Vasquez",
];

const departments: Department[] = [
  "Worship",
  "Youth",
  "Children",
  "Hospitality",
  "Media",
  "Outreach",
  "Prayer",
  "Eldership",
];
const statuses: MemberStatus[] = [
  "Active",
  "Active",
  "Active",
  "Active",
  "Visitor",
  "Visitor",
  "Pending",
  "Inactive",
];
const campuses: Member["campus"][] = ["Main", "North", "South", "East"];
const tiers: Member["givingTier"][] = ["Seed", "Anchor", "Pillar"];

function seeded(i: number) {
  return Math.abs(Math.sin(i * 9301 + 49297) * 233280) % 1;
}

export const MEMBERS: Member[] = Array.from({ length: 32 }, (_, i) => {
  const first = firstNames[Math.floor(seeded(i + 1) * firstNames.length)];
  const last = lastNames[Math.floor(seeded(i + 2) * lastNames.length)];
  const dept = departments[Math.floor(seeded(i + 3) * departments.length)];
  const status = statuses[Math.floor(seeded(i + 4) * statuses.length)];
  const campus = campuses[Math.floor(seeded(i + 5) * campuses.length)];
  const tier = tiers[Math.floor(seeded(i + 6) * tiers.length)];
  const joinedDays = Math.floor(seeded(i + 7) * 1500);
  const joined = new Date(Date.now() - joinedDays * 86400000)
    .toISOString()
    .slice(0, 10);
  return {
    id: `MBR-${1000 + i}`,
    name: `${first} ${last}`,
    email: `${first}.${last}@church.io`.toLowerCase(),
    phone: `+1 (555) ${String(200 + i).padStart(3, "0")}-${String(
      4000 + i * 7,
    ).slice(0, 4)}`,
    joined,
    status,
    department: dept,
    campus,
    givingTier: tier,
  };
});

// 12 months of donations + attendance
const months = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
];

export const DONATION_TRENDS = months.map((m, i) => ({
  month: m,
  tithes: Math.round(28000 + Math.sin(i / 2) * 6000 + i * 1500),
  offerings: Math.round(12000 + Math.cos(i / 1.5) * 3500 + i * 800),
  missions: Math.round(7000 + Math.sin(i) * 2200 + i * 400),
}));

export const ATTENDANCE_TRENDS = months.map((m, i) => ({
  month: m,
  inPerson: Math.round(820 + Math.sin(i / 1.8) * 90 + i * 14),
  online: Math.round(420 + Math.cos(i / 2) * 70 + i * 6),
}));

export const MEMBER_GROWTH = months.map((m, i) => ({
  month: m,
  members: Math.round(1850 + i * 48 + Math.sin(i / 2) * 30),
  newMembers: Math.round(35 + Math.cos(i) * 8 + i * 1.4),
}));

export const DONATION_TYPES = [
  { name: "Tithes", value: 58, color: "var(--color-chart-1)" },
  { name: "Offerings", value: 22, color: "var(--color-chart-2)" },
  { name: "Missions", value: 12, color: "var(--color-chart-3)" },
  { name: "Building Fund", value: 8, color: "var(--color-chart-4)" },
];

export const WEEKLY_SERVICES = [
  { day: "Mon", attendance: 120 },
  { day: "Tue", attendance: 95 },
  { day: "Wed", attendance: 380 },
  { day: "Thu", attendance: 140 },
  { day: "Fri", attendance: 210 },
  { day: "Sat", attendance: 260 },
  { day: "Sun", attendance: 1240 },
];

export type Donation = {
  id: string;
  donor: string;
  amount: number;
  type: "Tithe" | "Offering" | "Missions" | "Building Fund";
  method: "Card" | "Bank" | "Cash" | "Mobile" | "ACH";
  date: string;
  status: "Completed" | "Pending" | "Refunded";
};

const donationTypes: Donation["type"][] = [
  "Tithe",
  "Offering",
  "Missions",
  "Building Fund",
];
const methods: Donation["method"][] = ["Card", "Bank", "Cash", "Mobile", "ACH"];

export const DONATIONS: Donation[] = Array.from({ length: 24 }, (_, i) => {
  const m = MEMBERS[i % MEMBERS.length];
  const daysAgo = Math.floor(seeded(i + 11) * 45);
  const date = new Date(Date.now() - daysAgo * 86400000).toISOString();
  return {
    id: `DON-${20240 + i}`,
    donor: m.name,
    amount: Math.round(25 + seeded(i + 12) * 1200),
    type: donationTypes[Math.floor(seeded(i + 13) * donationTypes.length)],
    method: methods[Math.floor(seeded(i + 14) * methods.length)],
    date,
    status:
      seeded(i + 15) > 0.92
        ? "Pending"
        : seeded(i + 16) > 0.97
          ? "Refunded"
          : "Completed",
  };
});

export const TOP_DONORS_LIST = Object.entries(
  DONATIONS.reduce<Record<string, number>>((acc, d) => {
    acc[d.donor] = (acc[d.donor] ?? 0) + d.amount;
    return acc;
  }, {}),
)
  .map(([name, amount]) => ({ name, amount }))
  .sort((a, b) => b.amount - a.amount)
  .slice(0, 6);

export const EVENTS = [
  {
    id: "EV-101",
    title: "Sunday Service · Empowered to Serve",
    date: "2026-05-24T10:00:00",
    location: "Main Auditorium",
    rsvp: 842,
    capacity: 1400,
    type: "Service",
    speaker: "Pastor Eli Adeyemi",
  },
  {
    id: "EV-102",
    title: "Youth Encounter Night",
    date: "2026-05-22T18:30:00",
    location: "Youth Hall",
    rsvp: 184,
    capacity: 240,
    type: "Youth",
    speaker: "Min. Lydia Tan",
  },
  {
    id: "EV-103",
    title: "Marriage Enrichment Retreat",
    date: "2026-06-08T09:00:00",
    location: "Lakeside Lodge",
    rsvp: 68,
    capacity: 120,
    type: "Retreat",
    speaker: "Drs. Joshua & Ruth Park",
  },
  {
    id: "EV-104",
    title: "Outreach: Compassion Saturday",
    date: "2026-05-30T08:00:00",
    location: "Eastside Community Center",
    rsvp: 215,
    capacity: 300,
    type: "Outreach",
    speaker: "Outreach Team",
  },
  {
    id: "EV-105",
    title: "Worship Workshop with Selah Collective",
    date: "2026-06-14T15:00:00",
    location: "Worship Hall",
    rsvp: 96,
    capacity: 140,
    type: "Workshop",
    speaker: "Selah Collective",
  },
  {
    id: "EV-106",
    title: "Prayer Vigil · Midnight Watch",
    date: "2026-05-31T23:00:00",
    location: "Prayer Sanctuary",
    rsvp: 312,
    capacity: 400,
    type: "Prayer",
    speaker: "Elders Council",
  },
] as const;

export const SERMONS = [
  {
    id: "SRM-501",
    title: "Empowered to Serve",
    speaker: "Pastor Eli Adeyemi",
    date: "2026-05-17",
    duration: "42m",
    plays: 5840,
    series: "Kingdom Calling",
  },
  {
    id: "SRM-502",
    title: "The Anatomy of Faith",
    speaker: "Pastor Naomi Bekele",
    date: "2026-05-10",
    duration: "38m",
    plays: 4720,
    series: "Faith Foundations",
  },
  {
    id: "SRM-503",
    title: "Cities Without Walls",
    speaker: "Bishop David Mensah",
    date: "2026-05-03",
    duration: "47m",
    plays: 6210,
    series: "Kingdom Calling",
  },
  {
    id: "SRM-504",
    title: "Songs in the Night",
    speaker: "Min. Lydia Tan",
    date: "2026-04-26",
    duration: "35m",
    plays: 3980,
    series: "Worship Notes",
  },
  {
    id: "SRM-505",
    title: "Generations Rising",
    speaker: "Pastor Hannah Owusu",
    date: "2026-04-19",
    duration: "40m",
    plays: 4520,
    series: "Family by Design",
  },
] as const;

export const DEPARTMENTS_OVERVIEW = [
  { name: "Worship", members: 64, leader: "Lydia Tan", health: 92 },
  { name: "Youth", members: 142, leader: "Joshua Park", health: 88 },
  { name: "Children", members: 96, leader: "Hannah Owusu", health: 95 },
  { name: "Hospitality", members: 38, leader: "Mary Romero", health: 78 },
  { name: "Media", members: 24, leader: "Levi Cohen", health: 84 },
  { name: "Outreach", members: 71, leader: "Solomon Diallo", health: 90 },
  { name: "Prayer", members: 53, leader: "Esther Mwangi", health: 86 },
  { name: "Eldership", members: 12, leader: "Pastor Eli", health: 97 },
];

export const RECENT_ACTIVITY = [
  {
    kind: "donation" as const,
    title: "Aaron Bekele gave $250.00",
    sub: "Tithe · Mobile",
    at: new Date(Date.now() - 1000 * 60 * 2),
  },
  {
    kind: "member" as const,
    title: "Priscilla Adeyemi joined as a member",
    sub: "Visitor → Member · Hospitality",
    at: new Date(Date.now() - 1000 * 60 * 28),
  },
  {
    kind: "event" as const,
    title: "Youth Encounter Night reached 75% RSVP",
    sub: "184 of 240 seats reserved",
    at: new Date(Date.now() - 1000 * 60 * 60 * 3),
  },
  {
    kind: "donation" as const,
    title: "Anonymous gift · $1,500.00",
    sub: "Missions · Bank transfer",
    at: new Date(Date.now() - 1000 * 60 * 60 * 5),
  },
  {
    kind: "member" as const,
    title: "12 visitors checked in via QR",
    sub: "Sunday morning service",
    at: new Date(Date.now() - 1000 * 60 * 60 * 21),
  },
  {
    kind: "event" as const,
    title: "Outreach: Compassion Saturday published",
    sub: "Open for RSVP · 300 seats",
    at: new Date(Date.now() - 1000 * 60 * 60 * 26),
  },
];

export const NOTIFICATIONS = [
  {
    id: "N-1",
    title: "Aaron Bekele gave $250.00 (Tithe)",
    category: "Donations",
    at: new Date(Date.now() - 1000 * 60 * 2),
    read: false,
  },
  {
    id: "N-2",
    title: "5 new members joined this week",
    category: "Members",
    at: new Date(Date.now() - 1000 * 60 * 60 * 1.4),
    read: false,
  },
  {
    id: "N-3",
    title: "Sunday Service report ready",
    category: "Reports",
    at: new Date(Date.now() - 1000 * 60 * 60 * 5),
    read: false,
  },
  {
    id: "N-4",
    title: "Marriage Enrichment Retreat reached 50% RSVP",
    category: "Events",
    at: new Date(Date.now() - 1000 * 60 * 60 * 9),
    read: true,
  },
  {
    id: "N-5",
    title: "Card processor Stripe upgraded to v2 API",
    category: "System",
    at: new Date(Date.now() - 1000 * 60 * 60 * 24),
    read: true,
  },
  {
    id: "N-6",
    title: "Outreach team submitted Q2 budget",
    category: "Finance",
    at: new Date(Date.now() - 1000 * 60 * 60 * 30),
    read: true,
  },
];
