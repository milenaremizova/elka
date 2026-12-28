import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import { parseBall } from './parseBall.ts';

const parseWish = (wish: string) => parseBall({ kind: 1, wish, author: 'Мила' })?.wish;

describe('parseBall', () => {
  it('не пропускает пожелание из одних невидимых символов', () => {
    for (const wish of ['\u200B\u200B', '\u2800', '\u3164', '\u200D', '\u0301']) {
      assert.equal(parseWish(wish), undefined, JSON.stringify(wish));
    }
  });

  it('не даёт развернуть текст и завалить соседние строки значками', () => {
    assert.equal(parseWish('\u202Eпривет'), 'привет');
    assert.equal(parseWish('а' + '\u0301'.repeat(100)), 'а\u0301\u0301');
  });

  it('обычный текст и эмодзи не портит', () => {
    for (const wish of ['Ёлки и чай', 'и\u0306', '👨‍👩‍👧 ❤️ 1️⃣ 👍🏽', 'Happy New Year!']) {
      assert.equal(parseWish(wish), wish);
    }
  });
});
