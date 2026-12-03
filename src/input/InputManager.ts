export interface FlightInput {
  forward: number;
  right: number;
  vertical: number;
  boost: boolean;
  brake: boolean;
  jump: boolean;
  toggleFlight: boolean;
  roll: number;
  level: boolean;
  reset: boolean;
  interact?: boolean;
  cancel?: boolean;
  fire?:boolean;guided?:boolean;office?:boolean;respond?:boolean;brief?:boolean;upgrade?:boolean;nextDay?:boolean;
}

export const idleInput = (): FlightInput => ({ forward: 0, right: 0, vertical: 0, boost: false, brake: false, jump: false, toggleFlight: false, roll: 0, level: false, reset: false });

export class InputManager {
  private keys = new Set<string>();
  private resetRequested = false;
  private jumpRequested = false;
  private flightRequested = false;
  private interactionRequested = false;
  private cancelRequested = false;
  private actions=new Set<string>();
  private firing=false;
  private events = new AbortController();
  yaw = 0;
  pitch = 0;
  sensitivity = 1;
  invertY = false;
  active = false;

  constructor() {
    const options = { signal: this.events.signal };
    window.addEventListener('keydown', (event) => {
      if (!this.active || this.isField(event.target)) return;
      if(event.ctrlKey||event.metaKey){this.clear();return;}
      if (['Space', 'KeyC', 'KeyW', 'KeyA', 'KeyS', 'KeyD'].includes(event.code)) event.preventDefault();
      if (!this.keys.has(event.code) && !event.repeat) {
        if (event.code === 'Space') this.jumpRequested = true;
        if (event.code === 'KeyF') this.flightRequested = true;
        if (event.code === 'KeyV') this.interactionRequested = true;
        if (event.code === 'KeyB') this.cancelRequested = true;
        if(['KeyG','KeyH','Digit1','Digit2','KeyU','KeyK'].includes(event.code))this.actions.add(event.code);
      }
      this.keys.add(event.code);
      if (event.code === 'KeyR' && !event.repeat) this.resetRequested = true;
    }, options);
    window.addEventListener('mousedown',event=>{if(this.active&&event.button===0)this.firing=true;},options);
    window.addEventListener('mouseup',event=>{if(event.button===0)this.firing=false;},options);
    window.addEventListener('keyup', (event) => this.keys.delete(event.code), options);
    window.addEventListener('mousemove', (event) => {
      if (!this.active) return;
      this.yaw -= event.movementX * 0.002 * this.sensitivity;
      this.pitch -= event.movementY * 0.002 * this.sensitivity * (this.invertY ? -1 : 1);
      this.pitch = Math.max(-1.5, Math.min(1.5, this.pitch));
    }, options);
  }

  private isField(target: EventTarget | null): boolean {
    return target instanceof HTMLElement && (target.isContentEditable || /INPUT|TEXTAREA|SELECT/.test(target.tagName));
  }

  clear(): void { this.keys.clear();this.actions.clear();this.firing=false; this.resetRequested = false; this.jumpRequested = false; this.flightRequested = false; this.interactionRequested=false;this.cancelRequested=false; }

  sample(): FlightInput {
    if (!this.active) return idleInput();
    const down = (key: string) => this.keys.has(key) ? 1 : 0;
    const result = {
      forward: down('KeyW') - down('KeyS'),
      right: down('KeyD') - down('KeyA'),
      vertical: down('Space') - down('KeyC'),
      boost: !!(down('ShiftLeft') || down('ShiftRight')),
      brake: !!down('KeyX'), jump: this.jumpRequested, toggleFlight: this.flightRequested,
      roll: down('KeyQ') - down('KeyE'), level: !!down('KeyZ'), reset: this.resetRequested,
      interact:this.interactionRequested,cancel:this.cancelRequested,
      fire:this.firing,guided:this.actions.has('KeyG'),office:this.actions.has('KeyH'),respond:this.actions.has('Digit1'),brief:this.actions.has('Digit2'),upgrade:this.actions.has('KeyU'),nextDay:this.actions.has('KeyK'),
    };
    this.resetRequested = false; this.jumpRequested = false; this.flightRequested = false;
    this.interactionRequested=false;this.cancelRequested=false;
    this.actions.clear();
    return result;
  }

  dispose(): void { this.events.abort(); }
}
