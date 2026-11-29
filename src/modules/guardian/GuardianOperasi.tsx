import { useState, type FormEvent } from 'react';
import { useTranslation } from 'react-i18next';
import { QrIcon } from '@/components/Icons';
import { formatGram, translateProxyLabel } from '@/lib/format';
import { useZeroGram } from '@/store/zerogram-store';

export function GuardianOperasi() {
  const { t } = useTranslation();
  const { bins, proxies, addDeposit, dispatchBinPickup } = useZeroGram();
  const [selectedProxy, setSelectedProxy] = useState(proxies[1]?.code ?? proxies[0]?.code ?? '');
  const [proxyBinId, setProxyBinId] = useState('SB-RT04');
  const [proxyGrams, setProxyGrams] = useState('480');
  const [recordedInfo, setRecordedInfo] = useState<{
    code: string;
    grams: number;
    id: string;
  } | null>(null);
  const [hasError, setHasError] = useState(false);

  function handleAssistedDeposit(e: FormEvent) {
    e.preventDefault();
    setHasError(false);
    setRecordedInfo(null);
    const g = Number(proxyGrams);
    if (!Number.isFinite(g) || g < 20 || g > 15000) {
      setHasError(true);
      return;
    }
    const rec = addDeposit({
      binId: proxyBinId,
      grams: g,
      drainedConfirmed: true,
      householdToken: '#ZG-4821-9F3A',
      viaProxyCode: selectedProxy,
    });
    setRecordedInfo({ code: selectedProxy, grams: rec.grams, id: rec.id });
  }

  return (
    <div className="space-y-4">
      <div className="px-1">
        <p className="font-mono text-[11px] font-semibold text-[#30d158] uppercase">
          {t('guardian.operasi.eyebrow')}
        </p>
        <h1 className="text-[28px] font-bold leading-tight tracking-tight text-ink">
          {t('guardian.operasi.title')}
        </h1>
      </div>

      <section
        className="relative overflow-hidden rounded-[24px] p-5 text-white shadow-xl"
        style={{
          background: 'linear-gradient(140deg, #071318 0%, #0d2a32 55%, #064e3b 100%)',
        }}
      >
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <span className="flex size-10 items-center justify-center rounded-2xl bg-[#30d158]/20 text-[#30d158]">
              <QrIcon className="size-5" />
            </span>
            <div>
              <h2 className="text-body font-extrabold">{t('guardian.operasi.nfcTitle')}</h2>
              <p className="text-micro text-white/65">{t('guardian.operasi.nfcSub')}</p>
            </div>
          </div>
          <span className="rounded-pill bg-white/12 px-2.5 py-0.5 font-mono text-[10px] font-bold text-[#64d2ff]">
            {t('guardian.operasi.nfcReady')}
          </span>
        </div>

        <form onSubmit={handleAssistedDeposit} className="mt-4 space-y-2.5" noValidate>
          <div className="grid grid-cols-2 gap-2">
            <div>
              <label htmlFor="swift-g-proxy" className="sr-only">
                {t('guardian.operasi.selectProxyAria')}
              </label>
              <select
                id="swift-g-proxy"
                name="proxyCode"
                value={selectedProxy}
                onChange={(e) => setSelectedProxy(e.target.value)}
                className="min-h-10 w-full rounded-xl border border-white/15 bg-black/40 px-2.5 text-micro font-semibold text-white"
              >
                {proxies.map((p) => (
                  <option key={p.code} value={p.code} className="bg-[#1c1c1e] text-white">
                    {p.code} · {translateProxyLabel(t, p.code, p.label)}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="swift-g-bin" className="sr-only">
                {t('guardian.operasi.selectBinAria')}
              </label>
              <select
                id="swift-g-bin"
                name="binId"
                value={proxyBinId}
                onChange={(e) => setProxyBinId(e.target.value)}
                className="min-h-10 w-full rounded-xl border border-white/15 bg-black/40 px-2.5 text-micro font-semibold text-white"
              >
                {bins.map((b) => (
                  <option key={b.id} value={b.id} className="bg-[#1c1c1e] text-white">
                    {b.id} ({b.rt})
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="flex gap-2">
            <label htmlFor="swift-g-grams" className="sr-only">
              {t('guardian.operasi.gramsAria')}
            </label>
            <input
              id="swift-g-grams"
              name="grams"
              type="number"
              inputMode="numeric"
              min={20}
              max={15000}
              autoComplete="off"
              value={proxyGrams}
              onChange={(e) => setProxyGrams(e.target.value)}
              className="min-h-tap w-28 rounded-xl border border-white/15 bg-black/45 px-3 font-rounded text-body font-bold tabular-nums text-white"
            />
            <button
              type="submit"
              className="zg-btn-spring min-h-tap flex-1 rounded-xl bg-[#30d158] px-4 text-caption font-extrabold text-black"
            >
              {t('guardian.operasi.recordProxyBtn')}
            </button>
          </div>

          {hasError && (
            <p role="alert" className="text-micro font-semibold text-[#ff9f0a]">
              {t('guardian.operasi.errInvalidGrams')}
            </p>
          )}
          {recordedInfo && (
            <p role="status" aria-live="polite" className="text-micro font-semibold text-[#30d158]">
              {t('guardian.operasi.statusRecorded', {
                code: recordedInfo.code,
                weight: formatGram(recordedInfo.grams),
                id: recordedInfo.id,
              })}
            </p>
          )}
        </form>
      </section>

      <section aria-labelledby="swift-cluster-heading">
        <div className="mb-1.5 flex items-center justify-between px-2">
          <h2
            id="swift-cluster-heading"
            className="text-[12px] font-semibold tracking-wide text-muted uppercase"
          >
            {t('guardian.operasi.clusterHeading')}
          </h2>
          <span className="font-mono text-[11px] text-muted">{t('guardian.operasi.slaBadge')}</span>
        </div>

        <div className="divide-y divide-[var(--ios-separator)] overflow-hidden rounded-[22px] border border-[var(--ios-separator)] bg-ios-card shadow-ios">
          {bins.map((bin) => {
            const pct = Math.round((bin.currentKg / bin.capacityKg) * 100);
            const urgent = pct >= 80;
            const c = 2 * Math.PI * 18;
            const dashOffset = c * (1 - Math.min(100, pct) / 100);
            const strokeColor = !bin.online ? '#64d2ff' : urgent ? '#ff9f0a' : '#30d158';

            return (
              <div key={bin.id} className="flex items-center justify-between gap-3 px-4 py-3.5">
                <div className="flex min-w-0 items-center gap-3">
                  <svg viewBox="0 0 44 44" aria-hidden="true" className="size-11 shrink-0 -rotate-90">
                    <circle
                      cx="22"
                      cy="22"
                      r="18"
                      fill="none"
                      stroke="var(--ios-separator)"
                      strokeWidth="4.5"
                    />
                    <circle
                      cx="22"
                      cy="22"
                      r="18"
                      fill="none"
                      stroke={strokeColor}
                      strokeWidth="4.5"
                      strokeLinecap="round"
                      strokeDasharray={c}
                      strokeDashoffset={dashOffset}
                    />
                  </svg>

                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5">
                      <span className="font-mono text-caption font-bold text-ink" translate="no">
                        {bin.id}
                      </span>
                      <span className="truncate text-micro text-muted">· {bin.rt}</span>
                    </div>
                    <p className="truncate text-micro text-muted">
                      {bin.currentKg.toFixed(1)}/{bin.capacityKg} kg ({pct}%) · {bin.batteryVolts}V
                    </p>
                    {!bin.online && (
                      <span className="inline-block font-mono text-[10px] font-bold text-[#0a84ff]">
                        {t('guardian.operasi.bufferLogs', { count: bin.offlineBufferCount })}
                      </span>
                    )}
                  </div>
                </div>

                {bin.currentKg > 8 ? (
                  <button
                    type="button"
                    onClick={() => dispatchBinPickup(bin.id)}
                    className={`zg-btn-spring min-h-9 shrink-0 rounded-pill px-3.5 text-micro font-bold ${
                      urgent ? 'bg-[#ff9f0a] text-black' : 'bg-ios-elevated text-ink'
                    }`}
                  >
                    {urgent ? t('guardian.operasi.pickupUrgent') : t('guardian.operasi.pickupNormal')}
                  </button>
                ) : (
                  <span className="font-mono text-micro font-bold text-[#30d158]">
                    {t('guardian.operasi.clean')}
                  </span>
                )}
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
