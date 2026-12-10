import type { UserRole } from "@prisma/client";
import { redirect } from "next/navigation";
import { auth } from "@/auth";

export interface AuthenticatedActor {
  id: string;
  name: string;
  email: string;
  role: UserRole;
}

/**
 * Mengambil sesi terautentikasi untuk halaman dashboard (redirect ke /login jika belum masuk).
 */
export async function requireDashboardUser(
  allowedRoles?: UserRole[]
): Promise<AuthenticatedActor> {
  const session = await auth();
  if (!session?.user?.id) {
    redirect("/login");
  }

  if (allowedRoles && !allowedRoles.includes(session.user.role)) {
    redirect("/dashboard");
  }

  return {
    id: session.user.id,
    name: session.user.name ?? "Pengguna",
    email: session.user.email ?? "",
    role: session.user.role,
  };
}

/**
 * Validasi otorisasi sisi server untuk Server Actions & API routes.
 * Melempar error jika sesi tidak ada atau peran tidak diizinkan.
 */
export async function requireActionActor(
  allowedRoles?: UserRole[]
): Promise<AuthenticatedActor> {
  const session = await auth();
  if (!session?.user?.id) {
    throw new Error("Sesi Anda telah berakhir. Silakan masuk kembali.");
  }

  if (allowedRoles && !allowedRoles.includes(session.user.role)) {
    throw new Error("Anda tidak memiliki hak akses untuk tindakan ini.");
  }

  return {
    id: session.user.id,
    name: session.user.name ?? "Pengguna",
    email: session.user.email ?? "",
    role: session.user.role,
  };
}

export function isManagerOrOwner(role: UserRole): boolean {
  return role === "OWNER" || role === "MANAGER";
}
