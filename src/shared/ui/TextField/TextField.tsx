import { useId, type ComponentProps } from 'react';

import styles from './TextField.module.scss';

interface Props extends ComponentProps<'input'> {
  label: string;
}

export function TextField({ label, className, ...rest }: Props) {
  const id = useId();

  return (
    <div className={[styles.field, className].filter(Boolean).join(' ')}>
      <label htmlFor={id} className={styles.label}>
        {label}
      </label>
      <input {...rest} id={id} className={styles.input} />
    </div>
  );
}
