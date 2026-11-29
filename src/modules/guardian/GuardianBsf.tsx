import { useState, type FormEvent } from 'react';
import { useTranslation } from 'react-i18next';
import { PixelFxCanvas } from '@/components/PixelFxCanvas';
import { formatDateTime, translateFacility } from '@/lib/format';
import { useZeroGram } from '@/store/zerogram-store';

const FACILITY_RAW = [
  'Unit Biokonversi BSF Kelurahan Tebet Timur',
  'Rumah Kompos Sirkular RW 07',
  'Sentra Maggot Koperasi Berdaya Selatan',
];

export function GuardianBsf() {
  const { t } = useTranslation();
  const { bins, manifests, syncOfflineBins, createBsfManifest } = useZeroGram();
  const [syncing, setSyncing] = useState(false);
  const [syncedCount, setSyncedCount] = useState<number | null>(null);

  const [facility, setFacility] = useState(FACILITY_RAW[0]);
  const [handoverKg, setHandoverKg] = useState('145.0');
  const [handoverPurity, setHandoverPurity] = useState('92.0');
  const [issuedManifest, setIssuedManifest] = useState<{
    id: string;
    yield: number;
  } | null>(null);

  const bufferedTotal = bins.reduce((sum, b) => sum + b.offlineBufferCount, 0);

  function handleHotspotSync() {
    setSyncing(true);
    setSyncedCount(null);
    window.setTimeout(() => {
      const count = syncOfflineBins();
      setSyncing(false);
      setSyncedCount(count);
    }, 650);
  }

  function handleCreateManifest(e: FormEvent) {
    e.preventDefault();
    const kg = Number(handoverKg);
    const pur = Number(handoverPurity);
    if (!Number.isFinite(kg) || kg <= 0) return;
    const m = createBsfManifest(facility, kg, pur);
    setIssuedManifest({ id: m.id, yield: m.larvaeYieldKg });
  }

  return (
    <div className="space-y-4">
      <div className="px-1">
        <p className="font-mono text-[11px] font-semibold text-[#64d2ff] uppercase">
          {t('guardian.bsf.eyebrow')}
        </p>
        <h1 className="text-[28px] font-bold leading-tight tracking-tight text-ink">
          {t('guardian.bsf.title')}
        </h1>
      </div>

      <section className="relative overflow-hidden rounded-[24px] bg-canvas-dark p-5 text-white shadow-xl">
        <div className="flex items-center justify-between gap-3">
          <div>
            <p className="font-mono text-[10px] text-[#64d2ff]">{t('guardian.bsf.ringBuffer')}</p>
            <h2 className="mt-1 text-card-title font-extrabold">
              {bufferedTotal > 0
                ? t('guardian.bsf.offlineDetected', { count: bufferedTotal })
                : t('guardian.bsf.allSynced')}
            </h2>
            <p className="mt-1 text-micro text-white/65">{t('guardian.bsf.hotspotDesc')}</p>
          </div>

          <div className="relative flex size-16 shrink-0 items-center justify-center rounded-pill border border-[#64d2ff]/30">
            <div className="size-10 rounded-pill border border-[#64d2ff]/45" />
            <div
              className="zg-radar-sweep absolute inset-0 rounded-pill"
              style={{
                background:
                  'conic-gradient(from 0deg, transparent 0deg, rgba(100,210,255,0.42) 55deg, transparent 60deg)',
              }}
            />
            <span className="size-2.5 rounded-pill bg-[#64d2ff]" />
          </div>
        </div>

        {syncedCount !== null && (
          <p role="status" aria-live="polite" className="mt-3 text-micro font-semibold text-[#30d158]">
            {t('guardian.bsf.syncSuccess', { count: syncedCount })}
          </p>
        )}

        <button
          type="button"
          disabled={syncing || bufferedTotal === 0}
          onClick={handleHotspotSync}
          className="zg-btn-spring mt-4 min-h-tap w-full rounded-xl bg-[#0a84ff] text-caption font-bold text-white disabled:opacity-40"
        >
          {syncing
            ? t('guardian.bsf.syncingBtn')
            : bufferedTotal > 0
              ? t('guardian.bsf.syncNowBtn', { count: bufferedTotal })
              : t('guardian.bsf.noOfflineQueue')}
        </button>
      </section>

      <form
        onSubmit={handleCreateManifest}
        className="space-y-3 rounded-[22px] border border-[var(--ios-separator)] bg-ios-card p-4 shadow-ios"
      >
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-caption font-bold text-ink">{t('guardian.bsf.handoverTitle')}</h2>
            <p className="text-micro text-muted">{t('guardian.bsf.handoverSub')}</p>
          </div>
          <PixelFxCanvas preset="bloom" className="size-12" />
        </div>

        <div>
          <label htmlFor="swift-bsf-fac" className="sr-only">
            {t('guardian.bsf.selectFacilityAria')}
          </label>
          <select
            id="swift-bsf-fac"
            name="facility"
            value={facility}
            onChange={(e) => setFacility(e.target.value)}
            className="min-h-tap w-full rounded-xl border border-[var(--ios-separator)] bg-ios-bg px-3 text-caption font-semibold text-ink"
          >
            {FACILITY_RAW.map((f) => (
              <option key={f} value={f}>
                {translateFacility(t, f)}
              </option>
            ))}
          </select>
        </div>

        <div className="grid grid-cols-2 gap-2.5">
          <div>
            <label htmlFor="swift-bsf-kg" className="block text-[11px] font-semibold text-muted">
              {t('guardian.bsf.netWeightLabel')}
            </label>
            <input
              id="swift-bsf-kg"
              name="handoverKg"
              type="number"
              step="0.5"
              min="5"
              value={handoverKg}
              onChange={(e) => setHandoverKg(e.target.value)}
              className="mt-1 min-h-10 w-full rounded-xl border border-[var(--ios-separator)] bg-ios-bg px-3 font-rounded text-body font-bold tabular-nums text-ink"
            />
          </div>
          <div>
            <label htmlFor="swift-bsf-pur" className="block text-[11px] font-semibold text-muted">
              {t('guardian.bsf.purityLabel')}
            </label>
            <input
              id="swift-bsf-pur"
              name="handoverPurity"
              type="number"
              step="0.1"
              min="85"
              max="100"
              value={handoverPurity}
              onChange={(e) => setHandoverPurity(e.target.value)}
              className="mt-1 min-h-10 w-full rounded-xl border border-[var(--ios-separator)] bg-ios-bg px-3 font-rounded text-body font-bold tabular-nums text-ink"
            />
          </div>
        </div>

        {issuedManifest && (
          <p role="status" aria-live="polite" className="text-micro font-semibold text-ok">
            {t('guardian.bsf.manifestIssued', issuedManifest)}
          </p>
        )}

        <button
          type="submit"
          className="zg-btn-spring min-h-tap w-full rounded-xl bg-[#30d158] text-caption font-extrabold text-black"
        >
          {t('guardian.bsf.issueManifestBtn')}
        </button>
      </form>

      <section className="divide-y divide-[var(--ios-separator)] overflow-hidden rounded-[22px] border border-[var(--ios-separator)] bg-ios-card shadow-ios">
        {manifests.map((m) => (
          <div key={m.id} className="px-4 py-3">
            <div className="flex items-center justify-between">
              <span className="font-mono text-caption font-bold text-ink" translate="no">
                {m.id} · {m.totalKg} kg
              </span>
              <span className="text-micro text-muted">{formatDateTime(m.timestamp)}</span>
            </div>
            <p className="text-micro text-muted">{translateFacility(t, m.facility)}</p>
            <p className="mt-0.5 font-mono text-[11px] font-semibold text-ok">
              {t('guardian.bsf.yieldSummary', {
                larvae: m.larvaeYieldKg,
                compost: m.compostYieldKg,
              })}
            </p>
          </div>
        ))}
      </section>
    </div>
  );
}
