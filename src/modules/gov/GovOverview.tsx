import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';
import { useZeroGram, type DistrictKey } from '@/store/zerogram-store';

const DISTRICT_SERIES: Record<
  DistrictKey,
  ReadonlyArray<{ key: string; seoulRef: number; actual: number; divertedT: number }>
> = {
  d1: [
    { key: 'm1', seoulRef: 13.8, actual: 14.4, divertedT: 1.8 },
    { key: 'm2', seoulRef: 13.4, actual: 14.2, divertedT: 2.1 },
    { key: 'm3', seoulRef: 12.9, actual: 14.0, divertedT: 2.4 },
    { key: 'm4', seoulRef: 12.2, actual: 12.7, divertedT: 2.9 },
    { key: 'm5', seoulRef: 11.8, actual: 11.9, divertedT: 3.2 },
    { key: 'm6', seoulRef: 11.4, actual: 11.5, divertedT: 3.42 },
  ],
  d2: [
    { key: 'm1', seoulRef: 13.8, actual: 15.0, divertedT: 2.2 },
    { key: 'm2', seoulRef: 13.4, actual: 14.7, divertedT: 2.6 },
    { key: 'm3', seoulRef: 12.9, actual: 14.1, divertedT: 3.1 },
    { key: 'm4', seoulRef: 12.2, actual: 13.3, divertedT: 3.5 },
    { key: 'm5', seoulRef: 11.8, actual: 12.7, divertedT: 3.9 },
    { key: 'm6', seoulRef: 11.4, actual: 12.4, divertedT: 4.18 },
  ],
  d3: [
    { key: 'm1', seoulRef: 13.8, actual: 13.9, divertedT: 1.4 },
    { key: 'm2', seoulRef: 13.4, actual: 13.7, divertedT: 1.7 },
    { key: 'm3', seoulRef: 12.9, actual: 13.2, divertedT: 2.0 },
    { key: 'm4', seoulRef: 12.2, actual: 12.5, divertedT: 2.3 },
    { key: 'm5', seoulRef: 11.8, actual: 12.0, divertedT: 2.6 },
    { key: 'm6', seoulRef: 11.4, actual: 11.7, divertedT: 2.86 },
  ],
};

export function GovOverview() {
  const { t } = useTranslation();
  const {
    districtKey,
    bins,
    manifests,
    waivers,
    approveAllEligibleWaivers,
    dispatchBinPickup,
    syncOfflineBins,
  } = useZeroGram();

  const [hoverIdx, setHoverIdx] = useState<number>(5);

  const totalManifestKg = manifests.reduce((acc, m) => acc + m.totalKg, 0);
  const liveDivertedTons = (3.14 + totalManifestKg / 1000).toFixed(2);
  const liveAvgPurity = (
    manifests.reduce((acc, m) => acc + m.purityAvg, 0) / Math.max(1, manifests.length)
  ).toFixed(1);

  const totalDivertedTons =
    districtKey === 'd1' ? liveDivertedTons : districtKey === 'd2' ? '4.18' : '2.86';
  const reductionStr =
    districtKey === 'd1' ? '-18.4%' : districtKey === 'd2' ? '-16.2%' : '-15.6%';
  const avgPurity =
    districtKey === 'd1' ? liveAvgPurity : districtKey === 'd2' ? '91.8' : '89.4';
  const eligibleCount =
    districtKey === 'd1'
      ? waivers.filter((w) => w.eligible).length
      : districtKey === 'd2'
        ? 4
        : 3;
  const approvedCount =
    districtKey === 'd1'
      ? waivers.filter((w) => w.approved).length
      : districtKey === 'd2'
        ? 3
        : 2;

  const pendingWaivers = waivers.filter((w) => w.eligible && !w.approved);
  const urgentBins = bins.filter((b) => (b.currentKg / b.capacityKg) * 100 >= 80);
  const offlineBins = bins.filter((b) => !b.online || b.offlineBufferCount > 0);

  const activeSeries = DISTRICT_SERIES[districtKey];
  const pts = activeSeries.map((d, i) => {
    const x = 48 + i * 94;
    const yActual = 188 - ((d.actual - 9.5) / 6.5) * 135;
    const ySeoul = 188 - ((d.seoulRef - 9.5) / 6.5) * 135;
    return { ...d, monthLabel: t(`gov.overview.months.${d.key}`), x, yActual, ySeoul };
  });

  const linePath = pts.map((p, i) => `${i === 0 ? 'M' : 'L'}${p.x},${p.yActual}`).join(' ');
  const areaPath = `${linePath} L${pts[pts.length - 1].x},192 L${pts[0].x},192 Z`;
  const seoulPath = pts.map((p, i) => `${i === 0 ? 'M' : 'L'}${p.x},${p.ySeoul}`).join(' ');
  const activePoint = pts[hoverIdx] ?? pts[5];

  const legendActualLabel =
    districtKey === 'd1'
      ? t('gov.overview.legendActual')
      : districtKey === 'd2'
        ? t('gov.overview.legendActualD2')
        : t('gov.overview.legendActualD3');

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-2">
        <div>
          <p className="font-mono text-micro font-bold text-brand uppercase">
            {t('gov.overview.eyebrow')}
          </p>
          <h1 className="mt-0.5 text-panel-title font-extrabold tracking-tight text-ink">
            {t('gov.overview.title')}
          </h1>
        </div>
        <span className="rounded-pill border border-line bg-paper px-3 py-1 font-mono text-micro text-muted">
          {t('gov.overview.benchmark')}
        </span>
      </div>

      <section
        aria-label={t('gov.overview.kpiAria')}
        className="grid gap-3.5 sm:grid-cols-2 xl:grid-cols-4"
      >
        {[
          {
            label: t('gov.overview.kpi1Label'),
            val: t('gov.overview.kpi1Val', { tons: totalDivertedTons }),
            delta: t('gov.overview.kpi1Delta'),
            accent: 'text-brand',
          },
          {
            label: t('gov.overview.kpi2Label'),
            val: reductionStr,
            delta: t('gov.overview.kpi2Delta'),
            accent: 'text-ok',
          },
          {
            label: t('gov.overview.kpi3Label'),
            val: `${avgPurity}%`,
            delta: t('gov.overview.kpi3Delta'),
            accent: 'text-ink',
          },
          {
            label: t('gov.overview.kpi4Label'),
            val: t('gov.overview.kpi4Val', {
              eligible: eligibleCount,
              total: waivers.length,
            }),
            delta: t('gov.overview.kpi4Delta', {
              approved: approvedCount,
            }),
            accent: 'text-ink',
          },
        ].map((kpi) => (
          <article
            key={kpi.label}
            className="rounded-card border border-line bg-paper p-4 transition-colors hover:border-brand/40"
          >
            <p className="text-micro font-medium text-muted">{kpi.label}</p>
            <p
              className={`mt-2 font-rounded text-[30px] font-bold tabular-nums leading-none ${kpi.accent}`}
            >
              {kpi.val}
            </p>
            <p className="mt-2 font-mono text-[11px] text-muted">{kpi.delta}</p>
          </article>
        ))}
      </section>

      <div className="grid gap-5 xl:grid-cols-[1.6fr_1fr]">
        <section
          aria-labelledby="cmd-chart-heading"
          className="rounded-card border border-line bg-paper p-5"
        >
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <h2 id="cmd-chart-heading" className="text-body font-bold text-ink">
                {t('gov.overview.chartTitle')}
              </h2>
              <p className="text-micro text-muted">{t('gov.overview.chartSub')}</p>
            </div>

            <div className="rounded-btn border border-line bg-subtle px-3 py-1.5 font-mono text-micro">
              <strong className="text-ink">{activePoint.monthLabel}:</strong>{' '}
              <span className="text-brand">{activePoint.actual} kg/HH</span> ·{' '}
              <span className="text-ok">
                {t('gov.overview.chartDiverted', { tons: activePoint.divertedT })}
              </span>
            </div>
          </div>

          <svg
            viewBox="0 0 560 220"
            role="img"
            aria-label={t('gov.overview.chartAria')}
            className="mt-4 w-full select-none"
          >
            <defs>
              <linearGradient id="govAreaGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="var(--brand)" stopOpacity="0.28" />
                <stop offset="100%" stopColor="var(--brand)" stopOpacity="0.0" />
              </linearGradient>
            </defs>

            {[60, 102, 145, 188].map((gy, idx) => (
              <g key={gy}>
                <line x1="36" y1={gy} x2="530" y2={gy} stroke="var(--line)" strokeWidth="1" />
                <text x="8" y={gy + 3} fontSize="9.5" fontFamily="monospace" fill="var(--muted)">
                  {15.5 - idx * 2}kg
                </text>
              </g>
            ))}

            <path
              d={seoulPath}
              fill="none"
              stroke="#14f1d0"
              strokeWidth="1.8"
              strokeDasharray="4 4"
            />

            <path d={areaPath} fill="url(#govAreaGrad)" />
            <path d={linePath} fill="none" stroke="var(--brand)" strokeWidth="2.8" />

            <line
              x1={activePoint.x}
              y1="45"
              x2={activePoint.x}
              y2="192"
              stroke="var(--brand)"
              strokeDasharray="3 3"
              strokeWidth="1"
            />

            {pts.map((p, i) => (
              <g
                key={p.key}
                onMouseEnter={() => setHoverIdx(i)}
                onClick={() => setHoverIdx(i)}
                className="cursor-pointer"
              >
                <circle cx={p.x} cy={p.yActual} r="14" fill="transparent" />
                <circle
                  cx={p.x}
                  cy={p.yActual}
                  r={hoverIdx === i ? 5.5 : 3.8}
                  fill="var(--paper)"
                  stroke="var(--brand)"
                  strokeWidth="2.5"
                />
                <text
                  x={p.x}
                  y="210"
                  textAnchor="middle"
                  fontSize="10"
                  fontFamily="monospace"
                  fill={hoverIdx === i ? 'var(--ink)' : 'var(--muted)'}
                >
                  {p.monthLabel}
                </text>
              </g>
            ))}
          </svg>

          <div className="mt-2 flex flex-wrap items-center justify-between gap-2 border-t border-line pt-2.5 text-micro text-muted">
            <div className="flex flex-wrap items-center gap-4">
              <span className="inline-flex items-center gap-1.5">
                <span className="h-0.5 w-4 bg-brand" /> {legendActualLabel}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="h-0.5 w-4 border-t-2 border-dashed border-[#14f1d0]" />{' '}
                {t('gov.overview.legendSeoul')}
              </span>
            </div>
            <Link to="/gov/peta" className="font-semibold text-brand hover:underline">
              {t('gov.overview.openRadar')}
            </Link>
          </div>
        </section>

        <section className="flex flex-col justify-between rounded-card border border-line bg-paper p-5">
          <div>
            <h2 className="text-body font-bold text-ink">{t('gov.overview.salaryTitle')}</h2>
            <p className="mt-1 text-micro text-muted">{t('gov.overview.salarySub')}</p>

            <div className="mt-4 flex h-3.5 overflow-hidden rounded-xs">
              <div className="bg-ok" style={{ width: '44%' }} title={t('gov.overview.barBsfTitle')} />
              <div
                className="bg-brand"
                style={{ width: '34%' }}
                title={t('gov.overview.barTippingTitle')}
              />
              <div
                className="bg-[#f59e0b]"
                style={{ width: '22%' }}
                title={t('gov.overview.barEprTitle')}
              />
            </div>

            <dl className="mt-4 space-y-2 text-caption">
              <div className="flex items-center justify-between">
                <dt className="flex items-center gap-2 text-muted">
                  <span className="size-2 rounded-pill bg-ok" /> {t('gov.overview.legBsf')}
                </dt>
                <dd className="font-mono font-bold tabular-nums text-ink">44%</dd>
              </div>
              <div className="flex items-center justify-between">
                <dt className="flex items-center gap-2 text-muted">
                  <span className="size-2 rounded-pill bg-brand" /> {t('gov.overview.legTipping')}
                </dt>
                <dd className="font-mono font-bold tabular-nums text-ink">34%</dd>
              </div>
              <div className="flex items-center justify-between">
                <dt className="flex items-center gap-2 text-muted">
                  <span className="size-2 rounded-pill bg-[#f59e0b]" /> {t('gov.overview.legEpr')}
                </dt>
                <dd className="font-mono font-bold tabular-nums text-ink">22%</dd>
              </div>
            </dl>
          </div>

          <div className="mt-6 space-y-2 border-t border-line pt-4">
            <p className="font-mono text-[10px] font-bold tracking-wider text-muted uppercase">
              {t('gov.overview.slaHeading')}
            </p>

            <div className="flex items-center justify-between rounded-btn bg-subtle px-3 py-2 text-micro">
              <span>{t('gov.overview.slaWaiver', { count: pendingWaivers.length })}</span>
              <button
                type="button"
                disabled={pendingWaivers.length === 0}
                onClick={() => approveAllEligibleWaivers()}
                className="zg-btn-spring min-h-8 rounded-xs bg-brand px-3 font-semibold text-white disabled:opacity-35"
              >
                {pendingWaivers.length > 0
                  ? t('gov.overview.approveBatch')
                  : t('gov.overview.done')}
              </button>
            </div>

            <div className="flex items-center justify-between rounded-btn bg-subtle px-3 py-2 text-micro">
              <span>{t('gov.overview.slaBins', { count: urgentBins.length })}</span>
              <button
                type="button"
                disabled={urgentBins.length === 0}
                onClick={() => urgentBins.forEach((b) => dispatchBinPickup(b.id))}
                className="zg-btn-spring min-h-8 rounded-xs bg-ink px-3 font-semibold text-paper disabled:opacity-35"
              >
                {urgentBins.length > 0
                  ? t('gov.overview.dispatchSla')
                  : t('gov.overview.safe')}
              </button>
            </div>

            <div className="flex items-center justify-between rounded-btn bg-subtle px-3 py-2 text-micro">
              <span>{t('gov.overview.slaBuffer', { count: offlineBins.length })}</span>
              <button
                type="button"
                disabled={offlineBins.length === 0}
                onClick={() => syncOfflineBins()}
                className="zg-btn-spring min-h-8 rounded-xs border border-line bg-paper px-3 font-semibold text-ink disabled:opacity-35"
              >
                {offlineBins.length > 0 ? t('gov.overview.forceSync') : t('common.online')}
              </button>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
