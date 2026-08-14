import type { Metadata } from "next";
import { cookies } from "next/headers";
import { Baloo_Chettan_2, Open_Sans } from "next/font/google";
import "./globals.css";

const baloo = Baloo_Chettan_2({
  variable: "--font-baloo",
  subsets: ["latin"],
  weight: ["500", "600", "700"],
});

const openSans = Open_Sans({
  variable: "--font-open-sans",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Sinai Healthcare · Ops & Compliance Hub",
  description:
    "Centralised operations and compliance dashboard for Sinai Healthcare - staff, clients, training and audit readiness in one place.",
};

export default async function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  const theme = (await cookies()).get("sinai_theme")?.value;

  return (
    <html
      lang="en-GB"
      className={`${baloo.variable} ${openSans.variable}${theme === "dark" ? " dark" : ""}`}
    >
      <body className="min-h-screen bg-background font-sans text-ink antialiased">
        {children}
      </body>
    </html>
  );
}
