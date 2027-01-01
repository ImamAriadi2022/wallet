"use client";

import { useEffect, useState, useRef } from "react";
import Image from "next/image";
import { Download, RefreshCw, WifiOff, X } from "lucide-react";

interface BeforeInstallPromptEvent extends Event {
  prompt(): Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed"; platform: string }>;
}

interface PWARegisterCoreProps {
  showInstallPrompt?: boolean
}

function PWARegisterCore({ showInstallPrompt = true }: PWARegisterCoreProps) {
  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const [showInstallBanner, setShowInstallBanner] = useState(false);
  const [isOffline, setIsOffline] = useState(false);
  const [updateAvailable, setUpdateAvailable] = useState(false);
  const [updateDismissed, setUpdateDismissed] = useState(false);
  const swRegistrationRef = useRef<ServiceWorkerRegistration | null>(null);

  const handleUpdate = () => {
    const registration = swRegistrationRef.current;
    if (!registration || !registration.waiting) return;
    registration.waiting.postMessage({ type: "SKIP_WAITING" });
    setUpdateAvailable(false);
    window.location.reload();
  };

  useEffect(() => {
    const updateOnlineStatus = () => {
      setIsOffline(!navigator.onLine);
    };

    window.addEventListener("online", updateOnlineStatus);
    window.addEventListener("offline", updateOnlineStatus);
    updateOnlineStatus();

    const handleBeforeInstallPrompt = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e as BeforeInstallPromptEvent);

      const isStandalone = window.matchMedia("(display-mode: standalone)").matches;
      if (showInstallPrompt && !isStandalone) {
        setShowInstallBanner(true);
      }
    };

    window.addEventListener("beforeinstallprompt", handleBeforeInstallPrompt);

    if ("serviceWorker" in navigator && process.env.NODE_ENV === "production") {
      const setupSW = async () => {
        try {
          const registration = await navigator.serviceWorker.register("/sw.js");
          swRegistrationRef.current = registration;

          registration.addEventListener("updatefound", () => {
            const installingWorker = registration.installing;
            if (!installingWorker) return;

            installingWorker.addEventListener("statechange", () => {
              if (installingWorker.state === "installed" && navigator.serviceWorker.controller) {
                setUpdateAvailable(true);
              }
            });
          });
        } catch (err) {
          console.log("ServiceWorker registration failed:", err);
        }
      };

      setupSW();
    }

    let reloadTimer: ReturnType<typeof setTimeout> | null = null;

    const handleControllerChange = () => {
      reloadTimer = setTimeout(() => window.location.reload(), 500);
    };

    navigator.serviceWorker?.addEventListener("controllerchange", handleControllerChange);

    return () => {
      window.removeEventListener("online", updateOnlineStatus);
      window.removeEventListener("offline", updateOnlineStatus);
      window.removeEventListener("beforeinstallprompt", handleBeforeInstallPrompt);
      navigator.serviceWorker?.removeEventListener("controllerchange", handleControllerChange);
      if (reloadTimer) clearTimeout(reloadTimer);
    };
  }, []);

  const handleInstallClick = async () => {
    if (!deferredPrompt) return;
    deferredPrompt.prompt();
    const { outcome } = await deferredPrompt.userChoice;
    console.log(`PWA Installation outcome: ${outcome}`);
    setDeferredPrompt(null);
    setShowInstallBanner(false);
  };

  return (
    <>
      {isOffline && (
        <div className="fixed top-4 left-1/2 transform -translate-x-1/2 z-50 flex items-center gap-2 bg-red-600 text-white px-4 py-2 rounded-full shadow-lg text-xs font-semibold animate-pulse border border-red-500">
          <WifiOff className="w-3.5 h-3.5" />
          <span>Offline Mode. Beberapa grafik mungkin tidak dapat dirender.</span>
        </div>
      )}

      {updateAvailable && !updateDismissed && (
        <div className="fixed bottom-24 md:bottom-6 right-4 left-4 md:left-auto md:w-96 z-50 bg-zinc-950/95 backdrop-blur-md border border-violet-500/30 text-white p-4 rounded-2xl shadow-2xl flex flex-col gap-3 transition-all duration-300">
          <div className="flex justify-between items-start">
            <div className="flex gap-3">
              <div className="w-10 h-10 rounded-xl bg-violet-600/20 flex items-center justify-center text-violet-400">
                <RefreshCw className="w-5 h-5" />
              </div>
              <div>
                <h4 className="font-semibold text-sm text-zinc-100">Pembaruan Tersedia</h4>
                <p className="text-xs text-zinc-400">
                  Versi baru Nexai telah tersedia. Perbarui sekarang untuk mendapatkan fitur terbaru dan perbaikan.
                </p>
              </div>
            </div>
            <button
              onClick={() => setUpdateDismissed(true)}
              className="text-zinc-500 hover:text-zinc-300 transition-colors p-1"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
          <div className="flex gap-2 justify-end">
            <button
              onClick={() => setUpdateDismissed(true)}
              className="px-3 py-1.5 rounded-lg text-xs text-zinc-400 hover:text-zinc-200 hover:bg-zinc-900 font-medium transition-colors"
            >
              Nanti Saja
            </button>
            <button
              onClick={handleUpdate}
              className="flex items-center gap-1.5 nx-btn-primary nx-btn-primary-glow text-white px-3 py-1.5 rounded-lg text-xs font-semibold shadow-md transition-colors"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              Perbarui Sekarang
            </button>
          </div>
        </div>
      )}

      {showInstallBanner && (
        <div className="fixed bottom-24 md:bottom-6 right-4 left-4 md:left-auto md:w-96 z-50 bg-zinc-950/95 backdrop-blur-md border border-zinc-800 text-white p-4 rounded-2xl shadow-2xl flex flex-col gap-3 transition-all duration-300">
          <div className="flex justify-between items-start">
            <div className="flex gap-3">
              <div className="w-10 h-10 rounded-xl bg-zinc-900 flex items-center justify-center shadow-md overflow-hidden">
                <Image src="/assets/logonexai.webp" alt="Nexai" width={40} height={40} className="w-full h-full object-cover" />
              </div>
              <div>
                <h4 className="font-semibold text-sm text-zinc-100">Nexai</h4>
                <p className="text-xs text-zinc-400">
                  Kelola aktivitas anda dengan lebih mudah. Instal Nexai sebagai aplikasi untuk akses cepat dan pengalaman yang lebih lancar.
                </p>
              </div>
            </div>
            <button
              onClick={() => setShowInstallBanner(false)}
              className="text-zinc-500 hover:text-zinc-300 transition-colors p-1"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
          <div className="flex gap-2 justify-end">
            <button
              onClick={() => setShowInstallBanner(false)}
              className="px-3 py-1.5 rounded-lg text-xs text-zinc-400 hover:text-zinc-200 hover:bg-zinc-900 font-medium transition-colors"
            >
              Nanti Saja
            </button>
            <button
              onClick={handleInstallClick}
              className="flex items-center gap-1.5 nx-btn-primary nx-btn-primary-glow text-white px-3 py-1.5 rounded-lg text-xs font-semibold shadow-md transition-colors"
            >
              <Download className="w-3.5 h-3.5" />
              Instal Aplikasi
            </button>
          </div>
        </div>
      )}
    </>
  );
}

export default function PWARegister({ showInstallPrompt = true }: PWARegisterCoreProps) {
  useEffect(() => {
    let visibilityTimer: ReturnType<typeof setTimeout> | null = null;
    let isAppBackgrounded = false;

    const handleVisibilityChange = () => {
      const doc = document as Document & { webkitHidden?: boolean; msHidden?: boolean };
      const isHidden = doc.hidden || doc.webkitHidden || doc.msHidden;

      if (isHidden && !isAppBackgrounded) {
        isAppBackgrounded = true;
        console.log('[PWA] App backgrounded - saving auth state')
        
        const root = window.document.documentElement;
        root.classList.add('pwa-backgrounded');

        visibilityTimer = setTimeout(() => {
          const doc = document as Document & { webkitHidden?: boolean; msHidden?: boolean };
          if (doc.hidden || doc.webkitHidden || doc.msHidden) {
            console.log('[PWA] App backgrounded for 5+ seconds - forcing auth persistence')
          }
          visibilityTimer = null;
        }, 5000);
      } else if (!isHidden && isAppBackgrounded) {
        isAppBackgrounded = false;
        console.log('[PWA] App foregrounded - restoring auth state')
        
        const root = window.document.documentElement;
        root.classList.remove('pwa-backgrounded');

        if (visibilityTimer) {
          clearTimeout(visibilityTimer);
          visibilityTimer = null;
        }

        const token = localStorage.getItem('nexai_access_token');
        const savedPin = localStorage.getItem('nexai_custom_pin') || '';
        
        if (token && savedPin && savedPin.length === 4) {
          console.log('[PWA] Auth state detected - should restore automatically')
          
          setTimeout(() => {
            const isAuthenticatedPage = window.location.pathname.includes('/workspace') || 
                                       window.location.pathname.includes('/finance') ||
                                       window.location.pathname.includes('/tasks') ||
                                       window.location.pathname.includes('/goals');
            
            if (isAuthenticatedPage) {
              console.log('[PWA] On authenticated page - skipping redirect for restored session')
              window.history.pushState({}, '', window.location.pathname);
            }
          }, 1000);
        }
      }
    };

    const handleBeforeUnload = () => {
      console.log('[PWA] Before unload - preserving auth state')
      sessionStorage.setItem('pwa_auth_state', 'preserved')
    };

    const handleAppShow = () => {
      console.log('[PWA] App shown (mobile) - restoring session')
      const token = localStorage.getItem('nexai_access_token');
      if (token) {
        console.log('[PWA] Auth token found on app show')
      }
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);
    window.addEventListener('beforeunload', handleBeforeUnload);
    window.addEventListener('appshow', handleAppShow);

    return () => {
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      window.removeEventListener('beforeunload', handleBeforeUnload);
      window.removeEventListener('appshow', handleAppShow);
      if (visibilityTimer) clearTimeout(visibilityTimer);
    };
  }, []);

  return <PWARegisterCore showInstallPrompt={showInstallPrompt} />
}
