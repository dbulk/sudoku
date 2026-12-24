import { type Random, shuffle } from './random.ts';

/** Goes through everything in a random order, then again in another, and never gives the same one twice in a row */
export class Playlist<T> {
  private queue: T[] = [];
  private last: T | undefined;
  private readonly items: readonly T[];
  private readonly random: Random;

  constructor (items: readonly T[], random: Random) {
    this.items = items;
    this.random = random;
  }

  next (): T {
    if (this.queue.length === 0) {
      this.queue = shuffle(this.items, this.random);
      if (this.queue[0] === this.last) {
        this.queue.push(...this.queue.splice(0, 1));
      }
    }
    this.last = this.queue.shift() as T;
    return this.last;
  }
}
