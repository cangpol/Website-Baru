/** Alamat dasar situs untuk sitemap/robots. Diambil dari NEXTAUTH_URL (atau SITE_URL bila diatur). */
export function siteUrl(): string {
  return (process.env.SITE_URL || process.env.NEXTAUTH_URL || "https://upitra.ac.id").replace(/\/+$/, "");
}
