import { useTranslation } from 'react-i18next';
import { formatDateTime, translateFacility } from '@/lib/format';
import { useZeroGram } from '@/store/zerogram-store';

export function GovSirkular() {
  const { t } = useTranslation();
  const { manifests } = useZeroGram();

  const totalInputKg = manifests.reduce((s, m) => s + m.totalKg, 0);
  const totalLarvaeKg = manifests.reduce((s, m) => s + m.larvaeYieldKg, 0);
  const totalCompostKg = manifests.reduce((s, m) => s + m.compostYieldKg, 0);
  const methaneAvoidedKg = totalInputKg * 0.62;

  return (
    <div className="space-y-5">
      <div>
        <p className="font-mono text-micro font-bold text-ok uppercase">
          {t('gov.sirkular.eyebrow')}
        </p>
        <h1 className="mt-0.5 text-panel-title font-extrabold text-ink">
          {t('gov.sirkular.title')}
        </h1>
      </div>

      <section className="rounded-card border border-line bg-paper p-5">
        <div className="grid gap-4 sm:grid-cols-4">
          {[
            [t('gov.sirkular.statInput'), `${totalInputKg.toFixed(1)} kg`, 'text-ink'],
            [t('gov.sirkular.statLarvae'), `${totalLarvaeKg.toFixed(1)} kg`, 'text-brand'],
            [t('gov.sirkular.statCompost'), `${totalCompostKg.toFixed(1)} kg`, 'text-ok'],
            [t('gov.sirkular.statMethane'), `${methaneAvoidedKg.toFixed(1)} kg CH₄e`, 'text-ok'],
          ].map(([label, val, cls]) => (
            <div key={label} className="rounded-btn border border-line bg-subtle p-4">
              <p className="font-mono text-[11px] text-muted">{label}</p>
              <p
                className={`mt-1.5 font-rounded text-[26px] font-bold tabular-nums leading-none ${cls}`}
              >
                {val}
              </p>
            </div>
          ))}
        </div>

        <div className="mt-5 overflow-x-auto">
          <table className="w-full min-w-[640px] text-left text-caption">
            <thead>
              <tr className="border-b border-line font-mono text-[11px] text-muted">
                <th className="pb-2.5">{t('gov.sirkular.colManifest')}</th>
                <th className="pb-2.5">{t('gov.sirkular.colTime')}</th>
                <th className="pb-2.5">{t('gov.sirkular.colFacility')}</th>
                <th className="pb-2.5">{t('gov.sirkular.colNetInput')}</th>
                <th className="pb-2.5">{t('gov.sirkular.colPurity')}</th>
                <th className="pb-2.5">{t('gov.sirkular.colYield')}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {manifests.map((m) => (
                <tr key={m.id}>
                  <td className="py-3 font-mono font-bold text-ink" translate="no">
                    {m.id}
                  </td>
                  <td className="py-3 text-muted">{formatDateTime(m.timestamp)}</td>
                  <td className="py-3 font-medium text-ink">{translateFacility(t, m.facility)}</td>
                  <td className="py-3 font-mono font-bold tabular-nums text-ink">
                    {m.totalKg.toFixed(1)} kg
                  </td>
                  <td className="py-3 font-mono font-bold text-ok">{m.purityAvg}%</td>
                  <td className="py-3 font-mono text-micro text-muted">
                    {t('gov.sirkular.yieldCell', {
                      larvae: m.larvaeYieldKg,
                      compost: m.compostYieldKg,
                    })}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
