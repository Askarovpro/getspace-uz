import { z } from "zod";
import { hasDatabaseUrl } from "@/lib/server/env";
import { prisma } from "@/lib/server/prisma";

export const venueReviewStatuses = [
  "PENDING",
  "APPROVED",
  "REJECTED",
] as const;

export type VenueReviewStatusValue = (typeof venueReviewStatuses)[number];

export const createVenueReviewSchema = z.object({
  venueId: z.number().int().positive(),
  name: z.string().trim().min(2).max(120),
  phone: z.string().trim().min(7).max(32),
  rating: z.number().int().min(1).max(5),
  text: z.string().trim().min(10).max(1500),
  sourcePath: z.string().trim().max(200).optional(),
});

export const updateVenueReviewStatusSchema = z.object({
  status: z.enum(venueReviewStatuses),
});

export type CreateVenueReviewInput = z.infer<typeof createVenueReviewSchema>;
export type UpdateVenueReviewStatusInput = z.infer<
  typeof updateVenueReviewStatusSchema
>;

function formatReviewDateLabel(date: Date) {
  return new Intl.DateTimeFormat("ru-RU", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  }).format(date);
}

function roundRating(value: number) {
  return Math.round(value * 10) / 10;
}

export async function createVenueReview(input: CreateVenueReviewInput) {
  if (!hasDatabaseUrl) {
    throw new Error("DATABASE_URL is not configured.");
  }

  const venue = await prisma.venue.findUnique({
    where: { id: input.venueId },
    select: { id: true },
  });

  if (!venue) {
    throw new Error("VENUE_NOT_FOUND");
  }

  const maxSortOrder = await prisma.venueReview.aggregate({
    where: { venueId: input.venueId },
    _max: { sortOrder: true },
  });

  const review = await prisma.venueReview.create({
    data: {
      venueId: input.venueId,
      name: input.name.trim(),
      phone: input.phone.trim(),
      rating: input.rating,
      text: input.text.trim(),
      dateLabel: formatReviewDateLabel(new Date()),
      status: "PENDING",
      sourcePath: input.sourcePath?.trim() || null,
      sortOrder: (maxSortOrder._max.sortOrder ?? -1) + 1,
    },
  });

  return review;
}

export async function getAdminVenueReviews() {
  if (!hasDatabaseUrl) {
    throw new Error("DATABASE_URL is not configured.");
  }

  const reviews = await prisma.venueReview.findMany({
    include: {
      venue: {
        select: {
          id: true,
          slug: true,
          name: true,
        },
      },
    },
    orderBy: [{ status: "asc" }, { createdAt: "desc" }],
  });

  return reviews.map((review) => ({
    id: review.id,
    venueId: review.venueId,
    venueName: review.venue.name,
    venueSlug: review.venue.slug,
    name: review.name,
    phone: review.phone,
    rating: review.rating,
    text: review.text,
    dateLabel: review.dateLabel,
    status: review.status,
    sourcePath: review.sourcePath,
    createdAt: review.createdAt.toISOString(),
  }));
}

export async function updateVenueReviewStatus(
  id: string,
  input: UpdateVenueReviewStatusInput
) {
  if (!hasDatabaseUrl) {
    throw new Error("DATABASE_URL is not configured.");
  }

  const review = await prisma.venueReview.findUnique({
    where: { id },
    include: {
      venue: {
        select: {
          id: true,
          rating: true,
          reviews: true,
        },
      },
    },
  });

  if (!review) {
    throw new Error("REVIEW_NOT_FOUND");
  }

  const nextStatus = input.status;
  const previousStatus = review.status;

  if (previousStatus === nextStatus) {
    const refreshed = await prisma.venueReview.findUniqueOrThrow({
      where: { id },
      include: {
        venue: {
          select: {
            id: true,
            slug: true,
            name: true,
          },
        },
      },
    });

    return {
      id: refreshed.id,
      venueId: refreshed.venueId,
      venueName: refreshed.venue.name,
      venueSlug: refreshed.venue.slug,
      name: refreshed.name,
      phone: refreshed.phone,
      rating: refreshed.rating,
      text: refreshed.text,
      dateLabel: refreshed.dateLabel,
      status: refreshed.status,
      sourcePath: refreshed.sourcePath,
      createdAt: refreshed.createdAt.toISOString(),
    };
  }

  await prisma.$transaction(async (tx) => {
    let nextReviewCount = review.venue.reviews;
    let nextRating = review.venue.rating;

    if (
      previousStatus !== "APPROVED" &&
      nextStatus === "APPROVED"
    ) {
      nextReviewCount = review.venue.reviews + 1;
      nextRating =
        nextReviewCount === 0
          ? 0
          : roundRating(
              (review.venue.rating * review.venue.reviews + review.rating) /
                nextReviewCount
            );
    } else if (
      previousStatus === "APPROVED" &&
      nextStatus !== "APPROVED"
    ) {
      nextReviewCount = Math.max(0, review.venue.reviews - 1);
      nextRating =
        nextReviewCount === 0
          ? 0
          : roundRating(
              Math.max(
                0,
                (review.venue.rating * review.venue.reviews - review.rating) /
                  nextReviewCount
              )
            );
    }

    await tx.venueReview.update({
      where: { id },
      data: { status: nextStatus },
    });

    if (
      nextReviewCount !== review.venue.reviews ||
      nextRating !== review.venue.rating
    ) {
      await tx.venue.update({
        where: { id: review.venue.id },
        data: {
          reviews: nextReviewCount,
          rating: nextRating,
        },
      });
    }
  });

  const updated = await prisma.venueReview.findUniqueOrThrow({
    where: { id },
    include: {
      venue: {
        select: {
          id: true,
          slug: true,
          name: true,
        },
      },
    },
  });

  return {
    id: updated.id,
    venueId: updated.venueId,
    venueName: updated.venue.name,
    venueSlug: updated.venue.slug,
    name: updated.name,
    phone: updated.phone,
    rating: updated.rating,
    text: updated.text,
    dateLabel: updated.dateLabel,
    status: updated.status,
    sourcePath: updated.sourcePath,
    createdAt: updated.createdAt.toISOString(),
  };
}
