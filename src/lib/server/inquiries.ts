import { InquiryStatus, InquiryType } from "@prisma/client";
import { z } from "zod";
import type {
  DashboardSnapshot,
  DashboardTopVenue,
  Inquiry as AdminInquiry,
  InquiryStatus as LegacyInquiryStatus,
  InquiryType as LegacyInquiryType,
  WeeklyStat,
} from "@/lib/data/admin";
import { hasDatabaseUrl } from "@/lib/server/env";
import { prisma } from "@/lib/server/prisma";
import { sendTelegramLeadNotification } from "@/lib/server/telegram";

const SITE_TIME_ZONE = "Asia/Tashkent";

const callbackInquirySchema = z.object({
  type: z.literal("callback"),
  venueId: z.number().int().positive(),
  phone: z.string().trim().min(7).max(32),
  sourcePath: z.string().trim().max(200).optional(),
});

const bookingInquirySchema = z.object({
  type: z.literal("booking"),
  venueId: z.number().int().positive(),
  phone: z.string().trim().min(7).max(32),
  name: z.string().trim().max(120).optional(),
  guests: z.string().trim().max(120).optional(),
  eventDate: z.string().date().optional(),
  sourcePath: z.string().trim().max(200).optional(),
});

export const createInquirySchema = z.discriminatedUnion("type", [
  callbackInquirySchema,
  bookingInquirySchema,
]);

export const createLeadInquirySchema = z.object({
  name: z.string().trim().min(2).max(120),
  phone: z.string().trim().min(7).max(32),
  sourcePath: z.string().trim().max(200).optional(),
});

export const updateInquiryStatusSchema = z.object({
  status: z.enum(["new", "in_progress", "done"]),
});

type CreateInquiryInput = z.infer<typeof createInquirySchema>;
type CreateLeadInquiryInput = z.infer<typeof createLeadInquirySchema>;
type DatabaseInquiry = Awaited<ReturnType<typeof readDatabaseInquiries>>[number];

function formatIsoDate(date: Date) {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: SITE_TIME_ZONE,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(date);
}

function formatClockTime(date: Date) {
  return new Intl.DateTimeFormat("ru-RU", {
    timeZone: SITE_TIME_ZONE,
    hour: "2-digit",
    minute: "2-digit",
  }).format(date);
}

function toLegacyType(type: InquiryType): LegacyInquiryType {
  return type === InquiryType.BOOKING ? "booking" : "callback";
}

function toLegacyStatus(status: InquiryStatus): LegacyInquiryStatus {
  switch (status) {
    case InquiryStatus.IN_PROGRESS:
      return "in_progress";
    case InquiryStatus.DONE:
      return "done";
    default:
      return "new";
  }
}

function toDatabaseStatus(status: LegacyInquiryStatus) {
  switch (status) {
    case "in_progress":
      return InquiryStatus.IN_PROGRESS;
    case "done":
      return InquiryStatus.DONE;
    default:
      return InquiryStatus.NEW;
  }
}

function mapInquiry(record: DatabaseInquiry): AdminInquiry {
  const name = record.name?.trim() || "Гость";

  return {
    id: record.id,
    name,
    phone: record.phone,
    type: toLegacyType(record.type),
    status: toLegacyStatus(record.status),
    venueId: record.venueId ?? 0,
    venueName: record.venue?.name ?? record.venueNameSnapshot ?? "Без площадки",
    date: formatIsoDate(record.createdAt),
    guests: record.guests ?? undefined,
    eventDate: record.eventDate ? formatIsoDate(record.eventDate) : undefined,
    createdAt: formatClockTime(record.createdAt),
  };
}

async function readDatabaseInquiries() {
  return prisma.inquiry.findMany({
    include: {
      venue: {
        select: { id: true, name: true },
      },
    },
    orderBy: [{ createdAt: "desc" }, { id: "desc" }],
  });
}

async function readDatabaseInquiryDates() {
  return prisma.inquiry.findMany({
    select: { createdAt: true },
  });
}

function buildWeeklyStats(dates: Date[]) {
  const labels = new Intl.DateTimeFormat("ru-RU", {
    timeZone: SITE_TIME_ZONE,
    weekday: "short",
  });
  const counts = new Map<string, number>();
  const result: { day: string; count: number }[] = [];

  for (let offset = 6; offset >= 0; offset -= 1) {
    const day = new Date();
    day.setHours(0, 0, 0, 0);
    day.setDate(day.getDate() - offset);

    const key = formatIsoDate(day);
    counts.set(key, 0);
  }

  for (const date of dates) {
    const key = formatIsoDate(date);
    if (!counts.has(key)) continue;
    counts.set(key, (counts.get(key) ?? 0) + 1);
  }

  for (let offset = 6; offset >= 0; offset -= 1) {
    const day = new Date();
    day.setHours(0, 0, 0, 0);
    day.setDate(day.getDate() - offset);
    const key = formatIsoDate(day);
    const short = labels.format(day).slice(0, 2);

    result.push({
      day: short.charAt(0).toUpperCase() + short.slice(1),
      count: counts.get(key) ?? 0,
    });
  }

  return result;
}

export async function getAdminInquiries() {
  if (!hasDatabaseUrl) {
    throw new Error("DATABASE_URL is not configured.");
  }

  const inquiries = await readDatabaseInquiries();
  return inquiries.map(mapInquiry);
}

export async function getWeeklyInquiryStats(): Promise<WeeklyStat[]> {
  if (!hasDatabaseUrl) {
    throw new Error("DATABASE_URL is not configured.");
  }

  const dates = await readDatabaseInquiryDates();
  return buildWeeklyStats(dates.map((entry) => entry.createdAt));
}

function getRelativeLocalDateKey(daysAgo: number) {
  const date = new Date();
  date.setHours(0, 0, 0, 0);
  date.setDate(date.getDate() - daysAgo);
  return formatIsoDate(date);
}

function buildTopVenueAnalytics(inquiries: AdminInquiry[]): DashboardTopVenue[] {
  const venueMap = new Map<number, DashboardTopVenue>();

  for (const inquiry of inquiries) {
    if (!inquiry.venueId) {
      continue;
    }

    const existing = venueMap.get(inquiry.venueId) ?? {
      venueId: inquiry.venueId,
      venueName: inquiry.venueName,
      inquiryCount: 0,
      callbackCount: 0,
      bookingCount: 0,
    };

    existing.inquiryCount += 1;
    if (inquiry.type === "callback") {
      existing.callbackCount += 1;
    } else {
      existing.bookingCount += 1;
    }

    venueMap.set(inquiry.venueId, existing);
  }

  return [...venueMap.values()]
    .sort((a, b) => {
      if (b.inquiryCount !== a.inquiryCount) return b.inquiryCount - a.inquiryCount;
      return a.venueName.localeCompare(b.venueName, "ru");
    })
    .slice(0, 5);
}

export async function getAdminDashboardSnapshot(): Promise<DashboardSnapshot> {
  const [inquiries, weeklyStats, totalVenues, activeVenues, onlineVenues, promotedVenues, categoryCount] = await Promise.all([
    getAdminInquiries(),
    getWeeklyInquiryStats(),
    prisma.venue.count(),
    prisma.venue.count({ where: { active: true } }),
    prisma.venue.count({ where: { online: true } }),
    prisma.venue.count({ where: { promoted: true } }),
    prisma.venueCategory.count({ where: { active: true } }),
  ]);

  const totalInquiries = inquiries.length;
  const newCount = inquiries.filter((inquiry) => inquiry.status === "new").length;
  const inProgressCount = inquiries.filter(
    (inquiry) => inquiry.status === "in_progress"
  ).length;
  const doneCount = inquiries.filter((inquiry) => inquiry.status === "done").length;
  const callbackCount = inquiries.filter((inquiry) => inquiry.type === "callback").length;
  const bookingCount = inquiries.filter((inquiry) => inquiry.type === "booking").length;
  const todayKey = getRelativeLocalDateKey(0);
  const last7DaysKey = getRelativeLocalDateKey(6);
  const last30DaysKey = getRelativeLocalDateKey(29);
  const todayCount = inquiries.filter((inquiry) => inquiry.date === todayKey).length;
  const last7DaysCount = inquiries.filter(
    (inquiry) => inquiry.date >= last7DaysKey
  ).length;
  const last30DaysCount = inquiries.filter(
    (inquiry) => inquiry.date >= last30DaysKey
  ).length;

  return {
    inquiries,
    weeklyStats,
    overview: {
      totalInquiries,
      newCount,
      inProgressCount,
      doneCount,
      callbackCount,
      bookingCount,
      todayCount,
      last7DaysCount,
      last30DaysCount,
      averagePerDay: Number((last7DaysCount / 7).toFixed(1)),
      completionRate:
        totalInquiries === 0 ? 0 : Math.round((doneCount / totalInquiries) * 100),
    },
    venueInventory: {
      total: totalVenues,
      active: activeVenues,
      online: onlineVenues,
      promoted: promotedVenues,
      categoryCount,
    },
    topVenues: buildTopVenueAnalytics(inquiries),
  };
}

export async function createInquiry(input: CreateInquiryInput) {
  if (!hasDatabaseUrl) {
    throw new Error("DATABASE_URL is not configured.");
  }

  const venue = await prisma.venue.findUnique({
    where: { id: input.venueId },
    select: { id: true, name: true },
  });

  if (!venue) {
    throw new Error("Venue not found.");
  }

  const inquiry = await prisma.inquiry.create({
    data: {
      type: input.type === "booking" ? InquiryType.BOOKING : InquiryType.CALLBACK,
      status: InquiryStatus.NEW,
      venueId: venue.id,
      venueNameSnapshot: venue.name,
      name: input.type === "booking" ? input.name?.trim() || null : null,
      phone: input.phone.trim(),
      guests: input.type === "booking" ? input.guests?.trim() || null : null,
      eventDate:
        input.type === "booking" && input.eventDate
          ? new Date(`${input.eventDate}T00:00:00`)
          : null,
      sourcePath: input.sourcePath?.trim() || null,
    },
    include: {
      venue: {
        select: { id: true, name: true },
      },
    },
  });

  const mappedInquiry = mapInquiry(inquiry);

  try {
    await sendTelegramLeadNotification({
      inquiryId: mappedInquiry.id,
      type: mappedInquiry.type,
      venueName: venue.name,
      phone: inquiry.phone,
      name: inquiry.name,
      guests: inquiry.guests,
      eventDate: mappedInquiry.eventDate,
      sourcePath: inquiry.sourcePath,
      createdAt: `${mappedInquiry.date} ${mappedInquiry.createdAt}`,
    });
  } catch (error) {
    console.error("Failed to send Telegram lead notification.", error);
  }

  return mappedInquiry;
}

interface CreateChatCallbackLeadInput {
  name: string | null;
  phone: string;
  sourcePath?: string | null;
}

export async function createChatCallbackLead(input: CreateChatCallbackLeadInput) {
  if (!hasDatabaseUrl) {
    throw new Error("DATABASE_URL is not configured.");
  }

  const inquiry = await prisma.inquiry.create({
    data: {
      type: InquiryType.CALLBACK,
      status: InquiryStatus.NEW,
      venueId: null,
      venueNameSnapshot: "AI chat lead",
      name: input.name?.trim() || null,
      phone: input.phone.trim(),
      guests: null,
      eventDate: null,
      sourcePath: input.sourcePath?.trim() || null,
    },
    include: {
      venue: { select: { id: true, name: true } },
    },
  });

  const mapped = mapInquiry(inquiry);
  let telegramMessageId: string | null = null;

  try {
    telegramMessageId = await sendTelegramLeadNotification({
      inquiryId: mapped.id,
      type: "callback",
      venueName: mapped.venueName,
      phone: mapped.phone,
      name: mapped.name,
      sourcePath: input.sourcePath ?? null,
      createdAt: `${mapped.date} ${mapped.createdAt}`,
    });
  } catch (error) {
    console.error("Failed to send Telegram chat-lead notification.", error);
  }

  return { inquiry: mapped, telegramMessageId };
}

export async function createLeadInquiry(input: CreateLeadInquiryInput) {
  if (!hasDatabaseUrl) {
    throw new Error("DATABASE_URL is not configured.");
  }

  const sourcePath = input.sourcePath?.trim() || "lead-popup";

  const inquiry = await prisma.inquiry.create({
    data: {
      type: InquiryType.CALLBACK,
      status: InquiryStatus.NEW,
      venueId: null,
      venueNameSnapshot: null,
      name: input.name.trim(),
      phone: input.phone.trim(),
      guests: null,
      eventDate: null,
      sourcePath,
    },
    include: {
      venue: { select: { id: true, name: true } },
    },
  });

  const mapped = mapInquiry(inquiry);

  try {
    await sendTelegramLeadNotification({
      inquiryId: mapped.id,
      type: "callback",
      venueName: "",
      phone: mapped.phone,
      name: mapped.name,
      sourcePath,
      createdAt: `${mapped.date} ${mapped.createdAt}`,
    });
  } catch (error) {
    console.error("Failed to send Telegram lead-popup notification.", error);
  }

  return mapped;
}

export async function updateInquiryStatus(id: number, status: LegacyInquiryStatus) {
  if (!hasDatabaseUrl) {
    throw new Error("DATABASE_URL is not configured.");
  }

  const inquiry = await prisma.inquiry.update({
    where: { id },
    data: { status: toDatabaseStatus(status) },
    include: {
      venue: {
        select: { id: true, name: true },
      },
    },
  });

  return mapInquiry(inquiry);
}
