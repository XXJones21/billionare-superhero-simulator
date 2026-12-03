import {expect,it} from 'vitest';
import {GameClock,DAY,WEEK} from './GameClock';
import {daylight} from '../presentation/DayNightCycle';
it('advances active calendar seconds independently of physical dt and rolls weeks',()=>{
 const clock=new GameClock();for(let i=0;i<3600;i++)clock.advance(1/60*clock.rate);
 expect(clock.seconds).toBeCloseTo(7*3600+720,5);
 clock.seconds=DAY-1;clock.advance(1);expect(clock.label).toBe('Week 1 · Tuesday 00:00');
 clock.seconds=WEEK-1;clock.advance(1);expect(clock.label).toBe('Week 2 · Monday 00:00');
 expect(()=>clock.advance(-1)).toThrow();expect(()=>clock.advance(NaN)).toThrow();
 expect(daylight(12)).toBe(1);expect(daylight(0)).toBe(0);
});
