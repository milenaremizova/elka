import { useState, type ReactNode } from 'react';

import { HttpTreeRepository } from '@/api/tree/HttpTreeRepository';
import { getInitData } from '@/shared/lib/telegram';

import { DependenciesContext, type Dependencies } from './dependencies';

interface Props {
  children: ReactNode;
  value?: Dependencies;
}

export function DependenciesProvider({ children, value }: Props) {
  const [deps] = useState<Dependencies>(
    () => value ?? { tree: new HttpTreeRepository(getInitData()) },
  );

  return <DependenciesContext.Provider value={deps}>{children}</DependenciesContext.Provider>;
}
