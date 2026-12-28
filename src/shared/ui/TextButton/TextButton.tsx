import type { ButtonHTMLAttributes } from 'react';

import styles from './TextButton.module.scss';

type Props = ButtonHTMLAttributes<HTMLButtonElement>;

/** Кнопка-ссылка для второстепенных действий. */
export function TextButton({ className, type = 'button', ...rest }: Props) {
  return (
    <button
      type={type}
      className={[styles.button, className].filter(Boolean).join(' ')}
      {...rest}
    />
  );
}
