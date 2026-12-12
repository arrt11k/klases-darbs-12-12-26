import type { Metadata } from "next";
import Link from "next/link";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin", "latin-ext"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin", "latin-ext"],
});

export const metadata: Metadata = {
  title: {
    default: "Biļešu rezervācijas sistēma",
    template: "%s · Biļešu rezervācija",
  },
  description: "Lidostas biļešu rezervācijas sistēma: reisi, laika tabula, cenas un biļetes.",
};

const sadalas = [
  { href: "/reisi", nosaukums: "Reisi" },
  { href: "/laika-tabula", nosaukums: "Laika tabula" },
  { href: "/lidmasinas", nosaukums: "Lidmašīnas" },
  { href: "/cenas", nosaukums: "Cenas" },
  { href: "/manas-biletes", nosaukums: "Manas biļetes" },
];

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="lv"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="flex min-h-full flex-col bg-slate-50 text-slate-900">
        <header className="border-b border-slate-200 bg-white">
          <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-4 px-6 py-4">
            <Link href="/" className="flex items-center gap-2 font-semibold">
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-sky-700 text-white">
                ✈
              </span>
              Lidosta · Rezervācija
            </Link>
            <nav className="flex flex-wrap gap-1 text-sm">
              {sadalas.map((s) => (
                <Link
                  key={s.href}
                  href={s.href}
                  className="rounded-md px-3 py-1.5 text-slate-600 hover:bg-slate-100 hover:text-slate-900"
                >
                  {s.nosaukums}
                </Link>
              ))}
            </nav>
          </div>
        </header>
        <main className="mx-auto w-full max-w-5xl flex-1 px-6 py-10">{children}</main>
        <footer className="border-t border-slate-200 py-6 text-center text-sm text-slate-500">
          Klases darbs 12.12.2026 · Biļešu rezervācijas sistēma
        </footer>
      </body>
    </html>
  );
}
