/**
 * ShopNekt — root proxy (Next.js 16+ convention; formerly "middleware").
 *
 * Primary job: refresh Supabase session cookies on every request.
 * Public routes are NOT forced behind auth here; auth enforcement is
 * done server-side in route handlers/server actions (see TAD §5).
 */
import type { NextRequest } from "next/server";
import { updateSessionMiddleware } from "@/lib/supabase/middleware";

export async function proxy(request: NextRequest) {
  return updateSessionMiddleware(request);
}

export const config = {
  // Skip static assets and Next internals
  matcher: ["/((?!_next/static|_next/image|favicon.ico|brand|.*\\.(?:svg|png|jpg|jpeg|gif|webp|ico)$).*)"],
};
