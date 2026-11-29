import { useTranslation } from 'react-i18next';
import type { RouteObject } from 'react-router-dom';
import { MobileShell, type NavItem } from '@/app/layouts/MobileShell';
import { BinClusterIcon, CheckCircleIcon, SyncWifiIcon, UsersCoopIcon } from '@/components/Icons';
import { GuardianOperasi } from '@/modules/guardian/GuardianOperasi';
import { GuardianInspeksi } from '@/modules/guardian/GuardianInspeksi';
import { GuardianBsf } from '@/modules/guardian/GuardianBsf';
import { GuardianKoperasi } from '@/modules/guardian/GuardianKoperasi';

function GuardianShellWrapper() {
  const { t } = useTranslation();
  const items: NavItem[] = [
    { to: '/guardian', label: t('guardian.nav.ops'), icon: <BinClusterIcon className="size-4" />, end: true },
    { to: '/guardian/inspeksi', label: t('guardian.nav.inspect'), icon: <CheckCircleIcon className="size-4" /> },
    { to: '/guardian/bsf', label: t('guardian.nav.bsf'), icon: <SyncWifiIcon className="size-4" /> },
    { to: '/guardian/koperasi', label: t('guardian.nav.coop'), icon: <UsersCoopIcon className="size-4" /> },
  ];

  return (
    <MobileShell
      roleLabel={t('guardian.role')}
      switchTo={{ to: '/resident', label: t('guardian.switchToResident') }}
      navLabel={t('guardian.navAria')}
      items={items}
    />
  );
}

export const guardianRoutes: RouteObject = {
  path: '/guardian',
  element: <GuardianShellWrapper />,
  children: [
    { index: true, element: <GuardianOperasi /> },
    { path: 'inspeksi', element: <GuardianInspeksi /> },
    { path: 'bsf', element: <GuardianBsf /> },
    { path: 'koperasi', element: <GuardianKoperasi /> },
  ],
};
