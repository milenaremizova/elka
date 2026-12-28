import type { DatabaseSync } from 'node:sqlite';

import { MAX_BALLS, SLOTS_COUNT } from '../config.ts';
import type { Ball, BallDraft, BallRepository } from './BallRepository.ts';

export class SqliteBallRepository implements BallRepository {
  private readonly db: DatabaseSync;

  constructor(db: DatabaseSync) {
    this.db = db;
  }

  listFor(userId: number): Ball[] {
    const rows = this.db
      .prepare(
        `SELECT slot, kind, wish, author FROM balls
         WHERE hidden = 0 OR user_id = ?
         ORDER BY created_at, slot`,
      )
      .all(userId);
    return rows.map((row) => ({ ...row }) as unknown as Ball);
  }

  findSlot(userId: number): number | null {
    const row = this.db.prepare('SELECT slot FROM balls WHERE user_id = ?').get(userId);
    return row ? Number(row.slot) : null;
  }

  save(userId: number, { kind, wish, author }: BallDraft): number | null {
    const current = this.findSlot(userId);
    if (current !== null) {
      this.db
        .prepare('UPDATE balls SET kind = ?, wish = ?, author = ? WHERE user_id = ?')
        .run(kind, wish, author, userId);
      return current;
    }

    const slot = this.freeSlot();
    if (slot === null) return null;

    this.db
      .prepare(
        `INSERT INTO balls (user_id, slot, kind, wish, author, created_at)
         VALUES (?, ?, ?, ?, ?, ?)`,
      )
      .run(userId, slot, kind, wish, author, new Date().toISOString());
    return slot;
  }

  userIds(): number[] {
    return this.db
      .prepare('SELECT user_id FROM balls ORDER BY created_at, slot')
      .all()
      .map((row) => Number(row.user_id));
  }

  isFull(): boolean {
    return this.freeSlot() === null;
  }

  private freeSlot(): number | null {
    const rows = this.db.prepare('SELECT slot, hidden FROM balls').all();
    const visible = rows.filter((row) => row.hidden === 0);
    if (visible.length >= MAX_BALLS) return null;

    const taken = new Set(rows.map((row) => row.slot));
    for (let slot = 0; slot < SLOTS_COUNT; slot++) {
      if (!taken.has(slot)) return slot;
    }
    return null;
  }
}
