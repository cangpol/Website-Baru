export const DAFTAR_TEMA = [
  { id: "mati", label: "Tanpa tema", ket: "Tampilan biasa" },
  { id: "natal", label: "Natal", ket: "Cemara, salju, topi Santa" },
  { id: "lebaran", label: "Lebaran", ket: "Ketupat, bulan sabit, bintang" },
  { id: "paskah", label: "Paskah", ket: "Bendera pastel, telur, kelopak bunga" },
  { id: "imlek", label: "Imlek", ket: "Lampion merah, bunga plum" },
  { id: "kemerdekaan", label: "Kemerdekaan", ket: "Umbul-umbul dan konfeti merah putih" },
  { id: "sumpah-pemuda", label: "Sumpah Pemuda", ket: "Bendera dan pita 28 Oktober" },
  { id: "nyepi", label: "Nyepi", ket: "Janur dan ornamen Bali, tanpa partikel" },
] as const;

export type TemaId = (typeof DAFTAR_TEMA)[number]["id"];

/** Tema yang berlaku. Isian lama "temaNatal" dipakai selama "tema" belum pernah disimpan. */
export function temaAktif(content: Record<string, unknown>): TemaId {
  const dipilih = DAFTAR_TEMA.find((t) => t.id === content.tema);
  if (dipilih) return dipilih.id;
  return content.temaNatal === "nyala" ? "natal" : "mati";
}
