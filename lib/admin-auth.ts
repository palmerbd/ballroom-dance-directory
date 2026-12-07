// ─── Admin auth for /api/admin/* ──────────────────────────────────────────────
// A request is an admin request if its Bearer token is either
//   1. the ADMIN_SECRET password (the original /admin login), or
//   2. a Supabase session token for a confirmed user whose app_metadata.role is
//      "admin" — so the site owner, signed in to the Owner Portal, can open
//      /admin without the separate password.
// app_metadata can only be set with the service-role key (Supabase dashboard or
// admin API), never by the user, so a normal owner account can't grant itself admin.
// The token is checked against Supabase on every call (not just decoded), so a
// revoked role or signed-out session stops working right away.

import type { NextRequest } from "next/server";
import { supabaseAdmin } from "@/lib/supabase-admin";

export function bearerToken(req: NextRequest): string {
  const auth = req.headers.get("authorization") ?? "";
  return auth.startsWith("Bearer ") ? auth.slice(7).trim() : "";
}

export async function isAdminToken(token: string): Promise<boolean> {
  if (!token) return false;
  const secret = process.env.ADMIN_SECRET;
  if (secret && token === secret) return true;
  if (token.split(".").length !== 3) return false; // not a JWT, so not a session token
  try {
    const { data, error } = await supabaseAdmin.auth.getUser(token);
    const user = data?.user;
    if (error || !user || !user.email_confirmed_at) return false;
    return (user.app_metadata as Record<string, unknown> | undefined)?.role === "admin";
  } catch {
    return false;
  }
}

export async function isAdminRequest(req: NextRequest): Promise<boolean> {
  return isAdminToken(bearerToken(req));
}
