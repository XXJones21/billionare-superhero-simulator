import { Vector3 } from 'three';
import type { FlightInput } from '../input/InputManager';

export type EquipmentState = 'CEO' | 'EQUIPPING' | 'HERO' | 'UNEQUIPPING';
export const equipmentTuning = { equipSeconds:3.2, unequipSeconds:2.4, cancelDistance:.6 } as const;
export interface EquipmentContext { position:Vector3; grounded:boolean; station?:{position:Vector3; radius:number} }

/** Equipment owns capabilities, independently of movement and the geographic world. */
export class EquipmentController {
  state:EquipmentState;
  progress=0;
  message='';
  completedCycles=0;
  private origin=new Vector3();
  private seconds=0;
  constructor(private initiallyEquipped=false) { this.state=initiallyEquipped?'HERO':'CEO'; }
  get busy() { return this.state==='EQUIPPING'||this.state==='UNEQUIPPING'; }
  get equipped() { return this.state==='HERO'||this.state==='UNEQUIPPING'; }
  get canFly() { return this.state==='HERO'; }
  get visualAmount() { return this.state==='EQUIPPING'?this.progress:this.state==='UNEQUIPPING'?1-this.progress:this.equipped?1:0; }
  nearStation(context:EquipmentContext) {
    return !!context.station && context.position.distanceTo(context.station.position)<=context.station.radius;
  }
  reset() { this.state=this.initiallyEquipped?'HERO':'CEO';this.progress=0;this.seconds=0;this.message='';this.completedCycles=0; }
  cancel() {
    if(!this.busy)return;
    this.state=this.state==='EQUIPPING'?'CEO':'HERO';this.progress=0;this.seconds=0;this.message='Sequence cancelled · equipment unchanged';
  }
  step(input:FlightInput,context:EquipmentContext,dt:number) {
    const available=this.nearStation(context)&&context.grounded;
    if(this.busy) {
      if(input.cancel || input.jump || !available || context.position.distanceTo(this.origin)>equipmentTuning.cancelDistance) {this.cancel();return;}
      this.seconds+=dt;
      const duration=this.state==='EQUIPPING'?equipmentTuning.equipSeconds:equipmentTuning.unequipSeconds;
      this.progress=Math.min(1,this.seconds/duration);
      if(this.seconds+1e-8>=duration) {
        const removing=this.state==='UNEQUIPPING';this.state=removing?'CEO':'HERO';this.progress=0;this.seconds=0;
        this.message=removing?'Suit secured · CEO Mode':'Assembly complete · Hero Mode';
        if(removing)this.completedCycles++;
      }
      return; // Repeated interaction cannot queue/reverse a sequence.
    }
    if(input.interact) {
      if(!available) {this.message=context.grounded?'Return to the workshop station':'Land at the workshop before changing equipment';return;}
      this.state=this.equipped?'UNEQUIPPING':'EQUIPPING';this.origin.copy(context.position);this.seconds=0;this.progress=0;this.message='';
    }
  }
}
