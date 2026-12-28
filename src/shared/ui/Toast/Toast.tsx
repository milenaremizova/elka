import type { ReactNode } from 'react';

import styles from './Toast.module.scss';

interface Props {
  children: ReactNode;
  className?: string;
}

export function Toast({ children, className }: Props) {
  return (
    <div className={[styles.toast, className].filter(Boolean).join(' ')} role="status">
      {children}
    </div>
  );
}
