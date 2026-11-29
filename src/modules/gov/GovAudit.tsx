import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { formatDateTime } from '@/lib/format';
import { useZeroGram, type AuditEvent } from '@/store/zerogram-store';

export function GovAudit() {
  const { t } = useTranslation();
  const { audits } = useZeroGram();
  const [layerFilter, setLayerFilter] = useState<'ALL' | AuditEvent['layer']>('ALL');

  const visibleAudits =
    layerFilter === 'ALL' ? audits : audits.filter((a) => a.layer === layerFilter);

  return (
    <div className="min-w-0 space-y-5">
      <div>
        <p className="font-mono text-micro font-bold text-brand uppercase">
          {t('gov.audit.eyebrow')}
        </p>
        <h1 className="mt-0.5 text-panel-title font-extrabold text-ink">
          {t('gov.audit.title')}
        </h1>
      </div>

      <div className="grid min-w-0 gap-4 md:grid-cols-2">
        <div className="min-w-0 overflow-hidden rounded-card border border-line bg-paper p-4">
          <p className="font-mono text-micro font-bold break-words text-brand">
            {t('gov.audit.vaultATitle')}
          </p>
          <p className="mt-1.5 text-caption break-words text-muted">
            {t('gov.audit.vaultADesc')}
          </p>
        </div>
        <div className="min-w-0 overflow-hidden rounded-card border border-line bg-paper p-4">
          <p className="font-mono text-micro font-bold break-words text-ok">
            {t('gov.audit.vaultBTitle')}
          </p>
          <p className="mt-1.5 text-caption break-words text-muted">
            {t('gov.audit.vaultBDesc')}
          </p>
        </div>
      </div>

      <section className="min-w-0 overflow-hidden rounded-card border border-line bg-paper p-4 sm:p-5">
        <div
          className="flex flex-wrap gap-1.5"
          role="group"
          aria-label={t('gov.audit.filterAria')}
        >
          {(['ALL', 'ESP32-EDGE', 'PAYMENT-VAULT', 'TELEMETRY-LEDGER', 'DLH-PERDA'] as const).map(
            (layer) => (
              <button
                key={layer}
                type="button"
                onClick={() => setLayerFilter(layer)}
                className={`zg-btn-spring min-h-8 rounded-pill border px-3 font-mono text-[11px] font-bold ${
                  layerFilter === layer
                    ? 'border-brand bg-brand text-white'
                    : 'border-line bg-subtle text-muted hover:text-ink'
                }`}
              >
                {layer === 'ALL' ? t('gov.audit.filterAll') : layer}
              </button>
            ),
          )}
        </div>

        <ul className="mt-4 divide-y divide-line font-mono text-micro">
          {visibleAudits.map((ev) => (
            <li
              key={ev.id}
              className="flex min-w-0 flex-col justify-between gap-1.5 py-3 sm:flex-row sm:items-center sm:gap-3"
            >
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <span
                    translate="no"
                    className="rounded-xs bg-ink px-2 py-0.5 text-[10px] font-bold text-paper"
                  >
                    {ev.layer}
                  </span>
                  <span className="text-muted">{formatDateTime(ev.timestamp)}</span>
                </div>
                <p className="mt-1 font-sans text-caption font-medium break-words text-ink">
                  {ev.action}
                </p>
              </div>
              <span className="shrink-0 font-mono break-all text-brand" translate="no">
                {ev.signature}
              </span>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
