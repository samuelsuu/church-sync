import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { ThemeProvider } from "@/components/theme-provider";
import { AuthProvider } from "@/components/auth/auth-provider";
import { Toaster } from "@/components/ui/toaster";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "ChurchSync — Modern Church Management & Giving",
  description:
    "ChurchSync helps modern churches manage members, donations, attendance, events, and more — all from a single beautiful dashboard.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
      suppressHydrationWarning
    >
      {/*
        suppressHydrationWarning on <body>: browser extensions (ColorZilla,
        Grammarly, etc.) inject attributes like `cz-shortcut-listen` onto the
        body before React hydrates, which otherwise trips a hydration mismatch
        warning. This suppresses ONLY that one element's attribute diff.
      */}
      <body className="min-h-full" suppressHydrationWarning>
        {/*
          Provider order matters:
          - ThemeProvider  → light/dark tokens for everything below.
          - AuthProvider   → hydrates the session once, app-wide. It does not
                             block rendering; route-level guards handle gating.
          - Toaster        → app-wide toast host (themed).
        */}
        <ThemeProvider>
          <AuthProvider>
            {children}
            <Toaster />
          </AuthProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
