import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { AnimatedPillTabs } from '@/components/MotionPrimitives';
import {
  formatDateTime,
  formatGram,
  formatIdr,
  formatKg,
  formatPercent,
  KCAL_PER_GRAM,
  translateContaminationNote,
} from '@/lib/format';
import { BASE_PRIOR_MONTH_GRAMS, useZeroGram, type PurityStatus } from '@/store/zerogram-store';

export function ResidentProgres() {
  const { t } = useTranslation();
  const { deposits, baselineGrams, freeTierGrams } = useZeroGram();
  const [filter, setFilter] = useState<'all' | PurityStatus>('all');

  const currentMonthGrams =
    BASE_PRIOR_MONTH_GRAMS + deposits.reduce((sum, d) => sum + d.grams, 0);
  const reductionPct = Math.max(0, ((baselineGrams - currentMonthGrams) / baselineGrams) * 100);
  const verifiedDeposits = deposits.filter((d) => d.purityStatus === 'verified');
  const avgPurity =
    verifiedDeposits.length > 0
      ? verifiedDeposits.reduce((s, d) => s + d.purityPercent, 0) / verifiedDeposits.length
      : 92;
  const quotaSafePct = Math.max(
    0,
    Math.min(100, ((freeTierGrams - currentMonthGrams) / freeTierGrams) * 100 + 55),
  );

  const filteredDeposits =
    filter === 'all' ? deposits : deposits.filter((d) => d.purityStatus === filter);

  const rings = [
    {
      r: 52,
      pct: Math.min(100, (reductionPct / 22) * 100),
      color: '#ff375f',
      label: t('resident.progres.ringReduction'),
    },
    { r: 39, pct: Math.min(100, avgPurity), color: '#30d158', label: t('resident.progres.ringPurity') },
    { r: 26, pct: quotaSafePct, color: '#64d2ff', label: t('resident.progres.ringQuota') },
  ];

  return (
    <div className="space-y-4">
      <div className="px-1">
        <p className="font-mono text-[11px] font-semibold text-[#30d158] uppercase">
          {t('resident.progres.eyebrow')}
        </p>
        <h1 className="text-[28px] font-bold leading-tight tracking-tight text-ink">
          {t('resident.progres.title')}
        </h1>
      </div>

      <section className="rounded-[24px] bg-canvas-dark p-5 text-white shadow-xl">
        <div className="grid grid-cols-[136px_1fr] items-center gap-4">
          <svg
            viewBox="0 0 128 128"
            role="img"
            aria-label={t('resident.progres.ringsAria')}
            className="size-32 -rotate-90"
          >
            {rings.map((ring) => {
              const c = 2 * Math.PI * ring.r;
              const offset = c * (1 - ring.pct / 100);
              return (
                <g key={ring.r}>
                  <circle
                    cx="64"
                    cy="64"
                    r={ring.r}
                    fill="none"
                    stroke={`${ring.color}28`}
                    strokeWidth="10"
                  />
                  <circle
                    cx="64"
                    cy="64"
                    r={ring.r}
                    fill="none"
                    stroke={ring.color}
                    strokeWidth="10"
                    strokeLinecap="round"
                    strokeDasharray={c}
                    strokeDashoffset={offset}
                    className="transition-[stroke-dashoffset] duration-700 ease-[cubic-bezier(0.22,1,0.36,1)]"
                  />
                </g>
              );
            })}
          </svg>

          <div className="space-y-2.5">
            <div>
              <p className="text-[11px] font-semibold text-[#ff375f]">
                {t('resident.progres.reductionVsBaseline')}
              </p>
              <p className="font-rounded text-[22px] font-bold tabular-nums leading-tight">
                -{formatPercent(reductionPct)}{' '}
                <span className="text-micro font-normal text-white/60">
                  ({formatKg(currentMonthGrams)})
                </span>
              </p>
            </div>
            <div>
              <p className="text-[11px] font-semibold text-[#30d158]">
                {t('resident.progres.avgPurity')}
              </p>
              <p className="font-rounded text-[20px] font-bold tabular-nums leading-tight">
                {avgPurity.toFixed(1)}%{' '}
                <span className="text-micro font-normal text-white/60">
                  {t('resident.progres.bsfPassed')}
                </span>
              </p>
            </div>
            <div>
              <p className="text-[11px] font-semibold text-[#64d2ff]">
                {t('resident.progres.energySaved')}
              </p>
              <p className="font-rounded text-[18px] font-bold tabular-nums leading-tight">
                {Math.round(currentMonthGrams * 0.24 * 1.32)} {t('common.kcal')} ·{' '}
                {formatKg(7100)} CH₄e
              </p>
            </div>
          </div>
        </div>
      </section>

      <AnimatedPillTabs
        ariaLabel={t('resident.progres.filterAria')}
        value={filter}
        onChange={setFilter}
        options={[
          { id: 'all', label: t('resident.progres.filterAll') },
          { id: 'verified', label: t('resident.progres.filterPure') },
          { id: 'contaminated', label: t('resident.progres.filterFlagged') },
        ]}
      />

      <section className="divide-y divide-[var(--ios-separator)] overflow-hidden rounded-[22px] border border-[var(--ios-separator)] bg-ios-card shadow-ios">
        {filteredDeposits.length === 0 ? (
          <div className="p-6 text-center">
            <p className="text-caption font-semibold text-ink">
              {t('resident.progres.emptyFilter')}
            </p>
            <button
              type="button"
              onClick={() => setFilter('all')}
              className="mt-3 min-h-9 rounded-pill bg-[#0a84ff] px-4 text-micro font-semibold text-white"
            >
              {t('resident.progres.showAll')}
            </button>
          </div>
        ) : (
          filteredDeposits.map((tx) => {
            const note = translateContaminationNote(t, tx.contaminationNote);
            return (
              <div key={tx.id} className="px-4 py-3.5">
                <div className="flex items-center justify-between gap-2">
                  <div>
                    <p className="text-caption font-bold text-ink" translate="no">
                      {tx.binId}{' '}
                      <span className="font-mono text-micro font-normal text-muted">· {tx.id}</span>
                    </p>
                    <p className="text-micro text-muted">
                      {formatDateTime(tx.timestamp)} · ~
                      {Math.round(tx.grams * KCAL_PER_GRAM)} {t('common.kcal')}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="font-rounded text-body font-bold tabular-nums text-ink">
                      {formatGram(tx.grams)}
                    </p>
                    <span
                      className={`inline-block rounded-pill px-2 py-0.5 text-[10px] font-bold ${
                        tx.purityStatus === 'verified'
                          ? 'bg-ok-bg text-ok'
                          : 'bg-danger-bg text-danger'
                      }`}
                    >
                      {tx.purityStatus === 'verified'
                        ? `+${formatIdr(tx.cashbackIdr)}`
                        : t('resident.progres.contaminatedZero')}
                    </span>
                  </div>
                </div>
                {note && (
                  <p className="mt-2 rounded-xl bg-danger-bg px-3 py-2 text-micro text-danger">
                    {note}
                  </p>
                )}
              </div>
            );
          })
        )}
      </section>
    </div>
  );
}
