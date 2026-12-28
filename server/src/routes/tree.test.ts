import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import request from 'supertest';

import { createApp } from '../app.ts';
import { signInitData } from '../auth/parseInitData.ts';
import { SqliteBallRepository } from '../balls/SqliteBallRepository.ts';
import { openDatabase } from '../database.ts';
import { SqlitePrizeRepository } from '../raffle/SqlitePrizeRepository.ts';
import type { SubscriptionChecker } from '../telegram/SubscriptionChecker.ts';
import type { TreeDto } from '../tree/TreeDto.ts';
import { TreeReader } from '../tree/TreeReader.ts';

const TOKEN = 'token';
const everyone: SubscriptionChecker = { isSubscribed: async () => true };
const ball = { kind: 2, wish: 'Тепла', author: 'Саша' };

function login(id: number): string {
  const params = new URLSearchParams({
    auth_date: String(Math.floor(Date.now() / 1000)),
    user: JSON.stringify({ id }),
  });
  params.set('hash', signInitData(params, TOKEN).toString('hex'));
  return `tma ${params}`;
}

const STICKERS = 'https://t.me/addstickers/test';

function setup(subscriptions = everyone, lightAt = Date.now() + 60_000) {
  const db = openDatabase(':memory:');
  const balls = new SqliteBallRepository(db);
  const prizes = new SqlitePrizeRepository(db);
  prizes.load([{ title: 'приз', secret: 'СЕКРЕТ' }]);

  const app = createApp(
    { trustProxy: 0, botToken: TOKEN, clientDir: '/нет' },
    { balls, tree: new TreeReader(balls, prizes, lightAt, STICKERS), subscriptions, lightAt },
  );
  const get = (id: number) => request(app).get('/api/tree').set('Authorization', login(id));
  const put = (id: number, body: object = ball) =>
    request(app).put('/api/tree/ball').set('Authorization', login(id)).send(body);

  return { app, db, balls, prizes, get, put };
}

describe('/api/tree', () => {
  it('без подписи Telegram отвечает 401', async () => {
    const { app } = setup();

    assert.equal((await request(app).get('/api/tree')).status, 401);
    const fake = await request(app)
      .get('/api/tree')
      .set('Authorization', 'tma user={"id":1}&hash=00');
    assert.equal(fake.status, 401);
  });

  it('повторная отправка исправляет шар, а не вешает второй', async () => {
    const { put } = setup();
    await put(1);

    const { body } = await put(1, { ...ball, wish: 'Исправлено' });

    assert.deepEqual(body.balls, [{ slot: 0, kind: 2, wish: 'Исправлено', author: 'Саша' }]);
    assert.equal(body.mySlot, 0);
    assert.ok(body.gift);
  });

  it('ссылку на стикеры видит только тот, кто повесил шар', async () => {
    const { get, put } = setup();
    await put(1);

    assert.equal((await get(1)).body.stickersUrl, STICKERS);
    assert.equal((await get(2)).body.stickersUrl, null);
  });

  it('чужой шар виден, а id его владельца - нет', async () => {
    const { get, put } = setup();
    await put(777);

    const res = await get(2);

    assert.equal(res.body.balls.length, 1);
    assert.equal(res.body.mySlot, null);
    assert.ok(!res.text.includes('777'));
  });

  it('без подписки шар не вешается', async () => {
    const { balls, put } = setup({ isSubscribed: async () => false });

    assert.equal((await put(1)).status, 403);
    assert.deepEqual(balls.userIds(), []);
  });

  it('если Telegram не ответил, просит повторить', async () => {
    const { put } = setup({
      isSubscribed: async () => {
        throw new Error('внутренняя деталь');
      },
    });

    const res = await put(1);

    assert.equal(res.status, 502);
    assert.ok(!res.text.includes('внутренняя деталь'));
  });

  it('пустое, слишком длинное и чужеродное не проходит', async () => {
    const { put } = setup();
    const bad = [
      { ...ball, wish: ' \n ' },
      { ...ball, wish: 'я'.repeat(141) },
      { ...ball, author: '' },
      { ...ball, author: 'я'.repeat(61) },
      { ...ball, kind: 8 },
      { ...ball, kind: '1' },
    ];

    for (const body of bad) assert.equal((await put(1, body)).status, 400, JSON.stringify(body));
  });

  it('после зажжения шар не повесить и не исправить', async () => {
    const { put } = setup(everyone, Date.now() - 1000);

    assert.equal((await put(1)).status, 410);
  });

  it('100 человек сразу: у каждого своё место, 101-му места нет', async () => {
    const { balls, get, put } = setup();
    const ids = Array.from({ length: 100 }, (_, i) => i + 1);

    await Promise.all(ids.map((id) => put(id)));

    const { body } = await get(1);
    assert.equal(new Set((body as TreeDto).balls.map(({ slot }) => slot)).size, 100);
    assert.equal(body.isFull, true);
    assert.equal(balls.save(101, ball), null);
  });

  it('скрытый шар видит только владелец', async () => {
    const { db, get, put } = setup();
    await put(1);
    db.exec('UPDATE balls SET hidden = 1');

    assert.equal((await get(1)).body.balls.length, 1);
    assert.equal((await get(2)).body.balls.length, 0);
  });

  it('код приза приходит только победителю и только после розыгрыша', async () => {
    const { prizes, get, put } = setup();
    await put(1);
    await put(2);
    assert.ok(!(await get(1)).text.includes('СЕКРЕТ'));

    prizes.award([1]);

    assert.deepEqual((await get(1)).body.result, {
      kind: 'prize',
      title: 'приз',
      secret: 'СЕКРЕТ',
    });
    const other = await get(2);
    assert.equal(other.body.result.kind, 'wish');
    assert.ok(!other.text.includes('СЕКРЕТ'));
  });
});
