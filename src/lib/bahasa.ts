export const BAHASA = [
  { id: "id", label: "ID", nama: "Bahasa Indonesia" },
  { id: "en", label: "EN", nama: "English" },
  { id: "zh-CN", label: "中文", nama: "简体中文" },
  { id: "ja", label: "日本語", nama: "日本語" },
  { id: "pt", label: "PT", nama: "Português" },
  { id: "de", label: "DE", nama: "Deutsch" },
] as const;

export type BahasaId = (typeof BAHASA)[number]["id"];

/** Bahasa aktif dari cookie terjemahan Google ("/id/en"); Indonesia bila kosong atau tak dikenal. */
export function bahasaDariCookie(cookie: string): BahasaId {
  const nilai = /(?:^|;\s*)googtrans=([^;]*)/.exec(cookie)?.[1];
  const target = nilai ? decodeURIComponent(nilai).split("/")[2] : "";
  return BAHASA.find((b) => b.id === target && b.id !== "id")?.id ?? "id";
}
