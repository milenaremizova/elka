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

// невидимые символы: ими можно повесить «пустой» шар или развернуть текст задом наперёд
const INVISIBLE =
  /[\u00AD\u115F\u1160\u200B\u200E\u200F\u202A-\u202E\u2060-\u206F\u2800\u3164\uFEFF\uFFA0]/gu;
// значки над буквой: больше двух подряд налезают на соседние строки
const EXTRA_MARKS = /(\p{M}{2})\p{M}+/gu;
const HAS_VISIBLE = /[^\p{Cf}\p{M}\s]/u;

/** Переносы строк превращаем в пробел, невидимые символы убираем. */
function clean(value: unknown): string {
  if (typeof value !== 'string') return '';

  const text = value
    .replace(INVISIBLE, '')
    .replace(EXTRA_MARKS, '$1')
    .replace(/[\p{Cc}\s]+/gu, ' ')
    .trim();
  return HAS_VISIBLE.test(text) ? text : '';
}
