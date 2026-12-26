import { useEffect, useState, useCallback } from 'react';

/**
 * Custom hook to handle Progressive Web App installation via `beforeinstallprompt`.
 * Also detects standalone (already installed) mode and iOS Safari so the UI
 * can show clear "Share -> Add to Home Screen" instructions when needed.
 */
export function usePWAInstall() {
  const [deferredPrompt, setDeferredPrompt] = useState(null);
  const [isInstalled, setIsInstalled] = useState(false);

  const isIOS =
    typeof navigator !== 'undefined' &&
    /iPad|iPhone|iPod/.test(navigator.userAgent) &&
    !window.MSStream;

  useEffect(() => {
    const checkStandalone = () => {
      const standalone =
        window.matchMedia?.('(display-mode: standalone)').matches ||
        window.navigator.standalone === true;
      setIsInstalled(Boolean(standalone));
    };

    checkStandalone();

    const handleBeforeInstallPrompt = (e) => {
      e.preventDefault();
      setDeferredPrompt(e);
    };

    const handleAppInstalled = () => {
      setIsInstalled(true);
      setDeferredPrompt(null);
    };

    window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
    window.addEventListener('appinstalled', handleAppInstalled);

    return () => {
      window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
      window.removeEventListener('appinstalled', handleAppInstalled);
    };
  }, []);

  const promptInstall = useCallback(async () => {
    if (isInstalled) {
      return { outcome: 'already_installed' };
    }
    if (!deferredPrompt) {
      return { outcome: isIOS ? 'ios_manual' : 'manual_instructions' };
    }

    deferredPrompt.prompt();
    const { outcome } = await deferredPrompt.userChoice;
    if (outcome === 'accepted') {
      setDeferredPrompt(null);
      setIsInstalled(true);
    }
    return { outcome };
  }, [deferredPrompt, isInstalled, isIOS]);

  return {
    canPromptNatively: Boolean(deferredPrompt),
    isInstalled,
    isIOS,
    promptInstall,
  };
}
