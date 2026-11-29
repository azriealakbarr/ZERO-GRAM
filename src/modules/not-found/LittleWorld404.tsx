import { useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';
import { LanguageSwitcher } from '@/components/MotionPrimitives';
import { ZeroGramMark } from '@/components/ZeroGramLogo';

interface MFWorldHandle {
  dispose: () => void;
}

declare global {
  interface Window {
    MFWorlds?: {
      createWorld: (
        host: HTMLElement,
        options?: Record<string, unknown>,
        config?: Record<string, unknown>,
      ) => MFWorldHandle;
    };
  }
}

let scriptPromise: Promise<void> | null = null;

function loadLittleWorldScript(): Promise<void> {
  if (window.MFWorlds) return Promise.resolve();
  if (scriptPromise) return scriptPromise;

  scriptPromise = new Promise((resolve, reject) => {
    const s = document.createElement('script');
    s.src = '/little-world.js';
    s.async = true;
    s.onload = () => resolve();
    s.onerror = () => reject(new Error('Failed to load little-world.js'));
    document.head.appendChild(s);
  });
  return scriptPromise;
}

export function LittleWorld404() {
  const { t, i18n } = useTranslation();
  const hostRef = useRef<HTMLDivElement | null>(null);
  const [fallbackError, setFallbackError] = useState(false);

  const worldBody = t('notFound.worldBody');
  const worldButton = t('notFound.worldButton');

  useEffect(() => {
    let instance: MFWorldHandle | null = null;
    let cancelled = false;

    loadLittleWorldScript()
      .then(() => {
        if (cancelled || !hostRef.current || !window.MFWorlds) return;
        hostRef.current.innerHTML = '';
        try {
          instance = window.MFWorlds.createWorld(hostRef.current, {
            scene: 'drawbridge',
            theme: 'dark',
            colour: true,
            title: 'ZERO-GRAM · 404 DRAWBRIDGE',
            text: true,
            textTitle: '404',
            textBody: worldBody,
            textButton: worldButton,
            textLink: '/',
            drag: true,
            wheelZoom: true,
            colourButton: true,
          });
        } catch {
          setFallbackError(true);
        }
      })
      .catch(() => {
        if (!cancelled) setFallbackError(true);
      });

    return () => {
      cancelled = true;
      instance?.dispose();
    };
  }, [i18n.language, worldBody, worldButton]);

  return (
    <main className="relative h-dvh w-screen overflow-hidden bg-[#0b0d14] text-white">
      <h1 className="sr-only">{t('notFound.srTitle')}</h1>

      <div className="pointer-events-none fixed top-4 left-4 z-30 flex items-center gap-2">
        <Link
          to="/"
          className="zg-btn-spring pointer-events-auto inline-flex min-h-10 items-center gap-2 rounded-pill border border-white/20 bg-black/55 px-4 text-micro font-bold text-white backdrop-blur-md"
        >
          <ZeroGramMark className="size-5 text-white" accentColor="#14f1d0" />
          <span>{t('notFound.backPill')}</span>
        </Link>
        <div className="pointer-events-auto">
          <LanguageSwitcher compact align="left" surface="darkGlass" />
        </div>
      </div>

      <div ref={hostRef} className="relative size-full" />

      {fallbackError && (
        <div className="absolute inset-0 grid place-items-center bg-[#0b0d14] p-6 text-center">
          <div className="max-w-md rounded-panel border border-white/15 bg-white/5 p-8">
            <p className="font-mono text-caption text-[#14f1d0]">{t('notFound.fallbackBadge')}</p>
            <p className="mt-2 text-panel-title font-extrabold">{t('notFound.fallbackTitle')}</p>
            <p className="mt-2 text-footnote text-white/70">{t('notFound.fallbackDesc')}</p>
            <Link
              to="/"
              className="zg-btn-spring mt-5 inline-flex min-h-tap items-center rounded-pill bg-[#0a0cff] px-6 text-caption font-bold text-white"
            >
              {t('notFound.fallbackBtn')}
            </Link>
          </div>
        </div>
      )}
    </main>
  );
}
