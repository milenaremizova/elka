import type { BallDraft } from './BallRepository.ts';

const WISH_MAX = 140;
const AUTHOR_MAX = 60;
const KINDS = 8;

export function parseBall(body: unknown): BallDraft | null {
  if (typeof body !== 'object' || body === null) return null;

  const { kind, wish, author } = body as Record<string, unknown>;
  if (typeof kind !== 'number' || !Number.isInteger(kind) || kind < 0 || kind >= KINDS) return null;

  const draft = { kind, wish: clean(wish), author: clean(author) };
  if (draft.wish === '' || draft.wish.length > WISH_MAX) return null;
  if (draft.author === '' || draft.author.length > AUTHOR_MAX) return null;

  return draft;
}

/** Переносы строк и невидимые управляющие символы превращаем в пробел. */
function clean(value: unknown): string {
  return typeof value === 'string' ? value.replace(/[\p{Cc}\s]+/gu, ' ').trim() : '';
}
