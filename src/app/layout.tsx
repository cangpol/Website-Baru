import type { Metadata } from "next";
import { Montserrat } from "next/font/google";
import "./globals.css";
import { siteUrl } from "@/lib/siteUrl";
import TemaSitus from "@/components/TemaSitus";
import TerjemahanSitus from "@/components/TerjemahanSitus";

const montserrat = Montserrat({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800", "900"],
  style: ["normal", "italic"],
  display: "swap",
  variable: "--font-montserrat-next",
});

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl()),
  title: "UPITRA - Universitas Pignatelli Triputra | Campus to Career",
  description: "Portal resmi UPITRA (Universitas Pignatelli Triputra) Surakarta. Temukan program studi, kembangkan potensimu, dan dapatkan pekerjaan sebelum lulus kuliah di bawah naungan Triputra Group.",
  icons: {
    icon: [
      { url: "/favicon.ico" },
      { url: "/images/favicon.png", type: "image/png" },
    ],
    apple: [
      { url: "/images/favicon.png" },
    ],
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="id" className={`${montserrat.variable} h-full antialiased scroll-smooth`}>
      <body className="min-h-full flex flex-col font-sans bg-white text-slate-800">
        {children}
        <TemaSitus />
        <TerjemahanSitus />
      </body>
    </html>
  );
}
