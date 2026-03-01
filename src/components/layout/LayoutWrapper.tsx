"use client";

import { usePathname } from "next/navigation";
import { Header } from "./Header";
import { Footer } from "./Footer";
import { MobileNav } from "./MobileNav";
import { ScrollToTop } from "@/components/ui/ScrollToTop";
import { InstallBanner } from "@/components/ui/InstallBanner";

export function LayoutWrapper({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const isAuthPage = pathname.startsWith("/auth");

  if (isAuthPage) {
    return <>{children}</>;
  }

  return (
    <>
      <a
        href="#main-content"
        className="fixed right-1 top-1 z-[100] -translate-y-full rounded-xl bg-primary px-4 py-2 font-bold text-white transition-transform focus:translate-y-0"
      >
        דלג לתוכן
      </a>
      <Header />
      <main id="main-content" className="min-h-screen pb-20 md:pb-0">{children}</main>
      <Footer />
      <MobileNav />
      <ScrollToTop />
      <InstallBanner />
    </>
  );
}
