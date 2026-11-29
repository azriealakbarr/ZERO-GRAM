import { useState, type FormEvent } from 'react';
import { useTranslation } from 'react-i18next';
import { DownloadIcon } from '@/components/Icons';
import { PixelFxCanvas } from '@/components/PixelFxCanvas';
import { ZeroGramMark } from '@/components/ZeroGramLogo';
import { formatIdr, formatPowerVa } from '@/lib/format';
import { useZeroGram } from '@/store/zerogram-store';

const WALLETS = ['GoPay', 'OVO', 'DANA', 'ShopeePay', 'Bank QRIS'];

export function ResidentInsentif() {
  const { t, i18n } = useTranslation();
  const { cashbackBalanceIdr, withdrawCashback, waivers } = useZeroGram();
  const [selectedWallet, setSelectedWallet] = useState(WALLETS[0]);
  const [withdrawAmount, setWithdrawAmount] = useState('10000');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorKey, setErrorKey] = useState<string | null>(null);
  const [receiptInfo, setReceiptInfo] = useState<{ amount: number; wallet: string } | null>(null);

  const myWaiver = waivers[0];

  function handleWithdraw(e: FormEvent) {
    e.preventDefault();
    setErrorKey(null);
    setReceiptInfo(null);
    const numeric = Number(withdrawAmount);
    if (!Number.isFinite(numeric) || numeric < 5000) {
      setErrorKey('resident.insentif.errMinAmount');
      return;
    }
    if (numeric > cashbackBalanceIdr) {
      setErrorKey('resident.insentif.errInsufficient');
      return;
    }

    setIsSubmitting(true);
    window.setTimeout(() => {
      withdrawCashback(selectedWallet, numeric);
      setIsSubmitting(false);
      setReceiptInfo({ amount: numeric, wallet: selectedWallet });
    }, 500);
  }

  function handleDownloadCertificate() {
    const langCode = (i18n.resolvedLanguage || i18n.language || 'en').slice(0, 2);
    const certHtml = `<!doctype html><html lang="${langCode}"><head><meta charset="utf-8"><title>${t('resident.insentif.certDocTitle')}</title></head><body style="font-family:-apple-system,Inter,sans-serif;padding:40px"><h1>${t('resident.insentif.certHeading')}</h1><p>${t('resident.insentif.certToken')}: <strong>${myWaiver.householdToken}</strong></p><p>${t('resident.insentif.certPurity')}: <strong>${myWaiver.purityAvg}%</strong> · ${t('resident.insentif.certStatus')}: <strong>ELIGIBLE = TRUE</strong></p></body></html>`;
    const blob = new Blob([certHtml], { type: 'text/html' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'zerogram-waiver-perda-zg4821.html';
    a.click();
    URL.revokeObjectURL(url);
  }

  return (
    <div className="space-y-4">
      <div className="px-1">
        <p className="font-mono text-[11px] font-semibold text-[#ff9f0a] uppercase">
          {t('resident.insentif.eyebrow')}
        </p>
        <h1 className="text-[28px] font-bold leading-tight tracking-tight text-ink">
          {t('resident.insentif.title')}
        </h1>
      </div>

      <section
        className="relative overflow-hidden rounded-[24px] p-5 text-white shadow-xl"
        style={{
          background: 'linear-gradient(135deg, #090d16 0%, #131c38 50%, #0d4a48 100%)',
        }}
      >
        <div className="flex items-start justify-between">
          <div className="flex items-center gap-2">
            <ZeroGramMark className="size-6 text-[#14f1d0]" accentColor="#fde047" />
            <span
              translate="no"
              className="font-mono text-micro font-bold tracking-wider text-white/80"
            >
              {t('resident.insentif.passBadge')}
            </span>
          </div>
          <PixelFxCanvas preset="coin-spin" className="size-11 -mt-1" />
        </div>

        <p className="mt-3 text-micro text-white/65">{t('resident.insentif.activeBalance')}</p>
        <p className="font-rounded text-[34px] font-extrabold tabular-nums leading-tight text-white">
          {formatIdr(cashbackBalanceIdr)}
        </p>
        <div className="mt-4 flex items-center justify-between border-t border-white/15 pt-3 font-mono text-[11px] text-white/75">
          <span translate="no">#ZG-4821-9F3A</span>
          <span>{t('resident.insentif.vaultLabel')}</span>
        </div>
      </section>

      <form
        onSubmit={handleWithdraw}
        noValidate
        className="space-y-3 rounded-[22px] border border-[var(--ios-separator)] bg-ios-card p-4 shadow-ios"
      >
        <p className="text-caption font-bold text-ink">{t('resident.insentif.instantWithdraw')}</p>
        <div
          className="flex flex-wrap gap-1.5"
          role="group"
          aria-label={t('resident.insentif.walletGroupAria')}
        >
          {WALLETS.map((w) => (
            <button
              key={w}
              type="button"
              onClick={() => setSelectedWallet(w)}
              translate="no"
              className={`zg-btn-spring min-h-8 rounded-pill px-3 text-micro font-semibold ${
                selectedWallet === w ? 'bg-[#0a84ff] text-white' : 'bg-ios-elevated text-ink'
              }`}
            >
              {w}
            </button>
          ))}
        </div>

        <div>
          <label htmlFor="ios-withdraw-input" className="sr-only">
            {t('resident.insentif.amountAria')}
          </label>
          <input
            id="ios-withdraw-input"
            name="withdrawAmount"
            type="number"
            inputMode="numeric"
            min={5000}
            step={1000}
            autoComplete="off"
            value={withdrawAmount}
            onChange={(e) => setWithdrawAmount(e.target.value)}
            className="min-h-tap w-full rounded-xl border border-[var(--ios-separator)] bg-ios-bg px-3.5 font-rounded text-body font-bold tabular-nums text-ink"
          />
        </div>

        {errorKey && (
          <p
            role="alert"
            className="rounded-xl bg-danger-bg px-3 py-2 text-micro font-semibold text-danger"
          >
            {t(errorKey)}
          </p>
        )}
        {receiptInfo && (
          <p
            role="status"
            aria-live="polite"
            className="rounded-xl bg-ok-bg px-3 py-2 text-micro font-semibold text-ok"
          >
            {t('resident.insentif.receiptSent', {
              amount: formatIdr(receiptInfo.amount),
              wallet: receiptInfo.wallet,
            })}
          </p>
        )}

        <button
          type="submit"
          disabled={isSubmitting || cashbackBalanceIdr < 5000}
          className="zg-btn-spring min-h-tap w-full rounded-xl bg-[#0a84ff] text-caption font-bold text-white disabled:opacity-40"
        >
          {isSubmitting
            ? t('resident.insentif.processingQris')
            : t('resident.insentif.sendToWallet', { wallet: selectedWallet })}
        </button>
      </form>

      <section
        aria-labelledby="perda-pass-title"
        className="relative overflow-hidden rounded-[24px] p-5 text-white shadow-xl"
        style={{
          background: myWaiver.eligible
            ? 'linear-gradient(135deg, #0a0cff 0%, #1d4ed8 60%, #0e7490 100%)'
            : 'linear-gradient(135deg, #1e293b 0%, #334155 60%, #475569 100%)',
        }}
      >
        <div className="flex items-center justify-between">
          <span className="rounded-pill bg-white/18 px-2.5 py-0.5 font-mono text-[10px] font-bold">
            {t('resident.insentif.perdaBadge')}
          </span>
          <span
            className={`rounded-pill px-2.5 py-0.5 font-mono text-[10px] font-black ${
              myWaiver.eligible ? 'bg-[#30d158] text-black' : 'bg-[#ff9f0a] text-black'
            }`}
          >
            {myWaiver.eligible
              ? t('resident.insentif.zeroTariff')
              : t('resident.insentif.quotaWatchBadge')}
          </span>
        </div>

        <h2 id="perda-pass-title" className="mt-3 text-card-title font-extrabold">
          {t('resident.insentif.perdaTitle')}
        </h2>
        <p className="mt-1 text-micro text-white/80">
          {t('resident.insentif.perdaMeta', {
            power: formatPowerVa(myWaiver.powerTierVa),
            purity: myWaiver.purityAvg.toFixed(1),
            status: !myWaiver.eligible
              ? t('resident.insentif.belowThresholdStatus')
              : myWaiver.approved
                ? t('resident.insentif.approvedDlh')
                : t('resident.insentif.verifiedSystem'),
          })}
        </p>

        <button
          type="button"
          disabled={!myWaiver.eligible}
          onClick={handleDownloadCertificate}
          className="zg-btn-spring mt-4 inline-flex min-h-10 w-full items-center justify-center gap-2 rounded-xl bg-white text-caption font-bold text-[#0a0cff] disabled:opacity-45"
        >
          <DownloadIcon className="size-4" />
          <span>{t('resident.insentif.saveCertificate')}</span>
        </button>
      </section>
    </div>
  );
}
