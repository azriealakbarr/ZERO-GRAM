import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { AnimatedPillTabs } from '@/components/MotionPrimitives';
import { PixelFxCanvas } from '@/components/PixelFxCanvas';
import { translateBinLocation } from '@/lib/format';
import { useZeroGram } from '@/store/zerogram-store';

export function GovPeta() {
  const { t } = useTranslation();
  const { districtKey, bins, dispatchBinPickup, syncOfflineBins } = useZeroGram();
  const [selectedId, setSelectedId] = useState(bins[1]?.id ?? bins[0].id);
  const [statusFilter, setStatusFilter] = useState<'all' | 'urgent' | 'offline'>('all');

  const rwLabel = districtKey === 'd1' ? 'RW 07' : districtKey === 'd2' ? 'RW 04' : 'RW 11';
  const kgShift = districtKey === 'd1' ? 0 : districtKey === 'd2' ? 3.2 : -4.1;

  const districtBins = bins.map((b) => ({
    ...b,
    rt: b.rt.replace('RW 07', rwLabel),
    currentKg: Math.max(4, Math.min(b.capacityKg, Number((b.currentKg + kgShift).toFixed(1)))),
  }));

  const visibleBins = districtBins.filter((b) => {
    const pct = (b.currentKg / b.capacityKg) * 100;
    if (statusFilter === 'urgent') return pct >= 80;
    if (statusFilter === 'offline') return !b.online || b.offlineBufferCount > 0;
    return true;
  });

  const activeBin = districtBins.find((b) => b.id === selectedId) ?? districtBins[0];
  const activePct = Math.round((activeBin.currentKg / activeBin.capacityKg) * 100);

  const eyebrowText =
    districtKey === 'd1'
      ? t('gov.peta.eyebrow')
      : districtKey === 'd2'
        ? t('gov.peta.eyebrowD2')
        : t('gov.peta.eyebrowD3');

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="font-mono text-micro font-bold text-brand uppercase">{eyebrowText}</p>
          <h1 className="mt-0.5 text-panel-title font-extrabold text-ink">
            {t('gov.peta.title')}
          </h1>
        </div>

        <div className="w-full sm:w-auto sm:min-w-[330px]">
          <AnimatedPillTabs
            ariaLabel={t('gov.peta.filterAria')}
            value={statusFilter}
            onChange={setStatusFilter}
            options={[
              { id: 'all', label: t('gov.peta.filterAll', { count: districtBins.length }) },
              { id: 'urgent', label: t('gov.peta.filterUrgent') },
              { id: 'offline', label: t('gov.peta.filterOffline') },
            ]}
          />
        </div>
      </div>

      <div className="grid gap-5 lg:grid-cols-[1.45fr_1fr]">
        <div className="relative overflow-hidden rounded-card border border-line bg-[#060911] p-4 text-white">
          <svg
            viewBox="0 0 100 100"
            role="img"
            aria-label={t('gov.peta.mapAria')}
            className="aspect-[16/10] w-full rounded-btn bg-[#070b14]"
          >
            {[16, 30, 44].map((r) => (
              <circle
                key={r}
                cx="50"
                cy="50"
                r={r}
                fill="none"
                stroke="rgba(56,189,248,0.09)"
                strokeWidth="0.4"
              />
            ))}
            <path
              d="M8 30 H92 M16 68 H88 M34 8 V92 M68 10 V90"
              stroke="rgba(148,163,184,0.12)"
              strokeWidth="1.6"
              fill="none"
            />

            {visibleBins.map((b) => (
              <line
                key={`route-${b.id}`}
                x1={b.x}
                y1={b.y}
                x2="86"
                y2="78"
                stroke="rgba(20,241,208,0.45)"
                strokeWidth="0.65"
                strokeDasharray="2 2.5"
              />
            ))}

            <g transform="translate(86,78)">
              <rect
                x="-8.5"
                y="-6"
                width="17"
                height="12"
                rx="2.5"
                fill="#065f46"
                stroke="#14f1d0"
                strokeWidth="0.8"
              />
              <text y="1.4" textAnchor="middle" fontSize="3.2" fontWeight="800" fill="#ffffff">
                BSF HUB
              </text>
            </g>

            {visibleBins.map((b) => {
              const pct = Math.round((b.currentKg / b.capacityKg) * 100);
              const isSelected = b.id === activeBin.id;
              const fill = !b.online ? '#38bdf8' : pct >= 80 ? '#f59e0b' : '#2563eb';
              const textFill = !b.online || pct >= 80 ? '#090b10' : '#ffffff';

              return (
                <g
                  key={b.id}
                  transform={`translate(${b.x},${b.y})`}
                  role="button"
                  tabIndex={0}
                  aria-label={t('gov.peta.inspectNodeAria', { id: b.id, rt: b.rt, pct })}
                  onClick={() => setSelectedId(b.id)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      setSelectedId(b.id);
                    }
                  }}
                  className="cursor-pointer"
                >
                  {isSelected && (
                    <circle
                      r="8.2"
                      fill="rgba(20,241,208,0.16)"
                      stroke="#14f1d0"
                      strokeWidth="0.8"
                    />
                  )}
                  <circle r="5.3" fill={fill} stroke="#ffffff" strokeWidth="0.75" />
                  <text y="1.1" textAnchor="middle" fontSize="2.7" fontWeight="800" fill={textFill}>
                    {pct}%
                  </text>
                  <text y="11.6" textAnchor="middle" fontSize="2.9" fontWeight="700" fill="#cbd5e1">
                    {b.id}
                  </text>
                </g>
              );
            })}
          </svg>

          <div className="mt-3 flex flex-wrap items-center justify-between gap-3 font-mono text-[11px] text-slate-300">
            <div className="flex flex-wrap items-center gap-4">
              <span className="inline-flex items-center gap-1.5">
                <span className="size-2.5 rounded-pill bg-[#2563eb]" /> {t('gov.peta.legNormal')}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="size-2.5 rounded-pill bg-[#f59e0b]" /> {t('gov.peta.legUrgent')}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="size-2.5 rounded-pill bg-[#38bdf8]" /> {t('gov.peta.legOffline')}
              </span>
            </div>
            <span className="text-[#14f1d0]">{t('gov.peta.nodesMapped')}</span>
          </div>
        </div>

        <section className="flex flex-col justify-between rounded-card border border-line bg-paper p-5">
          <div>
            <div className="flex items-start justify-between gap-2">
              <div>
                <p className="font-mono text-micro font-bold text-brand">
                  {t('gov.peta.nodePrefix')} · {activeBin.id}
                </p>
                <h2 className="mt-0.5 text-card-title font-extrabold text-ink">{activeBin.rt}</h2>
                <p className="text-micro text-muted">
                  {translateBinLocation(t, activeBin.id, activeBin.location)}
                </p>
              </div>
              <PixelFxCanvas preset="hologram" className="size-14 rounded-btn bg-[#070b14] p-1" />
            </div>

            <div className="mt-4">
              <div className="flex justify-between font-mono text-micro">
                <span className="text-muted">{t('gov.peta.capacityLabel')}</span>
                <strong className="tabular-nums text-ink">
                  {activeBin.currentKg.toFixed(1)} / {activeBin.capacityKg} kg ({activePct}%)
                </strong>
              </div>
              <div className="mt-1.5 h-2.5 overflow-hidden rounded-pill bg-mist">
                <div
                  className={`h-full rounded-pill transition-[width] duration-300 ${
                    activePct >= 80 ? 'bg-[#f59e0b]' : 'bg-brand'
                  }`}
                  style={{ width: `${Math.min(100, activePct)}%` }}
                />
              </div>
            </div>

            <dl className="mt-4 divide-y divide-line border-t border-line font-mono text-micro">
              <div className="flex justify-between py-2.5">
                <dt className="text-muted">{t('gov.peta.backupPower')}</dt>
                <dd className="font-bold text-ink">{activeBin.batteryVolts}V LiFePO4 (48h)</dd>
              </div>
              <div className="flex justify-between py-2.5">
                <dt className="text-muted">{t('gov.peta.leachateSump')}</dt>
                <dd className={activeBin.sumpDrained ? 'font-bold text-ok' : 'font-bold text-warn'}>
                  {activeBin.sumpDrained ? t('gov.peta.sumpClean') : t('gov.peta.sumpSchedule')}
                </dd>
              </div>
              <div className="flex justify-between py-2.5">
                <dt className="text-muted">{t('gov.peta.littlefsQueue')}</dt>
                <dd className="font-bold text-ink">
                  {t('gov.peta.hmacPackets', { count: activeBin.offlineBufferCount })}
                </dd>
              </div>
            </dl>
          </div>

          <div className="mt-5 space-y-2">
            {!activeBin.online && (
              <button
                type="button"
                onClick={() => syncOfflineBins()}
                className="zg-btn-spring min-h-10 w-full rounded-btn bg-ink font-mono text-micro font-bold text-paper"
              >
                {t('gov.peta.pullOfflineBtn')}
              </button>
            )}
            <button
              type="button"
              disabled={activeBin.currentKg <= 6}
              onClick={() => dispatchBinPickup(activeBin.id)}
              className="zg-btn-spring min-h-tap w-full rounded-btn bg-brand text-caption font-bold text-white disabled:opacity-40"
            >
              {t('gov.peta.dispatchBtn', { id: activeBin.id })}
            </button>
          </div>
        </section>
      </div>
    </div>
  );
}
