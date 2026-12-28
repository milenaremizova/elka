import { RouterProvider } from 'react-router';

import { OutsidePage } from '@/pages/OutsidePage';
import { getInitData } from '@/shared/lib/telegram';

import { DependenciesProvider } from './providers/DependenciesProvider';
import { router } from './router';

export function App() {
  if (getInitData() === '') return <OutsidePage />;

  return (
    <DependenciesProvider>
      <RouterProvider router={router} />
    </DependenciesProvider>
  );
}
