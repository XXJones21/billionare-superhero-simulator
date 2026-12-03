import {Color, DirectionalLight, HemisphereLight, Scene, Vector3} from 'three';
import type {RegionalSky} from './RegionalSky';
export interface EnvironmentLights {sky:HemisphereLight; sun:DirectionalLight;backdrop?:RegionalSky}
export function daylight(hour:number) { return Math.max(0, Math.sin((hour-6)*Math.PI/12)); }
/** Authored lighting, not astronomy. Moves with the local camera to survive rebasing. */
export class DayNightCycle {
  private night=new Color(0x17283f);private day=new Color(0xb2ccd0);private dawn=new Color(0x9b7067);
  private color=new Color();private moon=new Color(0x9dbbe5);private sunlight=new Color(0xffe1bc);
  constructor(private scene:Scene,private lights:EnvironmentLights){}
  update(hour:number,localPosition:Vector3) {
    const light=daylight(hour), twilight=Math.max(0,1-Math.abs(light-.12)/.18);
    this.color.copy(this.night).lerp(this.day,Math.min(1,light*2)).lerp(this.dawn,twilight*.3);
    (this.scene.background as Color).copy(this.color);this.scene.fog?.color.copy(this.color);
    this.lights.backdrop?.update(hour,localPosition,this.color,light);
    this.lights.sky.intensity=.85+light*1.35;
    this.lights.sun.intensity=.4+light*3;
    this.lights.sun.color.copy(this.moon).lerp(this.sunlight,Math.min(1,light/.2));
    const angle=(hour-6)*Math.PI/12;
    this.lights.sun.target.position.copy(localPosition);
    this.lights.sun.position.copy(localPosition).add(new Vector3(Math.cos(angle)*700,Math.max(180,Math.sin(angle)*700),400));
    this.lights.sun.target.updateMatrixWorld();
  }
}
