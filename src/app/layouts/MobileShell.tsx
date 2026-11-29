import type { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom';
import { LaunchIntro } from '@/components/LaunchIntro';
import { LanguageSwitcher, NavTooltip, ThemeSwitch } from '@/components/MotionPrimitives';
import { ZeroGramMark } from '@/components/ZeroGramLogo';
import { useOnlineStatus } from '@/pwa/use-online-status';

export interface NavItem {
  to: string;
  label: string;
  icon: ReactNode;
  end?: boolean;
}

interface MobileShellProps {
  roleLabel: string;
  switchTo: { to: string; label: string };
  navLabel: string;
  items: NavItem[];
}

export function MobileShell({ roleLabel, switchTo, navLabel, items }: MobileShellProps) {
  const { t } = useTranslation();
  const online = useOnlineStatus();
  const location = useLocation();

  const activeIdx = Math.max(
    0,
    items.findIndex((item) =>
      item.end ? location.pathname === item.to : location.pathname.startsWith(item.to),
    ),
  );

  return (
    <div className="min-h-dvh bg-ios-bg text-ink md:py-6">
      <LaunchIntro />

      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[90] focus:rounded-btn focus:bg-brand focus:px-4 focus:py-2 focus:text-caption focus:font-semibold focus:text-white"
      >
        {t('common.skipToContent')}
      </a>

      <div className="relative mx-auto min-h-dvh max-w-[440px] bg-ios-bg pb-[calc(8.5rem+env(safe-area-inset-bottom))] md:min-h-[840px] md:rounded-[44px] md:border md:border-line md:shadow-2xl">
        <header className="swift-material sticky top-0 z-40 border-b border-[var(--ios-separator)] px-3.5 pt-2.5 pb-2.5 md:rounded-t-[44px]">
          <div className="mx-auto mb-2.5 flex w-fit items-center gap-2 rounded-pill bg-black px-3.5 py-1 text-[11px] font-semibold text-white shadow-md">
            <span
              className={`size-2 rounded-pill ${
                online ? 'bg-[#30d158]' : 'bg-[#ff9f0a]'
              }`}
            />
            <span className="font-mono tracking-tight">
              {roleLabel} · {online ? t('common.mqttLive') : t('common.littlefsOffline')}
            </span>
            <span className="font-mono text-[#64d2ff]" translate="no">
              ±5g
            </span>
          </div>

          <div className="flex items-center justify-between gap-1.5">
            <NavTooltip label={t('common.backToShowcase')}>
              <Link
                id="header-brand-logo"
                to="/"
                translate="no"
                className="zg-btn-spring flex shrink-0 items-center gap-1.5 text-footnote font-black tracking-tight text-ink sm:text-body"
              >
                <ZeroGramMark className="size-5 text-[#0a84ff] sm:size-6" accentColor="#30d158" />
                <span>ZERO-GRAM</span>
              </Link>
            </NavTooltip>

            <div className="flex items-center gap-1">
              <ThemeSwitch />
              <LanguageSwitcher compact />
              <NavTooltip label={t('common.dlhTooltip')}>
                <Link
                  to="/gov"
                  className="zg-btn-spring inline-flex min-h-8 items-center rounded-pill border border-[var(--ios-separator)] bg-ios-card px-2.5 font-mono text-[10px] font-bold text-[#0a84ff]"
                >
                  {t('common.dlhShort')}
                </Link>
              </NavTooltip>
              <NavTooltip label={switchTo.label}>
                <Link
                  to={switchTo.to}
                  className="zg-btn-spring hidden min-h-8 items-center rounded-pill bg-ios-elevated px-2.5 text-[10px] font-semibold text-ink min-[385px]:inline-flex"
                >
                  {switchTo.label}
                </Link>
              </NavTooltip>
            </div>
          </div>
        </header>

        <main id="main-content" className="px-4 pt-4 pb-6">
          <Outlet />
        </main>

        <nav
          aria-label={navLabel}
          className="swift-material fixed bottom-[max(0.85rem,env(safe-area-inset-bottom))] left-1/2 z-50 grid w-[calc(100%-1.5rem)] max-w-[408px] -translate-x-1/2 rounded-pill border border-[var(--ios-separator)] p-1.5 shadow-dock"
          style={{ gridTemplateColumns: `repeat(${items.length}, minmax(0, 1fr))` }}
        >
          <div
            aria-hidden="true"
            className="pointer-events-none absolute top-1.5 bottom-1.5 rounded-pill bg-[#0a84ff] shadow-md transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]"
            style={{
              width: `calc((100% - 0.75rem) / ${items.length})`,
              left: '0.375rem',
              transform: `translate3d(${activeIdx * 100}%, 0, 0)`,
            }}
          />
          {items.map((item) => (
            <NavTooltip key={item.to} label={item.label} position="top">
              <NavLink
                to={item.to}
                end={item.end}
                className={({ isActive }) =>
                  `relative z-10 flex min-h-tap w-full flex-col items-center justify-center gap-0.5 rounded-pill px-1 py-1 text-[11px] font-semibold transition-colors duration-200 ${
                    isActive ? 'text-white' : 'text-muted hover:text-ink'
                  }`
                }
              >
                {item.icon}
                <span>{item.label}</span>
              </NavLink>
            </NavTooltip>
          ))}
        </nav>
      </div>
    </div>
  );
}
