import { useEffect, useRef, useState, type PointerEvent } from 'react';
import { useTranslation } from 'react-i18next';
import { ArrowUpIcon, CheckMarkIcon } from '@/components/Icons';
import { PixelFxCanvas } from '@/components/PixelFxCanvas';
import { formatDateTime, formatGram, formatIdr, KCAL_PER_GRAM } from '@/lib/format';
import { useZeroGram } from '@/store/zerogram-store';

type TerminalPhase = 'review' | 'sending' | 'done';

interface TidesendTerminalProps {
  binId: string;
  rtLabel: string;
  householdToken: string;
  grams: number;
  drainedConfirmed: boolean;
  onDepositComplete?: () => { cashbackIdr: number; timestamp: string } | void;
  compact?: boolean;
}

const TRAVEL_PX = 135;

const SPECTRUM_CYCLES = [
  { poolA: '#14f1d0', poolB: '#3b82f6', check: '#2cf0d0' },
  { poolA: '#ff7a59', poolB: '#ff3d81', check: '#ffb020' },
  { poolA: '#38bdf8', poolB: '#10b981', check: '#67e8f9' },
  { poolA: '#f59e0b', poolB: '#ec4899', check: '#fde047' },
];

export function TidesendTerminal({
  binId,
  rtLabel,
  householdToken,
  grams,
  drainedConfirmed,
  onDepositComplete,
  compact = false,
}: TidesendTerminalProps) {
  const { t } = useTranslation();
  const { rainbowStep, advanceRainbowStep } = useZeroGram();
  const [phase, setPhase] = useState<TerminalPhase>('review');
  const [lift, setLift] = useState(0);
  const [displayGrams, setDisplayGrams] = useState(grams);
  const [earnedCashback, setEarnedCashback] = useState(1200);
  const [doneTimestamp, setDoneTimestamp] = useState(() => new Date().toISOString());
  const [burstKey, setBurstKey] = useState(0);
  const [drainWarn, setDrainWarn] = useState(false);
  const dragStartY = useRef<number | null>(null);

  useEffect(() => {
    if (drainedConfirmed) setDrainWarn(false);
  }, [drainedConfirmed]);

  useEffect(() => {
    if (phase === 'review') {
      setDisplayGrams(grams);
    }
  }, [grams, phase]);

  const activeSpectrum = SPECTRUM_CYCLES[rainbowStep % SPECTRUM_CYCLES.length];
  const armed = lift > 0.72;
  const edgeIntensity =
    phase === 'review' ? 0.34 + 0.56 * lift : phase === 'sending' ? 0.94 : 1;

  function triggerSend() {
    if (phase !== 'review' || grams <= 0) return;
    if (!drainedConfirmed) {
      setLift(0);
      setDrainWarn(true);
      return;
    }
    setDrainWarn(false);
    setLift(0);
    setPhase('sending');

    window.setTimeout(() => {
      const result = onDepositComplete?.();
      if (!result) advanceRainbowStep();
      const targetGrams = grams;
      const startGrams = Math.max(0, Math.round(targetGrams * 0.78));
      setEarnedCashback(result ? result.cashbackIdr : Math.max(300, Math.round((grams / 100) * 280)));
      setDoneTimestamp(result ? result.timestamp : new Date().toISOString());
      setDisplayGrams(startGrams);
      setBurstKey((k) => k + 1);
      setPhase('done');

      const startedAt = performance.now();
      const duration = 760;
      const tick = (now: number) => {
        const progress = Math.min((now - startedAt) / duration, 1);
        const eased = 1 - Math.pow(1 - progress, 3);
        setDisplayGrams(Math.round(startGrams + (targetGrams - startGrams) * eased));
        if (progress < 1) requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    }, 1250);
  }

  function handlePointerDown(e: PointerEvent<HTMLButtonElement>) {
    e.currentTarget.setPointerCapture(e.pointerId);
    dragStartY.current = e.clientY;
  }

  function handlePointerMove(e: PointerEvent<HTMLButtonElement>) {
    if (dragStartY.current === null) return;
    const deltaY = dragStartY.current - e.clientY;
    setLift(Math.min(Math.max(deltaY / TRAVEL_PX, 0), 1));
  }

  function handlePointerUp() {
    if (dragStartY.current === null) return;
    dragStartY.current = null;
    if (armed) {
      triggerSend();
    } else {
      setLift(0);
    }
  }

  return (
    <div
      className={`relative overflow-hidden rounded-device bg-canvas-dark text-white select-none shadow-2xl ${
        compact ? 'min-h-[455px] p-5' : 'min-h-[500px] p-6'
      }`}
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 overflow-hidden rounded-device"
        style={{ opacity: edgeIntensity }}
      >
        <div className="zg-rainbow-ring absolute -inset-[48%] opacity-60 blur-[26px]" />
        <div className="zg-rainbow-ring absolute -inset-[48%] opacity-80 blur-[10px]" />
        <div className="zg-rainbow-ring absolute -inset-[48%] opacity-95 blur-[1.5px]" />
        <div className="absolute inset-[3px] rounded-[calc(var(--radius-device)-3px)] bg-canvas-dark" />
      </div>

      <div className="relative z-10 flex items-center justify-between text-micro text-white/70">
        <span
          className="inline-flex items-center gap-1.5 rounded-pill bg-white/8 px-3 py-1 font-mono"
          translate="no"
        >
          <span
            className="size-2 rounded-pill transition-colors duration-300"
            style={{ backgroundColor: activeSpectrum.poolA }}
          />
          {binId} · HX711 ±5g
        </span>
        <span
          className="rounded-pill border border-white/15 bg-white/6 px-2.5 py-0.5 font-mono text-[10px] tracking-wider text-white/75"
          translate="no"
        >
          MQTT · TLS 1.3
        </span>
      </div>

      {phase === 'review' && (
        <div className="relative z-10 flex h-full flex-col justify-between pt-4">
          <div
            className="text-center transition-opacity duration-150"
            style={{ opacity: 1 - 0.35 * lift }}
          >
            <div className="mx-auto mb-2 flex size-12 items-center justify-center rounded-pill bg-white/8">
              <PixelFxCanvas preset="coin-spin" className="size-11" />
            </div>
            <p className="text-caption font-medium text-white/75">
              {t('terminal.pureSolidWeight')}
            </p>
            <p className="mt-1 font-rounded text-metric font-bold tabular-nums leading-none tracking-tight text-white">
              {formatGram(grams)}
            </p>
            <p className="mt-1.5 text-micro text-white/55">
              {rtLabel} · ~{Math.round(grams * KCAL_PER_GRAM)} {t('common.kcal')}
            </p>

            <div className="mt-4 divide-y divide-white/8 rounded-sheet border border-white/10 bg-white/[0.05] px-4 text-left text-dock backdrop-blur-md">
              <div className="flex items-center justify-between py-2.5">
                <span className="text-white/55">{t('terminal.tokenLabel')}</span>
                <span className="font-mono text-white" translate="no">
                  {householdToken}
                </span>
              </div>
              <div className="flex items-center justify-between py-2.5">
                <span className="text-white/55">{t('terminal.drainTrayLabel')}</span>
                <span style={{ color: drainedConfirmed ? activeSpectrum.check : '#fbbf24' }}>
                  {drainedConfirmed ? t('terminal.drainedClean') : t('terminal.needsDraining')}
                </span>
              </div>
              <div className="flex items-center justify-between py-2.5">
                <span className="text-white/55">{t('terminal.phase2Reward')}</span>
                <span
                  className="font-mono font-bold tabular-nums"
                  style={{ color: activeSpectrum.check }}
                >
                  +{formatIdr(drainedConfirmed ? Math.max(300, Math.round((grams / 100) * 280)) : 0)}
                </span>
              </div>
            </div>
          </div>

          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 bottom-0 rounded-b-device transition-[height,opacity] duration-150"
            style={{
              height: `${26 + 38 * lift}%`,
              background: `radial-gradient(95% 100% at 50% 100%, ${activeSpectrum.poolA}bd 0%, ${activeSpectrum.poolB}66 52%, transparent 100%)`,
              filter: 'blur(18px)',
            }}
          />

          <div className="relative z-10 mt-6 flex flex-col items-center gap-2.5 pb-1">
            {drainWarn ? (
              <p
                role="alert"
                className="rounded-xl border border-[#fbbf24]/40 bg-[#fbbf24]/15 px-3 py-1.5 text-center text-micro font-semibold text-[#fde047]"
              >
                {t('terminal.drainGuardToast')}
              </p>
            ) : (
              <p className="text-dock font-medium text-white/80" aria-live="polite">
                {armed ? t('terminal.releaseToLock') : t('terminal.swipeOrTap')}
              </p>
            )}

            <div className="flex items-center gap-3">
              <button
                type="button"
                aria-label={t('terminal.swipeAria')}
                onClick={() => {
                  if (!drainedConfirmed) setDrainWarn(true);
                }}
                onPointerDown={handlePointerDown}
                onPointerMove={handlePointerMove}
                onPointerUp={handlePointerUp}
                onPointerCancel={handlePointerUp}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ' || e.key === 'ArrowUp') {
                    e.preventDefault();
                    triggerSend();
                  }
                }}
                style={{
                  transform: `translate3d(0, ${-lift * TRAVEL_PX}px, 0) scale(${1 + 0.1 * lift})`,
                  boxShadow: `0 0 ${20 + 18 * lift}px ${activeSpectrum.poolA}`,
                  touchAction: 'none',
                }}
                className={`flex size-[52px] items-center justify-center rounded-pill bg-white text-[#0b0d14] transition-transform duration-75 ${
                  !drainedConfirmed ? 'opacity-50' : ''
                }`}
              >
                <ArrowUpIcon className="size-5" />
              </button>

              <button
                type="button"
                onClick={triggerSend}
                disabled={grams <= 0 || !drainedConfirmed}
                className="zg-btn-spring min-h-tap rounded-pill border border-white/30 bg-white/14 px-4 text-dock font-semibold text-white backdrop-blur-md hover:bg-white/24 disabled:opacity-40"
              >
                {drainedConfirmed ? t('terminal.depositNow') : t('terminal.drainFirstBtn')}
              </button>
            </div>
          </div>
        </div>
      )}

      {phase === 'sending' && (
        <div
          className="relative z-10 flex min-h-[400px] flex-col items-center justify-between py-12 text-center"
          aria-live="polite"
        >
          <div
            aria-hidden="true"
            className="zg-orb-pulse mt-4 size-28 rounded-pill blur-[8px]"
            style={{
              background:
                'conic-gradient(from 45deg, #14f1d0, #3b82f6, #ff3d81, #ffb020, #14f1d0)',
            }}
          />
          <div>
            <p className="zg-shimmer-rainbow text-body font-bold">
              {t('terminal.signingSha', { weight: formatGram(grams) })}
            </p>
            <p className="mt-1.5 text-dock text-white/60">{t('terminal.solenoidLocked')}</p>
          </div>
          <div className="h-4" />
        </div>
      )}

      {phase === 'done' && (
        <div
          className="relative z-10 flex min-h-[400px] flex-col items-center justify-center py-6 text-center"
          aria-live="polite"
        >
          <PixelFxCanvas
            preset="coin-collect"
            replayKey={burstKey}
            className="pointer-events-none -mb-3 h-24 w-36"
          />
          <div
            className="mb-2 flex size-11 items-center justify-center rounded-pill bg-white/12"
            style={{ color: activeSpectrum.check }}
          >
            <CheckMarkIcon className="size-6" />
          </div>
          <p className="font-rounded text-metric-done font-bold tabular-nums leading-none text-white">
            {formatGram(displayGrams)}
          </p>
          <p className="mt-2 text-footnote font-medium text-white/85">
            {t('terminal.recordedAt', { binId })} ·{' '}
            <strong style={{ color: activeSpectrum.check }}>+{formatIdr(earnedCashback)}</strong>
          </p>
          <p className="mt-1 font-mono text-micro text-white/50">
            {formatDateTime(doneTimestamp)} · {householdToken}
          </p>

          <button
            type="button"
            onClick={() => setPhase('review')}
            className="zg-btn-spring mt-5 min-h-tap rounded-pill bg-white px-6 text-footnote font-bold text-[#0b0d14]"
          >
            {t('terminal.doneAndAgain')}
          </button>
        </div>
      )}
    </div>
  );
}
