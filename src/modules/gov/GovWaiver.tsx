import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { formatPercent, formatPowerVa } from '@/lib/format';
import { useZeroGram } from '@/store/zerogram-store';

export function GovWaiver() {
  const { t } = useTranslation();
  const { districtKey, waivers, approveWaiver, approveAllEligibleWaivers } = useZeroGram();
  const [query, setQuery] = useState('');
  const [approvedBatchCount, setApprovedBatchCount] = useState<number | null>(null);

  const rwLabel = districtKey === 'd1' ? 'RW 07' : districtKey === 'd2' ? 'RW 04' : 'RW 11';
  const mappedWaivers = waivers.map((w) => ({
    ...w,
    rt: w.rt.replace('RW 07', rwLabel),
  }));

  const filtered = mappedWaivers.filter(
    (w) =>
      w.householdToken.toLowerCase().includes(query.trim().toLowerCase()) ||
      w.rt.toLowerCase().includes(query.trim().toLowerCase()),
  );

  const pendingCount = waivers.filter((w) => w.eligible && !w.approved).length;

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="font-mono text-micro font-bold text-brand uppercase">
            {t('gov.waiver.eyebrow')}
          </p>
          <h1 className="mt-0.5 text-panel-title font-extrabold text-ink">
            {t('gov.waiver.title')}
          </h1>
        </div>

        <button
          type="button"
          disabled={pendingCount === 0}
          onClick={() => {
            const n = approveAllEligibleWaivers();
            setApprovedBatchCount(n);
          }}
          className="zg-btn-spring min-h-10 rounded-btn bg-brand px-4 text-caption font-bold text-white disabled:opacity-40"
        >
          {pendingCount > 0
            ? t('gov.waiver.approveMassBtn', { count: pendingCount })
            : t('gov.waiver.allApprovedBtn')}
        </button>
      </div>

      {approvedBatchCount !== null && (
        <p
          role="status"
          aria-live="polite"
          className="rounded-btn bg-ok-bg px-4 py-2.5 font-mono text-micro font-semibold text-ok"
        >
          {t('gov.waiver.batchApprovedToast', { count: approvedBatchCount })}
        </p>
      )}

      <section className="rounded-card border border-line bg-paper p-5">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <label htmlFor="waiver-token-search" className="sr-only">
            {t('gov.waiver.searchAria')}
          </label>
          <input
            id="waiver-token-search"
            name="query"
            type="search"
            spellCheck={false}
            autoComplete="off"
            placeholder={t('gov.waiver.searchPlaceholder')}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="min-h-10 w-full max-w-sm rounded-btn border border-line bg-subtle px-3.5 font-mono text-caption text-ink"
          />
          <span className="font-mono text-micro text-muted">
            {t('gov.waiver.requirementNote')}
          </span>
        </div>

        {filtered.length === 0 ? (
          <div className="rounded-btn border border-dashed border-line bg-subtle p-8 text-center">
            <p className="text-caption font-semibold text-ink">{t('gov.waiver.noMatch')}</p>
            <button
              type="button"
              onClick={() => setQuery('')}
              className="mt-3 min-h-9 rounded-btn bg-brand px-4 text-micro font-bold text-white"
            >
              {t('gov.waiver.resetFilter')}
            </button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[680px] text-left text-caption">
              <thead>
                <tr className="border-b border-line font-mono text-[11px] text-muted">
                  <th className="pb-2.5">{t('gov.waiver.colToken')}</th>
                  <th className="pb-2.5">{t('gov.waiver.colCluster')}</th>
                  <th className="pb-2.5">{t('gov.waiver.colPower')}</th>
                  <th className="pb-2.5">{t('gov.waiver.colReduction')}</th>
                  <th className="pb-2.5">{t('gov.waiver.colPurity')}</th>
                  <th className="pb-2.5">{t('gov.waiver.colStatus')}</th>
                  <th className="pb-2.5 text-right">{t('gov.waiver.colAuth')}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {filtered.map((row) => {
                  const dropPct = ((row.baselineKg - row.actualKg) / row.baselineKg) * 100;
                  return (
                    <tr key={row.householdToken} className="transition-colors hover:bg-subtle/60">
                      <td className="py-3 font-mono font-bold text-ink" translate="no">
                        {row.householdToken}
                      </td>
                      <td className="py-3 text-muted">{row.rt}</td>
                      <td className="py-3 font-mono tabular-nums text-ink">
                        {formatPowerVa(row.powerTierVa)}
                      </td>
                      <td className="py-3 font-mono tabular-nums text-ink">
                        {row.baselineKg.toFixed(1)} → {row.actualKg.toFixed(1)} kg (
                        {dropPct >= 0
                          ? `-${formatPercent(dropPct)}`
                          : `+${formatPercent(Math.abs(dropPct))}`}
                        )
                      </td>
                      <td className="py-3 font-mono font-bold tabular-nums">
                        <span className={row.purityAvg >= 85 ? 'text-ok' : 'text-danger'}>
                          {row.purityAvg.toFixed(1)}%
                        </span>
                      </td>
                      <td className="py-3">
                        <span
                          className={`rounded-pill px-2.5 py-0.5 font-mono text-[10px] font-bold ${
                            row.approved
                              ? 'bg-ok-bg text-ok'
                              : row.eligible
                                ? 'bg-warn-bg text-warn'
                                : 'bg-mist text-muted'
                          }`}
                        >
                          {row.approved
                            ? t('gov.waiver.statusWaived')
                            : row.eligible
                              ? t('gov.waiver.statusEligible')
                              : t('gov.waiver.statusNotEligible')}
                        </span>
                      </td>
                      <td className="py-3 text-right">
                        {row.eligible && !row.approved ? (
                          <button
                            type="button"
                            onClick={() => approveWaiver(row.householdToken)}
                            className="zg-btn-spring min-h-8 rounded-xs bg-brand px-3 font-mono text-micro font-bold text-white"
                          >
                            {t('gov.waiver.btnApprove')}
                          </button>
                        ) : (
                          <span className="font-mono text-micro text-muted">
                            {row.approved ? t('common.synced') : t('common.normal')}
                          </span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
