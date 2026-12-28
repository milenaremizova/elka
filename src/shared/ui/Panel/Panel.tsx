import type { ReactNode } from 'react';

import styles from './Panel.module.scss';

interface Props {
  children: ReactNode;
  className?: string;
}

/** Бумажная карточка с вязаным узором сверху. */
export function Panel({ children, className }: Props) {
  return <div className={[styles.panel, className].filter(Boolean).join(' ')}>{children}</div>;
}
