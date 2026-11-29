import { useEffect, useState, type FormEvent } from 'react';
import { useTranslation } from 'react-i18next';
import {
  formatKg,
  sha256Token,
  translateProxyLabel,
  translateProxyRelation,
} from '@/lib/format';
import { useZeroGram } from '@/store/zerogram-store';

export function ResidentProfil() {
  const { t } = useTranslation();
  const {
    householdSize,
    setHouseholdSize,
    baselineGrams,
    freeTierGrams,
    proxies,
    addProxyCard,
    consentTelemetry,
    consentReminder,
    setConsent,
  } = useZeroGram();

  const [memberName, setMemberName] = useState('');
  const [relation, setRelation] = useState('Lansia / Orang Tua');
  const [hasError, setHasError] = useState(false);
  const [createdCard, setCreatedCard] = useState<{ code: string; label: string } | null>(null);

  const [rawSample, setRawSample] = useState('KK-317104-RT04-0029');
  const [hashToken, setHashToken] = useState('#ZG-4821-9F3A');

  useEffect(() => {
    let active = true;
    sha256Token(rawSample).then((res) => {
      if (active) setHashToken(res);
    });
    return () => {
      active = false;
    };
  }, [rawSample]);

  function handleCreateProxy(e: FormEvent) {
    e.preventDefault();
    setHasError(false);
    setCreatedCard(null);
    if (memberName.trim().length < 3) {
      setHasError(true);
      return;
    }
    const card = addProxyCard(memberName.trim(), relation);
    setMemberName('');
    setCreatedCard({ code: card.code, label: card.label });
  }

  return (
    <div className="space-y-4">
      <div className="px-1">
        <p className="font-mono text-[11px] font-semibold text-[#5e5ce6] uppercase">
          {t('resident.profil.eyebrow')}
        </p>
        <h1 className="text-[28px] font-bold leading-tight tracking-tight text-ink">
          {t('resident.profil.title')}
        </h1>
      </div>

      <section className="rounded-[22px] border border-[var(--ios-separator)] bg-ios-card p-4 shadow-ios">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-caption font-bold text-ink">
              {t('resident.profil.householdMembers')}
            </p>
            <p className="text-micro text-muted">
              {t('resident.profil.baselineAndFree', {
                baseline: formatKg(baselineGrams),
                free: formatKg(freeTierGrams),
              })}
            </p>
          </div>
          <div className="flex items-center gap-2 rounded-pill bg-ios-elevated p-1">
            <button
              type="button"
              aria-label={t('resident.profil.decreaseAria')}
              onClick={() => setHouseholdSize(Math.max(1, householdSize - 1))}
              className="flex size-8 items-center justify-center rounded-pill bg-ios-card font-bold text-ink shadow-xs"
            >
              −
            </button>
            <span className="w-8 text-center font-rounded text-body font-bold tabular-nums text-ink">
              {householdSize}
            </span>
            <button
              type="button"
              aria-label={t('resident.profil.increaseAria')}
              onClick={() => setHouseholdSize(Math.min(8, householdSize + 1))}
              className="flex size-8 items-center justify-center rounded-pill bg-ios-card font-bold text-ink shadow-xs"
            >
              +
            </button>
          </div>
        </div>
      </section>

      <section aria-labelledby="nfc-proxy-heading" className="space-y-2.5">
        <h2
          id="nfc-proxy-heading"
          className="px-3 text-[12px] font-semibold tracking-wide text-muted uppercase"
        >
          {t('resident.profil.proxyHeading')}
        </h2>

        <div className="space-y-2">
          {proxies.map((p) => (
            <div
              key={p.code}
              className="flex items-center justify-between rounded-[20px] bg-gradient-to-r from-[#1c1c1e] to-[#2c2c2e] px-4 py-3.5 text-white shadow-md"
            >
              <div>
                <p className="font-mono text-[10px] text-[#64d2ff]" translate="no">
                  NFC PROXY · {p.code}
                </p>
                <p className="mt-0.5 text-caption font-bold">
                  {translateProxyLabel(t, p.code, p.label)}
                </p>
                <p className="text-micro text-white/65">
                  {translateProxyRelation(t, p.relation)}
                </p>
              </div>
              <span className="rounded-pill bg-[#30d158]/20 px-2.5 py-1 font-mono text-[10px] font-bold text-[#30d158]">
                {t('resident.profil.readyTap')}
              </span>
            </div>
          ))}
        </div>

        <form
          onSubmit={handleCreateProxy}
          noValidate
          className="space-y-2.5 rounded-[22px] border border-[var(--ios-separator)] bg-ios-card p-4 shadow-ios"
        >
          <p className="text-caption font-bold text-ink">{t('resident.profil.addProxyTitle')}</p>
          <label htmlFor="swift-proxy-name" className="sr-only">
            {t('resident.profil.holderNameAria')}
          </label>
          <input
            id="swift-proxy-name"
            name="memberName"
            type="text"
            autoComplete="off"
            placeholder={t('resident.profil.holderPlaceholder')}
            value={memberName}
            onChange={(e) => setMemberName(e.target.value)}
            className="min-h-tap w-full rounded-xl border border-[var(--ios-separator)] bg-ios-bg px-3.5 text-caption text-ink"
          />
          <label htmlFor="swift-proxy-rel" className="sr-only">
            {t('resident.profil.relationAria')}
          </label>
          <select
            id="swift-proxy-rel"
            name="relation"
            value={relation}
            onChange={(e) => setRelation(e.target.value)}
            className="min-h-tap w-full rounded-xl border border-[var(--ios-separator)] bg-ios-bg px-3.5 text-caption text-ink"
          >
            <option value="Lansia / Orang Tua">{t('resident.profil.relElder')}</option>
            <option value="Asisten Rumah Tangga">{t('resident.profil.relHelper')}</option>
            <option value="Tanpa Smartphone">{t('resident.profil.relNoPhone')}</option>
          </select>

          {hasError && (
            <p role="alert" className="text-micro font-semibold text-danger">
              {t('resident.profil.errMinName')}
            </p>
          )}
          {createdCard && (
            <p role="status" aria-live="polite" className="text-micro font-semibold text-ok">
              {t('resident.profil.bannerCreated', createdCard)}
            </p>
          )}

          <button
            type="submit"
            className="zg-btn-spring min-h-tap w-full rounded-xl bg-[#0a84ff] text-caption font-bold text-white"
          >
            {t('resident.profil.issueProxyBtn')}
          </button>
        </form>
      </section>

      <section className="divide-y divide-[var(--ios-separator)] overflow-hidden rounded-[22px] border border-[var(--ios-separator)] bg-ios-card shadow-ios">
        <div className="p-4">
          <div className="flex flex-wrap items-center justify-between gap-1.5">
            <label
              htmlFor="swift-sha-input"
              className="font-mono text-[11px] font-bold text-[#0a84ff]"
            >
              {t('resident.profil.shaLabel')}
            </label>
            <span className="rounded-pill bg-[#0a84ff]/12 px-2 py-0.5 font-mono text-[10px] font-semibold text-[#0a84ff]">
              {t('resident.profil.hashDemoBadge')}
            </span>
          </div>
          <p className="mt-1 text-[11px] text-muted">{t('resident.profil.hashDemoHint')}</p>
          <input
            id="swift-sha-input"
            name="rawSample"
            type="text"
            spellCheck={false}
            autoComplete="off"
            value={rawSample}
            onChange={(e) => setRawSample(e.target.value)}
            className="mt-1.5 min-h-9 w-full rounded-lg border border-[var(--ios-separator)] bg-ios-bg px-3 font-mono text-micro text-ink"
          />
          <p className="mt-2 flex items-center justify-between text-micro">
            <span className="text-muted">{t('resident.profil.anonOutput')}</span>
            <strong className="font-mono text-[#30d158]" translate="no">
              {hashToken}
            </strong>
          </p>
        </div>

        {(
          [
            ['consentTelemetry', t('resident.profil.consentWaiver')],
            ['consentReminder', t('resident.profil.consentReminder')],
          ] as const
        ).map(([field, label]) => {
          const on = field === 'consentTelemetry' ? consentTelemetry : consentReminder;
          return (
            <div key={field} className="flex items-center justify-between px-4 py-3">
              <span className="text-caption font-medium text-ink">{label}</span>
              <button
                type="button"
                role="switch"
                aria-checked={on}
                aria-label={label}
                onClick={() => setConsent(field, !on)}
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
      </section>
    </div>
  );
}
