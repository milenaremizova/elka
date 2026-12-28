import { useEffect, useRef, type ReactNode } from 'react';

import { Panel } from '../Panel';
import styles from './Dialog.module.scss';

interface Props {
  /** Название для скринридера. */
  label: string;
  children: ReactNode;
  onClose: () => void;
}

export function Dialog({ label, children, onClose }: Props) {
  const ref = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = ref.current;
    dialog?.showModal();
    // фокус на само окно: иначе браузер сразу обведёт крестик рамкой
    dialog?.focus();
    return () => dialog?.close();
  }, []);

  return (
    <dialog
      ref={ref}
      className={styles.dialog}
      tabIndex={-1}
      aria-label={label}
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
      onClick={(e) => {
        // клик мимо карточки попадает в сам dialog
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <Panel className={styles.panel}>
        <button type="button" className={styles.close} aria-label="Закрыть" onClick={onClose}>
          ×
        </button>
        {children}
      </Panel>
    </dialog>
  );
}
