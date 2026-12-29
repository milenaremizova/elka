import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import { SqliteBallRepository } from '../balls/SqliteBallRepository.ts';
import { openDatabase } from '../database.ts';
import type { SubscriptionChecker } from '../telegram/SubscriptionChecker.ts';
import { Raffle } from './Raffle.ts';
import { SqlitePrizeRepository } from './SqlitePrizeRepository.ts';

const OWNER = 999;
const LIGHT_AT = 1000;
const everyone: SubscriptionChecker = { isSubscribed: async () => true };

function setup(people: number, subscriptions: SubscriptionChecker = everyone) {
  const db = openDatabase(':memory:');
  const balls = new SqliteBallRepository(db);
  const prizes = new SqlitePrizeRepository(db);
  prizes.load(
    Array.from({ length: 10 }, (_, i) => ({ title: `приз ${i + 1}`, secret: `код ${i}` })),
  );

  const ids = Array.from({ length: people }, (_, i) => i + 1);
  for (const id of ids) balls.save(id, { kind: 0, wish: 'Тепла', author: 'Кто-то' });

  const raffle = new Raffle(balls, prizes, subscriptions, { lightAt: LIGHT_AT, ownerId: OWNER });
  const winners = () => ids.filter((id) => prizes.findFor(id) !== null);
  return { balls, prizes, raffle, winners };
}

describe('Raffle', () => {
  it('из 20 человек призы получают ровно 10', async () => {
    const { raffle, winners } = setup(20);

    await raffle.run(LIGHT_AT);

    assert.equal(winners().length, 10);
  });

  it('если людей меньше, чем призов, приз получает каждый', async () => {
    const { raffle, winners } = setup(4);

    await raffle.run(LIGHT_AT);

    assert.equal(winners().length, 4);
  });

  it('до зажжения не запускается', async () => {
    const { raffle, prizes } = setup(5);

    assert.equal(await raffle.run(LIGHT_AT - 1), null);
    assert.equal(prizes.isDrawn(), false);
  });

  it('второй запуск ничего не меняет', async () => {
    const { raffle, winners } = setup(50);
    await raffle.run(LIGHT_AT);
    const first = winners();

    assert.equal(await raffle.run(LIGHT_AT), null);
    assert.deepEqual(winners(), first);
  });

  it('отписавшиеся и автор не участвуют', async () => {
    const { raffle, balls, prizes, winners } = setup(6, { isSubscribed: async (id) => id !== 3 });
    balls.save(OWNER, { kind: 0, wish: 'Тепла', author: 'Мила' });

    await raffle.run(LIGHT_AT);

    assert.deepEqual(winners(), [1, 2, 4, 5, 6]);
    assert.equal(prizes.findFor(OWNER), null);
  });

  it('если Telegram не ответил, розыгрыш откладывается, а не теряет людей', async () => {
    let isDown = true;
    const { raffle, prizes, winners } = setup(12, {
      isSubscribed: async (id) => {
        if (isDown && id === 7) throw new Error('Telegram не отвечает');
        return true;
      },
    });

    await assert.rejects(raffle.run(LIGHT_AT));
    assert.equal(prizes.isDrawn(), false);

    isDown = false;
    await raffle.run(LIGHT_AT);
    assert.equal(winners().length, 10);
  });

  it('после сбоя продолжает проверку, а не начинает заново', async () => {
    const asked: number[] = [];
    const { raffle } = setup(5, {
      isSubscribed: async (id) => {
        asked.push(id);
        if (asked.length === 3) throw new Error('Telegram не отвечает');
        return true;
      },
    });

    await assert.rejects(raffle.run(LIGHT_AT));
    await raffle.run(LIGHT_AT);

    assert.deepEqual(asked, [1, 2, 3, 3, 4, 5]);
  });

  it('у каждого есть шанс: побеждают не только первые', async () => {
    const wins = new Set<number>();
    for (let i = 0; i < 40; i++) {
      const { raffle, winners } = setup(20);
      await raffle.run(LIGHT_AT);
      winners().forEach((id) => wins.add(id));
    }

    assert.equal(wins.size, 20);
  });
});
