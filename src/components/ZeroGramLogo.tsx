import type { SVGProps } from 'react';
import { useTranslation } from 'react-i18next';
import { formatIdr } from '@/lib/format';

/*
 * ZERO-GRAM Ownable Geometric Identity & Custom Ecosystem Artifacts
 * Built per temp-logo principles:
 *  - Precision 256x256 grid, works from 16px favicon to full-screen Launch Intro
 *  - Concept: Zero-balance dial (0) framed by QRIS finder brackets + precision scale needle / leaf vein
 */
export function ZeroGramMark({
  className = 'size-7',
  accentColor = '#14f1d0',
  ...props
}: SVGProps<SVGSVGElement> & { accentColor?: string }) {
  return (
    <svg
      viewBox="0 0 256 256"
      fill="none"
      aria-hidden="true"
      className={className}
      {...props}
    >
      {/* QRIS Corner Finder Brackets */}
      <path
        d="M28 76V44C28 35.163 35.163 28 44 28H76M180 28H212C220.837 28 228 35.163 228 44V76M228 180V212C228 220.837 220.837 228 212 228H180M76 228H44C35.163 228 28 220.837 28 212V180"
        stroke="currentColor"
        strokeWidth="20"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {/* Zero-Balance Outer Scale Ring */}
      <circle
        cx="128"
        cy="128"
        r="64"
        stroke="currentColor"
        strokeWidth="22"
        strokeDasharray="315 90"
        strokeLinecap="round"
        transform="rotate(-45 128 128)"
      />
      {/* Gram Calibration Needle & Organic Leaf Core */}
      <path
        d="M128 128L174 82"
        stroke={accentColor}
        strokeWidth="20"
        strokeLinecap="round"
      />
      <circle cx="128" cy="128" r="18" fill={accentColor} />
    </svg>
  );
}

/* Custom Bespoke Artifact 1: Smart Scale-Bin ESP32 + Drainage Tray */
export function ScaleBinArtifact({ className = 'size-20' }: { className?: string }) {
  return (
    <svg viewBox="0 0 120 120" fill="none" aria-hidden="true" className={className}>
      <defs>
        <linearGradient id="zgBinGrad" x1="20" y1="15" x2="100" y2="105" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#1e293b" />
          <stop offset="100%" stopColor="#090d16" />
        </linearGradient>
      </defs>
      <ellipse cx="60" cy="106" rx="34" ry="7" fill="rgba(0,0,0,0.28)" />
      <rect x="28" y="26" width="64" height="74" rx="14" fill="url(#zgBinGrad)" stroke="#38bdf8" strokeWidth="2" />
      <path d="M24 28C24 22.5 28.5 18 34 18H86C91.5 18 96 22.5 96 28V32H24V28Z" fill="#14f1d0" />
      {/* QR + HX711 Display Screen */}
      <rect x="38" y="40" width="44" height="24" rx="5" fill="#000000" stroke="rgba(255,255,255,0.2)" />
      <text x="60" y="56" textAnchor="middle" fill="#14f1d0" fontSize="11" fontFamily="monospace" fontWeight="700">
        420g
      </text>
      {/* Perforated Drainage Tray Dots */}
      <line x1="34" y1="76" x2="86" y2="76" stroke="#64748b" strokeWidth="2" strokeDasharray="4 4" />
      <circle cx="46" cy="87" r="3" fill="#38bdf8" />
      <circle cx="60" cy="87" r="3" fill="#38bdf8" />
      <circle cx="74" cy="87" r="3" fill="#38bdf8" />
    </svg>
  );
}

/* Custom Bespoke Artifact 2: Dynamic QRIS Laser Scanner Frame */
export function QrisScannerArtifact({ className = 'size-20' }: { className?: string }) {
  return (
    <svg viewBox="0 0 120 120" fill="none" aria-hidden="true" className={className}>
      <rect x="18" y="18" width="84" height="84" rx="20" fill="#0b0d14" stroke="rgba(255,255,255,0.2)" strokeWidth="2" />
      <path
        d="M34 46V36C34 34.9 34.9 34 36 34H46M74 34H84C85.1 34 86 34.9 86 36V46M86 74V84C86 85.1 85.1 86 84 86H74M46 86H36C34.9 86 34 85.1 34 84V74"
        stroke="#14f1d0"
        strokeWidth="4"
        strokeLinecap="round"
      />
      <rect x="44" y="44" width="12" height="12" rx="2" fill="#ffffff" />
      <rect x="64" y="44" width="12" height="12" rx="2" fill="#ffffff" />
      <rect x="44" y="64" width="12" height="12" rx="2" fill="#ffffff" />
      <path d="M64 64H70V70H64V64ZM70 70H76V76H70V70Z" fill="#ff7a59" />
      <line x1="28" y1="60" x2="92" y2="60" stroke="#ff3d81" strokeWidth="3" strokeLinecap="round" />
    </svg>
  );
}

/* Custom Bespoke Artifact 3: E-Wallet QRIS Micro-Cashback Card */
export function EWalletArtifact({ className = 'size-20' }: { className?: string }) {
  const { t } = useTranslation();
  return (
    <svg viewBox="0 0 136 96" fill="none" aria-hidden="true" className={className}>
      <defs>
        <linearGradient id="zgWalletGrad" x1="0" y1="0" x2="136" y2="96" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#0f172a" />
          <stop offset="55%" stopColor="#1e1b4b" />
          <stop offset="100%" stopColor="#0f766e" />
        </linearGradient>
      </defs>
      <rect x="6" y="8" width="124" height="80" rx="14" fill="url(#zgWalletGrad)" stroke="#2dd4bf" strokeWidth="1.8" />
      <rect x="18" y="22" width="20" height="15" rx="3.5" fill="#fbbf24" />
      <text x="116" y="32" textAnchor="end" fill="#5eead4" fontSize="9.5" fontFamily="monospace" fontWeight="700">
        QRIS ID
      </text>
      <text x="18" y="59" fill="#ffffff" fontSize="14.5" fontFamily="sans-serif" fontWeight="800">
        +{formatIdr(24500)}
      </text>
      <text x="18" y="75" fill="#94a3b8" fontSize="8" fontFamily="monospace">
        {t('common.walletArtifactStatus')}
      </text>
    </svg>
  );
}

/* Custom Bespoke Artifact 4: Separated Organic Food Scrap & BSF Leaf Bowl */
export function OrganicBowlArtifact({ className = 'size-20' }: { className?: string }) {
  return (
    <svg viewBox="0 0 120 120" fill="none" aria-hidden="true" className={className}>
      <circle cx="60" cy="60" r="46" fill="rgba(16,185,129,0.14)" stroke="#10b981" strokeWidth="2" />
      {/* Organic Leaf + Citrus Segment */}
      <path
        d="M38 62C38 42 58 30 78 34C78 54 64 70 44 70L38 62Z"
        fill="#10b981"
      />
      <path d="M42 66L68 42" stroke="#d1fae5" strokeWidth="2.5" strokeLinecap="round" />
      <circle cx="72" cy="60" r="14" fill="#fbbf24" />
      <circle cx="72" cy="60" r="9" fill="#f59e0b" />
      {/* Perforated Bowl Base */}
      <path
        d="M26 66H94C91 84 78 94 60 94C42 94 29 84 26 66Z"
        fill="#0f172a"
        stroke="#34d399"
        strokeWidth="2"
      />
      <circle cx="48" cy="79" r="2.2" fill="#5eead4" />
      <circle cx="60" cy="79" r="2.2" fill="#5eead4" />
      <circle cx="72" cy="79" r="2.2" fill="#5eead4" />
    </svg>
  );
}
