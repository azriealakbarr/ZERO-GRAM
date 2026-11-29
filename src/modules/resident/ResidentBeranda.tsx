import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { TidesendTerminal } from '@/components/TidesendTerminal';
import { formatGram, formatKg, KCAL_PER_GRAM, translateBinLocation } from '@/lib/format';
import { BASE_PRIOR_MONTH_GRAMS, useZeroGram } from '@/store/zerogram-store';

export function ResidentBeranda() {
  const { t } = useTranslation();
  const { bins, deposits, freeTierGrams, addDeposit } = useZeroGram();
  const [selectedBinId, setSelectedBinId] = useState('SB-RT04');
  const [grams, setGrams] = useState(420);
  const [checks, setChecks] = useState({
    drained: true,
    rinsed: true,
    noPlastic: true,
  });

  const presets = [
    { id: '250', label: t('resident.beranda.presetRice'), grams: 250 },
    { id: '420', label: t('resident.beranda.presetVeg'), grams: 420 },
    { id: '680', label: t('resident.beranda.presetSide'), grams: 680 },
  ];

  const activeBin = bins.find((b) => b.id === selectedBinId) ?? bins[3];
  const monthlyUsedGrams =
    BASE_PRIOR_MONTH_GRAMS + deposits.reduce((acc, d) => acc + d.grams, 0);
  const remainingQuotaGrams = Math.max(0, freeTierGrams - monthlyUsedGrams);
  const allChecked = checks.drained && checks.rinsed && checks.noPlastic;

  const activePresetIdx = presets.findIndex((p) => p.grams === grams);
  const kcalValue = Math.round(grams * KCAL_PER_GRAM);
  const sliderRatio = (grams - 50) / (2000 - 50);
  const sliderHex =
    sliderRatio < 0.3 ? '#30d158' : sliderRatio < 0.6 ? '#0a84ff' : '#ff9f0a';

  return (
    <div className="space-y-4">
      <div className="flex items-end justify-between gap-2 px-1">
        <div>
          <p className="font-mono text-[11px] font-semibold text-[#0a84ff] uppercase">
            {t('resident.beranda.eyebrow')}
          </p>
          <h1 className="text-[28px] font-bold leading-tight tracking-tight text-ink">
            {t('resident.beranda.title')}
          </h1>
        </div>

        <label htmlFor="swift-bin-picker" className="sr-only">
          {t('resident.beranda.selectBinAria')}
        </label>
        <select
          id="swift-bin-picker"
          name="binId"
          value={selectedBinId}
          onChange={(e) => setSelectedBinId(e.target.value)}
          className="h-9 rounded-pill border border-[var(--ios-separator)] bg-ios-card px-3 py-0 text-micro font-semibold leading-normal text-ink shadow-xs"
        >
          {bins.map((b) => (
            <option key={b.id} value={b.id}>
              {b.id} · {b.rt}
            </option>
          ))}
        </select>
      </div>

      <div
        role="group"
        aria-label={t('resident.beranda.presetAria')}
        className="relative grid grid-cols-3 rounded-xl bg-ios-elevated p-1"
      >
        {activePresetIdx >= 0 && (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute top-1 bottom-1 rounded-[9px] bg-ios-card shadow-sm transition-transform duration-250 ease-[cubic-bezier(0.22,1,0.36,1)]"
            style={{
              width: 'calc((100% - 0.5rem) / 3)',
              left: '0.25rem',
              transform: `translate3d(${activePresetIdx * 100}%, 0, 0)`,
            }}
          />
        )}
        {presets.map((p) => (
          <button
            key={p.id}
            type="button"
            onClick={() => setGrams(p.grams)}
            className={`relative z-10 min-h-9 rounded-[9px] text-micro font-semibold transition-colors ${
              grams === p.grams ? 'text-ink' : 'text-muted'
            }`}
          >
            {p.label}
          </button>
        ))}
      </div>

      <TidesendTerminal
        compact
        binId={activeBin.id}
        rtLabel={`${activeBin.rt} · ${translateBinLocation(t, activeBin.id, activeBin.location)}`}
        householdToken="#ZG-4821-9F3A"
        grams={grams}
        drainedConfirmed={allChecked}
        onDepositComplete={() => {
          const rec = addDeposit({
            binId: activeBin.id,
            grams,
            drainedConfirmed: allChecked,
            householdToken: '#ZG-4821-9F3A',
          });
          return { cashbackIdr: rec.cashbackIdr, timestamp: rec.timestamp };
        }}
      />

      <section className="rounded-[22px] border border-[var(--ios-separator)] bg-ios-card p-4 shadow-ios">
        <div className="flex items-center justify-between">
          <label htmlFor="resident-caloric-slider" className="text-caption font-semibold text-ink">
            {t('resident.beranda.sliderLabel')}
          </label>
          <span
            className="font-rounded text-body font-bold tabular-nums"
            style={{ color: sliderHex }}
          >
            {formatGram(grams)} · {kcalValue} {t('common.kcal')}
          </span>
        </div>

        <div className="relative mt-3 flex h-7 items-center">
          <div
            aria-hidden="true"
            className="h-2.5 w-full rounded-pill"
            style={{
              background:
                'linear-gradient(90deg, #30d158 0%, #0a84ff 45%, #ff9f0a 78%, #ff375f 100%)',
            }}
          />
          <input
            id="resident-caloric-slider"
            name="grams"
            type="range"
            min={50}
            max={2000}
            step={10}
            value={grams}
            onChange={(e) => setGrams(Number(e.target.value))}
            className="absolute inset-0 h-full w-full opacity-0"
          />
          <div
            aria-hidden="true"
            style={{
              left: `calc(${sliderRatio * 100}% - 12px)`,
              borderColor: sliderHex,
            }}
            className="pointer-events-none absolute size-6 rounded-pill border-[3px] bg-white shadow-md transition-[left,border-color] duration-75"
          />
        </div>

        <div className="mt-2 flex items-center justify-between text-micro text-muted">
          <span>{t('resident.beranda.remainingQuota')}</span>
          <strong className="font-mono text-[#30d158]">{formatKg(remainingQuotaGrams)}</strong>
        </div>
      </section>

      <section aria-labelledby="ios-drain-heading">
        <h2
          id="ios-drain-heading"
          className="mb-1.5 px-3 text-[12px] font-semibold tracking-wide text-muted uppercase"
        >
          {t('resident.beranda.prepHeading')}
        </h2>
        <div className="divide-y divide-[var(--ios-separator)] overflow-hidden rounded-[22px] border border-[var(--ios-separator)] bg-ios-card shadow-ios">
          {(
            [
              [
                'drained',
                t('resident.beranda.checkDrainedTitle'),
                t('resident.beranda.checkDrainedSub'),
              ],
              [
                'rinsed',
                t('resident.beranda.checkRinsedTitle'),
                t('resident.beranda.checkRinsedSub'),
              ],
              [
                'noPlastic',
                t('resident.beranda.checkNoPlasticTitle'),
                t('resident.beranda.checkNoPlasticSub'),
              ],
            ] as const
          ).map(([key, title, subtitle]) => {
            const on = checks[key];
            return (
              <div
                key={key}
                className="flex items-center justify-between gap-3 px-4 py-3"
              >
                <div>
                  <p className="text-caption font-semibold text-ink">{title}</p>
                  <p className="text-micro text-muted">{subtitle}</p>
                </div>
                <button
                  type="button"
                  role="switch"
                  aria-checked={on}
                  aria-label={title}
                  onClick={() => setChecks((prev) => ({ ...prev, [key]: !prev[key] }))}
                  className={`relative inline-flex h-[30px] w-[50px] shrink-0 items-center rounded-pill p-0.5 transition-colors duration-200 ${
                    on ? 'bg-[#30d158]' : 'bg-ios-elevated'
                  }`}
                >
                  <span
                    className={`size-[26px] rounded-pill bg-white shadow-sm transition-transform duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] ${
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
