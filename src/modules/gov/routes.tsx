import type { RouteObject } from 'react-router-dom';
import { GovLayout } from '@/app/layouts/GovLayout';
import { GovOverview } from '@/modules/gov/GovOverview';
import { GovPeta } from '@/modules/gov/GovPeta';
import { GovWaiver } from '@/modules/gov/GovWaiver';
import { GovSirkular } from '@/modules/gov/GovSirkular';
import { GovKoperasi } from '@/modules/gov/GovKoperasi';
import { GovAudit } from '@/modules/gov/GovAudit';

export const govRoutes: RouteObject = {
  path: '/gov',
  element: <GovLayout />,
  children: [
    { index: true, element: <GovOverview /> },
    { path: 'peta', element: <GovPeta /> },
    { path: 'waiver', element: <GovWaiver /> },
    { path: 'sirkular', element: <GovSirkular /> },
    { path: 'koperasi', element: <GovKoperasi /> },
    { path: 'audit', element: <GovAudit /> },
  ],
};
