import { NextRequest, NextResponse } from "next/server";
import { redirect } from "next/navigation";
import { AdminSessionPayload, getAdminSessionFromCookies } from "./auth";

export function verifySameOrigin(request: NextRequest): boolean {
  const method = request.method.toUpperCase();
  if (method === "GET" || method === "HEAD" || method === "OPTIONS") {
    return true;
  }
  const host = request.headers.get("host");
  const origin = request.headers.get("origin");
  const referer = request.headers.get("referer");
  if (!host) return true;

  if (origin) {
    try {
      return new URL(origin).host === host;
    } catch {
      return false;
    }
  }
  if (referer) {
    try {
      return new URL(referer).host === host;
    } catch {
      return false;
    }
  }
  return false;
}

export async function requireAdminApi(
  request: NextRequest
): Promise<
  | { session: AdminSessionPayload; errorResponse: null }
  | { session: null; errorResponse: NextResponse }
> {
  if (!verifySameOrigin(request)) {
    return {
      session: null,
      errorResponse: NextResponse.json({ error: "CSRF validation failed." }, { status: 403 }),
    };
  }

  const session = await getAdminSessionFromCookies();
  if (!session) {
    return {
      session: null,
      errorResponse: NextResponse.json({ error: "Unauthorized" }, { status: 401 }),
    };
  }

  return { session, errorResponse: null };
}

export async function requireAdminPage(): Promise<AdminSessionPayload> {
  const session = await getAdminSessionFromCookies();
  if (!session) {
    redirect("/admin/login");
  }
  return session;
}
