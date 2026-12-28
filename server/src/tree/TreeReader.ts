import type { BallRepository } from '../balls/BallRepository.ts';
import type { PrizeRepository } from '../raffle/PrizeRepository.ts';
import type { ResultDto, TreeDto } from './TreeDto.ts';
import { GIFT_WISHES, NEW_YEAR_WISHES } from './wishes.ts';

/** Собирает ёлку такой, какой её должен видеть конкретный человек. */
export class TreeReader {
  private readonly balls: BallRepository;
  private readonly prizes: PrizeRepository;
  private readonly lightAt: number;
  private readonly stickersUrl: string | null;

  constructor(
    balls: BallRepository,
    prizes: PrizeRepository,
    lightAt: number,
    stickersUrl: string | null,
  ) {
    this.balls = balls;
    this.prizes = prizes;
    this.lightAt = lightAt;
    this.stickersUrl = stickersUrl;
  }

  read(userId: number): TreeDto {
    const mySlot = this.balls.findSlot(userId);

    return {
      now: Date.now(),
      lightAt: this.lightAt,
      prizesCount: this.prizes.count(),
      isFull: this.balls.isFull(),
      balls: this.balls.listFor(userId),
      mySlot,
      gift: mySlot === null ? null : pickWish(GIFT_WISHES, mySlot),
      stickersUrl: mySlot === null ? null : this.stickersUrl,
      result: mySlot === null ? null : this.readResult(userId, mySlot),
    };
  }

  private readResult(userId: number, slot: number): ResultDto | null {
    if (!this.prizes.isDrawn()) return null;

    const prize = this.prizes.findFor(userId);
    if (prize === null) return { kind: 'wish', text: pickWish(NEW_YEAR_WISHES, slot) };
    return { kind: 'prize', title: prize.title, secret: prize.secret };
  }
}

/** Место у каждого своё, поэтому и пожелание своё, пока людей не больше, чем пожеланий. */
function pickWish(wishes: string[], slot: number): string {
  return wishes[slot % wishes.length]!;
}
