import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { KCAL_PER_GRAM } from '@/lib/format';

export type PurityStatus = 'verified' | 'pending' | 'contaminated';
export type ThemeMode = 'light' | 'dark';
export type DistrictKey = 'd1' | 'd2' | 'd3';

export interface DepositRecord {
  id: string;
  timestamp: string;
  binId: string;
  rtLabel: string;
  householdToken: string;
  grams: number;
  kcalEquivalent: number;
  drainedConfirmed: boolean;
  purityStatus: PurityStatus;
  purityPercent: number;
  cashbackIdr: number;
  viaProxyCode?: string;
  contaminationNote?: string;
}

export interface ScaleBinNode {
  id: string;
  rt: string;
  location: string;
  capacityKg: number;
  currentKg: number;
  batteryVolts: number;
  online: boolean;
  offlineBufferCount: number;
  sumpDrained: boolean;
  x: number;
  y: number;
}

export interface ProxyMember {
  code: string;
  label: string;
  relation: string;
  rt: string;
  active: boolean;
}

export interface BsfManifest {
  id: string;
  timestamp: string;
  facility: string;
  totalKg: number;
  purityAvg: number;
  larvaeYieldKg: number;
  compostYieldKg: number;
  guardianName: string;
}

export interface PerdaWaiverRow {
  householdToken: string;
  rt: string;
  powerTierVa: string;
  baselineKg: number;
  actualKg: number;
  purityAvg: number;
  eligible: boolean;
  approved: boolean;
}

export interface AuditEvent {
  id: string;
  timestamp: string;
  layer: 'ESP32-EDGE' | 'PAYMENT-VAULT' | 'TELEMETRY-LEDGER' | 'DLH-PERDA';
  action: string;
  signature: string;
}

interface ZeroGramState {
  themeMode: ThemeMode;
  districtKey: DistrictKey;
  rainbowStep: number;
  householdSize: number;
  baselineGrams: number;
  freeTierGrams: number;
  cashbackBalanceIdr: number;
  consentTelemetry: boolean;
  consentReminder: boolean;
  deposits: DepositRecord[];
  bins: ScaleBinNode[];
  proxies: ProxyMember[];
  manifests: BsfManifest[];
  waivers: PerdaWaiverRow[];
  audits: AuditEvent[];
}

interface ZeroGramContextValue extends ZeroGramState {
  toggleThemeMode: () => void;
  setThemeMode: (mode: ThemeMode) => void;
  setDistrictKey: (key: DistrictKey) => void;
  advanceRainbowStep: () => void;
  setHouseholdSize: (count: number) => void;
  setConsent: (field: 'consentTelemetry' | 'consentReminder', value: boolean) => void;
  addDeposit: (input: {
    binId: string;
    grams: number;
    drainedConfirmed: boolean;
    householdToken: string;
    viaProxyCode?: string;
  }) => DepositRecord;
  withdrawCashback: (walletName: string, amountIdr: number) => void;
  addProxyCard: (label: string, relation: string) => ProxyMember;
  inspectBinBatch: (input: {
    binId: string;
    purityPercent: number;
    sumpDrained: boolean;
    passed: boolean;
    contaminationNote?: string;
  }) => void;
  syncOfflineBins: () => number;
  createBsfManifest: (facility: string, weightKg: number, purityAvg: number) => BsfManifest;
  approveWaiver: (token: string) => void;
  approveAllEligibleWaivers: () => number;
  dispatchBinPickup: (binId: string) => void;
  resetDemoState: () => void;
}

const STORAGE_KEY = 'zerogram_ecosystem_v3';
export const BASE_PRIOR_MONTH_GRAMS = 9460;

function syncPrimaryHouseholdWaiver(
  waivers: PerdaWaiverRow[],
  deposits: DepositRecord[],
  baselineGrams: number,
): PerdaWaiverRow[] {
  const actualGrams = BASE_PRIOR_MONTH_GRAMS + deposits.reduce((s, d) => s + d.grams, 0);
  const actualKg = Number((actualGrams / 1000).toFixed(1));
  const baselineKg = Number((baselineGrams / 1000).toFixed(1));
  const verified = deposits.filter((d) => d.purityStatus === 'verified');
  const purityAvg =
    verified.length > 0
      ? Number(
          (verified.reduce((s, d) => s + d.purityPercent, 0) / verified.length).toFixed(1),
        )
      : 92.7;
  const reductionPct = ((baselineGrams - actualGrams) / Math.max(1, baselineGrams)) * 100;
  const eligible = reductionPct >= 10 && purityAvg >= 85;

  return waivers.map((w) =>
    w.householdToken === '#ZG-4821-9F3A'
      ? {
          ...w,
          baselineKg,
          actualKg,
          purityAvg,
          eligible,
          approved: eligible ? w.approved : false,
        }
      : w,
  );
}

const INITIAL_STATE: ZeroGramState = {
  themeMode: 'dark',
  districtKey: 'd1',
  rainbowStep: 0,
  householdSize: 4,
  baselineGrams: 14200,
  freeTierGrams: 15000,
  cashbackBalanceIdr: 24500,
  consentTelemetry: true,
  consentReminder: true,
  deposits: [
    {
      id: 'TX-9042',
      timestamp: '2026-11-26T19:15:00+07:00',
      binId: 'SB-RT04',
      rtLabel: 'RT 04 / RW 07',
      householdToken: '#ZG-4821-9F3A',
      grams: 420,
      kcalEquivalent: Math.round(420 * KCAL_PER_GRAM),
      drainedConfirmed: true,
      purityStatus: 'verified',
      purityPercent: 94,
      cashbackIdr: 1200,
    },
    {
      id: 'TX-9038',
      timestamp: '2026-11-25T07:40:00+07:00',
      binId: 'SB-RT04',
      rtLabel: 'RT 04 / RW 07',
      householdToken: '#ZG-4821-9F3A',
      grams: 610,
      kcalEquivalent: Math.round(610 * KCAL_PER_GRAM),
      drainedConfirmed: true,
      purityStatus: 'verified',
      purityPercent: 91,
      cashbackIdr: 1700,
    },
    {
      id: 'TX-9029',
      timestamp: '2026-11-23T18:22:00+07:00',
      binId: 'SB-RT04',
      rtLabel: 'RT 04 / RW 07',
      householdToken: '#ZG-4821-9F3A',
      grams: 530,
      kcalEquivalent: Math.round(530 * KCAL_PER_GRAM),
      drainedConfirmed: true,
      purityStatus: 'contaminated',
      purityPercent: 68,
      cashbackIdr: 0,
      contaminationNote: 'Ditemukan 1 bungkus saset sambal plastik pada lapisan atas.',
    },
    {
      id: 'TX-9015',
      timestamp: '2026-11-21T08:05:00+07:00',
      binId: 'SB-RT04',
      rtLabel: 'RT 04 / RW 07',
      householdToken: '#ZG-4821-9F3A',
      grams: 480,
      kcalEquivalent: Math.round(480 * KCAL_PER_GRAM),
      drainedConfirmed: true,
      purityStatus: 'verified',
      purityPercent: 93,
      cashbackIdr: 1350,
      viaProxyCode: 'PRX-RT04-02',
    },
  ],
  bins: [
    {
      id: 'SB-RT01',
      rt: 'RT 01 / RW 07',
      location: 'Pos Warga Gang Mawar',
      capacityKg: 50,
      currentKg: 26.4,
      batteryVolts: 13.1,
      online: true,
      offlineBufferCount: 0,
      sumpDrained: true,
      x: 20,
      y: 28,
    },
    {
      id: 'SB-RT02',
      rt: 'RT 02 / RW 07',
      location: 'Balai RT 02 Tebet Timur',
      capacityKg: 50,
      currentKg: 42.8,
      batteryVolts: 12.9,
      online: true,
      offlineBufferCount: 0,
      sumpDrained: true,
      x: 48,
      y: 22,
    },
    {
      id: 'SB-RT03',
      rt: 'RT 03 / RW 07',
      location: 'Sudut Gang Kenanga (Minim Sinyal)',
      capacityKg: 50,
      currentKg: 31.5,
      batteryVolts: 12.6,
      online: false,
      offlineBufferCount: 14,
      sumpDrained: false,
      x: 74,
      y: 38,
    },
    {
      id: 'SB-RT04',
      rt: 'RT 04 / RW 07',
      location: 'Gardu Bank Sampah Melati',
      capacityKg: 50,
      currentKg: 22.1,
      batteryVolts: 13.2,
      online: true,
      offlineBufferCount: 0,
      sumpDrained: true,
      x: 34,
      y: 66,
    },
    {
      id: 'SB-RT05',
      rt: 'RT 05 / RW 07',
      location: 'Lapangan Warga RT 05',
      capacityKg: 50,
      currentKg: 41.2,
      batteryVolts: 12.8,
      online: true,
      offlineBufferCount: 0,
      sumpDrained: true,
      x: 62,
      y: 72,
    },
  ],
  proxies: [
    {
      code: 'PRX-RT04-01',
      label: 'Kartu Utama KK #ZG-4821',
      relation: 'Cadangan Rumah Tangga',
      rt: 'RT 04 / RW 07',
      active: true,
    },
    {
      code: 'PRX-RT04-02',
      label: 'Ibu Siti Aminah (68 thn)',
      relation: 'Orang Tua / Lansia',
      rt: 'RT 04 / RW 07',
      active: true,
    },
  ],
  manifests: [
    {
      id: 'MNF-2611-A',
      timestamp: '2026-11-26T16:10:00+07:00',
      facility: 'Unit Biokonversi BSF Kelurahan Tebet Timur',
      totalKg: 148.5,
      purityAvg: 91.4,
      larvaeYieldKg: 29.7,
      compostYieldKg: 44.5,
      guardianName: 'Rahmat Hidayat (Empowered Co-op)',
    },
    {
      id: 'MNF-2610-B',
      timestamp: '2026-11-25T16:05:00+07:00',
      facility: 'Rumah Kompos Sirkular RW 07',
      totalKg: 132.0,
      purityAvg: 88.9,
      larvaeYieldKg: 26.4,
      compostYieldKg: 39.6,
      guardianName: 'Rahmat Hidayat (Empowered Co-op)',
    },
  ],
  waivers: [
    {
      householdToken: '#ZG-4821-9F3A',
      rt: 'RT 04 / RW 07',
      powerTierVa: '2200',
      baselineKg: 14.2,
      actualKg: 11.5,
      purityAvg: 92.7,
      eligible: true,
      approved: true,
    },
    {
      householdToken: '#ZG-7390-2C11',
      rt: 'RT 01 / RW 07',
      powerTierVa: '1300',
      baselineKg: 12.8,
      actualKg: 10.4,
      purityAvg: 89.5,
      eligible: true,
      approved: false,
    },
    {
      householdToken: '#ZG-5104-8B7E',
      rt: 'RT 02 / RW 07',
      powerTierVa: '3500',
      baselineKg: 16.5,
      actualKg: 13.9,
      purityAvg: 90.2,
      eligible: true,
      approved: false,
    },
    {
      householdToken: '#ZG-1942-4D08',
      rt: 'RT 03 / RW 07',
      powerTierVa: '1300',
      baselineKg: 13.0,
      actualKg: 12.4,
      purityAvg: 79.0,
      eligible: false,
      approved: false,
    },
    {
      householdToken: '#ZG-8823-6A55',
      rt: 'RT 05 / RW 07',
      powerTierVa: '2200',
      baselineKg: 15.1,
      actualKg: 12.2,
      purityAvg: 94.1,
      eligible: true,
      approved: false,
    },
  ],
  audits: [
    {
      id: 'AUD-801',
      timestamp: '2026-11-26T19:15:02+07:00',
      layer: 'ESP32-EDGE',
      action: 'One-way SHA-256 household hash + HMAC-SHA256 weight payload signed (420 g)',
      signature: 'hmac:9f3a8c...e21b',
    },
    {
      id: 'AUD-800',
      timestamp: '2026-11-26T19:15:03+07:00',
      layer: 'TELEMETRY-LEDGER',
      action: 'Stored anonymized weight record #ZG-4821-9F3A without PII identity',
      signature: 'tls13:44d10a...77c0',
    },
    {
      id: 'AUD-799',
      timestamp: '2026-11-26T16:12:10+07:00',
      layer: 'DLH-PERDA',
      action: 'Binary waiver flag ELIGIBLE=TRUE synced for Perda DKI No. 1/2024',
      signature: 'jwt:21b8f0...09aa',
    },
  ],
};

const ZeroGramContext = createContext<ZeroGramContextValue | null>(null);

export function ZeroGramProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<ZeroGramState>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved) as Partial<ZeroGramState>;
        const merged = { ...INITIAL_STATE, ...parsed };
        return {
          ...merged,
          waivers: syncPrimaryHouseholdWaiver(
            merged.waivers,
            merged.deposits,
            merged.baselineGrams,
          ),
        };
      }
    } catch {
      // ignore
    }
    return INITIAL_STATE;
  });

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // ignore
    }
  }, [state]);

  useEffect(() => {
    const root = document.documentElement;
    root.classList.toggle('dark', state.themeMode === 'dark');
    root.setAttribute('data-rainbow-step', String(state.rainbowStep % 4));
  }, [state.themeMode, state.rainbowStep]);

  const value = useMemo<ZeroGramContextValue>(
    () => ({
      ...state,
      toggleThemeMode: () =>
        setState((prev) => ({
          ...prev,
          themeMode: prev.themeMode === 'dark' ? 'light' : 'dark',
        })),
      setThemeMode: (themeMode) => setState((prev) => ({ ...prev, themeMode })),
      setDistrictKey: (districtKey) => setState((prev) => ({ ...prev, districtKey })),
      advanceRainbowStep: () =>
        setState((prev) => ({ ...prev, rainbowStep: (prev.rainbowStep + 1) % 4 })),
      setHouseholdSize: (householdSize) =>
        setState((prev) => {
          const baselineGrams = householdSize * 3550;
          const freeTierGrams = householdSize * 3750;
          return {
            ...prev,
            householdSize,
            baselineGrams,
            freeTierGrams,
            waivers: syncPrimaryHouseholdWaiver(prev.waivers, prev.deposits, baselineGrams),
          };
        }),
      setConsent: (field, val) => setState((prev) => ({ ...prev, [field]: val })),
      addDeposit: ({ binId, grams, drainedConfirmed, householdToken, viaProxyCode }) => {
        const now = new Date().toISOString();
        const targetBin = state.bins.find((b) => b.id === binId) ?? state.bins[3];
        const cashbackIdr = drainedConfirmed ? Math.max(300, Math.round((grams / 100) * 280)) : 0;
        const record: DepositRecord = {
          id: `TX-${Math.floor(9050 + Math.random() * 900)}`,
          timestamp: now,
          binId: targetBin.id,
          rtLabel: targetBin.rt,
          householdToken,
          grams,
          kcalEquivalent: Math.round(grams * KCAL_PER_GRAM),
          drainedConfirmed,
          purityStatus: 'verified',
          purityPercent: drainedConfirmed ? 93 : 86,
          cashbackIdr,
          viaProxyCode,
        };

        setState((prev) => {
          const nextDeposits = [record, ...prev.deposits];
          return {
            ...prev,
            rainbowStep: (prev.rainbowStep + 1) % 4,
            cashbackBalanceIdr: prev.cashbackBalanceIdr + cashbackIdr,
            deposits: nextDeposits,
            waivers: syncPrimaryHouseholdWaiver(prev.waivers, nextDeposits, prev.baselineGrams),
            bins: prev.bins.map((b) =>
              b.id === targetBin.id
                ? {
                    ...b,
                    currentKg: Math.min(
                      b.capacityKg,
                      Number((b.currentKg + grams / 1000).toFixed(2)),
                    ),
                  }
                : b,
            ),
            audits: [
              {
                id: `AUD-${Math.floor(810 + Math.random() * 180)}`,
                timestamp: now,
                layer: 'ESP32-EDGE',
                action: `Signed HX711 deposit (${grams} g) for ${householdToken} at ${targetBin.id}`,
                signature: `hmac:${Math.random().toString(16).slice(2, 10)}...f81c`,
              },
              ...prev.audits,
            ],
          };
        });

        return record;
      },
      withdrawCashback: (walletName, amountIdr) => {
        const now = new Date().toISOString();
        setState((prev) => ({
          ...prev,
          cashbackBalanceIdr: Math.max(0, prev.cashbackBalanceIdr - amountIdr),
          audits: [
            {
              id: `AUD-${Math.floor(810 + Math.random() * 180)}`,
              timestamp: now,
              layer: 'PAYMENT-VAULT',
              action: `QRIS micro-cashback settled (${walletName}) from isolated Payment Vault`,
              signature: `qris:${Math.random().toString(16).slice(2, 10)}...a12d`,
            },
            ...prev.audits,
          ],
        }));
      },
      addProxyCard: (label, relation) => {
        const nextNum = String(state.proxies.length + 1).padStart(2, '0');
        const created: ProxyMember = {
          code: `PRX-RT04-${nextNum}`,
          label,
          relation,
          rt: 'RT 04 / RW 07',
          active: true,
        };
        setState((prev) => ({ ...prev, proxies: [...prev.proxies, created] }));
        return created;
      },
      inspectBinBatch: ({ binId, purityPercent, sumpDrained, passed, contaminationNote }) => {
        const now = new Date().toISOString();
        setState((prev) => {
          const nextDeposits: DepositRecord[] = prev.deposits.map((d, idx) =>
            idx === 0 && d.binId === binId
              ? {
                  ...d,
                  purityPercent,
                  purityStatus: passed ? 'verified' : 'contaminated',
                  cashbackIdr: passed ? d.cashbackIdr : 0,
                  contaminationNote: passed ? undefined : contaminationNote,
                }
              : d,
          );
          return {
            ...prev,
            bins: prev.bins.map((b) => (b.id === binId ? { ...b, sumpDrained } : b)),
            deposits: nextDeposits,
            waivers: syncPrimaryHouseholdWaiver(prev.waivers, nextDeposits, prev.baselineGrams),
            audits: [
              {
                id: `AUD-${Math.floor(810 + Math.random() * 180)}`,
                timestamp: now,
                layer: 'TELEMETRY-LEDGER',
                action: `Guardian purity check ${binId}: ${purityPercent}% (${passed ? 'BSF PASS' : 'FLAGGED'})`,
                signature: `wg:${Math.random().toString(16).slice(2, 10)}...c04e`,
              },
              ...prev.audits,
            ],
          };
        });
      },
      syncOfflineBins: () => {
        const syncedTotal = state.bins.reduce((acc, b) => acc + b.offlineBufferCount, 0);
        const now = new Date().toISOString();
        setState((prev) => ({
          ...prev,
          bins: prev.bins.map((b) => ({ ...b, online: true, offlineBufferCount: 0 })),
          audits: [
            {
              id: `AUD-${Math.floor(810 + Math.random() * 180)}`,
              timestamp: now,
              layer: 'ESP32-EDGE',
              action: `Idempotent hotspot batch upload synced ${syncedTotal} buffered LittleFS logs`,
              signature: `mqtt:${Math.random().toString(16).slice(2, 10)}...99b2`,
            },
            ...prev.audits,
          ],
        }));
        return syncedTotal;
      },
      createBsfManifest: (facility, weightKg, purityAvg) => {
        const now = new Date().toISOString();
        const manifest: BsfManifest = {
          id: `MNF-${Math.floor(2612 + Math.random() * 80)}-C`,
          timestamp: now,
          facility,
          totalKg: weightKg,
          purityAvg,
          larvaeYieldKg: Number((weightKg * 0.2).toFixed(1)),
          compostYieldKg: Number((weightKg * 0.3).toFixed(1)),
          guardianName: 'Rahmat Hidayat (Empowered Co-op)',
        };
        setState((prev) => ({
          ...prev,
          manifests: [manifest, ...prev.manifests],
          bins: prev.bins.map((b) => (b.currentKg >= 35 ? { ...b, currentKg: 4.5 } : b)),
        }));
        return manifest;
      },
      approveWaiver: (token) => {
        const now = new Date().toISOString();
        setState((prev) => ({
          ...prev,
          waivers: prev.waivers.map((w) =>
            w.householdToken === token && w.eligible ? { ...w, approved: true } : w,
          ),
          audits: [
            {
              id: `AUD-${Math.floor(810 + Math.random() * 180)}`,
              timestamp: now,
              layer: 'DLH-PERDA',
              action: `Approved Perda DKI No. 1/2024 retribution waiver for token ${token}`,
              signature: `perda:${Math.random().toString(16).slice(2, 10)}...55ef`,
            },
            ...prev.audits,
          ],
        }));
      },
      approveAllEligibleWaivers: () => {
        const pendingCount = state.waivers.filter((w) => w.eligible && !w.approved).length;
        if (pendingCount === 0) return 0;
        const now = new Date().toISOString();
        setState((prev) => ({
          ...prev,
          waivers: prev.waivers.map((w) => (w.eligible ? { ...w, approved: true } : w)),
          audits: [
            {
              id: `AUD-${Math.floor(810 + Math.random() * 180)}`,
              timestamp: now,
              layer: 'DLH-PERDA',
              action: `Batch approved ${pendingCount} eligible household tokens for Perda No. 1/2024`,
              signature: `perda:${Math.random().toString(16).slice(2, 10)}...71da`,
            },
            ...prev.audits,
          ],
        }));
        return pendingCount;
      },
      dispatchBinPickup: (binId) => {
        setState((prev) => ({
          ...prev,
          bins: prev.bins.map((b) => (b.id === binId ? { ...b, currentKg: 5.0 } : b)),
        }));
      },
      resetDemoState: () => {
        localStorage.removeItem(STORAGE_KEY);
        setState(INITIAL_STATE);
      },
    }),
    [state],
  );

  return <ZeroGramContext.Provider value={value}>{children}</ZeroGramContext.Provider>;
}

export function useZeroGram(): ZeroGramContextValue {
  const ctx = useContext(ZeroGramContext);
  if (!ctx) throw new Error('useZeroGram must be used inside ZeroGramProvider');
  return ctx;
}
