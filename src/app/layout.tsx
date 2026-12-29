import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Research Hub — Think deeper. Discover more.",
  description: "A calm, collaborative workspace for research across every discipline."
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en" suppressHydrationWarning><body>{children}</body></html>;
}