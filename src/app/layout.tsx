import type { Metadata } from "next";
import { Geist } from "next/font/google";
import { AppShell } from "@/components/app-shell";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "MirrorGraph",
  description:
    "Notice default reactions in real situations and practice one small upgrade at a time.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${geistSans.variable} h-full antialiased`}>
      <body className="min-h-full bg-bg font-sans text-base text-text flex flex-col">
        <AppShell>{children}</AppShell>
      </body>
    </html>
  );
}
