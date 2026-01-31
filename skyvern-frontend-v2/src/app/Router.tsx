import { createBrowserRouter, RouterProvider } from 'react-router-dom';
import { Shell } from '@/components/layout/Shell';
import { HomePage } from '@/pages/HomePage';
import { RunsPage } from '@/pages/RunsPage';
import { SavedPage } from '@/pages/SavedPage';
import { SettingsPage } from '@/pages/SettingsPage';

const router = createBrowserRouter([
  {
    path: '/',
    element: <Shell />,
    children: [
      { index: true, element: <HomePage /> },
      { path: 'runs', element: <RunsPage /> },
      { path: 'saved', element: <SavedPage /> },
      { path: 'settings', element: <SettingsPage /> },
    ],
  },
]);

export const AppRouter = () => <RouterProvider router={router} />;
