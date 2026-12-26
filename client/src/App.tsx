import { lazy, Suspense, useEffect, type ReactNode } from 'react';
import { createBrowserRouter, isRouteErrorResponse, Link, RouterProvider, useNavigate, useRouteError, type RouteObject } from 'react-router-dom';
import { ErrorState } from '@/components/common/Skeleton';
import { LogoMark } from '@/components/common/LogoMark';
import { Layout } from '@/components/layout/Layout';
import { ADMIN_URL } from '@/config/site';
import { HomePage } from '@/pages/Home/HomePage';
import { NotFoundPage } from '@/pages/NotFoundPage';

const RidesPage = lazy(() => import('@/pages/Rides/RidesPage').then((m) => ({ default: m.RidesPage })));
const RideDetailPage = lazy(() => import('@/pages/Rides/RideDetailPage').then((m) => ({ default: m.RideDetailPage })));
const MembersPage = lazy(() => import('@/pages/Members/MembersPage').then((m) => ({ default: m.MembersPage })));
const PhotosPage = lazy(() => import('@/pages/Photos/PhotosPage').then((m) => ({ default: m.PhotosPage })));
const AchievementsPage = lazy(() => import('@/pages/Achievements/AchievementsPage').then((m) => ({ default: m.AchievementsPage })));
const AchievementDetailPage = lazy(() => import('@/pages/Achievements/AchievementDetailPage').then((m) => ({ default: m.AchievementDetailPage })));
const JoinPage = lazy(() => import('@/pages/Community/JoinPage').then((m) => ({ default: m.JoinPage })));
const GoodiesPage = lazy(() => import('@/pages/Goodies/GoodiesPage').then((m) => ({ default: m.GoodiesPage })));
const SocialPartnersPage = lazy(() => import('@/pages/Partners/SocialPartnersPage').then((m) => ({ default: m.SocialPartnersPage })));
const LegalPage = lazy(() => import('@/pages/LegalPage').then((m) => ({ default: m.LegalPage })));

function PageLoader() {
  return (
    <div className="flex min-h-[70vh] items-center justify-center" role="status" aria-label="Loading page">
      <LogoMark className="h-12 w-12 animate-pulse" />
    </div>
  );
}

const suspense = (node: ReactNode) => <Suspense fallback={<PageLoader />}>{node}</Suspense>;

function FullScreenLoader() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-bg" role="status" aria-label="Loading">
      <LogoMark className="h-14 w-14 animate-pulse" />
    </div>
  );
}

function RouteErrorBoundary() {
  const error = useRouteError();
  const navigate = useNavigate();
  const message =
    isRouteErrorResponse(error) && error.status === 404
      ? 'We could not find the page you requested.'
      : 'We could not load this page. Please try again or return to the homepage.';

  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-bg px-6 py-16">
      <ErrorState message={message} onRetry={() => navigate(0)} />
      <Link to="/" className="btn btn-outline btn-sm mt-4">
        Return home
      </Link>
    </main>
  );
}

function ExternalRedirect({ to }: { to: string }) {
  useEffect(() => window.location.replace(to), [to]);
  return <FullScreenLoader />;
}

// The site has no admin panel (content is edited in Google Sheets). If an editor address is
// configured, /admin forwards there; otherwise it is an ordinary 404.
const adminRoute: RouteObject[] = /^https?:\/\//i.test(ADMIN_URL)
  ? [{ path: '/admin/*', element: <ExternalRedirect to={ADMIN_URL} />, errorElement: <RouteErrorBoundary /> }]
  : [];

export const routes: RouteObject[] = [
  {
    element: <Layout />,
    errorElement: <RouteErrorBoundary />,
    children: [
      { path: '/', element: <HomePage /> },
      { path: '/rides', element: suspense(<RidesPage />) },
      { path: '/rides/:slug', element: suspense(<RideDetailPage />) },
      { path: '/members', element: suspense(<MembersPage />) },
      { path: '/photos', element: suspense(<PhotosPage />) },
      { path: '/achievements', element: suspense(<AchievementsPage />) },
      { path: '/achievements/:slug', element: suspense(<AchievementDetailPage />) },
      { path: '/join', element: suspense(<JoinPage />) },
      { path: '/goodies', element: suspense(<GoodiesPage />) },
      { path: '/partners', element: suspense(<SocialPartnersPage />) },
      { path: '/privacy', element: suspense(<LegalPage kind="privacy" />) },
      { path: '/terms', element: suspense(<LegalPage kind="terms" />) },
      { path: '*', element: <NotFoundPage /> },
    ],
  },
  ...adminRoute,
];

const router = createBrowserRouter(routes, { basename: import.meta.env.BASE_URL });

export function App() {
  return <RouterProvider router={router} />;
}
