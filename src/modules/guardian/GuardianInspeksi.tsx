import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useZeroGram } from '@/store/zerogram-store';

export function GuardianInspeksi() {
  const { t } = useTranslation();
  const { bins, inspectBinBatch } = useZeroGram();
  const [binId, setBinId] = useState('SB-RT04');
  const [purityPct, setPurityPct] = useState(92);
  const [checks, setChecks] = useState({
    noPlastic: true,
    noHazardous: true,
    sumpDrained: true,
  });
  const [issueNote, setIssueNote] = useState('');
  const [feedback, setFeedback] = useState<{
    ok: boolean;
    binId: string;
    pct: number;
  } | null>(null);

  const passes = purityPct >= 85 && checks.noPlastic && checks.noHazardous;
  const gaugeColor = purityPct >= 85 ? '#30d158' : '#ff375f';

  function submitAudit(passed: boolean) {
    const finalPct = passed ? Math.max(85, purityPct) : Math.min(84, purityPct);
    inspectBinBatch({
      binId,
      purityPercent: finalPct,
      sumpDrained: checks.sumpDrained,
      passed,
      contaminationNote: passed
        ? undefined
        : issueNote.trim() || t('guardian.inspeksi.defaultIssueNote'),
    });
    setFeedback({ ok: passed, binId, pct: finalPct });
  }

  return (
    <div className="space-y-4">
      <div className="flex items-end justify-between px-1">
        <div>
          <p className="font-mono text-[11px] font-semibold text-[#0a84ff] uppercase">
            {t('guardian.inspeksi.eyebrow')}
          </p>
          <h1 className="text-[28px] font-bold leading-tight tracking-tight text-ink">
            {t('guardian.inspeksi.title')}
          </h1>
        </div>

        <label htmlFor="swift-audit-bin" className="sr-only">
          {t('guardian.inspeksi.selectBinAria')}
        </label>
        <select
          id="swift-audit-bin"
          name="binId"
          value={binId}
          onChange={(e) => setBinId(e.target.value)}
          className="h-9 rounded-pill border border-[var(--ios-separator)] bg-ios-card px-3 py-0 text-micro font-semibold leading-normal text-ink"
        >
          {bins.map((b) => (
            <option key={b.id} value={b.id}>
              {b.id} · {b.rt}
            </option>
          ))}
        </select>
      </div>

      <section className="rounded-[24px] bg-canvas-dark p-5 text-white shadow-xl">
        <div className="flex items-center justify-between">
          <span className="font-mono text-micro text-white/65">
            {t('guardian.inspeksi.scoreLabel')}
          </span>
          <span
            className="rounded-pill px-2.5 py-0.5 font-mono text-[10px] font-bold text-black"
            style={{ backgroundColor: gaugeColor }}
          >
            {purityPct >= 85
              ? t('guardian.inspeksi.bsfEligible')
              : t('guardian.inspeksi.belowThreshold')}
          </span>
        </div>

        <p
          className="mt-2 font-rounded text-[44px] font-extrabold tabular-nums leading-none transition-colors duration-200"
          style={{ color: gaugeColor }}
        >
          {purityPct}%
        </p>

        <label htmlFor="swift-purity-range" className="sr-only">
          {t('guardian.inspeksi.purityRangeAria')}
        </label>
        <input
          id="swift-purity-range"
          name="purityPct"
          type="range"
          min={50}
          max={100}
          step={1}
          value={purityPct}
          onChange={(e) => setPurityPct(Number(e.target.value))}
          style={{ accentColor: gaugeColor }}
          className="mt-4 h-2 w-full"
        />
        <div className="mt-1 flex justify-between font-mono text-[10px] text-white/50">
          <span>{t('guardian.inspeksi.scaleMixed')}</span>
          <span>{t('guardian.inspeksi.scalePass')}</span>
          <span>{t('guardian.inspeksi.scalePure')}</span>
        </div>
      </section>

      <section className="divide-y divide-[var(--ios-separator)] overflow-hidden rounded-[22px] border border-[var(--ios-separator)] bg-ios-card shadow-ios">
        {(
          [
            [
              'noPlastic',
              t('guardian.inspeksi.checkNoPlastic'),
              t('guardian.inspeksi.checkNoPlasticSub'),
            ],
            [
              'noHazardous',
              t('guardian.inspeksi.checkNoHazard'),
              t('guardian.inspeksi.checkNoHazardSub'),
            ],
            [
              'sumpDrained',
              t('guardian.inspeksi.checkSump'),
              t('guardian.inspeksi.checkSumpSub'),
            ],
          ] as const
        ).map(([key, title, desc]) => {
          const on = checks[key];
          const labelId = `inspect-label-${key}`;
          return (
            <div key={key} className="flex items-center justify-between gap-3 px-4 py-3">
              <div>
                <p id={labelId} className="text-caption font-semibold text-ink">
                  {title}
                </p>
                <p className="text-micro text-muted">{desc}</p>
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={on}
                aria-labelledby={labelId}
                aria-label={title}
                onClick={() => setChecks((prev) => ({ ...prev, [key]: !prev[key] }))}
                className={`relative inline-flex h-[30px] w-[50px] shrink-0 items-center rounded-pill p-0.5 transition-colors ${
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

        <div className="p-4">
          <label htmlFor="swift-issue-note" className="block text-micro font-semibold text-muted">
            {t('guardian.inspeksi.noteLabel')}
          </label>
          <input
            id="swift-issue-note"
            name="issueNote"
            type="text"
            autoComplete="off"
            placeholder={t('guardian.inspeksi.defaultIssueNote')}
            value={issueNote}
            onChange={(e) => setIssueNote(e.target.value)}
            className="mt-1.5 min-h-10 w-full rounded-xl border border-[var(--ios-separator)] bg-ios-bg px-3 text-caption text-ink"
          />
        </div>
      </section>

      {feedback && (
        <p
          role="status"
          aria-live="polite"
          className={`rounded-2xl px-4 py-3 text-micro font-semibold ${
            feedback.ok ? 'bg-ok-bg text-ok' : 'bg-danger-bg text-danger'
          }`}
        >
          {feedback.ok
            ? t('guardian.inspeksi.feedbackPassed', {
                binId: feedback.binId,
                pct: feedback.pct,
              })
            : t('guardian.inspeksi.feedbackFlagged', { binId: feedback.binId })}
        </p>
      )}

      <div className="grid grid-cols-2 gap-2.5">
        <button
          type="button"
          disabled={!passes}
          onClick={() => submitAudit(true)}
          className="zg-btn-spring min-h-tap-lg rounded-2xl bg-[#30d158] px-3 text-caption font-extrabold text-black disabled:opacity-35"
        >
          {t('guardian.inspeksi.btnPass')}
        </button>
        <button
          type="button"
          onClick={() => submitAudit(false)}
          className="zg-btn-spring min-h-tap-lg rounded-2xl bg-[#ff375f] px-3 text-caption font-extrabold text-white"
        >
          {t('guardian.inspeksi.btnFlag')}
        </button>
      </div>
    </div>
  );
}
