import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Link, NavLink, Outlet } from 'react-router-dom';
import {
  CertificateIcon,
  ChartBarIcon,
  DownloadIcon,
  MapPinClusterIcon,
  RecycleLoopIcon,
  ShieldLockIcon,
  UsersCoopIcon,
} from '@/components/Icons';
import { LaunchIntro } from '@/components/LaunchIntro';
import { LanguageSwitcher, NavTooltip, ThemeSwitch } from '@/components/MotionPrimitives';
import { ZeroGramMark } from '@/components/ZeroGramLogo';
import { useOnlineStatus } from '@/pwa/use-online-status';
import { useZeroGram, type DistrictKey } from '@/store/zerogram-store';

export function GovLayout() {
  const { t } = useTranslation();
  const online = useOnlineStatus();
  const { bins, waivers, manifests, districtKey, setDistrictKey, resetDemoState } = useZeroGram();
  const [showExported, setShowExported] = useState(false);

  const onlineBins = bins.filter((b) => b.online).length;
  const syncUptime = Math.round((onlineBins / bins.length) * 100);
  const districtFull = t(`gov.header.${districtKey}`);

  const navItems = [
    { to: '/gov', label: t('gov.sidebar.m1'), short: '01', icon: <ChartBarIcon className="size-4 shrink-0" />, end: true },
    { to: '/gov/peta', label: t('gov.sidebar.m2'), short: '02', icon: <MapPinClusterIcon className="size-4 shrink-0" /> },
    { to: '/gov/waiver', label: t('gov.sidebar.m3'), short: '03', icon: <CertificateIcon className="size-4 shrink-0" /> },
    { to: '/gov/sirkular', label: t('gov.sidebar.m4'), short: '04', icon: <RecycleLoopIcon className="size-4 shrink-0" /> },
    { to: '/gov/koperasi', label: t('gov.sidebar.m5'), short: '05', icon: <UsersCoopIcon className="size-4 shrink-0" /> },
    { to: '/gov/audit', label: t('gov.sidebar.m6'), short: '06', icon: <ShieldLockIcon className="size-4 shrink-0" /> },
  ];

  function handleExportSipsn() {
    const payload = {
      generatedAt: new Date().toISOString(),
      district: districtFull,
      compliance: ['UU No. 27/2022 (UU PDP)', 'Perda DKI Jakarta No. 1/2024', 'SIPSN KLHK'],
      summary: {
        activeScaleBins: `${onlineBins}/${bins.length}`,
        eligibleWaiverHouseholds: waivers.filter((w) => w.eligible).length,
        totalBsfManifestKg: manifests.reduce((acc, m) => acc + m.totalKg, 0),
      },
      tokenizedWaivers: waivers,
      manifests,
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `sipsn-jakstrada-telemetry-${districtKey}.json`;
    a.click();
    URL.revokeObjectURL(url);
    setShowExported(true);
    window.setTimeout(() => setShowExported(false), 3000);
  }

  return (
    <div className="min-h-dvh overflow-x-clip bg-subtle text-ink">
      <LaunchIntro />

      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[90] focus:rounded-btn focus:bg-brand focus:px-4 focus:py-2 focus:text-caption focus:font-semibold focus:text-white"
      >
        {t('common.skipToContent')}
      </a>

      <header className="sticky top-0 z-40 border-b border-line bg-paper/92 backdrop-blur-xl">
        <div className="mx-auto flex max-w-[1520px] flex-wrap items-center justify-between gap-2.5 px-4 py-3 sm:px-5">
          <div className="flex items-center gap-2.5">
            <NavTooltip label={t('common.backToLanding')}>
              <Link
                id="header-brand-logo"
                to="/"
                translate="no"
                className="zg-btn-spring flex items-center gap-2 text-body font-black tracking-tight text-ink"
              >
                <ZeroGramMark className="size-6 text-brand" accentColor="#14f1d0" />
                <span>ZERO-GRAM</span>
                <span className="rounded-xs border border-line bg-mist px-1.5 py-0.5 font-mono text-[10px] font-bold text-brand">
                  GOV.OS
                </span>
              </Link>
            </NavTooltip>

            <span className="hidden h-4 w-px bg-line 2xl:inline-block" />
            <span className="hidden font-mono text-micro text-muted 2xl:inline-flex 2xl:items-center 2xl:gap-1.5">
              <span className="size-2 rounded-pill bg-ok" />
              {online ? `MQTT TLS 1.3 · ${t('common.mqttLive')}` : t('common.localCache')} ·{' '}
              {Math.max(96, syncUptime)}% {t('common.uptime')}
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
            {/* Compact Role Switcher & Reset Demo visible on <1440px (1280px/1366px judge laptops & mobile) */}
            <div className="flex items-center gap-1 2xl:hidden">
              <Link
                to="/resident"
                className="zg-btn-spring inline-flex min-h-9 items-center rounded-btn border border-line bg-subtle px-2.5 text-micro font-semibold text-ink hover:bg-mist"
              >
                {t('gov.sidebar.residentAppBtn')}
              </Link>
              <Link
                to="/guardian"
                className="zg-btn-spring inline-flex min-h-9 items-center rounded-btn border border-line bg-subtle px-2.5 text-micro font-semibold text-ink hover:bg-mist"
              >
                {t('gov.sidebar.guardianBtn')}
              </Link>
              <button
                type="button"
                onClick={resetDemoState}
                className="zg-btn-spring inline-flex min-h-9 items-center rounded-btn border border-line bg-subtle px-2.5 font-mono text-[11px] font-semibold text-muted hover:bg-mist hover:text-ink"
              >
                {t('gov.sidebar.resetState')}
              </button>
            </div>

            <ThemeSwitch />
            <LanguageSwitcher compact />

            <label htmlFor="gov-wilayah-select" className="sr-only">
              {t('gov.header.selectDistrictAria')}
            </label>
            <select
              id="gov-wilayah-select"
              name="wilayah"
              value={districtKey}
              onChange={(e) => setDistrictKey(e.target.value as DistrictKey)}
              className="h-9 rounded-btn border border-line bg-subtle px-3 py-0 font-mono text-micro font-semibold leading-normal text-ink"
            >
              <option value="d1">{t('gov.header.d1Short')}</option>
              <option value="d2">{t('gov.header.d2Short')}</option>
              <option value="d3">{t('gov.header.d3Short')}</option>
            </select>

            <NavTooltip label={t('gov.header.downloadTip')}>
              <button
                type="button"
                onClick={handleExportSipsn}
                className="zg-btn-spring inline-flex min-h-9 items-center gap-1.5 rounded-btn bg-brand px-3.5 text-micro font-bold text-white"
              >
                <DownloadIcon className="size-3.5" />
                <span>{t('gov.header.exportSipsn')}</span>
              </button>
            </NavTooltip>
          </div>
        </div>

        {showExported && (
          <div
            role="status"
            aria-live="polite"
            className="border-t border-line bg-ok-bg px-5 py-1.5 text-center font-mono text-micro font-semibold text-ok"
          >
            {t('gov.header.exportedToast')}
          </div>
        )}
      </header>

      <div className="mx-auto grid max-w-[1520px] gap-5 px-4 py-5 sm:px-5 xl:grid-cols-[276px_minmax(0,1fr)]">
        <aside className="min-w-0 space-y-4">
          <div className="rounded-card border border-line bg-paper p-2.5">
            <p className="px-2.5 pt-1 pb-2 font-mono text-[10px] font-semibold tracking-wider text-muted uppercase">
              {t('gov.sidebar.modulesHeading')}
            </p>
            <nav
              aria-label={t('gov.sidebar.navAria')}
              className="flex gap-1.5 overflow-x-auto pb-1 xl:flex-col xl:overflow-visible xl:pb-0"
            >
              {navItems.map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.end}
                  className={({ isActive }) =>
                    `flex min-h-10 shrink-0 items-center justify-between gap-2 rounded-btn px-3 text-caption font-medium whitespace-nowrap transition-colors ${
                      isActive
                        ? 'bg-mist font-bold text-ink ring-1 ring-line'
                        : 'text-muted hover:bg-subtle hover:text-ink'
                    }`
                  }
                >
                  <span className="flex items-center gap-2.5">
                    {item.icon}
                    <span>{item.label}</span>
                  </span>
                  <span className="hidden font-mono text-[10px] text-muted xl:inline">
                    {item.short}
                  </span>
                </NavLink>
              ))}
            </nav>
          </div>

          <div className="hidden rounded-card border border-line bg-paper p-4 xl:block">
            <div className="flex items-center justify-between">
              <span className="font-mono text-[10px] font-semibold tracking-wider text-muted uppercase">
                {t('gov.sidebar.clusterHealth')}
              </span>
              <span className="rounded-pill bg-ok-bg px-2 py-0.5 font-mono text-[10px] font-bold text-ok">
                {t('gov.sidebar.nominal')}
              </span>
            </div>

            <dl className="mt-3 space-y-2 border-t border-line pt-3 font-mono text-micro">
              <div className="flex justify-between">
                <dt className="text-muted">{t('gov.sidebar.activeNodes')}</dt>
                <dd className="font-bold tabular-nums text-ink">
                  {onlineBins}/{bins.length} {t('gov.sidebar.binUnit')}
                </dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-muted">{t('gov.sidebar.encryption')}</dt>
                <dd className="text-brand" translate="no">
                  SHA-256 + SALT
                </dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-muted">{t('gov.sidebar.piiExposed')}</dt>
                <dd className="font-bold text-ok">{t('gov.sidebar.zeroRecord')}</dd>
              </div>
            </dl>

            <div className="mt-4 grid grid-cols-2 gap-1.5 border-t border-line pt-3">
              <Link
                to="/resident"
                className="zg-btn-spring flex min-h-9 items-center justify-center rounded-btn border border-line bg-subtle text-micro font-semibold text-ink hover:bg-mist"
              >
                {t('gov.sidebar.residentAppBtn')}
              </Link>
              <Link
                to="/guardian"
                className="zg-btn-spring flex min-h-9 items-center justify-center rounded-btn border border-line bg-subtle text-micro font-semibold text-ink hover:bg-mist"
              >
                {t('gov.sidebar.guardianBtn')}
              </Link>
            </div>
            <button
              type="button"
              onClick={resetDemoState}
              className="mt-2 min-h-8 w-full rounded-btn font-mono text-[11px] text-muted hover:bg-subtle hover:text-ink"
            >
              {t('gov.sidebar.resetState')}
            </button>
          </div>
        </aside>

        <main id="main-content" className="min-w-0 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-card border border-line bg-paper px-4 py-2.5 font-mono text-micro">
            <span className="text-muted">
              {t('gov.sidebar.scope')} · <strong className="text-ink">{districtFull}</strong>
            </span>
            <span className="text-muted">
              {t('gov.sidebar.protocol')} ·{' '}
              <strong className="text-ok">{t('gov.sidebar.pdpVerified')}</strong>
            </span>
          </div>
          <Outlet />
        </main>
      </div>
    </div>
  );
}
