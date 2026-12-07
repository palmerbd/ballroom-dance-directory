import { NextRequest, NextResponse } from "next/server";
import { isAdminRequest } from "@/lib/admin-auth";

// GET /api/admin/whoami — { admin: true|false } for the caller's Bearer token.
// Used by /admin (sign in with the Owner Portal session) and /dashboard (show the
// "Admin panel" link). Reveals nothing beyond yes/no.
export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  const admin = await isAdminRequest(req);
  return NextResponse.json({ admin }, { headers: { "Cache-Control": "no-store" } });
}
