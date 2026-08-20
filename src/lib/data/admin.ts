export type InquiryStatus = "new" | "in_progress" | "done";
export type InquiryType = "callback" | "booking";

export interface WeeklyStat {
  day: string;
  count: number;
}

export interface Inquiry {
  id: number;
  name: string;
  phone: string;
  type: InquiryType;
  status: InquiryStatus;
  venueId: number;
  venueName: string;
  date: string;
  guests?: string;
  eventDate?: string;
  createdAt: string;
}

export interface DashboardOverview {
  totalInquiries: number;
  newCount: number;
  inProgressCount: number;
  doneCount: number;
  callbackCount: number;
  bookingCount: number;
  todayCount: number;
  last7DaysCount: number;
  last30DaysCount: number;
  averagePerDay: number;
  completionRate: number;
}

export interface VenueInventoryMetrics {
  total: number;
  active: number;
  online: number;
  promoted: number;
  categoryCount: number;
}

export interface DashboardTopVenue {
  venueId: number | null;
  venueName: string;
  inquiryCount: number;
  callbackCount: number;
  bookingCount: number;
}

export interface DashboardSnapshot {
  inquiries: Inquiry[];
  weeklyStats: WeeklyStat[];
  overview: DashboardOverview;
  venueInventory: VenueInventoryMetrics;
  topVenues: DashboardTopVenue[];
}

export const EMPTY_WEEKLY_STATS: WeeklyStat[] = [
  { day: "Du", count: 0 },
  { day: "Se", count: 0 },
  { day: "Ch", count: 0 },
  { day: "Pa", count: 0 },
  { day: "Ju", count: 0 },
  { day: "Sh", count: 0 },
  { day: "Ya", count: 0 },
];

export const STATUS_CONFIG: Record<InquiryStatus, { label: string; color: string; bg: string }> =
  {
    new: { label: "Yangi", color: "text-blue-600", bg: "bg-blue-50" },
    in_progress: {
      label: "Jarayonda",
      color: "text-amber-600",
      bg: "bg-amber-50",
    },
    done: {
      label: "Yakunlangan",
      color: "text-success",
      bg: "bg-success-bg",
    },
  };
