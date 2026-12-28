import type { ButtonHTMLAttributes } from 'react';

import { Icon, type IconName } from '../Icon';
import styles from './Button.module.scss';

type Variant = 'primary' | 'secondary';

interface Props extends ButtonHTMLAttributes<HTMLButtonElement> {
  /** primary - главное действие экрана, secondary - второе. */
  variant?: Variant;
  icon?: IconName;
  /** Снежная шапка сверху. Внутри карточек не нужна. */
  snowy?: boolean;
}

export function Button({
  variant = 'primary',
  icon,
  snowy = false,
  children,
  className,
  type = 'button',
  ...rest
}: Props) {
  const classes = [styles.button, styles[variant], snowy && styles.snowy, className]
    .filter(Boolean)
    .join(' ');
  return (
    <button type={type} className={classes} {...rest}>
      {icon && <Icon name={icon} />}
      <span>{children}</span>
    </button>
  );
}
