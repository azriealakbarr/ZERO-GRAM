import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { PixelFxCanvas } from '@/components/PixelFxCanvas';
import { formatIdr } from '@/lib/format';
import { useZeroGram } from '@/store/zerogram-store';

export function GuardianKoperasi() {
  const { t } = useTranslation();
  const { manifests } = useZeroGram();
  const [ppe, setPpe] = useState({
    gloves: true,
    boots: true,
    mask: true,
    vest: true,
  });

  const totalDeliveredKg = manifests.reduce((acc, m) => acc + m.totalKg, 0);
  const baseStipend = 3400000;
  const bsfShare = Math.round(totalDeliveredKg * 2850);
  const purityBonus = 450000;
  const tippingReallocation = 520000;
  const totalTakeHome = baseStipend + bsfShare + purityBonus + tippingReallocation;

  return (
    <div className="space-y-4">
      <div className="px-1">
        <p className="font-mono text-[11px] font-semibold text-[#30d158] uppercase">
          {t('guardian.koperasi.eyebrow')}
        </p>
        <h1 className="text-[28px] font-bold leading-tight tracking-tight text-ink">
          {t('guardian.koperasi.title')}
        </h1>
      </div>

      <section
        className="relative overflow-hidden rounded-[24px] p-5 text-white shadow-xl"
        style={{
          background: 'linear-gradient(135deg, #0b132b 0%, #1c2541 55%, #0f766e 100%)',
        }}
      >
        <div className="flex items-start justify-between">
          <div>
            <p className="font-mono text-[10px] text-[#64d2ff]">
              {t('guardian.koperasi.stewardId')}
            </p>
            <h2 className="mt-0.5 text-body font-bold">Rahmat Hidayat</h2>
          </div>
          <PixelFxCanvas preset="coin-spin" className="size-10" />
        </div>

        <p className="mt-3 text-micro text-white/65">{t('guardian.koperasi.estimatedPay')}</p>
        <p className="font-rounded text-[32px] font-extrabold tabular-nums leading-tight text-[#30d158]">
          {formatIdr(totalTakeHome)}
        </p>

        <div className="mt-4 flex items-center justify-between border-t border-white/15 pt-3 font-mono text-[10px] text-white/80">
          <span translate="no">BPJS TK: 2609-8841-0092</span>
          <span className="rounded-pill bg-[#30d158] px-2 py-0.5 font-bold text-black">
            {t('guardian.koperasi.bpjsActive')}
          </span>
        </div>
      </section>

      <section className="divide-y divide-[var(--ios-separator)] overflow-hidden rounded-[22px] border border-[var(--ios-separator)] bg-ios-card shadow-ios">
        {[
          [t('guardian.koperasi.baseSalary'), formatIdr(baseStipend), 'text-ink'],
          [
            t('guardian.koperasi.bsfShare', { kg: totalDeliveredKg.toFixed(1) }),
            `+${formatIdr(bsfShare)}`,
            'text-ok',
          ],
          [t('guardian.koperasi.purityBonus'), `+${formatIdr(purityBonus)}`, 'text-ok'],
          [t('guardian.koperasi.tippingAlloc'), `+${formatIdr(tippingReallocation)}`, 'text-[#0a84ff]'],
        ].map(([label, val, color]) => (
          <div key={label} className="flex items-center justify-between px-4 py-3 text-caption">
            <span className="text-muted">{label}</span>
            <strong className={`font-rounded tabular-nums ${color}`}>{val}</strong>
          </div>
        ))}
      </section>

      <section aria-labelledby="swift-ppe-heading">
        <h2
          id="swift-ppe-heading"
          className="mb-1.5 px-3 text-[12px] font-semibold tracking-wide text-muted uppercase"
        >
          {t('guardian.koperasi.ppeHeading')}
        </h2>
        <div className="divide-y divide-[var(--ios-separator)] overflow-hidden rounded-[22px] border border-[var(--ios-separator)] bg-ios-card shadow-ios">
          {(
            [
              ['gloves', t('guardian.koperasi.ppeGloves')],
              ['boots', t('guardian.koperasi.ppeBoots')],
              ['mask', t('guardian.koperasi.ppeMask')],
              ['vest', t('guardian.koperasi.ppeVest')],
            ] as const
          ).map(([key, label]) => {
            const on = ppe[key];
            return (
              <div key={key} className="flex items-center justify-between px-4 py-3">
                <span className="text-caption font-medium text-ink">{label}</span>
                <button
                  type="button"
                  role="switch"
                  aria-checked={on}
                  aria-label={label}
                  onClick={() => setPpe((prev) => ({ ...prev, [key]: !prev[key] }))}
                  className={`relative inline-flex h-[30px] w-[50px] items-center rounded-pill p-0.5 transition-colors ${
                    on ? 'bg-[#30d158]' : 'bg-ios-elevated'
                  }`}
                >
                  <span
                    className={`size-[26px] rounded-pill bg-white shadow-sm transition-transform duration-200 ${
                      on ? 'translate-x-[20px]' : 'translate-x-0'
                    }`}
                  />
                </button>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
