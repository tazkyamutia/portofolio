// Edge-safe: dipakai oleh middleware dan server.
import { SignJWT, jwtVerify } from "jose";

export const SESSION_COOKIE = "admin_session";
const key = () => new TextEncoder().encode(process.env.AUTH_SECRET ?? "");

export async function createToken() {
  return new SignJWT({ role: "admin" })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime("7d")
    .sign(key());
}

export async function verifyToken(token?: string) {
  if (!token || !process.env.AUTH_SECRET) return false;
  try {
    await jwtVerify(token, key());
    return true;
  } catch {
    return false;
  }
}
