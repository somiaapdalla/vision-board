import React, { useState } from 'react';
import { Download, PlusSquare, Share, Smartphone, CheckCircle2, WifiOff } from 'lucide-react';
import { useOnlineStatus, usePWAInstall } from '../hooks/usePWAInstall';
import { ModalSheet } from './ModalSheet';

interface PWAInstallButtonProps {
  variant?: 'header' | 'card';
}

export const PWAInstallButton: React.FC<PWAInstallButtonProps> = ({ variant = 'header' }) => {
  const { isInstallable, isInstalled, isIOS, isAndroid, install } = usePWAInstall();
  const [showGuide, setShowGuide] = useState(false);
  const [guideTab, setGuideTab] = useState<'ios' | 'android'>(isAndroid ? 'android' : 'ios');

  const handlePrimaryClick = async () => {
    if (isInstallable) {
      const outcome = await install();
      if (outcome !== 'unavailable') return;
    }
    setGuideTab(isAndroid ? 'android' : 'ios');
    setShowGuide(true);
  };

  if (variant === 'header') {
    if (isInstalled) return null;
    return (
      <>
        <button
          type="button"
          onClick={handlePrimaryClick}
          className="inline-flex items-center gap-1.5 min-h-[40px] px-3 rounded-xl bg-[var(--bg-card)] text-[var(--text-primary)] hover:bg-[var(--accent-soft)] text-xs font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer"
          aria-label="Add My 2027 to your phone home screen"
        >
          <Download className="w-3.5 h-3.5 shrink-0" />
          <span>Install</span>
        </button>

        <InstallGuideSheet
          open={showGuide}
          onClose={() => setShowGuide(false)}
          tab={guideTab}
          setTab={setGuideTab}
          canPromptAndroid={isInstallable}
          onAndroidInstall={install}
        />
      </>
    );
  }

  // Card variant (used in Settings for clear iOS & Android instructions)
  return (
    <div className="rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] p-5">
      <div className="flex items-start justify-between gap-4">
        <div className="flex items-start gap-3">
          <div className="w-10 h-10 rounded-xl bg-[var(--accent-soft)] flex items-center justify-center text-[var(--accent)] shrink-0">
            {isInstalled ? <CheckCircle2 className="w-5 h-5" /> : <Smartphone className="w-5 h-5" />}
          </div>
          <div>
            <h3 className="font-display text-xl font-medium text-[var(--text-primary)] leading-tight">
              {isInstalled ? 'Installed on this device' : 'Add to iPhone & Android'}
            </h3>
            <p className="mt-1 text-sm text-[var(--text-muted)] leading-relaxed">
              {isInstalled
                ? 'My 2027 is running in full-screen app mode with offline access enabled.'
                : 'Use My 2027 like a native app right from your home screen, including full offline access.'}
            </p>
          </div>
        </div>
      </div>

      {!isInstalled && (
        <div className="mt-4 flex flex-wrap items-center gap-2.5">
          {isInstallable && (
            <button
              type="button"
              onClick={handlePrimaryClick}
              className="min-h-[44px] px-5 rounded-xl bg-[var(--accent)] text-[var(--accent-fg)] text-sm font-medium inline-flex items-center gap-2 hover:bg-[var(--accent-hover)] transition-colors cursor-pointer"
            >
              <Download className="w-4 h-4" />
              <span>Install App Now</span>
            </button>
          )}
          <button
            type="button"
            onClick={() => {
              setGuideTab('ios');
              setShowGuide(true);
            }}
            className="min-h-[44px] px-4 rounded-xl bg-[var(--bg-card)] text-[var(--text-primary)] text-sm font-medium hover:bg-[var(--accent-soft)] transition-colors cursor-pointer"
          >
            iPhone &amp; iPad Guide
          </button>
          <button
            type="button"
            onClick={() => {
              setGuideTab('android');
              setShowGuide(true);
            }}
            className="min-h-[44px] px-4 rounded-xl bg-[var(--bg-card)] text-[var(--text-primary)] text-sm font-medium hover:bg-[var(--accent-soft)] transition-colors cursor-pointer"
          >
            Android Guide
          </button>
          {!isIOS && !isAndroid && !isInstallable && (
            <p className="w-full text-xs text-[var(--text-muted)] mt-1">
              Open this page in Safari on iPhone or Chrome on Android to install it directly to your home screen.
            </p>
          )}
        </div>
      )}

      <InstallGuideSheet
        open={showGuide}
        onClose={() => setShowGuide(false)}
        tab={guideTab}
        setTab={setGuideTab}
        canPromptAndroid={isInstallable}
        onAndroidInstall={install}
      />
    </div>
  );
};

interface InstallGuideSheetProps {
  open: boolean;
  onClose: () => void;
  tab: 'ios' | 'android';
  setTab: (tab: 'ios' | 'android') => void;
  canPromptAndroid: boolean;
  onAndroidInstall: () => Promise<'accepted' | 'dismissed' | 'unavailable'>;
}

const InstallGuideSheet: React.FC<InstallGuideSheetProps> = ({
  open,
  onClose,
  tab,
  setTab,
  canPromptAndroid,
  onAndroidInstall,
}) => (
  <ModalSheet
    open={open}
    onClose={onClose}
    title="Install My 2027"
    subtitle="Add to your home screen for a private, full-screen experience."
    maxWidthClass="sm:max-w-md"
    footer={
      <button
        type="button"
        onClick={onClose}
        className="w-full min-h-[46px] rounded-xl bg-[var(--accent)] text-[var(--accent-fg)] text-sm font-medium hover:bg-[var(--accent-hover)] transition-colors cursor-pointer"
      >
        Done
      </button>
    }
  >
    <div className="flex items-center gap-1 p-1 rounded-xl bg-[var(--bg-card)] mb-5">
      <button
        type="button"
        onClick={() => setTab('ios')}
        className={`flex-1 min-h-[40px] rounded-lg text-sm font-medium transition-colors cursor-pointer ${
          tab === 'ios'
            ? 'bg-[var(--bg-surface)] text-[var(--text-primary)] shadow-sm'
            : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
        }`}
      >
        iPhone &amp; iPad
      </button>
      <button
        type="button"
        onClick={() => setTab('android')}
        className={`flex-1 min-h-[40px] rounded-lg text-sm font-medium transition-colors cursor-pointer ${
          tab === 'android'
            ? 'bg-[var(--bg-surface)] text-[var(--text-primary)] shadow-sm'
            : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
        }`}
      >
        Android
      </button>
    </div>

    {tab === 'ios' ? (
      <ol className="space-y-4 text-sm text-[var(--text-secondary)]">
        <li className="flex items-start gap-3">
          <span className="w-6 h-6 rounded-full bg-[var(--accent-soft)] text-[var(--accent)] text-xs font-medium flex items-center justify-center shrink-0 mt-0.5">
            1
          </span>
          <p className="leading-relaxed">
            Open <span className="font-medium text-[var(--text-primary)]">My 2027</span> in{' '}
            <span className="font-medium text-[var(--text-primary)]">Safari</span> on your iPhone or iPad.
          </p>
        </li>
        <li className="flex items-start gap-3">
          <span className="w-6 h-6 rounded-full bg-[var(--accent-soft)] text-[var(--accent)] text-xs font-medium flex items-center justify-center shrink-0 mt-0.5">
            2
          </span>
          <p className="leading-relaxed flex items-center flex-wrap gap-1">
            <span>Tap the</span>
            <span className="inline-flex items-center gap-1 font-medium text-[var(--text-primary)]">
              <Share className="w-4 h-4" /> Share
            </span>
            <span>icon in Safari’s bottom toolbar.</span>
          </p>
        </li>
        <li className="flex items-start gap-3">
          <span className="w-6 h-6 rounded-full bg-[var(--accent-soft)] text-[var(--accent)] text-xs font-medium flex items-center justify-center shrink-0 mt-0.5">
            3
          </span>
          <p className="leading-relaxed flex items-center flex-wrap gap-1">
            <span>Scroll down and select</span>
            <span className="inline-flex items-center gap-1 font-medium text-[var(--text-primary)]">
              <PlusSquare className="w-4 h-4" /> Add to Home Screen
            </span>
            <span>, then tap <span className="font-medium text-[var(--text-primary)]">Add</span>.</span>
          </p>
        </li>
      </ol>
    ) : (
      <div className="space-y-4 text-sm text-[var(--text-secondary)]">
        {canPromptAndroid && (
          <button
            type="button"
            onClick={async () => {
              await onAndroidInstall();
              onClose();
            }}
            className="w-full min-h-[46px] rounded-xl bg-[var(--accent)] text-[var(--accent-fg)] font-medium flex items-center justify-center gap-2 hover:bg-[var(--accent-hover)] transition-colors cursor-pointer"
          >
            <Download className="w-4 h-4" />
            <span>One-Tap Install on Android</span>
          </button>
        )}
        <ol className="space-y-4">
          <li className="flex items-start gap-3">
            <span className="w-6 h-6 rounded-full bg-[var(--accent-soft)] text-[var(--accent)] text-xs font-medium flex items-center justify-center shrink-0 mt-0.5">
              1
            </span>
            <p className="leading-relaxed">
              Open <span className="font-medium text-[var(--text-primary)]">My 2027</span> in{' '}
              <span className="font-medium text-[var(--text-primary)]">Chrome</span> or Samsung Internet on your Android phone.
            </p>
          </li>
          <li className="flex items-start gap-3">
            <span className="w-6 h-6 rounded-full bg-[var(--accent-soft)] text-[var(--accent)] text-xs font-medium flex items-center justify-center shrink-0 mt-0.5">
              2
            </span>
            <p className="leading-relaxed">
              Tap the <span className="font-medium text-[var(--text-primary)]">menu button</span> (three dots in the top corner).
            </p>
          </li>
          <li className="flex items-start gap-3">
            <span className="w-6 h-6 rounded-full bg-[var(--accent-soft)] text-[var(--accent)] text-xs font-medium flex items-center justify-center shrink-0 mt-0.5">
              3
            </span>
            <p className="leading-relaxed">
              Tap <span className="font-medium text-[var(--text-primary)]">Install app</span> or{' '}
              <span className="font-medium text-[var(--text-primary)]">Add to Home screen</span> to launch it like a native app.
            </p>
          </li>
        </ol>
      </div>
    )}
    <p className="mt-5 pt-4 border-t border-[var(--border-subtle)] text-xs text-[var(--text-muted)] leading-relaxed">
      Your vision board photos, goals, habits, and journal stay privately on your device and remain available offline.
    </p>
  </ModalSheet>
);

export const OfflineBanner: React.FC = () => {
  const isOnline = useOnlineStatus();
  if (isOnline) return null;

  return (
    <div
      role="status"
      className="fixed bottom-20 lg:bottom-5 left-4 right-4 sm:left-auto sm:right-5 sm:max-w-xs z-40 rounded-xl bg-[var(--text-primary)] text-[var(--bg-canvas)] px-4 py-2.5 text-xs font-medium flex items-center gap-2 shadow-[var(--shadow-soft)]"
    >
      <WifiOff className="w-3.5 h-3.5 shrink-0" />
      <span>Offline mode · Your saved data works normally</span>
    </div>
  );
};
