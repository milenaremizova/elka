import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import { parseInitData, signInitData } from './parseInitData.ts';

const TOKEN = 'token';
const NOW = Date.parse('2026-12-30T12:00:00Z');

function makeInitData(patch: Record<string, string> = {}, token = TOKEN): string {
  const params = new URLSearchParams({
    auth_date: String(NOW / 1000),
    user: JSON.stringify({ id: 42, first_name: 'Мила' }),
    ...patch,
  });
  params.set('hash', signInitData(params, token).toString('hex'));
  return params.toString();
}

describe('parseInitData', () => {
  it('возвращает id из подписанных данных', () => {
    assert.equal(parseInitData(makeInitData(), TOKEN, NOW), 42);
  });

  it('не пускает, если подписано другим токеном', () => {
    assert.equal(parseInitData(makeInitData({}, 'чужой'), TOKEN, NOW), null);
  });

  it('не пускает, если id подменили после подписи', () => {
    const params = new URLSearchParams(makeInitData());
    params.set('user', JSON.stringify({ id: 1 }));

    assert.equal(parseInitData(params.toString(), TOKEN, NOW), null);
  });

  it('не пускает со вчерашними данными', () => {
    const dayAndHour = 25 * 60 * 60 * 1000;

    assert.equal(parseInitData(makeInitData(), TOKEN, NOW + dayAndHour), null);
  });

  it('не падает на мусоре', () => {
    for (const bad of ['', 'hash=', 'hash=zz', 'user=1', makeInitData({ user: 'не json' })]) {
      assert.equal(parseInitData(bad, TOKEN, NOW), null, bad);
    }
  });
});
