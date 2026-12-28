import { ToyImage, TOYS } from '@/entities/ball';

import styles from './ToyPicker.module.scss';

interface Props {
  value: number;
  onChange: (kind: number) => void;
}

export function ToyPicker({ value, onChange }: Props) {
  return (
    <div className={styles.picker}>
      <p className={styles.label}>
        выбери игрушку: <span className={styles.name}>{TOYS[value]}</span>
      </p>
      <div className={styles.toys}>
        {TOYS.map((name, kind) => (
          <button
            key={name}
            type="button"
            className={styles.toy}
            aria-label={name}
            aria-pressed={kind === value}
            onClick={() => onChange(kind)}
          >
            <ToyImage kind={kind} />
          </button>
        ))}
      </div>
    </div>
  );
}
