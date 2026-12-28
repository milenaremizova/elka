import { useState, type FormEvent } from 'react';

import type { BallDraft } from '@/entities/ball';
import { Button } from '@/shared/ui/Button';
import { Panel } from '@/shared/ui/Panel';
import { TextArea } from '@/shared/ui/TextArea';
import { TextField } from '@/shared/ui/TextField';

import { ToyPicker } from '../ToyPicker';
import styles from './HangForm.module.scss';

// такие же границы проверяет сервер
const WISH_MAX = 140;
const AUTHOR_MAX = 60;

const EMPTY: BallDraft = { kind: 0, wish: '', author: '' };

interface Props {
  /** Шар, который исправляем. Не передан - вешаем новый. */
  initial?: BallDraft;
  submitLabel: string;
  hint: string;
  isSaving: boolean;
  error: string | null;
  onSubmit: (draft: BallDraft) => void;
}

export function HangForm({ initial = EMPTY, submitLabel, hint, isSaving, error, onSubmit }: Props) {
  const [kind, setKind] = useState(initial.kind);
  const [wish, setWish] = useState(initial.wish);
  const [author, setAuthor] = useState(initial.author);

  const isFilled = wish.trim() !== '' && author.trim() !== '';

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!isFilled || isSaving) return;
    onSubmit({ kind, wish: wish.trim(), author: author.trim() });
  }

  return (
    <form className={styles.form} onSubmit={handleSubmit}>
      <Panel className={styles.fields}>
        <ToyPicker value={kind} onChange={setKind} />
        <TextArea
          label="пожелание на новый год"
          placeholder="что пожелаешь в новом году?"
          maxLength={WISH_MAX}
          value={wish}
          onChange={(e) => setWish(e.target.value)}
        />
        <TextField
          label="подпись"
          placeholder="имя, ник или «тайный гость»"
          maxLength={AUTHOR_MAX}
          value={author}
          onChange={(e) => setAuthor(e.target.value)}
        />
        <p className={styles.hint}>{hint}</p>
      </Panel>

      {error && (
        <p className={styles.error} role="alert">
          {error}
        </p>
      )}

      <Button type="submit" icon="ball" snowy disabled={!isFilled || isSaving}>
        {isSaving ? 'Вешаем…' : submitLabel}
      </Button>
    </form>
  );
}
