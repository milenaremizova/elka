import { createContext, useContext } from 'react';

import type { TreeRepository } from '@/api/tree/TreeRepository';

export interface Dependencies {
  tree: TreeRepository;
}

export const DependenciesContext = createContext<Dependencies | null>(null);

export function useDependencies(): Dependencies {
  const deps = useContext(DependenciesContext);
  if (deps === null) {
    throw new Error('useDependencies: оберни приложение в <DependenciesProvider>');
  }
  return deps;
}
