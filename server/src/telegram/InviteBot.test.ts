import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import { InviteBot } from './InviteBot.ts';

const APP_URL = 'https://t.me/bot/elka';

/** Подставной Telegram: отдаёт сообщения и запоминает, что отправил бот. */
function makeBot(updates: object[], failSends = 0) {
  const sent: { chat_id: number; reply_markup: unknown }[] = [];
  const offsets: number[] = [];
  let failsLeft = failSends;

  const fakeFetch: typeof fetch = async (url, init) => {
    const body = JSON.parse(String(init?.body));
    if (String(url).endsWith('/getUpdates')) {
      offsets.push(body.offset);
      return new Response(JSON.stringify({ ok: true, result: updates.splice(0) }));
    }
    if (failsLeft > 0) {
      failsLeft -= 1;
      throw new Error('timeout');
    }
    sent.push(body);
    return new Response(JSON.stringify({ ok: true }));
  };

  return { bot: new InviteBot('https://api', 'token', APP_URL, fakeFetch), sent, offsets };
}

const message = (id: number, chatId: number, type = 'private') => ({
  update_id: id,
  message: { chat: { id: chatId, type } },
});

describe('InviteBot', () => {
  it('отвечает в личке кнопкой с ёлкой, одному человеку один раз', async () => {
    const { bot, sent } = makeBot([message(1, 10), message(2, 10), message(3, 20)]);
    await bot.poll();

    assert.deepEqual(
      sent.map(({ chat_id }) => chat_id),
      [10, 20],
    );
    assert.ok(JSON.stringify(sent[0]?.reply_markup).includes(APP_URL));
  });

  it('в группах молчит', async () => {
    const { bot, sent } = makeBot([message(1, -10, 'supergroup')]);
    await bot.poll();

    assert.equal(sent.length, 0);
  });

  it('второй раз то же сообщение не берёт', async () => {
    const { bot, offsets } = makeBot([message(7, 10)]);
    await bot.poll();
    await bot.poll();

    assert.deepEqual(offsets, [0, 8]);
  });

  it('если ответ не отправился, пробует ещё раз', async () => {
    const { bot, sent } = makeBot([message(1, 10)], 2);
    await bot.poll();

    assert.equal(sent.length, 1);
  });

  it('если Telegram недоступен, не падает', async () => {
    const bot = new InviteBot('https://api', 'token', APP_URL, async () => {
      throw new Error('timeout');
    });

    assert.equal(await bot.poll(), false);
  });
});
