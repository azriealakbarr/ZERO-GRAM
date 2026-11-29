import type { SVGProps } from 'react';

type IconProps = SVGProps<SVGSVGElement>;

function BaseIcon({ children, className = 'size-5', ...props }: IconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.75}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={className}
      {...props}
    >
      {children}
    </svg>
  );
}

export function QrIcon(props: IconProps) {
  return (
    <BaseIcon {...props}>
      <rect x="3" y="3" width="7" height="7" rx="1.5" />
      <rect x="14" y="3" width="7" height="7" rx="1.5" />
      <rect x="3" y="14" width="7" height="7" rx="1.5" />
      <path d="M14 14h3v3h-3zM18 18h3v3h-3zM18 14h3M14 19h2" />
    </BaseIcon>
  );
}

export function ScaleIcon(props: IconProps) {
  return (
    <BaseIcon {...props}>
      <rect x="3" y="4" width="18" height="16" rx="3" />
      <path d="M8 9a4 4 0 0 1 8 0" />
      <path d="m12 10 2-2.5" />
      <path d="M7 15h10" />
    </BaseIcon>
  );
}

export function ChartBarIcon(props: IconProps) {
  return (
    <BaseIcon {...props}>
      <path d="M4 20h16" />
      <rect x="5" y="11" width="3.5" height="9" rx="1" />
      <rect x="10.25" y="6" width="3.5" height="14" rx="1" />
      <rect x="15.5" y="9" width="3.5" height="11" rx="1" />
    </BaseIcon>
  );
}

export function WalletIcon(props: IconProps) {
  return (
    <BaseIcon {...props}>
      <rect x="3" y="6" width="18" height="13" rx="2.5" />
      <path d="M16 12.5h5" />
      <circle cx="16.5" cy="12.5" r="1" fill="currentColor" />
      <path d="M6 6V5a2 2 0 0 1 2-2h9" />
    </BaseIcon>
  );
}

export function ShieldLockIcon(props: IconProps) {
  return (
    <BaseIcon {...props}>
      <path d="M12 3 5 6v5.5C5 16.2 8 20 12 21c4-1 7-4.8 7-9.5V6l-7-3Z" />
      <rect x="9.5" y="11" width="5" height="4" rx="1" />
      <path d="M10.5 11V9.5a1.5 1.5 0 0 1 3 0V11" />
    </BaseIcon>
  );
}

export function BinClusterIcon(props: IconProps) {
  return (
    <BaseIcon {...props}>
      <path d="M5 7h14l-1.2 12.2a2 2 0 0 1-2 1.8H8.2a2 2 0 0 1-2-1.8L5 7Z" />
      <path d="M4 7h16M9 7V4.5A1.5 1.5 0 0 1 10.5 3h3A1.5 1.5 0 0 1 15 4.5V7" />
      <path d="M9.5 11.5h5M9.5 15h5" />
    </BaseIcon>
  );
}

export function CheckCircleIcon(props: IconProps) {
  return (
    <BaseIcon {...props}>
      <circle cx="12" cy="12" r="9" />
      <path d="m8.5 12.2 2.3 2.3 4.8-5" />
    </BaseIcon>
  );
}

export function CheckMarkIcon(props: IconProps) {
  return (
    <BaseIcon {...props}>
      <path d="m5 12.5 4.5 4.5L19 7.5" />
    </BaseIcon>
  );
}

export function SyncWifiIcon(props: IconProps) {
  return (
    <BaseIcon {...props}>
      <path d="M4.5 9.5a11 11 0 0 1 15 0" />
      <path d="M7.5 12.8a6.8 6.8 0 0 1 9 0" />
      <circle cx="12" cy="16.5" r="1.25" fill="currentColor" />
      <path d="M16 19.5h4v-4" />
    </BaseIcon>
  );
}

export function UsersCoopIcon(props: IconProps) {
  return (
    <BaseIcon {...props}>
      <circle cx="9" cy="8" r="3" />
      <path d="M3.5 19a5.5 5.5 0 0 1 11 0" />
      <circle cx="16.5" cy="9" r="2.3" />
      <path d="M15.5 19c.4-2.2 2-3.8 4.5-4" />
    </BaseIcon>
  );
}

export function MapPinClusterIcon(props: IconProps) {
  return (
    <BaseIcon {...props}>
      <path d="M12 21s6-5.2 6-10a6 6 0 1 0-12 0c0 4.8 6 10 6 10Z" />
      <circle cx="12" cy="11" r="2.2" />
    </BaseIcon>
  );
}

export function RecycleLoopIcon(props: IconProps) {
  return (
    <BaseIcon {...props}>
      <path d="M7 19H4.8a2 2 0 0 1-1.7-3L6 11" />
      <path d="m4 12 2-1 1 2" />
      <path d="m9.5 6.5 1.5-2.6a2 2 0 0 1 3.4 0L17 8.5" />
      <path d="m17.5 6.5-.5 2-2-.5" />
      <path d="m18.5 13.5 1.4 2.5a2 2 0 0 1-1.7 3H13" />
      <path d="m14.5 17.5-1.5 1.5 1.5 1.5" />
    </BaseIcon>
  );
}

export function CertificateIcon(props: IconProps) {
  return (
    <BaseIcon {...props}>
      <rect x="4" y="3" width="16" height="14" rx="2" />
      <path d="M8 7.5h8M8 11h5" />
      <circle cx="15.5" cy="16.5" r="3" fill="var(--color-paper)" />
      <path d="m14.2 19 1.3 2.5 1.3-2.5" />
    </BaseIcon>
  );
}

export function DropletDrainIcon(props: IconProps) {
  return (
    <BaseIcon {...props}>
      <path d="M12 3.5c3.2 4 5.5 6.8 5.5 9.8a5.5 5.5 0 0 1-11 0c0-3 2.3-5.8 5.5-9.8Z" />
      <path d="M5 20.5h14" />
    </BaseIcon>
  );
}

export function ArrowUpIcon(props: IconProps) {
  return (
    <BaseIcon {...props}>
      <path d="M12 19V5" />
      <path d="m6.5 10.5 5.5-5.5 5.5 5.5" />
    </BaseIcon>
  );
}

export function DownloadIcon(props: IconProps) {
  return (
    <BaseIcon {...props}>
      <path d="M12 4v11" />
      <path d="m7.5 11 4.5 4.5 4.5-4.5" />
      <path d="M4 19.5h16" />
    </BaseIcon>
  );
}

export function AlertTriangleIcon(props: IconProps) {
  return (
    <BaseIcon {...props}>
      <path d="M10.3 4.3a2 2 0 0 1 3.4 0l7 12.2A2 2 0 0 1 19 19.5H5a2 2 0 0 1-1.7-3l7-12.2Z" />
      <path d="M12 9.5v4" />
      <circle cx="12" cy="16.5" r="0.8" fill="currentColor" />
    </BaseIcon>
  );
}

export function PausePlayIcon({ paused, ...props }: IconProps & { paused: boolean }) {
  return paused ? (
    <BaseIcon {...props}>
      <polygon points="8,5 19,12 8,19" fill="currentColor" stroke="none" />
    </BaseIcon>
  ) : (
    <BaseIcon {...props}>
      <rect x="7" y="5" width="3.5" height="14" rx="1" fill="currentColor" stroke="none" />
      <rect x="13.5" y="5" width="3.5" height="14" rx="1" fill="currentColor" stroke="none" />
    </BaseIcon>
  );
}
