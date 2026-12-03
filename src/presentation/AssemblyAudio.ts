import type { EquipmentState } from '../player/EquipmentController';

/** Original synthesized workshop cues; optional and started only by a user gesture. */
export class AssemblyAudio {
 private context?:AudioContext;
 private bus?:GainNode;
 private servo?:OscillatorNode;
 private servoGain?:GainNode;
 private thrust?:OscillatorNode;
 private thrustGain?:GainNode;
 private wind?:AudioBufferSourceNode;
 private windGain?:GainNode;
 private lastMode='GROUNDED';
 private last:EquipmentState='CEO';
 private enabled=true;
 private paused=true;
 unlock() {
  try {
   if(!this.context) {
    this.context=new AudioContext();this.bus=this.context.createGain();this.bus.gain.value=0;this.bus.connect(this.context.destination);
    this.servo=this.context.createOscillator();this.servo.type='triangle';this.servoGain=this.context.createGain();this.servoGain.gain.value=0;
    this.servo.connect(this.servoGain);this.servoGain.connect(this.bus);this.servo.start();
    this.thrust=this.context.createOscillator();this.thrust.type='sine';this.thrustGain=this.context.createGain();this.thrustGain.gain.value=0;this.thrust.connect(this.thrustGain);this.thrustGain.connect(this.bus);this.thrust.start();
    const buffer=this.context.createBuffer(1,this.context.sampleRate*2,this.context.sampleRate),samples=buffer.getChannelData(0);let smooth=0;for(let i=0;i<samples.length;i++){smooth=(smooth+(Math.random()*2-1)*.03)/1.03;samples[i]=smooth*3;}
    this.wind=this.context.createBufferSource();this.wind.buffer=buffer;this.wind.loop=true;this.windGain=this.context.createGain();this.windGain.gain.value=0;this.wind.connect(this.windGain);this.windGain.connect(this.bus);this.wind.start();
   }
   void this.context.resume().catch(()=>{});
  }catch{/* Audio is optional; gameplay never depends on its availability. */}
 }
 setEnabled(enabled:boolean){this.enabled=enabled;this.volume();}
 setPaused(paused:boolean){this.paused=paused;this.volume();}
 private volume(){if(this.context&&this.bus)this.bus.gain.setTargetAtTime(this.enabled && !this.paused ? .12 : 0,this.context.currentTime,.025);}
 update(state:EquipmentState,progress:number) {
  const ctx=this.context;
  if(ctx&&this.servo&&this.servoGain) {
   const busy=state==='EQUIPPING'||state==='UNEQUIPPING';
   this.servo.frequency.setTargetAtTime(90+progress*120,ctx.currentTime,.03);
   this.servoGain.gain.setTargetAtTime(busy ? .12 : 0,ctx.currentTime,.04);
   const complete=(this.last==='EQUIPPING'&&state==='HERO')||(this.last==='UNEQUIPPING'&&state==='CEO');
   if(complete&&this.enabled&&!this.paused&&this.bus)for(let i=0;i<2;i++) {
    const tone=ctx.createOscillator(),gain=ctx.createGain(),time=ctx.currentTime+i*.12;
    tone.frequency.value=state==='HERO'?440+i*220:440-i*110;tone.connect(gain);gain.connect(this.bus);
    gain.gain.setValueAtTime(0,time);gain.gain.linearRampToValueAtTime(.25,time+.02);gain.gain.exponentialRampToValueAtTime(.001,time+.2);
    tone.start(time);tone.stop(time+.22);tone.onended=()=>{tone.disconnect();gain.disconnect();};
   }
  }
  this.last=state;
 }
 flight(mode:string,speed:number,boost:boolean,landing:string|null){
  const ctx=this.context;
  if(ctx&&this.thrust&&this.thrustGain&&this.windGain){const flying=mode==='AIRBORNE';this.thrust.frequency.setTargetAtTime((boost?70:48)+speed*.45,ctx.currentTime,.15);this.thrustGain.gain.setTargetAtTime(flying?.25:0,ctx.currentTime,.12);this.windGain.gain.setTargetAtTime(Math.min(.8,speed/160),ctx.currentTime,.18);
   if(mode==='GROUNDED'&&this.lastMode!=='GROUNDED'&&landing&&this.enabled&&!this.paused&&this.bus){const tone=ctx.createOscillator(),gain=ctx.createGain();tone.frequency.setValueAtTime(landing==='safe'?120:70,ctx.currentTime);tone.frequency.exponentialRampToValueAtTime(35,ctx.currentTime+.25);gain.gain.setValueAtTime(.5,ctx.currentTime);gain.gain.exponentialRampToValueAtTime(.001,ctx.currentTime+.3);tone.connect(gain);gain.connect(this.bus);tone.start();tone.stop(ctx.currentTime+.32);tone.onended=()=>{tone.disconnect();gain.disconnect();};}}
  this.lastMode=mode;
 }
 dispose(){this.thrust?.stop();this.wind?.stop();this.servo?.stop();void this.context?.close().catch(()=>{});}
}
