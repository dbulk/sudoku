/** Counts the time spent playing, leaving out any pauses */
export class Timer {
  private startedAt: number | null = null;
  private banked: number;
  private readonly now: () => number;

  constructor (elapsed = 0, now: () => number = () => performance.now()) {
    this.banked = elapsed;
    this.now = now;
  }

  get running (): boolean {
    return this.startedAt !== null;
  }

  /** Milliseconds played so far */
  get elapsed (): number {
    return this.banked + (this.startedAt === null ? 0 : this.now() - this.startedAt);
  }

  start (): void {
    this.startedAt ??= this.now();
  }

  pause (): void {
    this.banked = this.elapsed;
    this.startedAt = null;
  }
}
