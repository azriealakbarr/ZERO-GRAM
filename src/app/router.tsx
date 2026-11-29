import { Navigate, createBrowserRouter } from 'react-router-dom';
import { PortalPage } from '@/modules/home/PortalPage';
import { residentRoutes } from '@/modules/resident/routes';
import { guardianRoutes } from '@/modules/guardian/routes';
import { govRoutes } from '@/modules/gov/routes';
import { LittleWorld404 } from '@/modules/not-found/LittleWorld404';

export const router = createBrowserRouter([
  {
    path: '/',
    element: <PortalPage />,
  },
  residentRoutes,
  guardianRoutes,
  govRoutes,
  {
    path: '/dlh',
    element: <Navigate to="/gov" replace />,
  },
  {
    path: '/404-drawbridge',
    element: <LittleWorld404 />,
  },
  {
    path: '*',
    element: <LittleWorld404 />,
  },
]);
