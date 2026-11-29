import {
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type PointerEvent as ReactPointerEvent,
  type ReactNode,
} from 'react';
import { useTranslation } from 'react-i18next';
import { formatIdr } from '@/lib/format';
import { useZeroGram } from '@/store/zerogram-store';

const LANGUAGES = [
  { code: 'en', short: 'EN', label: 'English (EN)' },
  { code: 'id', short: 'ID', label: 'Bahasa Indonesia (ID)' },
  { code: 'ko', short: 'KO', label: '한국어 (KO)' },
] as const;

/* 0. SwiftUI-Style Frosted Glass Dropdown Language Switcher (EN / ID / KO) */
export function LanguageSwitcher({
  inverted = false,
  compact = false,
  align = 'right',
  surface = 'auto',
}: {
  inverted?: boolean;
  compact?: boolean;
  align?: 'left' | 'right';
  surface?: 'auto' | 'darkGlass';
}) {
  const { i18n, t } = useTranslation();
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement | null>(null);
  const current = (i18n.resolvedLanguage || i18n.language || 'en').slice(0, 2);
  const activeLang = LANGUAGES.find((l) => l.code === current) ?? LANGUAGES[0];

  useEffect(() => {
    document.documentElement.lang = current;
  }, [current]);

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (e: MouseEvent | PointerEvent) => {
      if (rootRef.current && !rootRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    document.addEventListener('pointerdown', onPointerDown);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('pointerdown', onPointerDown);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [open]);

  return (
    <div ref={rootRef} className="relative inline-flex">
      <button
        type="button"
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label={t('common.langSwitcherAria')}
        onClick={() => setOpen((v) => !v)}
        className={`zg-btn-spring inline-flex items-center gap-1.5 rounded-pill border font-mono font-bold transition-colors ${
          compact ? 'min-h-9 px-2.5 text-[11px]' : 'min-h-9 px-3 text-micro'
        } ${
          surface === 'darkGlass'
            ? 'border-white/25 bg-black/65 text-white shadow-md backdrop-blur-md hover:bg-black/80'
            : inverted
              ? 'border-white/32 bg-white/14 text-white backdrop-blur-md hover:bg-white/24'
              : 'border-line bg-mist/90 text-ink hover:bg-sand'
        }`}
      >
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.9"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
          className="size-3.5 shrink-0 opacity-90"
        >
          <circle cx="12" cy="12" r="9.5" />
          <path d="M2.8 12h18.4M12 2.5a14.5 14.5 0 0 1 0 19M12 2.5a14.5 14.5 0 0 0 0 19" />
        </svg>
        <span translate="no">{activeLang.short}</span>
        <svg
          viewBox="0 0 16 16"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
          className={`size-3 shrink-0 opacity-80 transition-transform duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] ${
            open ? 'rotate-180' : 'rotate-0'
          }`}
        >
          <path d="M4 6.2 8 10l4-3.8" />
        </svg>
      </button>

      {/* Authentic SwiftUI Translucent Menu Popover */}
      <div
        role="menu"
        aria-label={t('common.langSwitcherAria')}
        className={`absolute top-full z-[95] mt-2 w-52 overflow-hidden rounded-[18px] border border-black/10 bg-white/92 p-1.5 text-ink shadow-[0_20px_50px_-14px_rgba(4,8,32,0.45)] backdrop-blur-2xl transition-[opacity,transform] duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] dark:border-white/14 dark:bg-[#1c1c1e]/94 dark:text-white ${
          align === 'left' ? 'left-0 origin-top-left' : 'right-0 origin-top-right'
        } ${
          open
            ? 'pointer-events-auto translate-y-0 scale-100 opacity-100'
            : 'pointer-events-none -translate-y-1.5 scale-95 opacity-0'
        }`}
      >
        <div className="divide-y divide-black/[0.06] dark:divide-white/[0.08]">
          {LANGUAGES.map((lang) => {
            const selected = lang.code === current;
            return (
              <button
                key={lang.code}
                type="button"
                role="menuitemradio"
                aria-checked={selected}
                onClick={() => {
                  void i18n.changeLanguage(lang.code);
                  localStorage.setItem('i18nextLng', lang.code);
                  setOpen(false);
                }}
                className={`flex min-h-10 w-full items-center justify-between gap-2 rounded-[12px] px-3 py-2 text-left text-[13px] transition-colors ${
                  selected
                    ? 'bg-[#0a84ff]/12 font-semibold text-[#0a84ff] dark:bg-[#0a84ff]/20 dark:text-[#64d2ff]'
                    : 'font-medium text-ink hover:bg-black/[0.05] dark:text-white/90 dark:hover:bg-white/[0.08]'
                }`}
              >
                <span translate="no">{lang.label}</span>
                {selected && (
                  <svg
                    viewBox="0 0 20 20"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2.4"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                    className="size-4 shrink-0"
                  >
                    <path d="M4.5 10.5 8.2 14.2 15.5 6.5" />
                  </svg>
                )}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}

/* 0b. Global 60fps Cursor-Reactive Chromatic Background & Constellation Grid */
export function CursorAuraField() {
  const layerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const el = layerRef.current;
    if (!el) return;

    let targetX = window.innerWidth * 0.62;
    let targetY = window.innerHeight * 0.42;
    let curX = targetX;
    let curY = targetY;
    let raf = 0;

    const onMove = (e: PointerEvent) => {
      targetX = e.clientX;
      targetY = e.clientY;
    };

    const tick = () => {
      curX += (targetX - curX) * 0.14;
      curY += (targetY - curY) * 0.14;

      const nx = Math.min(1, Math.max(0, curX / Math.max(1, window.innerWidth)));
      const ny = Math.min(1, Math.max(0, curY / Math.max(1, window.innerHeight)));
      // Smoothly shift hue across cyan (168) -> electric violet (265) -> coral/amber (345) based on cursor position
      const hueA = Math.round(165 + nx * 135 + ny * 45);
      const hueB = (hueA + 58) % 360;

      el.style.setProperty('--cx', `${curX.toFixed(1)}px`);
      el.style.setProperty('--cy', `${curY.toFixed(1)}px`);
      el.style.setProperty('--hue-a', `${hueA}`);
      el.style.setProperty('--hue-b', `${hueB}`);
      raf = requestAnimationFrame(tick);
    };

    window.addEventListener('pointermove', onMove, { passive: true });
    raf = requestAnimationFrame(tick);
    return () => {
      window.removeEventListener('pointermove', onMove);
      cancelAnimationFrame(raf);
    };
  }, []);

  return (
    <div
      ref={layerRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-[1] overflow-hidden"
      style={
        {
          '--cx': '62vw',
          '--cy': '42vh',
          '--hue-a': '172',
          '--hue-b': '230',
        } as CSSProperties
      }
    >
      {/* Broad Cursor-Following Color-Shifting Atmospheric Wash */}
      <div
        className="absolute inset-0"
        style={{
          background:
            'radial-gradient(640px circle at var(--cx) var(--cy), hsla(var(--hue-a), 92%, 58%, 0.22) 0%, hsla(var(--hue-b), 90%, 56%, 0.11) 42%, transparent 74%)',
        }}
      />
      {/* Precision Cursor-Illuminated Constellation Dot Grid */}
      <div
        className="absolute inset-0 opacity-45"
        style={{
          backgroundImage:
            'radial-gradient(circle, hsla(var(--hue-a), 95%, 70%, 0.55) 1.25px, transparent 1.25px)',
          backgroundSize: '34px 34px',
          maskImage: 'radial-gradient(300px circle at var(--cx) var(--cy), #000 0%, transparent 100%)',
          WebkitMaskImage:
            'radial-gradient(300px circle at var(--cx) var(--cy), #000 0%, transparent 100%)',
        }}
      />
    </div>
  );
}

/* 1. Animated Light / Dark Mode Switch */
export function ThemeSwitch({ inverted = false }: { inverted?: boolean }) {
  const { t } = useTranslation();
  const { themeMode, toggleThemeMode } = useZeroGram();
  const isDark = themeMode === 'dark';

  return (
    <NavTooltip label={isDark ? t('common.themeLight') : t('common.themeDark')}>
      <button
        type="button"
        role="switch"
        aria-checked={isDark}
        aria-label={t('common.toggleThemeAria')}
        onClick={toggleThemeMode}
        className={`zg-btn-spring relative inline-flex h-9 w-[62px] items-center rounded-pill border p-1 ${
          inverted
            ? 'border-white/30 bg-white/14 text-white backdrop-blur-md'
            : 'border-line bg-mist text-ink'
        }`}
      >
        <span
          className={`flex size-7 items-center justify-center rounded-pill shadow-sm transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
            isDark
              ? 'translate-x-[25px] bg-ink text-[#14f1d0]'
              : 'translate-x-0 bg-white text-[#f59e0b]'
          }`}
        >
          {isDark ? (
            <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className="size-4">
              <path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8Z" />
            </svg>
          ) : (
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              aria-hidden="true"
              className="size-4"
            >
              <circle cx="12" cy="12" r="4" />
              <path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M4.93 19.07l1.41-1.41M17.66 6.34l1.41-1.41" />
            </svg>
          )}
        </span>
      </button>
    </NavTooltip>
  );
}

/* 2. Animated Spring Navbar Tooltip (Hover-only on fine pointers so it never sticks open) */
export function NavTooltip({
  label,
  position = 'bottom',
  children,
}: {
  label: string;
  position?: 'top' | 'bottom' | 'right';
  children: ReactNode;
}) {
  const posClasses =
    position === 'top'
      ? 'bottom-full left-1/2 mb-2 -translate-x-1/2 translate-y-1 [@media(hover:hover)]:group-hover/tip:translate-y-0'
      : position === 'right'
        ? 'left-full top-1/2 ml-2 -translate-y-1/2 -translate-x-1 [@media(hover:hover)]:group-hover/tip:translate-x-0'
        : 'top-full left-1/2 mt-2 -translate-x-1/2 -translate-y-1 [@media(hover:hover)]:group-hover/tip:translate-y-0';

  return (
    <span className="group/tip relative inline-flex">
      {children}
      <span
        role="tooltip"
        className={`pointer-events-none absolute z-[80] rounded-pill border border-white/15 bg-[#0b0d14] px-2.5 py-1 font-mono text-[11px] font-medium whitespace-nowrap text-white opacity-0 shadow-lg transition-[opacity,transform] duration-150 ease-[cubic-bezier(0.22,1,0.36,1)] [@media(hover:hover)]:group-hover/tip:opacity-100 ${posClasses}`}
      >
        {label}
      </span>
    </span>
  );
}

/* 3. Scroll-Scrubbed Bold Statement Typography */
export function ScrollScrubStatement({ sentences }: { sentences: string[] }) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [progress, setProgress] = useState(0.25);

  useEffect(() => {
    const update = () => {
      const el = containerRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const vh = window.innerHeight;
      const raw = (vh * 0.82 - rect.top) / (rect.height + vh * 0.32);
      setProgress(Math.max(0, Math.min(1, raw)));
    };
    update();
    window.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update);
    return () => {
      window.removeEventListener('scroll', update);
      window.removeEventListener('resize', update);
    };
  }, []);

  const allWords = sentences.flatMap((s, sIdx) =>
    s.split(' ').map((word, wIdx) => ({ word, key: `${sIdx}-${wIdx}`, sIdx })),
  );

  return (
    <div ref={containerRef} className="space-y-4">
      {sentences.map((sentence, sIdx) => {
        const words = sentence.split(' ');
        const startOffset = sentences
          .slice(0, sIdx)
          .reduce((acc, prev) => acc + prev.split(' ').length, 0);

        return (
          <p key={sentence} className="text-statement font-black leading-[1.03] tracking-hero">
            {words.map((w, i) => {
              const globalIdx = startOffset + i;
              const threshold = globalIdx / Math.max(1, allWords.length);
              const lit = progress >= threshold;
              return (
                <span key={`${sIdx}-${i}`}>
                  <span
                    className={`inline-block transition-[opacity,transform,color] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                      lit
                        ? sIdx === 2
                          ? 'translate-y-0 text-brand opacity-100'
                          : 'translate-y-0 text-ink opacity-100'
                        : 'translate-y-1 text-ink opacity-18'
                    }`}
                  >
                    {w}
                  </span>
                  {i < words.length - 1 ? ' ' : ''}
                </span>
              );
            })}
          </p>
        );
      })}
    </div>
  );
}

/* 4. Animated Sliding Pill Tabs */
export function AnimatedPillTabs<T extends string>({
  options,
  value,
  onChange,
  ariaLabel,
}: {
  options: Array<{ id: T; label: string }>;
  value: T;
  onChange: (next: T) => void;
  ariaLabel: string;
}) {
  const activeIdx = Math.max(
    0,
    options.findIndex((o) => o.id === value),
  );

  return (
    <div
      role="tablist"
      aria-label={ariaLabel}
      className="relative grid rounded-pill border border-line bg-mist p-1"
      style={{ gridTemplateColumns: `repeat(${options.length}, minmax(0, 1fr))` }}
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-1 bottom-1 rounded-pill bg-brand shadow-sm transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]"
        style={{
          width: `calc((100% - 0.5rem) / ${options.length})`,
          left: '0.25rem',
          transform: `translate3d(${activeIdx * 100}%, 0, 0)`,
        }}
      />
      {options.map((opt) => {
        const active = opt.id === value;
        return (
          <button
            key={opt.id}
            type="button"
            role="tab"
            aria-selected={active}
            onClick={() => onChange(opt.id)}
            className={`relative z-10 min-h-tap rounded-pill px-3 text-caption font-semibold transition-colors duration-200 ${
              active ? 'text-white' : 'text-muted hover:text-ink'
            }`}
          >
            {opt.label}
          </button>
        );
      })}
    </div>
  );
}

/* 5. Smooth Color-Shifting Slider with Caloric Value & QRIS Behavioral Tracking */
export function ColorShiftCaloricSlider() {
  const { t } = useTranslation();
  const [phase, setPhase] = useState<'f1' | 'f2' | 'f3'>('f2');
  const [dailyGrams, setDailyGrams] = useState(380);

  const minG = 50;
  const maxG = 1200;
  const ratio = (dailyGrams - minG) / (maxG - minG);

  const spectrum =
    ratio < 0.33
      ? { hex: '#10b981', label: t('caloricSlider.zoneZero') }
      : ratio < 0.62
        ? { hex: '#06b6d4', label: t('caloricSlider.zoneBalanced') }
        : ratio < 0.82
          ? { hex: '#f59e0b', label: t('caloricSlider.zoneWatch') }
          : { hex: '#f43f5e', label: t('caloricSlider.zoneSurplus') };

  const dailyKcal = Math.round(dailyGrams * 1.32);
  const mealPortions = (dailyKcal / 500).toFixed(1);
  const monthlyKg = Number(((dailyGrams * 30) / 1000).toFixed(1));
  const baselineKg = 14.2;
  const freeTierKg = 15.0;
  const reductionPct = ((baselineKg - monthlyKg) / baselineKg) * 100;
  const excessGrams = Math.max(0, Math.round((monthlyKg - freeTierKg) * 1000));

  const financialOutcome =
    phase === 'f1'
      ? t('caloricSlider.outcomeCalibration')
      : phase === 'f2'
        ? reductionPct >= 10
          ? t('caloricSlider.outcomeCashback', {
              amount: formatIdr(Math.round(reductionPct * 1350)),
            })
          : t('caloricSlider.outcomeNotReduced')
        : excessGrams > 0
          ? t('caloricSlider.outcomeMicroFee', {
              amount: formatIdr(Math.ceil(excessGrams / 100) * 150),
            })
          : t('caloricSlider.outcomeSafeQuota');

  return (
    <div
      onPointerMove={(e) => {
        const rect = e.currentTarget.getBoundingClientRect();
        e.currentTarget.style.setProperty('--mx', `${e.clientX - rect.left}px`);
        e.currentTarget.style.setProperty('--my', `${e.clientY - rect.top}px`);
      }}
      className="zg-fluid-card relative overflow-hidden rounded-[2rem] p-6 sm:p-9"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 -right-24 size-80 rounded-pill opacity-25 blur-3xl transition-colors duration-500"
        style={{ backgroundColor: spectrum.hex }}
      />

      <div className="relative z-10 flex flex-col gap-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <span
              className="inline-flex items-center gap-2 rounded-pill px-3 py-1 font-mono text-micro font-bold transition-colors duration-300"
              style={{
                backgroundColor: `color-mix(in srgb, ${spectrum.hex} 16%, transparent)`,
                color: spectrum.hex,
              }}
            >
              <span
                className="size-2 rounded-pill"
                style={{ backgroundColor: spectrum.hex }}
              />
              {spectrum.label}
            </span>
            <h3 className="mt-2 text-panel-title font-extrabold text-ink">
              {t('caloricSlider.title')}
            </h3>
          </div>

          <div className="w-full sm:w-auto sm:min-w-[360px]">
            <AnimatedPillTabs
              ariaLabel={t('caloricSlider.phaseAria')}
              value={phase}
              onChange={setPhase}
              options={[
                { id: 'f1', label: t('caloricSlider.phase1') },
                { id: 'f2', label: t('caloricSlider.phase2') },
                { id: 'f3', label: t('caloricSlider.phase3') },
              ]}
            />
          </div>
        </div>

        <div className="grid gap-4 rounded-sheet border border-line/60 bg-subtle/70 p-5 md:grid-cols-4">
          <div>
            <p className="font-mono text-micro text-muted">{t('caloricSlider.dailyGeneration')}</p>
            <p
              className="mt-1 font-rounded text-[2.25rem] font-extrabold tabular-nums leading-none transition-colors duration-300"
              style={{ color: spectrum.hex }}
            >
              {dailyGrams} g
            </p>
            <p className="mt-1 text-micro text-muted">
              {t('caloricSlider.monthlyAccumulation', { kg: monthlyKg })}
            </p>
          </div>

          <div>
            <p className="font-mono text-micro text-muted">{t('caloricSlider.wastedCalories')}</p>
            <p className="mt-1 font-rounded text-[2.25rem] font-extrabold tabular-nums leading-none text-ink">
              {dailyKcal}{' '}
              <span className="text-body font-bold text-muted">{t('common.kcal')}</span>
            </p>
            <p className="mt-1 text-micro text-muted">
              {t('caloricSlider.mealEquivalent', { portions: mealPortions })}
            </p>
          </div>

          <div>
            <p className="font-mono text-micro text-muted">{t('caloricSlider.vsBaseline')}</p>
            <p
              className={`mt-1 font-rounded text-[2rem] font-extrabold tabular-nums leading-none ${
                reductionPct >= 10 ? 'text-ok' : 'text-ink'
              }`}
            >
              {reductionPct >= 0
                ? `-${reductionPct.toFixed(1)}%`
                : `+${Math.abs(reductionPct).toFixed(1)}%`}
            </p>
            <p className="mt-1 text-micro text-muted">{t('caloricSlider.baselineNote')}</p>
          </div>

          <div className="rounded-sheet bg-ink/[0.035] p-4 dark:bg-white/[0.04]">
            <p className="font-mono text-micro text-muted">{t('caloricSlider.qrisImpact')}</p>
            <p className="mt-1 font-rounded text-card-title font-extrabold tabular-nums leading-tight text-brand">
              {financialOutcome}
            </p>
            <p className="mt-1 text-micro text-muted">
              {reductionPct >= 10 ? t('caloricSlider.waiverActive') : t('caloricSlider.targetMin10')}
            </p>
          </div>
        </div>

        <div className="pt-1">
          <div className="mb-2 flex items-center justify-between text-caption font-semibold">
            <label htmlFor="caloric-shift-slider" className="text-ink">
              {t('caloricSlider.sliderLabel')}
            </label>
            <span className="font-mono text-micro text-muted">
              ΔE ≈ 1.32 {t('common.kcal')} / g
            </span>
          </div>

          <div className="relative flex h-9 items-center">
            <div
              aria-hidden="true"
              className="h-3.5 w-full overflow-hidden rounded-pill p-0.5"
              style={{
                background:
                  'linear-gradient(90deg, #10b981 0%, #06b6d4 35%, #f59e0b 70%, #f43f5e 100%)',
              }}
            >
              <div
                className="ml-auto h-full rounded-r-pill bg-canvas-dark/70 transition-[width] duration-75"
                style={{ width: `${Math.max(0, 100 - ratio * 100)}%` }}
              />
            </div>

            <input
              id="caloric-shift-slider"
              name="dailyGrams"
              type="range"
              min={minG}
              max={maxG}
              step={10}
              value={dailyGrams}
              onChange={(e) => setDailyGrams(Number(e.target.value))}
              aria-valuetext={t('caloricSlider.sliderAriaValue', {
                grams: dailyGrams,
                kcal: dailyKcal,
              })}
              style={{ accentColor: spectrum.hex }}
              className="absolute inset-0 h-full w-full opacity-0"
            />

            <div
              aria-hidden="true"
              style={{
                left: `calc(${ratio * 100}% - 14px)`,
                borderColor: spectrum.hex,
                boxShadow: `0 0 18px ${spectrum.hex}`,
              }}
              className="pointer-events-none absolute size-7 rounded-pill border-4 bg-white transition-[left,border-color,box-shadow] duration-75"
            />
          </div>

          <div className="mt-1.5 flex justify-between font-mono text-micro text-muted">
            <span>{t('caloricSlider.minLabel')}</span>
            <span>{t('caloricSlider.midLabel')}</span>
            <span>{t('caloricSlider.maxLabel')}</span>
          </div>
        </div>
      </div>
    </div>
  );
}

/* 6. Scroll-Triggered Organic Reveal Block */
export function RevealBlock({
  children,
  className = '',
  delayMs = 0,
}: {
  children: ReactNode;
  className?: string;
  delayMs?: number;
}) {
  const ref = useRef<HTMLDivElement | null>(null);
  const [shown, setShown] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const checkVisible = () => {
      const rect = el.getBoundingClientRect();
      if (rect.top < window.innerHeight + 80 && rect.bottom > -80) {
        setShown(true);
        return true;
      }
      return false;
    };
    if (checkVisible()) return;
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setShown(true);
          io.disconnect();
        }
      },
      { threshold: 0.01, rootMargin: '80px 0px 80px 0px' },
    );
    io.observe(el);
    window.addEventListener('scroll', checkVisible, { passive: true });
    return () => {
      io.disconnect();
      window.removeEventListener('scroll', checkVisible);
    };
  }, []);

  return (
    <div
      ref={ref}
      style={{ transitionDelay: `${delayMs}ms` }}
      className={`transition-[opacity,transform] duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] ${
        shown ? 'translate-y-0 scale-100 opacity-100' : 'translate-y-7 scale-[0.985] opacity-0'
      } ${className}`}
    >
      {children}
    </div>
  );
}

/* 7. Cursor-Spotlight Supple Card Wrapper */
export function SpotlightCard({
  children,
  className = '',
  glowColor = 'rgba(20, 241, 208, 0.16)',
}: {
  children: ReactNode;
  className?: string;
  glowColor?: string;
}) {
  const [spot, setSpot] = useState<{ x: number; y: number; active: boolean }>({
    x: 50,
    y: 50,
    active: false,
  });

  function handleMove(e: ReactPointerEvent<HTMLDivElement>) {
    const rect = e.currentTarget.getBoundingClientRect();
    setSpot({
      x: ((e.clientX - rect.left) / rect.width) * 100,
      y: ((e.clientY - rect.top) / rect.height) * 100,
      active: true,
    });
  }

  return (
    <div
      onPointerMove={handleMove}
      onPointerLeave={() => setSpot((s) => ({ ...s, active: false }))}
      className={`zg-fluid-card overflow-hidden ${className}`}
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 transition-opacity duration-300"
        style={{
          opacity: spot.active ? 1 : 0,
          background: `radial-gradient(360px circle at ${spot.x}% ${spot.y}%, ${glowColor}, transparent 72%)`,
        }}
      />
      <div className="relative z-10 h-full">{children}</div>
    </div>
  );
}

/* 8. Scroll-Driven Appearing/Disappearing Section Gradient Atmosphere */
export function ScrollAtmosphere() {
  const [scrollP, setScrollP] = useState(0);

  useEffect(() => {
    let raf = 0;
    const onScroll = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
        setScrollP(Math.min(1, Math.max(0, window.scrollY / maxScroll)));
      });
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, []);

  const bell = (center: number, width: number) => {
    const d = (scrollP - center) / width;
    return Math.exp(-(d * d));
  };

  const wGlobe = bell(0.24, 0.16);
  const wPillars = bell(0.45, 0.16);
  const wCalorie = bell(0.64, 0.15);
  const wPortal = bell(0.83, 0.16);

  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-0 overflow-hidden">
      <div
        className="absolute inset-0 transition-opacity duration-300"
        style={{
          opacity: wGlobe * 0.85,
          background:
            'radial-gradient(65% 55% at 76% 48%, rgba(20, 241, 208, 0.15) 0%, rgba(41, 56, 255, 0.12) 45%, transparent 78%)',
        }}
      />
      <div
        className="absolute inset-0 transition-opacity duration-300"
        style={{
          opacity: wPillars * 0.85,
          background:
            'radial-gradient(62% 54% at 24% 52%, rgba(59, 99, 255, 0.16) 0%, rgba(16, 185, 129, 0.11) 48%, transparent 78%)',
        }}
      />
      <div
        className="absolute inset-0 transition-opacity duration-300"
        style={{
          opacity: wCalorie * 0.85,
          background:
            'radial-gradient(60% 52% at 68% 46%, rgba(245, 158, 11, 0.13) 0%, rgba(6, 182, 212, 0.11) 48%, transparent 78%)',
        }}
      />
      <div
        className="absolute inset-0 transition-opacity duration-300"
        style={{
          opacity: wPortal * 0.9,
          background:
            'radial-gradient(75% 60% at 50% 72%, rgba(10, 12, 255, 0.16) 0%, rgba(20, 241, 208, 0.09) 46%, transparent 80%)',
        }}
      />
    </div>
  );
}
