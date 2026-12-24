import { cookies } from "next/headers";
import { Role } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { FEATURE_FLAGS_SETTING_KEY, type FeatureFlags, denialReason } from "@/lib/adminFeatures";

import {
  SESSION_COOKIE_NAME,
  SESSION_MAX_AGE_SECONDS,
  signSessionToken,
  verifySessionToken,
  type SessionPayload,
} from "@/lib/sessionToken";

export { signSessionToken, verifySessionToken };
export type { SessionPayload };

// Membaca sesi saat ini dari HTTP cookies
export async function getSession(): Promise<SessionPayload | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE_NAME)?.value;
  if (!token) return null;
  const session = verifySessionToken(token);
  if (!session) return null;

  const user = await prisma.user.findUnique({
    where: { id: session.userId },
    select: { email: true, name: true, role: true, isActive: true },
  });

  if (
    !user ||
    !user.isActive ||
    user.email !== session.email ||
    user.role !== session.role
  ) {
    return null;
  }

  return { ...session, name: user.name };
}

// Menetapkan cookie sesi httpOnly aman
export async function setSessionCookie(payload: Omit<SessionPayload, "exp">): Promise<void> {
  const token = signSessionToken(payload);
  const cookieStore = await cookies();
  cookieStore.set(SESSION_COOKIE_NAME, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: SESSION_MAX_AGE_SECONDS,
  });
}

// Menghapus cookie sesi saat logout
export async function clearSessionCookie(): Promise<void> {
  const cookieStore = await cookies();
  cookieStore.set(SESSION_COOKIE_NAME, "", {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 0,
  });
}

// Wajib Login: Helper untuk Server Actions & Route Handlers
export async function requireUser(): Promise<SessionPayload> {
  const session = await getSession();
  if (!session) {
    throw new Error("Akses ditolak: Anda harus login terlebih dahulu.");
  }
  return session;
}

// Wajib Role Tertentu
export async function requireRole(...allowedRoles: Role[]): Promise<SessionPayload> {
  const session = await requireUser();
  if (!allowedRoles.includes(session.role)) {
    throw new Error(`Akses ditolak: Peran ${session.role} tidak memiliki hak akses untuk tindakan ini.`);
  }
  return session;
}

// Izin Spesifik Berdasarkan Modul & Aksi
/** Membaca saklar fitur yang diatur Super Admin (kosong bila belum pernah diatur). */
export async function getFeatureFlags(): Promise<FeatureFlags> {
  try {
    const setting = await prisma.siteSetting.findUnique({ where: { key: FEATURE_FLAGS_SETTING_KEY } });
    const v = setting?.value;
    if (!v || typeof v !== "object" || Array.isArray(v)) return {};
    const out: FeatureFlags = {};
    for (const [k, val] of Object.entries(v as Record<string, unknown>)) {
      if (typeof val === "boolean") out[k] = val;
    }
    return out;
  } catch {
    return {};
  }
}

export type AdminAction = "read" | "create" | "update" | "delete" | "publish";

export async function requirePermission(
  moduleKey: string,
  action: AdminAction = "read"
): Promise<SessionPayload> {
  const session = await requireUser();

  // SUPERADMIN memiliki akses penuh tanpa batas
  if (session.role === Role.SUPERADMIN) {
    return session;
  }

  // Admin hanya boleh mengelola bagian yang diizinkan (lihat adminFeatures) dan belum dimatikan Super Admin.
  // Di bagian tersebut seluruh aksi (`action`: tambah, ubah, hapus) diperbolehkan.
  const reason = denialReason(session.role, moduleKey, await getFeatureFlags());
  if (reason) {
    console.warn(`[AKSES] ditolak: ${session.email} -> ${moduleKey}:${action}`);
    throw new Error(reason);
  }
  return session;
}
