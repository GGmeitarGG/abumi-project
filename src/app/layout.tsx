import type { Metadata, Viewport } from "next";
import { Rubik } from "next/font/google";
import { ThemeProvider } from "@/context/ThemeProvider";
import { LayoutWrapper } from "@/components/layout/LayoutWrapper";
import { SiteColorProvider } from "@/components/ui/SiteColorProvider";
import "./globals.css";

const rubik = Rubik({
  subsets: ["hebrew", "latin"],
  weight: ["300", "400", "500", "600", "700"],
  variable: "--font-rubik",
  display: "swap",
});

export const metadata: Metadata = {
  title: "אבומי — בית דיגיטלי חם במקלט",
  description:
    "משחקים, סרטונים ופעילויות מרגיעות לילדים ומשפחות במקלט. מרחב בטוח ונעים.",
  keywords: ["ילדים", "מקלט", "משחקים", "פעילויות", "רוגע", "משפחה"],
  manifest: "/manifest.json",
  appleWebApp: {
    capable: true,
    statusBarStyle: "default",
    title: "אבומי",
  },
  formatDetection: {
    telephone: false,
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
  viewportFit: "cover",
  themeColor: "#7cb9e8",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="he" dir="rtl" suppressHydrationWarning>
      <head>
        <link rel="apple-touch-icon" href="/icon-192.png" />
      </head>
      <body className={`${rubik.variable} font-sans antialiased`}>
        <ThemeProvider>
          <SiteColorProvider />
          <LayoutWrapper>{children}</LayoutWrapper>
        </ThemeProvider>
      </body>
    </html>
  );
}
