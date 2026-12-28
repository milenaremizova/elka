import type { ReactNode } from 'react';

import styles from './ScreenTitle.module.scss';

interface Props {
  title: string;
  /** Строка под заголовком. */
  lead?: ReactNode;
  /** gold - праздничная строка на зажжённой ёлке. */
  tone?: 'soft' | 'gold';
}

export function ScreenTitle({ title, lead, tone = 'soft' }: Props) {
  return (
    <header className={styles.header}>
      <h1 className={styles.title}>{title}</h1>
      {lead && <p className={styles[tone]}>{lead}</p>}
    </header>
  );
}
