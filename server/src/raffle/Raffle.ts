import type { BallRepository } from '../balls/BallRepository.ts';
import type { SubscriptionChecker } from '../telegram/SubscriptionChecker.ts';
import type { PrizeRepository } from './PrizeRepository.ts';
import { shuffle, type ShuffleFn } from './shuffle.ts';

interface RaffleRules {
  lightAt: number;
  /** Автор ёлки: шар повесить может, приз получить - нет. */
  ownerId: number | null;
}

export class Raffle {
  private readonly balls: BallRepository;
  private readonly prizes: PrizeRepository;
  private readonly subscriptions: SubscriptionChecker;
  private readonly rules: RaffleRules;
  private readonly shuffleFn: ShuffleFn;
  private isRunning = false;
  /** Кого уже проверили: после сбоя продолжаем с того же места, а не с начала. */
  private readonly checked = new Map<number, boolean>();

  constructor(
    balls: BallRepository,
    prizes: PrizeRepository,
    subscriptions: SubscriptionChecker,
    rules: RaffleRules,
    shuffleFn: ShuffleFn = shuffle,
  ) {
    this.balls = balls;
    this.prizes = prizes;
    this.subscriptions = subscriptions;
    this.rules = rules;
    this.shuffleFn = shuffleFn;
  }

  /**
   * Проводит розыгрыш, если пришло время и он ещё не прошёл. Возвращает число победителей.
   * Если Telegram не ответил хотя бы раз, ничего не записываем: сервер попробует снова.
   */
  async run(now: number = Date.now()): Promise<number | null> {
    if (now < this.rules.lightAt || this.isRunning || this.prizes.isDrawn()) return null;

    this.isRunning = true;
    try {
      const participants = await this.findParticipants();
      const winners = this.shuffleFn(participants).slice(0, this.prizes.count());
      this.prizes.award(winners);
      return winners.length;
    } finally {
      this.isRunning = false;
    }
  }

  private async findParticipants(): Promise<number[]> {
    const participants: number[] = [];
    for (const userId of this.balls.userIds()) {
      if (userId === this.rules.ownerId) continue;
      const isSubscribed =
        this.checked.get(userId) ?? (await this.subscriptions.isSubscribed(userId));
      this.checked.set(userId, isSubscribed);
      if (isSubscribed) participants.push(userId);
    }
    return participants;
  }
}
