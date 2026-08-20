import { z } from "zod";
import type { LocaleText } from "@/lib/i18n/localize";
import { normalizeLocaleText } from "@/lib/i18n/localize";
import { hasDatabaseUrl } from "@/lib/server/env";
import { prisma } from "@/lib/server/prisma";

const eventNameSchema = z.string().trim().min(1).max(80);
const eventSortOrderSchema = z.number().int().min(0).max(9999);
const eventNameI18nSchema = z.object({
  uz: eventNameSchema,
  ru: eventNameSchema,
});

export const createEventOptionSchema = z.object({
  name: eventNameSchema,
  nameI18n: eventNameI18nSchema.optional(),
  active: z.boolean().optional(),
  sortOrder: eventSortOrderSchema.optional(),
});

export const updateEventOptionSchema = z
  .object({
    name: eventNameSchema.optional(),
    nameI18n: eventNameI18nSchema.optional(),
    active: z.boolean().optional(),
    sortOrder: eventSortOrderSchema.optional(),
  })
  .refine((value) => Object.keys(value).length > 0, {
    message: "At least one field must be provided.",
  });

export interface AdminEventOption {
  id: string;
  name: string;
  nameI18n?: Record<"uz" | "ru", string> | null;
  active: boolean;
  sortOrder: number;
  venueCount: number;
}

interface EventOptionRecord {
  id: string;
  name: string;
  nameI18n?: unknown;
  active: boolean;
  sortOrder: number;
}

function toAdminEventOption(
  record: EventOptionRecord,
  venueCount: number
): AdminEventOption {
  return {
    id: record.id,
    name: record.name,
    nameI18n: (record.nameI18n as AdminEventOption["nameI18n"] | undefined) ?? null,
    active: record.active,
    sortOrder: record.sortOrder,
    venueCount,
  };
}

function resolveEventNameInput(input: {
  name?: string;
  nameI18n?: z.infer<typeof eventNameI18nSchema> | null;
  fallback?: string;
}) {
  const localized = normalizeLocaleText(input.nameI18n, input.name ?? input.fallback ?? "");
  const name = (input.name?.trim() || localized.uz || input.fallback || "").trim();

  return {
    name,
    nameI18n: {
      uz: localized.uz || name,
      ru: localized.ru || localized.uz || name,
    },
  };
}

async function requireEventOptionById(id: string) {
  const eventOption = await prisma.eventOption.findUnique({
    where: { id },
  });

  if (!eventOption) {
    throw new Error("EVENT_OPTION_NOT_FOUND");
  }

  return eventOption;
}

async function ensureUniqueEventOptionName(name: string, excludeId?: string) {
  const existing = await prisma.eventOption.findFirst({
    where: {
      name,
      ...(excludeId ? { id: { not: excludeId } } : {}),
    },
    select: { id: true },
  });

  if (existing) {
    throw new Error("EVENT_OPTION_NAME_EXISTS");
  }
}

async function countEventUsage(name: string) {
  return prisma.venue.count({
    where: {
      events: {
        has: name,
      },
    },
  });
}

export async function getAdminEventOptions() {
  if (!hasDatabaseUrl) {
    throw new Error("DATABASE_URL is not configured.");
  }

  const eventOptions = await prisma.eventOption.findMany({
    orderBy: [{ active: "desc" }, { sortOrder: "asc" }, { name: "asc" }],
  });

  const usageCounts = await Promise.all(
    eventOptions.map(async (eventOption) => [eventOption.name, await countEventUsage(eventOption.name)] as const)
  );

  const usageMap = new Map(usageCounts);

  return eventOptions.map((eventOption) =>
    toAdminEventOption(eventOption, usageMap.get(eventOption.name) ?? 0)
  );
}

export async function getActiveEventOptions() {
  if (!hasDatabaseUrl) {
    throw new Error("DATABASE_URL is not configured.");
  }

  return prisma.eventOption.findMany({
    where: { active: true },
    select: {
      id: true,
      name: true,
      nameI18n: true,
      active: true,
      sortOrder: true,
    },
    orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
  });
}

export async function getEventOptionLocaleMap() {
  if (!hasDatabaseUrl) {
    throw new Error("DATABASE_URL is not configured.");
  }

  const eventOptions = await prisma.eventOption.findMany({
    select: { name: true, nameI18n: true },
  });

  return new Map(
    eventOptions.map((eventOption) => [
      eventOption.name,
      (eventOption.nameI18n as LocaleText | null | undefined) ?? null,
    ])
  );
}

export async function createEventOption(input: z.infer<typeof createEventOptionSchema>) {
  if (!hasDatabaseUrl) {
    throw new Error("DATABASE_URL is not configured.");
  }

  const { name, nameI18n } = resolveEventNameInput(input);
  eventNameSchema.parse(name);
  await ensureUniqueEventOptionName(name);

  const eventOption = await prisma.eventOption.create({
    data: {
      name,
      nameI18n,
      active: input.active ?? true,
      sortOrder: input.sortOrder ?? 0,
    },
  });

  return toAdminEventOption(eventOption, 0);
}

export async function updateEventOption(
  id: string,
  input: z.infer<typeof updateEventOptionSchema>
) {
  if (!hasDatabaseUrl) {
    throw new Error("DATABASE_URL is not configured.");
  }

  const currentEventOption = await requireEventOptionById(id);
  const data: Parameters<typeof prisma.eventOption.update>[0]["data"] = {};

  if (input.name !== undefined || input.nameI18n !== undefined) {
    const { name, nameI18n } = resolveEventNameInput({
      name: input.name,
      nameI18n: input.nameI18n,
      fallback: currentEventOption.name,
    });

    eventNameSchema.parse(name);
    await ensureUniqueEventOptionName(name, id);
    data.name = name;
    data.nameI18n = nameI18n;
  }

  if (input.active !== undefined) {
    data.active = input.active;
  }

  if (input.sortOrder !== undefined) {
    data.sortOrder = input.sortOrder;
  }

  if (
    typeof data.name === "string" &&
    data.name !== currentEventOption.name
  ) {
    await prisma.$executeRaw`
      UPDATE "Venue"
      SET "events" = array_replace("events", ${currentEventOption.name}, ${data.name})
      WHERE ${currentEventOption.name} = ANY("events")
    `;
  }

  const eventOption = await prisma.eventOption.update({
    where: { id },
    data,
  });

  return toAdminEventOption(
    eventOption,
    await countEventUsage(eventOption.name)
  );
}

export async function deleteEventOption(id: string) {
  if (!hasDatabaseUrl) {
    throw new Error("DATABASE_URL is not configured.");
  }

  const eventOption = await requireEventOptionById(id);

  if (eventOption.active) {
    throw new Error("EVENT_OPTION_ACTIVE");
  }

  if ((await countEventUsage(eventOption.name)) > 0) {
    throw new Error("EVENT_OPTION_IN_USE");
  }

  await prisma.eventOption.delete({
    where: { id },
  });
}
