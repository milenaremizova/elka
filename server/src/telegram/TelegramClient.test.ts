import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import { TelegramClient, TelegramError } from './TelegramClient.ts';

/** Клиент с подставным fetch: возвращает заготовленный ответ и в сеть не ходит. */
function makeClient(body: unknown): TelegramClient {
  const fakeFetch: typeof fetch = async () => new Response(JSON.stringify(body));
  return new TelegramClient('https://api', 'token', '@channel', fakeFetch);
}

describe('TelegramClient', () => {
  it('понимает, кто подписан, а кто нет', async () => {
    const cases: [object, boolean][] = [
      [{ status: 'creator' }, true],
      [{ status: 'administrator' }, true],
      [{ status: 'member' }, true],
      [{ status: 'restricted', is_member: true }, true],
      [{ status: 'restricted', is_member: false }, false],
      [{ status: 'left' }, false],
      [{ status: 'kicked' }, false],
    ];

    for (const [result, expected] of cases) {
      const client = makeClient({ ok: true, result });
      assert.equal(await client.isSubscribed(1), expected, JSON.stringify(result));
    }
  });

  it('кого никогда не было в канале, тот не подписан', async () => {
    const client = makeClient({ ok: false, description: 'Bad Request: user not found' });

    assert.equal(await client.isSubscribed(1), false);
  });

  it('ошибка настройки бота - это исключение, а не «не подписан»', async () => {
    const client = makeClient({ ok: false, description: 'Bad Request: chat not found' });

    await assert.rejects(client.isSubscribed(1), TelegramError);
  });

  it('если запрос завис, пробует ещё раз', async () => {
    let calls = 0;
    const client = new TelegramClient('https://api', 'token', '@channel', async () => {
      calls += 1;
      if (calls < 3) throw new Error('timeout');
      return new Response(JSON.stringify({ ok: true, result: { status: 'member' } }));
    });

    assert.equal(await client.isSubscribed(1), true);
    assert.equal(calls, 3);
  });

  it('если сеть упала, не показывает токен', async () => {
    const client = new TelegramClient('https://api', 'секрет', '@channel', async () => {
      throw new Error('fetch https://api/botсекрет/getChatMember failed');
    });

    await assert.rejects(client.isSubscribed(1), (error: unknown) => {
      assert.ok(error instanceof TelegramError);
      assert.ok(!error.message.includes('секрет'));
      return true;
    });
  });
});
