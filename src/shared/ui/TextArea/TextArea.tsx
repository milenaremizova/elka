import { useId, type ComponentProps } from 'react';

import styles from './TextArea.module.scss';

interface Props extends ComponentProps<'textarea'> {
  label: string;
  value: string;
  maxLength: number;
}

export function TextArea({ label, value, maxLength, className, ...rest }: Props) {
  const id = useId();

  return (
    <div className={[styles.field, className].filter(Boolean).join(' ')}>
      <label htmlFor={id} className={styles.label}>
        {label}
      </label>
      <textarea {...rest} id={id} value={value} maxLength={maxLength} className={styles.input} />
      <span className={styles.counter}>
        {value.length} из {maxLength}
      </span>
    </div>
  );
}
