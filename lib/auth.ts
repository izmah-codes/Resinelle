import { SignJWT, jwtVerify } from "jose";
import { cookies } from "next/headers";

export const ADMIN_COOKIE_NAME = "resinelle_admin_session";
export const CUSTOMER_COOKIE_NAME = "resinelle_customer_session";

function getSecretKey(): Uint8Array {
  const raw = process.env.AUTH_SECRET || "resinelle-dev-fallback-secret-change-in-prod";
  return new TextEncoder().encode(raw);
}

export interface AdminSessionPayload {
  sub: string;
  email: string;
  name: string;
  role: "admin";
}

export interface CustomerSessionPayload {
  sub: string;
  email: string;
  name: string;
  role: "customer";
}

export async function signAdminToken(
  payload: Omit<AdminSessionPayload, "role">,
  rememberMe = false
): Promise<string> {
  const expiresIn = rememberMe ? "30d" : "8h";
  return new SignJWT({ ...payload, role: "admin" })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime(expiresIn)
    .sign(getSecretKey());
}

export async function verifyAdminToken(token: string): Promise<AdminSessionPayload | null> {
  try {
    const { payload } = await jwtVerify(token, getSecretKey());
    if (payload.role !== "admin" || typeof payload.sub !== "string") return null;
    return {
      sub: payload.sub,
      email: String(payload.email || ""),
      name: String(payload.name || "Studio Admin"),
      role: "admin",
    };
  } catch {
    return null;
  }
}

export async function getAdminSessionFromCookies(): Promise<AdminSessionPayload | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(ADMIN_COOKIE_NAME)?.value;
  if (!token) return null;
  return verifyAdminToken(token);
}

export async function signCustomerToken(
  payload: Omit<CustomerSessionPayload, "role">
): Promise<string> {
  return new SignJWT({ ...payload, role: "customer" })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime("30d")
    .sign(getSecretKey());
}

export async function verifyCustomerToken(
  token: string
): Promise<CustomerSessionPayload | null> {
  try {
    const { payload } = await jwtVerify(token, getSecretKey());
    if (payload.role !== "customer" || typeof payload.sub !== "string") return null;
    return {
      sub: payload.sub,
      email: String(payload.email || ""),
      name: String(payload.name || "Customer"),
      role: "customer",
    };
  } catch {
    return null;
  }
}

export async function getCustomerSessionFromCookies(): Promise<CustomerSessionPayload | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(CUSTOMER_COOKIE_NAME)?.value;
  if (!token) return null;
  return verifyCustomerToken(token);
}
