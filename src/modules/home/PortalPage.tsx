import { useEffect, useRef, useState, type CSSProperties, type PointerEvent } from 'react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';
import {
  BinClusterIcon,
  QrIcon,
  RecycleLoopIcon,
  ShieldLockIcon,
} from '@/components/Icons';
import { LaunchIntro } from '@/components/LaunchIntro';
import {
  AnimatedPillTabs,
  ColorShiftCaloricSlider,
  CursorAuraField,
  LanguageSwitcher,
  NavTooltip,
  RevealBlock,
  ScrollAtmosphere,
  ScrollScrubStatement,
  SpotlightCard,
  ThemeSwitch,
} from '@/components/MotionPrimitives';
import { PixelFxCanvas } from '@/components/PixelFxCanvas';
import { TelemetryGlobe } from '@/components/TelemetryGlobe';
import { TidesendTerminal } from '@/components/TidesendTerminal';
import {
  EWalletArtifact,
  OrganicBowlArtifact,
  QrisScannerArtifact,
  ScaleBinArtifact,
  ZeroGramMark,
} from '@/components/ZeroGramLogo';
import { formatIdr, formatKg } from '@/lib/format';
import { useZeroGram } from '@/store/zerogram-store';

type FaqCategory = 'warga' | 'iot' | 'kebijakan';

const PILLAR_SPECS = [
  { id: '01', key: 'p1', fx: 'hologram' as const, ctaTo: '/resident' },
  { id: '02', key: 'p2', fx: 'coin-spin' as const, ctaTo: '/resident/insentif' },
  { id: '03', key: 'p3', fx: 'coin-collect' as const, ctaTo: '/guardian' },
  { id: '04', key: 'p4', fx: 'bloom' as const, ctaTo: '/gov' },
] as const;

const ARTIFACT_SPECS = [
  { key: 'a1', kind: 'bowl' as const },
  { key: 'a2', kind: 'scan' as const },
  { key: 'a3', kind: 'bin' as const },
  { key: 'a4', kind: 'wallet' as const },
  { key: 'a5', kind: 'coin' as const },
  { key: 'a6', kind: 'bloom' as const },
] as const;

const FAQ_KEYS: Record<FaqCategory, readonly string[]> = {
  warga: ['1', '2', '3'],
  iot: ['1', '2'],
  kebijakan: ['1', '2'],
};

const TICKER_KEYS = ['t1', 't2', 't3', 't4', 't5', 't6', 't7'] as const;

export function PortalPage() {
  const { t } = useTranslation();
  const { deposits, bins, waivers, cashbackBalanceIdr, addDeposit } = useZeroGram();

  const heroRef = useRef<HTMLElement | null>(null);
  const [heroGrams, setHeroGrams] = useState(420);
  const [parallax, setParallax] = useState({ x: 0, y: 0 });
  const [activeSplit, setActiveSplit] = useState(0);
  const [faqTab, setFaqTab] = useState<FaqCategory>('warga');
  const [openFaqIndex, setOpenFaqIndex] = useState<number | null>(0);
  const [onHeroOrFooter, setOnHeroOrFooter] = useState(true);
  const [showFloatingDock, setShowFloatingDock] = useState(false);

  useEffect(() => {
    const onScroll = () => {
      const footerEl = document.getElementById('page-footer');
      const footerTop = footerEl ? footerEl.getBoundingClientRect().top : Infinity;
      const inHero = window.scrollY < window.innerHeight * 0.72;
      const inFooter = footerTop < 110;
      setOnHeroOrFooter(inHero || inFooter);
      setShowFloatingDock(window.scrollY > 140);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  function handleHeroPointerMove(e: PointerEvent<HTMLElement>) {
    const el = heroRef.current;
    if (el) {
      const rect = el.getBoundingClientRect();
      const px = e.clientX - rect.left;
      const py = e.clientY - rect.top;
      const rx = Math.min(1, Math.max(0, px / Math.max(1, rect.width)));
      const ry = Math.min(1, Math.max(0, py / Math.max(1, rect.height)));
      const heroHue = Math.round(168 + rx * 145 + ry * 40);
      const heroHue2 = (heroHue + 62) % 360;
      el.style.setProperty('--hx', `${px.toFixed(1)}px`);
      el.style.setProperty('--hy', `${py.toFixed(1)}px`);
      el.style.setProperty('--hh1', `${heroHue}`);
      el.style.setProperty('--hh2', `${heroHue2}`);
    }
    const nx = e.clientX / window.innerWidth - 0.5;
    const ny = e.clientY / window.innerHeight - 0.5;
    setParallax({ x: nx * 24, y: ny * 20 });
  }

  const totalDivertedKg = bins.reduce((sum, b) => sum + b.currentKg, 0);
  const approvedWaiverCount = waivers.filter((w) => w.approved).length;

  return (
    <div className="relative min-h-dvh overflow-x-clip bg-paper text-ink">
      <LaunchIntro />
      <ScrollAtmosphere />
      <CursorAuraField />

      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[90] focus:rounded-btn focus:bg-paper focus:px-4 focus:py-2 focus:text-caption focus:font-semibold focus:text-brand"
      >
        {t('common.skipToContent')}
      </a>

      {/* Fixed Top Navigation with SwiftUI Language Dropdown & Theme Switch */}
      <header
        className={`fixed inset-x-0 top-0 z-50 transition-colors duration-300 ${
          onHeroOrFooter
            ? 'bg-transparent text-white'
            : 'bg-paper/78 text-ink backdrop-blur-xl'
        }`}
      >
        <div className="mx-auto flex max-w-[var(--container-wide)] items-center justify-between gap-2 px-page-x py-3.5">
          <a
            id="header-brand-logo"
            href="#hero"
            translate="no"
            className="zg-btn-spring flex shrink-0 items-center gap-2.5 text-logo font-black tracking-heading"
          >
            <ZeroGramMark
              className={`size-7 ${onHeroOrFooter ? 'text-white' : 'text-brand'}`}
              accentColor="#14f1d0"
            />
            <span>ZERO-GRAM</span>
          </a>

          <div className="flex items-center gap-2">
            <ThemeSwitch inverted={onHeroOrFooter} />
            <LanguageSwitcher inverted={onHeroOrFooter} compact />

            <NavTooltip label={t('portal.nav.guardianTooltip')}>
              <Link
                to="/guardian"
                className={`zg-btn-spring hidden min-h-9 items-center rounded-pill border px-3.5 text-micro font-semibold lg:inline-flex ${
                  onHeroOrFooter
                    ? 'border-white/30 bg-white/12 text-white backdrop-blur-md hover:bg-white/22'
                    : 'border-line bg-mist/80 text-ink hover:bg-sand'
                }`}
              >
                {t('portal.nav.guardianBtn')}
              </Link>
            </NavTooltip>

            <NavTooltip label={t('portal.nav.govTooltip')}>
              <Link
                to="/gov"
                className={`zg-btn-spring hidden min-h-9 items-center rounded-pill border px-3.5 text-micro font-semibold md:inline-flex ${
                  onHeroOrFooter
                    ? 'border-white/30 bg-white/12 text-white backdrop-blur-md hover:bg-white/22'
                    : 'border-line bg-mist/80 text-ink hover:bg-sand'
                }`}
              >
                {t('portal.nav.govBtn')}
              </Link>
            </NavTooltip>

            <NavTooltip label={t('portal.nav.residentTooltip')}>
              <Link
                to="/resident"
                className={`zg-btn-spring hidden min-h-9 items-center rounded-pill px-4 text-micro font-bold sm:inline-flex ${
                  onHeroOrFooter ? 'bg-white text-[#0a0cff]' : 'bg-brand text-white'
                }`}
              >
                {t('portal.nav.residentBtn')}
              </Link>
            </NavTooltip>
          </div>
        </div>
      </header>

      {/* Floating Bottom Pill Dock */}
      <nav
        aria-label={t('portal.nav.quickNavAria')}
        className={`fixed bottom-[max(0.9rem,env(safe-area-inset-bottom))] left-1/2 z-50 flex max-w-[calc(100vw-1.25rem)] -translate-x-1/2 items-center gap-1 rounded-pill border border-line/70 bg-paper/86 p-1.5 whitespace-nowrap shadow-dock backdrop-blur-xl transition-[transform,opacity] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
          showFloatingDock
            ? 'translate-y-0 opacity-100'
            : 'pointer-events-none translate-y-10 opacity-0'
        }`}
      >
        {[
          { href: '#hero', label: t('portal.nav.dockHome'), tip: t('portal.nav.dockHomeTip'), hideSm: true },
          { href: '#manifesto', label: t('portal.nav.dockGlobe'), tip: t('portal.nav.dockGlobeTip') },
          { href: '#eksplorasi', label: t('portal.nav.dockPillars'), tip: t('portal.nav.dockPillarsTip') },
          { href: '#kalori', label: t('portal.nav.dockCalorie'), tip: t('portal.nav.dockCalorieTip') },
          { href: '#faq', label: t('portal.nav.dockFaq'), tip: t('portal.nav.dockFaqTip'), hideSm: true },
        ].map((item) => (
          <NavTooltip key={item.href} label={item.tip} position="top">
            <a
              href={item.href}
              className={`${
                item.hideSm ? 'hidden sm:inline-flex' : 'inline-flex'
              } min-h-9 shrink-0 items-center rounded-pill px-3 text-micro font-semibold text-muted transition-colors hover:bg-mist hover:text-ink`}
            >
              {item.label}
            </a>
          </NavTooltip>
        ))}
        <NavTooltip label={t('portal.nav.dockOpenPwaTip')} position="top">
          <Link
            to="/resident"
            className="zg-btn-spring inline-flex min-h-9 shrink-0 items-center rounded-pill bg-brand px-3.5 text-micro font-bold text-white"
          >
            {t('portal.nav.dockOpenPwa')}
          </Link>
        </NavTooltip>
      </nav>

      <main id="main-content" className="relative z-10">
        {/* SECTION 1: VIVID KINETIC ELECTRIC-BLUE HERO WITH CURSOR-REACTIVE CHROMATIC FIELD */}
        <section
          id="hero"
          ref={heroRef}
          onPointerMove={handleHeroPointerMove}
          className="relative flex min-h-dvh items-center overflow-hidden pt-24 pb-32 text-white"
          style={
            {
              '--hx': '65%',
              '--hy': '40%',
              '--hh1': '176',
              '--hh2': '280',
              background:
                'radial-gradient(125% 100% at 50% 10%, #2639ff 0%, #0a0cff 46%, #04057a 100%)',
            } as CSSProperties
          }
        >
          {/* Vivid Animated Aurora Clouds, Cursor-Reactive Color Shift & Orbital Rings */}
          <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
            {/* Dynamic Cursor-Following Chromatic Wave that Shifts Hero Background Live */}
            <div
              className="absolute inset-0 transition-opacity duration-200"
              style={{
                background:
                  'radial-gradient(620px circle at var(--hx) var(--hy), hsla(var(--hh1), 98%, 58%, 0.52) 0%, hsla(var(--hh2), 92%, 56%, 0.28) 38%, transparent 72%)',
                mixBlendMode: 'screen',
              }}
            />

            {/* Vivid Autonomous Aurora Clouds */}
            <div
              className="zg-aurora-orb absolute -top-24 right-[4%] size-[560px] rounded-pill opacity-60 blur-[95px]"
              style={{
                background: 'radial-gradient(circle, #14f1d0 0%, #38bdf8 46%, transparent 72%)',
                mixBlendMode: 'screen',
              }}
            />
            <div
              className="zg-aurora-orb absolute -bottom-24 left-[2%] size-[520px] rounded-pill opacity-50 blur-[95px]"
              style={{
                animationDelay: '-6s',
                background: 'radial-gradient(circle, #a855f7 0%, #3b82f6 52%, transparent 75%)',
                mixBlendMode: 'screen',
              }}
            />

            {/* Crisp Cursor-Illuminated Engineering Grid */}
            <div
              className="absolute inset-0 opacity-65"
              style={{
                backgroundImage:
                  'linear-gradient(to right, rgba(153,255,240,0.42) 1px, transparent 1px), linear-gradient(to bottom, rgba(153,255,240,0.42) 1px, transparent 1px)',
                backgroundSize: '48px 48px',
                maskImage: 'radial-gradient(380px circle at var(--hx) var(--hy), #000 0%, transparent 100%)',
                WebkitMaskImage:
                  'radial-gradient(380px circle at var(--hx) var(--hy), #000 0%, transparent 100%)',
              }}
            />

            {/* Clearly Visible Rotating Scale-Dial Concentric Orbital Telemetry SVG */}
            <svg
              viewBox="0 0 900 900"
              fill="none"
              className="absolute top-1/2 left-[64%] size-[880px] -translate-x-1/2 -translate-y-1/2 opacity-50"
            >
              <g className="zg-orbit-cw origin-center">
                <circle
                  cx="450"
                  cy="450"
                  r="340"
                  stroke="#99fff0"
                  strokeWidth="1.6"
                  strokeDasharray="10 14"
                />
                <circle cx="450" cy="110" r="14" fill="rgba(20,241,208,0.28)" />
                <circle cx="450" cy="110" r="5.5" fill="#14f1d0" />
                <circle cx="790" cy="450" r="11" fill="rgba(253,224,71,0.28)" />
                <circle cx="790" cy="450" r="4.5" fill="#fde047" />
              </g>
              <g className="zg-orbit-ccw origin-center">
                <circle
                  cx="450"
                  cy="450"
                  r="248"
                  stroke="rgba(255,255,255,0.75)"
                  strokeWidth="1.4"
                  strokeDasharray="4 10"
                />
                <circle cx="202" cy="450" r="12" fill="rgba(255,154,162,0.32)" />
                <circle cx="202" cy="450" r="5" fill="#ff9aa2" />
                <circle cx="450" cy="698" r="4.5" fill="#38bdf8" />
              </g>
              <circle cx="450" cy="450" r="418" stroke="rgba(255,255,255,0.34)" strokeWidth="1" />
            </svg>
          </div>

          {/* Floating Bespoke ZERO-GRAM Ecosystem Artifacts with Pointer Parallax */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 overflow-hidden"
            style={{
              transform: `translate3d(${-parallax.x}px, ${-parallax.y}px, 0)`,
              transition: 'transform 220ms cubic-bezier(0.22, 1, 0.36, 1)',
            }}
          >
            <div className="absolute top-20 left-[50%] hidden opacity-95 xl:block">
              <ScaleBinArtifact className="zg-float-artifact size-22" />
            </div>
            <div
              className="absolute bottom-24 left-[47%] hidden opacity-95 lg:block"
              style={{ animationDelay: '-2.2s' }}
            >
              <OrganicBowlArtifact className="zg-float-artifact size-20" />
            </div>
            <div
              className="absolute top-24 right-[4%] hidden opacity-95 xl:block"
              style={{ animationDelay: '-1.4s' }}
            >
              <QrisScannerArtifact className="zg-float-artifact size-22" />
            </div>
            <div
              className="absolute bottom-24 right-[4%] hidden opacity-95 xl:block"
              style={{ animationDelay: '-3.1s' }}
            >
              <EWalletArtifact className="zg-float-artifact w-28" />
            </div>
          </div>

          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 bottom-0 h-36"
            style={{
              background:
                'linear-gradient(180deg, rgba(10, 12, 255, 0) 0%, color-mix(in srgb, var(--paper) 55%, transparent) 62%, var(--paper) 100%)',
            }}
          />

          <div className="relative z-10 mx-auto grid max-w-[var(--container-wide)] items-center gap-10 px-page-x lg:grid-cols-[1.14fr_0.86fr]">
            <div>
              <div className="inline-flex items-center gap-2.5 rounded-pill border border-white/28 bg-white/12 px-3.5 py-1.5 text-micro font-semibold backdrop-blur-md">
                <PixelFxCanvas preset="coin-spin" className="size-5" />
                <span>{t('portal.hero.badge')}</span>
              </div>

              <h1 className="mt-5 text-hero font-black leading-[0.97] tracking-hero">
                <span className="block">{t('portal.hero.titleLine1')}</span>
                <span className="block text-[#99fff0]">{t('portal.hero.titleLine2')}</span>
                <span className="block">{t('portal.hero.titleLine3')}</span>
              </h1>

              <p className="mt-5 max-w-xl text-body leading-relaxed text-white/88">
                <span>{t('portal.hero.subtitlePrefix')} </span>
                <strong className="font-bold text-white">{t('portal.hero.subtitleHighlight')}</strong>
                <span>{t('portal.hero.subtitleSuffix')}</span>
              </p>

              <div className="mt-6 grid max-w-xl grid-cols-3 gap-3 rounded-[1.5rem] border border-white/20 bg-black/22 p-4 shadow-[inset_0_1px_0_rgba(255,255,255,0.18)] backdrop-blur-xl">
                <div>
                  <p className="font-rounded text-panel-title font-extrabold tabular-nums text-[#14f1d0]">
                    {t('portal.hero.stat1Val')}
                  </p>
                  <p className="text-micro text-white/80">{t('portal.hero.stat1Desc')}</p>
                </div>
                <div className="border-l border-white/16 pl-3">
                  <p className="font-rounded text-panel-title font-extrabold tabular-nums text-[#fde047]">
                    {t('portal.hero.stat2Val')}
                  </p>
                  <p className="text-micro text-white/80">{t('portal.hero.stat2Desc')}</p>
                </div>
                <div className="border-l border-white/16 pl-3">
                  <p className="font-rounded text-panel-title font-extrabold tabular-nums text-[#ff9aa2]">
                    {t('portal.hero.stat3Val')}
                  </p>
                  <p className="text-micro text-white/80">{t('portal.hero.stat3Desc')}</p>
                </div>
              </div>

              <div className="mt-7 flex flex-wrap items-center gap-3">
                <Link
                  to="/resident"
                  className="zg-btn-spring inline-flex min-h-tap-lg items-center gap-2 rounded-pill bg-white px-6 text-footnote font-extrabold text-[#0a0cff] shadow-xl"
                >
                  <QrIcon className="size-4" />
                  <span>{t('portal.hero.ctaResident')}</span>
                </Link>
                <Link
                  to="/guardian"
                  className="zg-btn-spring inline-flex min-h-tap-lg items-center gap-2 rounded-pill border border-white/36 bg-white/14 px-5 text-footnote font-semibold text-white backdrop-blur-md hover:bg-white/24"
                >
                  <BinClusterIcon className="size-4" />
                  <span>{t('portal.hero.ctaGuardian')}</span>
                </Link>
                <Link
                  to="/gov"
                  className="zg-btn-spring inline-flex min-h-tap-lg items-center gap-2 rounded-pill border border-white/36 bg-white/14 px-5 text-footnote font-semibold text-white backdrop-blur-md hover:bg-white/24"
                >
                  <ShieldLockIcon className="size-4" />
                  <span>{t('portal.hero.ctaGov')}</span>
                </Link>
              </div>
            </div>

            <div
              className="mx-auto w-full max-w-[395px]"
              style={{
                transform: `translate3d(${parallax.x * 0.35}px, ${parallax.y * 0.35}px, 0)`,
                transition: 'transform 220ms cubic-bezier(0.22, 1, 0.36, 1)',
              }}
            >
              <div className="mb-2.5 flex items-center justify-end px-1 text-micro font-semibold text-white/90">
                <div role="group" aria-label={t('portal.hero.presetAria')} className="flex gap-1.5">
                  {[280, 420, 680].map((w) => (
                    <button
                      key={w}
                      type="button"
                      onClick={() => setHeroGrams(w)}
                      className={`zg-btn-spring min-h-7 rounded-pill px-3 font-mono tabular-nums ${
                        heroGrams === w
                          ? 'bg-white font-bold text-[#0a0cff]'
                          : 'bg-white/16 text-white backdrop-blur-md hover:bg-white/28'
                      }`}
                    >
                      {w}g
                    </button>
                  ))}
                </div>
              </div>

              <TidesendTerminal
                compact
                binId="SB-RT04"
                rtLabel={t('portal.hero.rtSample')}
                householdToken="#ZG-4821-9F3A"
                grams={heroGrams}
                drainedConfirmed
                onDepositComplete={() => {
                  const rec = addDeposit({
                    binId: 'SB-RT04',
                    grams: heroGrams,
                    drainedConfirmed: true,
                    householdToken: '#ZG-4821-9F3A',
                  });
                  return { cashbackIdr: rec.cashbackIdr, timestamp: rec.timestamp };
                }}
              />
            </div>
          </div>
        </section>

        {/* SECTION 2: SCROLL-SCRUBBED MANIFESTO + REALISTIC PLANETARY.JS 3D GLOBE */}
        <section id="manifesto" className="relative py-28">
          <div className="mx-auto grid max-w-[var(--container-wide)] items-center gap-12 px-page-x lg:grid-cols-[1.1fr_0.9fr]">
            <RevealBlock>
              <p className="mb-4 inline-flex items-center gap-2 rounded-pill bg-brand/10 px-3.5 py-1 font-mono text-micro font-bold tracking-caps text-brand uppercase">
                <span>{t('portal.manifesto.eyebrow')}</span>
              </p>

              <ScrollScrubStatement
                sentences={[
                  t('portal.manifesto.s1'),
                  t('portal.manifesto.s2'),
                  t('portal.manifesto.s3'),
                ]}
              />

              <p className="mt-6 max-w-xl text-body leading-relaxed text-muted">
                <span>{t('portal.manifesto.bodyPrefix')} </span>
                <strong className="font-mono text-ink">{t('portal.manifesto.bodyHighlight')}</strong>
                <span>{t('portal.manifesto.bodySuffix')}</span>
              </p>
            </RevealBlock>

            <RevealBlock delayMs={120}>
              <TelemetryGlobe />
            </RevealBlock>
          </div>
        </section>

        {/* SECTION 3: HORIZONTAL KINETIC FOUR-PILLAR SPLIT PANELS */}
        <section id="eksplorasi" className="relative py-24">
          <div className="mx-auto max-w-[var(--container-wide)] px-page-x">
            <RevealBlock className="mb-10 flex flex-wrap items-end justify-between gap-4">
              <div>
                <p className="font-mono text-micro font-bold tracking-caps text-brand uppercase">
                  {t('portal.pillars.eyebrow')}
                </p>
                <h2 className="mt-2 text-section font-black tracking-heading">
                  {t('portal.pillars.title')}
                </h2>
              </div>
              <span className="font-mono text-micro text-muted">{t('portal.pillars.unepStat')}</span>
            </RevealBlock>

            <RevealBlock delayMs={90}>
              <div className="flex flex-col gap-3.5 lg:h-[430px] lg:flex-row">
                {PILLAR_SPECS.map((panel, idx) => {
                  const expanded = activeSplit === idx;
                  const base = `portal.pillars.items.${panel.key}`;
                  return (
                    <article
                      key={panel.id}
                      onMouseEnter={() => setActiveSplit(idx)}
                      onClick={() => setActiveSplit(idx)}
                      style={{ flexGrow: expanded ? 3.4 : 1 }}
                      className={`group relative flex cursor-pointer flex-col justify-between overflow-hidden rounded-[2rem] p-6 transition-[flex-grow,background-color,border-color,box-shadow,transform] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                        expanded
                          ? 'border border-[#14f1d0]/35 bg-gradient-to-br from-[#0d1224] via-[#090d1a] to-[#05070e] text-white shadow-[0_28px_70px_-24px_rgba(10,12,255,0.45)]'
                          : 'zg-fluid-card text-ink'
                      }`}
                    >
                      {expanded && (
                        <div
                          aria-hidden="true"
                          className="pointer-events-none absolute -top-24 -right-24 size-64 rounded-pill opacity-25 blur-3xl"
                          style={{
                            background:
                              'radial-gradient(circle, #14f1d0 0%, #3b63ff 65%, transparent 100%)',
                          }}
                        />
                      )}

                      <div className="relative z-10 flex items-center justify-between gap-2">
                        <span
                          className={`font-mono text-caption font-bold ${
                            expanded ? 'text-[#14f1d0]' : 'text-brand'
                          }`}
                        >
                          {panel.id}
                        </span>
                        <span
                          className={`rounded-pill px-2.5 py-0.5 font-mono text-[10px] font-semibold ${
                            expanded
                              ? 'bg-white/10 text-white/85'
                              : 'bg-ink/[0.06] text-muted dark:bg-white/[0.08]'
                          }`}
                        >
                          {t(`${base}.short`)}
                        </span>
                      </div>

                      {expanded ? (
                        <div className="relative z-10 my-auto grid items-center gap-6 pt-4 md:grid-cols-[1.15fr_0.85fr]">
                          <div>
                            <p className="font-mono text-micro text-[#14f1d0]">{t(`${base}.tag`)}</p>
                            <h3 className="mt-1.5 text-panel-title font-extrabold text-white">
                              {t(`${base}.title`)}
                            </h3>
                            <p className="mt-2.5 text-footnote leading-relaxed text-white/78">
                              {t(`${base}.desc`)}
                            </p>
                            <div className="mt-5 flex flex-wrap items-center gap-4">
                              <Link
                                to={panel.ctaTo}
                                onClick={(e) => e.stopPropagation()}
                                className="zg-btn-spring inline-flex min-h-tap items-center rounded-pill bg-[#14f1d0] px-5 text-caption font-extrabold text-[#061214]"
                              >
                                {t(`${base}.ctaLabel`)}
                              </Link>
                              <div>
                                <span className="font-rounded text-card-title font-black tabular-nums text-white">
                                  {t(`${base}.metric`)}
                                </span>
                                <span className="ml-2 text-micro text-white/60">
                                  {t(`${base}.metricSub`)}
                                </span>
                              </div>
                            </div>
                          </div>

                          <div className="zg-crt-scanlines flex items-center justify-center">
                            <PixelFxCanvas preset={panel.fx} className="size-48 md:size-56" />
                          </div>
                        </div>
                      ) : (
                        <div className="relative z-10 mt-8 lg:mt-auto">
                          <p className="font-rounded text-panel-title font-black tabular-nums text-brand">
                            {t(`${base}.metric`)}
                          </p>
                          <h3 className="mt-2 text-card-title font-bold text-ink">
                            {t(`${base}.short`)}
                          </h3>
                        </div>
                      )}
                    </article>
                  );
                })}
              </div>
            </RevealBlock>
          </div>
        </section>

        {/* SECTION 4: SMOOTH COLOR-SHIFTING CALORIC & QRIS SLIDER */}
        <section id="kalori" className="relative py-24">
          <div className="mx-auto max-w-[var(--container-wrap)] px-page-x">
            <RevealBlock className="mb-8">
              <p className="font-mono text-micro font-bold tracking-caps text-brand uppercase">
                {t('portal.calorieSection.eyebrow')}
              </p>
              <h2 className="mt-2 text-section font-black tracking-heading">
                {t('portal.calorieSection.title')}
              </h2>
            </RevealBlock>

            <RevealBlock delayMs={80}>
              <ColorShiftCaloricSlider />
            </RevealBlock>
          </div>
        </section>

        {/* SECTION 5: AUTO-LOOPING ARTIFACT MARQUEE + 3 LIVE ECOSYSTEM PORTALS */}
        <section id="ekosistem" className="relative py-24">
          <div className="mx-auto max-w-[var(--container-wide)] px-page-x">
            <RevealBlock>
              <p className="font-mono text-micro font-bold tracking-caps text-brand uppercase">
                {t('portal.ecosystem.eyebrow')}
              </p>
              <h2 className="mt-2 text-section font-black tracking-heading">
                {t('portal.ecosystem.title')}
              </h2>
            </RevealBlock>
          </div>

          <div className="zg-edge-fade-x mt-10 overflow-hidden py-4">
            <div className="zg-carousel-loop gap-5 pr-5">
              {[...ARTIFACT_SPECS, ...ARTIFACT_SPECS].map((item, idx) => {
                const base = `portal.ecosystem.artifacts.${item.key}`;
                return (
                  <article
                    key={`${item.key}-${idx}`}
                    className="zg-fluid-card w-[300px] shrink-0 rounded-[1.85rem] p-5 sm:w-[345px]"
                  >
                    <div className="mb-5 flex h-32 items-center justify-center rounded-[1.35rem] bg-gradient-to-br from-[#0b1020] to-[#05070e] p-4 shadow-[inset_0_1px_0_rgba(255,255,255,0.1)]">
                      {item.kind === 'bowl' && (
                        <OrganicBowlArtifact className="zg-float-artifact size-24" />
                      )}
                      {item.kind === 'scan' && (
                        <QrisScannerArtifact className="zg-float-artifact size-24" />
                      )}
                      {item.kind === 'bin' && (
                        <ScaleBinArtifact className="zg-float-artifact size-24" />
                      )}
                      {item.kind === 'wallet' && (
                        <EWalletArtifact className="zg-float-artifact w-32" />
                      )}
                      {item.kind === 'coin' && (
                        <PixelFxCanvas preset="coin-spin" className="size-24" />
                      )}
                      {item.kind === 'bloom' && (
                        <PixelFxCanvas preset="bloom" className="size-24" />
                      )}
                    </div>
                    <p className="font-mono text-micro font-bold tracking-wider text-brand">
                      {t(`${base}.tag`)}
                    </p>
                    <h3 className="mt-1.5 text-card-title font-bold text-ink">
                      {t(`${base}.title`)}
                    </h3>
                    <p className="mt-2 text-footnote leading-relaxed text-muted">
                      {t(`${base}.body`)}
                    </p>
                  </article>
                );
              })}
            </div>
          </div>

          <div className="mx-auto mt-10 max-w-[var(--container-wide)] px-page-x">
            <div className="grid gap-5 lg:grid-cols-3">
              <RevealBlock delayMs={0}>
                <SpotlightCard
                  glowColor="rgba(59, 99, 255, 0.2)"
                  className="h-full rounded-[1.9rem] p-6"
                >
                  <Link to="/resident" className="group flex h-full flex-col justify-between">
                    <div>
                      <div className="flex items-center justify-between">
                        <span className="rounded-pill bg-brand/12 px-3 py-1 font-mono text-micro font-bold text-brand">
                          {t('portal.ecosystem.cards.resident.badge')}
                        </span>
                        <QrIcon className="size-5 text-brand" />
                      </div>
                      <h3
                        translate="no"
                        className="mt-4 text-panel-title font-extrabold text-ink transition-colors group-hover:text-brand"
                      >
                        {t('portal.ecosystem.cards.resident.title')}
                      </h3>
                      <p className="mt-2 text-footnote leading-relaxed text-muted">
                        {t('portal.ecosystem.cards.resident.desc')}
                      </p>
                      <div className="mt-4 flex items-center justify-between rounded-btn bg-ink/[0.04] px-3.5 py-2.5 text-micro dark:bg-white/[0.05]">
                        <span className="text-muted">
                          {t('portal.ecosystem.cards.resident.metaLabel')}
                        </span>
                        <span className="font-mono font-bold tabular-nums text-ink">
                          {formatIdr(cashbackBalanceIdr)} · {deposits.length}{' '}
                          {t('common.transactions')}
                        </span>
                      </div>
                    </div>
                    <span className="zg-btn-spring mt-5 inline-flex min-h-tap items-center justify-center rounded-pill bg-brand px-5 text-caption font-bold text-white">
                      {t('portal.ecosystem.cards.resident.cta')}
                    </span>
                  </Link>
                </SpotlightCard>
              </RevealBlock>

              <RevealBlock delayMs={90}>
                <SpotlightCard
                  glowColor="rgba(16, 185, 129, 0.2)"
                  className="h-full rounded-[1.9rem] p-6"
                >
                  <Link to="/guardian" className="group flex h-full flex-col justify-between">
                    <div>
                      <div className="flex items-center justify-between">
                        <span className="rounded-pill bg-ok-bg px-3 py-1 font-mono text-micro font-bold text-ok">
                          {t('portal.ecosystem.cards.guardian.badge')}
                        </span>
                        <RecycleLoopIcon className="size-5 text-ok" />
                      </div>
                      <h3
                        translate="no"
                        className="mt-4 text-panel-title font-extrabold text-ink transition-colors group-hover:text-brand"
                      >
                        {t('portal.ecosystem.cards.guardian.title')}
                      </h3>
                      <p className="mt-2 text-footnote leading-relaxed text-muted">
                        {t('portal.ecosystem.cards.guardian.desc')}
                      </p>
                      <div className="mt-4 flex items-center justify-between rounded-btn bg-ink/[0.04] px-3.5 py-2.5 text-micro dark:bg-white/[0.05]">
                        <span className="text-muted">
                          {t('portal.ecosystem.cards.guardian.metaLabel')}
                        </span>
                        <span className="font-mono font-bold tabular-nums text-ink">
                          {formatKg(totalDivertedKg * 1000)} (
                          {t('portal.ecosystem.cards.guardian.pointsSuffix', {
                            count: bins.length,
                          })}
                          )
                        </span>
                      </div>
                    </div>
                    <span className="zg-btn-spring mt-5 inline-flex min-h-tap items-center justify-center rounded-pill bg-ink px-5 text-caption font-bold text-paper">
                      {t('portal.ecosystem.cards.guardian.cta')}
                    </span>
                  </Link>
                </SpotlightCard>
              </RevealBlock>

              <RevealBlock delayMs={180}>
                <SpotlightCard
                  glowColor="rgba(20, 241, 208, 0.2)"
                  className="h-full rounded-[1.9rem] p-6"
                >
                  <Link to="/gov" className="group flex h-full flex-col justify-between">
                    <div>
                      <div className="flex items-center justify-between">
                        <span className="rounded-pill bg-brand/12 px-3 py-1 font-mono text-micro font-bold text-brand">
                          {t('portal.ecosystem.cards.gov.badge')}
                        </span>
                        <ShieldLockIcon className="size-5 text-brand" />
                      </div>
                      <h3
                        translate="no"
                        className="mt-4 text-panel-title font-extrabold text-ink transition-colors group-hover:text-brand"
                      >
                        {t('portal.ecosystem.cards.gov.title')}
                      </h3>
                      <p className="mt-2 text-footnote leading-relaxed text-muted">
                        {t('portal.ecosystem.cards.gov.desc')}
                      </p>
                      <div className="mt-4 flex items-center justify-between rounded-btn bg-ink/[0.04] px-3.5 py-2.5 text-micro dark:bg-white/[0.05]">
                        <span className="text-muted">
                          {t('portal.ecosystem.cards.gov.metaLabel')}
                        </span>
                        <span className="font-mono font-bold tabular-nums text-ok">
                          {approvedWaiverCount}/{waivers.length}{' '}
                          {t('portal.ecosystem.cards.gov.tokensSuffix')}
                        </span>
                      </div>
                    </div>
                    <span className="zg-btn-spring mt-5 inline-flex min-h-tap items-center justify-center rounded-pill border border-brand/60 bg-brand/8 px-5 text-caption font-bold text-brand group-hover:bg-brand group-hover:text-white">
                      {t('portal.ecosystem.cards.gov.cta')}
                    </span>
                  </Link>
                </SpotlightCard>
              </RevealBlock>
            </div>
          </div>
        </section>

        {/* SECTION 6: ANIMATED FAQ ACCORDION WITH MORPHING + <-> − ICON */}
        <section id="faq" className="relative pt-24 pb-32">
          <div className="mx-auto max-w-[var(--container-narrow)] px-page-x">
            <RevealBlock className="mb-8 text-center">
              <p className="font-mono text-micro font-bold tracking-caps text-brand uppercase">
                {t('portal.faq.eyebrow')}
              </p>
              <h2 className="mt-2 text-section font-black tracking-heading">
                {t('portal.faq.title')}
              </h2>
            </RevealBlock>

            <RevealBlock delayMs={80}>
              <AnimatedPillTabs
                ariaLabel={t('portal.faq.tabAria')}
                value={faqTab}
                onChange={(next) => {
                  setFaqTab(next);
                  setOpenFaqIndex(0);
                }}
                options={[
                  { id: 'warga', label: t('portal.faq.tabWarga') },
                  { id: 'iot', label: t('portal.faq.tabIot') },
                  { id: 'kebijakan', label: t('portal.faq.tabKebijakan') },
                ]}
              />

              <div className="zg-fluid-card mt-5 divide-y divide-line/60 rounded-[2rem] px-6 py-2">
                {FAQ_KEYS[faqTab].map((num, idx) => {
                  const isOpen = openFaqIndex === idx;
                  const panelId = `faq-panel-${faqTab}-${idx}`;
                  const qText = t(`portal.faq.${faqTab}.q${num}`);
                  const aText = t(`portal.faq.${faqTab}.a${num}`);
                  return (
                    <div key={`${faqTab}-${num}`} className="py-3.5">
                      <button
                        type="button"
                        aria-expanded={isOpen}
                        aria-controls={panelId}
                        onClick={() => setOpenFaqIndex(isOpen ? null : idx)}
                        className="flex min-h-tap w-full items-center justify-between gap-4 text-left text-body font-bold text-ink"
                      >
                        <span>{qText}</span>
                        <span
                          aria-hidden="true"
                          className={`flex size-8 shrink-0 items-center justify-center rounded-pill transition-colors duration-200 ${
                            isOpen
                              ? 'bg-brand text-white'
                              : 'bg-ink/[0.06] text-brand dark:bg-white/[0.08]'
                          }`}
                        >
                          <svg
                            viewBox="0 0 20 20"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="2.2"
                            strokeLinecap="round"
                            className="size-4"
                          >
                            <line x1="4" y1="10" x2="16" y2="10" />
                            <line
                              x1="10"
                              y1="4"
                              x2="10"
                              y2="16"
                              className={`[transform-box:view-box] origin-center transition-[transform,opacity] duration-250 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                                isOpen ? 'rotate-90 opacity-0' : 'rotate-0 opacity-100'
                              }`}
                            />
                          </svg>
                        </span>
                      </button>

                      <div
                        id={panelId}
                        className={`grid transition-[grid-template-rows,opacity] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                          isOpen ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'
                        }`}
                      >
                        <div className="overflow-hidden">
                          <p className="pt-2 pb-2 text-footnote leading-relaxed text-muted">
                            {aText}
                          </p>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </RevealBlock>
          </div>

          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 bottom-0 h-28"
            style={{
              background:
                'linear-gradient(180deg, rgba(10, 12, 255, 0) 0%, rgba(10, 12, 255, 0.24) 68%, #0a0cff 100%)',
            }}
          />
        </section>
      </main>

      {/* ELECTRIC-BLUE ANIMATED FOOTER */}
      <footer
        id="page-footer"
        className="relative z-10 overflow-hidden bg-[#0a0cff] pt-20 pb-20 text-white"
      >
        <div className="mx-auto grid max-w-[var(--container-wide)] gap-8 px-page-x pb-16 sm:grid-cols-2 lg:grid-cols-[1.6fr_1fr_1fr_1fr]">
          <div>
            <div className="flex items-center gap-2.5">
              <ZeroGramMark className="size-7 text-white" accentColor="#14f1d0" />
              <p className="text-logo font-black tracking-heading" translate="no">
                ZERO-GRAM
              </p>
            </div>
            <p className="mt-3 max-w-xs text-footnote leading-relaxed text-white/82">
              {t('portal.footer.desc')}
            </p>
            <p className="mt-4 text-micro text-white/70">{t('portal.footer.credits')}</p>
          </div>

          <div>
            <h3 className="text-micro font-semibold tracking-caps text-white/65 uppercase">
              {t('portal.footer.colResident')}
            </h3>
            <ul className="mt-3 space-y-2 text-footnote">
              <li>
                <Link to="/resident" className="hover:underline">
                  {t('portal.footer.res1')}
                </Link>
              </li>
              <li>
                <Link to="/resident/progres" className="hover:underline">
                  {t('portal.footer.res2')}
                </Link>
              </li>
              <li>
                <Link to="/resident/insentif" className="hover:underline">
                  {t('portal.footer.res3')}
                </Link>
              </li>
              <li>
                <Link to="/resident/profil" className="hover:underline">
                  {t('portal.footer.res4')}
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-micro font-semibold tracking-caps text-white/65 uppercase">
              {t('portal.footer.colGuardian')}
            </h3>
            <ul className="mt-3 space-y-2 text-footnote">
              <li>
                <Link to="/guardian" className="hover:underline">
                  {t('portal.footer.grd1')}
                </Link>
              </li>
              <li>
                <Link to="/guardian/inspeksi" className="hover:underline">
                  {t('portal.footer.grd2')}
                </Link>
              </li>
              <li>
                <Link to="/guardian/bsf" className="hover:underline">
                  {t('portal.footer.grd3')}
                </Link>
              </li>
              <li>
                <Link to="/guardian/koperasi" className="hover:underline">
                  {t('portal.footer.grd4')}
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-micro font-semibold tracking-caps text-white/65 uppercase">
              {t('portal.footer.colGov')}
            </h3>
            <ul className="mt-3 space-y-2 text-footnote">
              <li>
                <Link to="/gov" className="hover:underline">
                  {t('portal.footer.gov1')}
                </Link>
              </li>
              <li>
                <Link to="/gov/peta" className="hover:underline">
                  {t('portal.footer.gov2')}
                </Link>
              </li>
              <li>
                <Link to="/gov/waiver" className="hover:underline">
                  {t('portal.footer.gov3')}
                </Link>
              </li>
              <li>
                <Link to="/404-drawbridge" className="hover:underline">
                  {t('portal.footer.gov4')}
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="overflow-hidden border-t border-white/25 py-3">
          <div className="zg-ticker-track gap-8 text-micro font-medium text-white/90">
            {[...TICKER_KEYS, ...TICKER_KEYS].map((tk, idx) => (
              <span
                key={`${tk}-${idx}`}
                className="inline-flex items-center gap-8 whitespace-nowrap"
              >
                <span>{t(`portal.footer.ticker.${tk}`)}</span>
                <span aria-hidden="true">•</span>
              </span>
            ))}
          </div>
        </div>

        <p
          aria-hidden="true"
          translate="no"
          className="mt-4 text-center font-display text-[clamp(3.2rem,13vw,12rem)] font-black leading-[0.88] tracking-wide whitespace-nowrap text-transparent select-none"
          style={{ WebkitTextStroke: '2px rgba(255, 255, 255, 0.92)' }}
        >
          ZERO-GRAM
        </p>
      </footer>
    </div>
  );
}
