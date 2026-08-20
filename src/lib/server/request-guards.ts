import { NextResponse } from "next/server";
import type { RateLimitResult } from "@/lib/server/rate-limit";

export function isBodyTooLarge(request: Request, maxBytes: number) {
  const contentLength = request.headers.get("content-length");
  if (!contentLength) return false;

  const bytes = Number(contentLength);
  return Number.isFinite(bytes) && bytes > maxBytes;
}

export function payloadTooLargeResponse() {
  return NextResponse.json({ error: "Payload too large." }, { status: 413 });
}

export function tooManyRequestsResponse(
  message: string,
  gates: RateLimitResult[]
) {
  const retryAfter = Math.max(...gates.map((gate) => gate.retryAfterSeconds));

  return NextResponse.json(
    { error: message },
    {
      status: 429,
      headers: { "Retry-After": String(retryAfter) },
    }
  );
}
