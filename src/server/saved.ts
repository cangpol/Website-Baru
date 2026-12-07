import { prisma } from "@/lib/prisma";

/** True bila admin sudah pernah menyimpan pengaturan ini. Data bawaan (contoh) tidak boleh tampil di publik. */
export async function isSaved(key: string) {
  try {
    return (await prisma.siteSetting.count({ where: { key } })) > 0;
  } catch {
    return false;
  }
}
