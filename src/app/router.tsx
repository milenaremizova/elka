import { createBrowserRouter } from 'react-router';

import { TreeFlow } from '@/app/flows/TreeFlow';

export const router = createBrowserRouter([{ path: '/*', element: <TreeFlow /> }]);
