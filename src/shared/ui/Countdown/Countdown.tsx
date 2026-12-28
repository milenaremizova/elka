import { plural, timeLeft } from '@/shared/lib';

import styles from './Countdown.module.scss';

interface Props {
  /** Сколько миллисекунд осталось. */
  left: number;
  /** cells - четыре плитки, line - одна строка. */
  view?: 'cells' | 'line';
}

export function Countdown({ left, view = 'line' }: Props) {
  const { days, hours, minutes, seconds } = timeLeft(left);

  if (view === 'line') {
    const time = [hours, minutes, seconds].map((n) => String(n).padStart(2, '0')).join(':');
    return (
      <p className={styles.line}>
        зажжём через{' '}
        <b className={styles.number}>
          {days > 0 && `${days} д `}
          {time}
        </b>
      </p>
    );
  }

  const cells: [number, string][] = [
    [days, plural(days, ['день', 'дня', 'дней'])],
    [hours, plural(hours, ['час', 'часа', 'часов'])],
    [minutes, 'мин'],
    [seconds, 'сек'],
  ];

  return (
    <div className={styles.cells} role="timer" aria-label="До зажжения ёлки">
      {cells.map(([number, unit], index) => (
        <span key={index} className={styles.cell}>
          <b className={styles.number}>{number}</b> {unit}
        </span>
      ))}
    </div>
  );
}
