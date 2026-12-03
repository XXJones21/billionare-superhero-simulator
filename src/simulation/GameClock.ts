export const HOUR = 3600;
export const DAY = 24 * HOUR;
export const WEEK = 7 * DAY;
export const weekdays = ['Monday','Tuesday','Wednesday','Thursday','Friday','Saturday','Sunday'];
export class GameClock {
  seconds = 7 * HOUR;
  rate = 12;
  advance(seconds: number): void {
    if (!Number.isFinite(seconds) || seconds < 0) throw new Error('Time must move forward by a finite duration.');
    this.seconds += seconds;
  }
  get day() { return Math.floor(this.seconds / DAY); }
  get week() { return Math.floor(this.day / 7) + 1; }
  get hour() { return this.seconds % DAY / HOUR; }
  get label() { return `Week ${this.week} · ${weekdays[this.day % 7]} ${String(Math.floor(this.hour)).padStart(2,'0')}:${String(Math.floor(this.seconds / 60) % 60).padStart(2,'0')}`; }
}
