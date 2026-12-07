"use server";

import { clearSessionCookie, getSession } from "@/lib/auth";
import { redirect } from "next/navigation";

export async function logoutAdminAction(): Promise<void> {
  await clearSessionCookie();
  redirect("/u-gate");
}

export async function getCurrentAdminUser() {
  return await getSession();
}
