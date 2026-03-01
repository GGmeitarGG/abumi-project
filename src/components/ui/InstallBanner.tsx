"use client";

import { useState, useEffect } from "react";

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
}

export function InstallBanner() {
  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const [dismissed, setDismissed] = useState(false);
  const [isIOS, setIsIOS] = useState(false);

  useEffect(() => {
    if (typeof window === "undefined") return;

    const ios = /iPad|iPhone|iPod/.test(navigator.userAgent) && !("MSStream" in window);
    const standalone = window.matchMedia("(display-mode: standalone)").matches
      || ("standalone" in navigator && (navigator as { standalone?: boolean }).standalone);

    if (standalone) return;

    if (ios) {
      const hidden = sessionStorage.getItem("install-banner-dismissed");
      if (!hidden) setIsIOS(true);
      return;
    }

    const handler = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e as BeforeInstallPromptEvent);
    };

    window.addEventListener("beforeinstallprompt", handler);
    return () => window.removeEventListener("beforeinstallprompt", handler);
  }, []);

  const handleInstall = async () => {
    if (!deferredPrompt) return;
    await deferredPrompt.prompt();
    const { outcome } = await deferredPrompt.userChoice;
    if (outcome === "accepted") {
      setDeferredPrompt(null);
    }
    setDismissed(true);
  };

  const handleDismiss = () => {
    setDismissed(true);
    setDeferredPrompt(null);
    setIsIOS(false);
    sessionStorage.setItem("install-banner-dismissed", "1");
  };

  if (dismissed) return null;
  if (!deferredPrompt && !isIOS) return null;

  return (
    <div className="fixed bottom-20 left-4 right-4 z-40 animate-slide-up md:bottom-4 md:left-auto md:right-4 md:max-w-sm">
      <div className="flex items-center gap-3 rounded-2xl border border-edge bg-surface p-4 shadow-xl">
        <span className="text-3xl">🏠</span>
        <div className="flex-1">
          <p className="text-sm font-bold text-heading">התקינו את אבומי!</p>
          <p className="text-xs text-body">
            {isIOS
              ? 'לחצו על "שתף" ואז "הוסף למסך הבית"'
              : "גישה מהירה ממסך הבית — בלי דפדפן"}
          </p>
        </div>
        {!isIOS && (
          <button
            onClick={handleInstall}
            className="rounded-xl bg-primary px-3 py-2 text-xs font-medium text-white transition-all hover:bg-primary-dark"
          >
            התקן
          </button>
        )}
        <button
          onClick={handleDismiss}
          className="rounded-lg p-1 text-muted transition-colors hover:bg-surface-hover"
          aria-label="סגור"
        >
          ✕
        </button>
      </div>
    </div>
  );
}
