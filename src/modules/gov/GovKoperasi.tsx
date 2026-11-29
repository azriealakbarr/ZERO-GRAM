import { useTranslation } from 'react-i18next';
import { formatIdr, formatPercent } from '@/lib/format';

const GUARDIANS = [
  { id: '#KPB-0418', name: 'Rahmat Hidayat', cluster: 'RT 01–05 / RW 07', purity: 91.4 },
  { id: '#KPB-0422', name: 'Slamet Riyadi', cluster: 'RT 06–10 / RW 07', purity: 89.8 },
  { id: '#KPB-0431', name: 'Nurmala Sari', cluster: 'RT 01–04 / RW 08', purity: 93.1 },
];

export function GovKoperasi() {
  const { t } = useTranslation();

  return (
    <div className="space-y-5">
      <div>
        <p className="font-mono text-micro font-bold text-brand uppercase">
          {t('gov.koperasi.eyebrow')}
        </p>
        <h1 className="mt-0.5 text-panel-title font-extrabold text-ink">
          {t('gov.koperasi.title')}
        </h1>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <section className="rounded-card border border-line bg-paper p-5">
          <span className="rounded-pill bg-mist px-2.5 py-0.5 font-mono text-[10px] font-bold text-brand">
            {t('gov.koperasi.v1Badge')}
          </span>
          <h2 className="mt-2 text-card-title font-bold text-ink">{t('gov.koperasi.v1Title')}</h2>
          <p className="mt-2 font-rounded text-[32px] font-extrabold tabular-nums text-brand">
            {formatIdr(14850000)}
          </p>
          <p className="mt-2 text-caption text-muted">{t('gov.koperasi.v1Desc')}</p>
        </section>

        <section className="rounded-card border border-line bg-paper p-5">
          <span className="rounded-pill bg-ok-bg px-2.5 py-0.5 font-mono text-[10px] font-bold text-ok">
            {t('gov.koperasi.v2Badge')}
          </span>
          <h2 className="mt-2 text-card-title font-bold text-ink">{t('gov.koperasi.v2Title')}</h2>
          <p className="mt-2 font-rounded text-[32px] font-extrabold tabular-nums text-ok">
            {formatIdr(46200000)}
          </p>
          <p className="mt-2 text-caption text-muted">{t('gov.koperasi.v2Desc')}</p>
        </section>
      </div>

      <section className="rounded-card border border-line bg-paper p-5">
        <h2 className="text-body font-bold text-ink">{t('gov.koperasi.tableTitle')}</h2>
        <div className="mt-4 overflow-x-auto">
          <table className="w-full min-w-[560px] text-left text-caption">
            <thead>
              <tr className="border-b border-line font-mono text-[11px] text-muted">
                <th className="pb-2.5">{t('gov.koperasi.colId')}</th>
                <th className="pb-2.5">{t('gov.koperasi.colName')}</th>
                <th className="pb-2.5">{t('gov.koperasi.colCluster')}</th>
                <th className="pb-2.5">{t('gov.koperasi.colPurity')}</th>
                <th className="pb-2.5">{t('gov.koperasi.colSocial')}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {GUARDIANS.map((g) => (
                <tr key={g.id}>
                  <td className="py-3 font-mono font-bold text-ink" translate="no">
                    {g.id}
                  </td>
                  <td className="py-3 font-semibold text-ink">{g.name}</td>
                  <td className="py-3 text-muted">{g.cluster}</td>
                  <td className="py-3 font-mono font-bold text-ok">{formatPercent(g.purity)}</td>
                  <td className="py-3">
                    <span className="rounded-pill bg-ok-bg px-2.5 py-0.5 font-mono text-[10px] font-bold text-ok">
                      {t('gov.koperasi.bpjsStatus')}
                    </span>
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
