import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { PixelFxCanvas } from '@/components/PixelFxCanvas';
import {
  EWalletArtifact,
  OrganicBowlArtifact,
  QrisScannerArtifact,
  ScaleBinArtifact,
  ZeroGramMark,
} from '@/components/ZeroGramLogo';

let hasPlayedLaunchInSession = false;

export function LaunchIntro() {
  const { t } = useTranslation();
  const [stage, setStage] = useState<'center' | 'docking' | 'hidden'>(() =>
    hasPlayedLaunchInSession ? 'hidden' : 'center',
  );
  const [counterGrams, setCounterGrams] = useState(1000);
  const [dockTransform, setDockTransform] = useState('translate3d(0px, 0px, 0) scale(1)');

  useEffect(() => {
    if (stage === 'hidden') return;
    hasPlayedLaunchInSession = true;

    const started = performance.now();
    let raf = 0;
    const stepCount = (now: number) => {
      const p = Math.min(1, (now - started) / 950);
      const eased = 1 - Math.pow(1 - p, 3);
      setCounterGrams(Math.max(0, Math.round(1000 * (1 - eased))));
      if (p < 1) raf = requestAnimationFrame(stepCount);
    };
    raf = requestAnimationFrame(stepCount);

    const dockTimer = window.setTimeout(() => {
      const target = document.getElementById('header-brand-logo');
      if (target) {
        const rect = target.getBoundingClientRect();
        const cx = window.innerWidth / 2;
        const cy = window.innerHeight / 2;
        const tx = rect.left + rect.width / 2 - cx;
        const ty = rect.top + rect.height / 2 - cy;
        setDockTransform(`translate3d(${tx}px, ${ty}px, 0) scale(0.24)`);
      } else {
        setDockTransform('translate3d(-40vw, -44vh, 0) scale(0.24)');
      }
      setStage('docking');
    }, 1550);

    const hideTimer = window.setTimeout(() => {
      setStage('hidden');
    }, 2250);

    return () => {
      cancelAnimationFrame(raf);
      clearTimeout(dockTimer);
      clearTimeout(hideTimer);
    };
  }, []);

  if (stage === 'hidden') return null;

  return (
    <div
      role="status"
      aria-label={t('launch.ariaLoading')}
      onClick={() => setStage('hidden')}
      className={`fixed inset-0 z-[120] flex items-center justify-center overflow-hidden transition-opacity duration-500 ${
        stage === 'docking' ? 'pointer-events-none opacity-0' : 'opacity-100'
      }`}
      style={{
        background:
          'radial-gradient(90% 80% at 50% 45%, #1620ff 0%, #070a24 62%, #020308 100%)',
      }}
    >
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute inset-0 flex items-center justify-center transition-[transform,opacity] duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] ${
          stage === 'docking' ? 'scale-25 opacity-0' : 'scale-100 opacity-100'
        }`}
      >
        <div className="absolute -translate-x-36 -translate-y-28 sm:-translate-x-56 sm:-translate-y-32">
          <ScaleBinArtifact className="zg-float-artifact size-20 sm:size-24" />
        </div>
        <div className="absolute translate-x-36 -translate-y-26 sm:translate-x-56 sm:-translate-y-30">
          <QrisScannerArtifact className="zg-float-artifact size-20 sm:size-24" />
        </div>
        <div className="absolute -translate-x-34 translate-y-28 sm:-translate-x-52 sm:translate-y-32">
          <OrganicBowlArtifact className="zg-float-artifact size-20 sm:size-24" />
        </div>
        <div className="absolute translate-x-34 translate-y-28 sm:translate-x-52 sm:translate-y-32">
          <EWalletArtifact className="zg-float-artifact w-28 sm:w-32" />
        </div>
        <div className="absolute -translate-y-44">
          <PixelFxCanvas preset="coin-spin" className="size-16" />
        </div>
      </div>

      <div
        style={{
          transform: stage === 'docking' ? dockTransform : 'translate3d(0,0,0) scale(1)',
        }}
        className="relative z-10 flex flex-col items-center transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)]"
      >
        <div className="flex items-center gap-4 rounded-device border border-white/20 bg-black/45 px-7 py-5 text-white shadow-2xl backdrop-blur-xl">
          <ZeroGramMark className="size-14 text-white sm:size-20" accentColor="#14f1d0" />
          <div>
            <p
              translate="no"
              className="text-[clamp(2rem,5vw,3.6rem)] font-black leading-none tracking-tight"
            >
              ZERO-GRAM
            </p>
            <p className="mt-1.5 font-mono text-caption text-[#14f1d0] tabular-nums">
              {t('launch.calibrating', { grams: counterGrams })}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
