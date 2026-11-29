import { useTranslation } from 'react-i18next';
import type { RouteObject } from 'react-router-dom';
import { MobileShell, type NavItem } from '@/app/layouts/MobileShell';
import { ChartBarIcon, QrIcon, ShieldLockIcon, WalletIcon } from '@/components/Icons';
import { ResidentBeranda } from '@/modules/resident/ResidentBeranda';
import { ResidentProgres } from '@/modules/resident/ResidentProgres';
import { ResidentInsentif } from '@/modules/resident/ResidentInsentif';
import { ResidentProfil } from '@/modules/resident/ResidentProfil';

function ResidentShellWrapper() {
  const { t } = useTranslation();
  const items: NavItem[] = [
    { to: '/resident', label: t('resident.nav.home'), icon: <QrIcon className="size-4" />, end: true },
    { to: '/resident/progres', label: t('resident.nav.progress'), icon: <ChartBarIcon className="size-4" /> },
    { to: '/resident/insentif', label: t('resident.nav.incentives'), icon: <WalletIcon className="size-4" /> },
    { to: '/resident/profil', label: t('resident.nav.profile'), icon: <ShieldLockIcon className="size-4" /> },
  ];

  return (
    <MobileShell
      roleLabel={t('resident.role')}
      switchTo={{ to: '/guardian', label: t('resident.switchToGuardian') }}
      navLabel={t('resident.navAria')}
      items={items}
    />
  );
}

export const residentRoutes: RouteObject = {
  path: '/resident',
  element: <ResidentShellWrapper />,
  children: [
    { index: true, element: <ResidentBeranda /> },
    { path: 'progres', element: <ResidentProgres /> },
    { path: 'insentif', element: <ResidentInsentif /> },
    { path: 'profil', element: <ResidentProfil /> },
  ],
};
