import type {Simulation} from '../simulation/Simulation';
import type {DayController} from '../gameplay/DayController';
import type {Weapons} from '../gameplay/Weapons';
import type { WebGLRenderer } from 'three';
import type { PlayerController } from '../player/PlayerController';
import type { FixedStepLoop } from './FixedStepLoop';
import type { EquipmentController } from '../player/EquipmentController';
import type { Facility } from '../world/WorldDefinition';
import type { RegionStreamer } from '../world/RegionStreamer';
import type {JourneyController} from '../objectives/JourneyController';

export function distribution(values: number[]) {
  const sorted = [...values].sort((a,b) => a-b);
  const percentile = (p: number) => sorted[Math.max(0,Math.ceil(sorted.length*p)-1)] ?? 0;
  return { count:sorted.length, medianMs:percentile(0.5), p95Ms:percentile(0.95), p99Ms:percentile(0.99), maxMs:percentile(1), over33ms:values.filter(v=>v>33.34).length, over50ms:values.filter(v=>v>50).length };
}
const heapBytes = () => (performance as Performance & {memory?: {usedJSHeapSize:number}}).memory?.usedJSHeapSize ?? null;

/** Explicit ?diagnostics=1 only. Read-only observations; never moves the player. */
export class FlightDiagnostics {
  private recording = false;
  private intervals: number[] = [];
  private cpu: number[] = [];
  private heaps: number[] = [];
  private heapTimeline: {seconds:number; bytes:number}[] = [];
  private start = 0;
  private droppedStart = 0;
  private recoveryStart = 0;
  private label = '';
  private lastActive = false;
  private maxCalls = 0;
  private maxTriangles = 0;
  private maxGeometries = 0;
  private maxTextures = 0;
  private distance = 0;

  constructor(private renderer: WebGLRenderer, private player: PlayerController, private loop: FixedStepLoop, private loading: Record<string,number>,private equipment?:EquipmentController,private facility?:Facility,private streaming?:RegionStreamer,private journey?:JourneyController,private day?:DayController,private weapons?:Weapons,private life?:Simulation,private view?:{yaw:number;pitch:number}) {}

  begin(label: string) {
    this.label = label; this.recording = true; this.intervals = []; this.cpu = []; this.heaps = []; this.heapTimeline = [];
    this.start = performance.now(); this.droppedStart = this.loop.droppedSeconds; this.recoveryStart = this.player.recoveryCount;
    this.lastActive = false; this.maxCalls = 0; this.maxTriangles = 0; this.maxGeometries = 0; this.maxTextures = 0; this.distance = 0;
    this.sampleHeap();
  }

  private sampleHeap() {
    const bytes = heapBytes();
    if (bytes !== null) { this.heaps.push(bytes); this.heapTimeline.push({ seconds:(performance.now()-this.start)/1000, bytes }); }
  }

  moved(meters: number) { if (this.recording) this.distance += meters; }

  frame(intervalMs: number, cpuMs: number, active: boolean) {
    if (!this.recording) return;
    // Bound recording to 36,000 active frames; callers receive an explicit cap flag.
    if (active && this.lastActive && this.intervals.length < (this.streaming?120_000:36_000)) {
      this.intervals.push(intervalMs); this.cpu.push(cpuMs);
      const info = this.renderer.info;
      this.maxCalls = Math.max(this.maxCalls,info.render.calls); this.maxTriangles = Math.max(this.maxTriangles,info.render.triangles);
      this.maxGeometries = Math.max(this.maxGeometries,info.memory.geometries); this.maxTextures = Math.max(this.maxTextures,info.memory.textures);
      if (this.intervals.length % 60 === 0) this.sampleHeap();
    }
    this.lastActive = active;
  }

  state() {
    return {render:{drawCalls:this.renderer.info.render.calls,triangles:this.renderer.info.render.triangles,geometries:this.renderer.info.memory.geometries,textures:this.renderer.info.memory.textures}, view:this.view?{yaw:this.view.yaw,pitch:this.view.pitch}:undefined,life:this.life?{...this.life.snapshot(),rate:this.life.clock.rate,label:this.life.clock.label}:undefined,position:this.player.position.toArray(), velocity:this.player.velocity.toArray(), mode:this.player.mode,
      surface:this.player.surfaceId, agl:this.player.heightAboveSurface, landing:this.player.lastLanding, recoveries:this.player.recoveryCount,
      day:this.day?.snapshot(),weapons:this.weapons?.snapshot(),incidentCenter:this.weapons?.center.toArray(),equipment:this.equipment?.state,progress:this.equipment?.progress,completedCycles:this.equipment?.completedCycles,streaming:this.streaming?.snapshot(),destinations:this.streaming?.playable.destinations,journey:this.journey?.snapshot(),company:this.journey?{office:this.journey.company.office.toArray(),lift:this.journey.company.lift?.toArray(),rooms:this.journey.company.rooms?.map(r=>({id:r.id,lift:r.lift.toArray(),seat:r.seat.toArray(),floorY:r.floorY})),meal:this.journey.company.activities?.meal.toArray(),terrace:this.journey.company.terrace.toArray(),station:this.journey.company.station.position.toArray(),floorY:this.journey.company.floorY}:undefined,
      facility:this.facility?{meal:this.facility.activities?.meal.toArray(),bed:this.facility.activities?.bed?.toArray(),office:this.facility.office.toArray(),station:this.facility.station.position.toArray(),terrace:this.facility.terrace.toArray(),yaw:this.facility.yaw,floorY:this.facility.floorY}:null };
  }

  finish() {
    this.recording = false; this.sampleHeap();
    const gl = this.renderer.getContext(), debug = gl.getExtension('WEBGL_debug_renderer_info');
    return { label:this.label, loading:this.loading, wallSeconds:(performance.now()-this.start)/1000,
      frameIntervals:distribution(this.intervals), appCpu:distribution(this.cpu), capped:this.intervals.length===(this.streaming?120_000:36_000),
      distanceMeters:this.distance, droppedSimulationSeconds:this.loop.droppedSeconds-this.droppedStart, recoveries:this.player.recoveryCount-this.recoveryStart,
      resources:{maxDrawCalls:this.maxCalls,maxTriangles:this.maxTriangles,maxGeometries:this.maxGeometries,maxTextures:this.maxTextures,colliders:this.player.physics.world.colliders.len(),residentRegions:this.streaming?.residents.size??1},
      heap:{firstBytes:this.heaps[0]??null,lastBytes:this.heaps.at(-1)??null,peakBytes:this.heaps.length?Math.max(...this.heaps):null,timeline:this.heapTimeline},
      environment:{userAgent:navigator.userAgent,hardwareConcurrency:navigator.hardwareConcurrency,viewport:[innerWidth,innerHeight],drawingBuffer:[gl.drawingBufferWidth,gl.drawingBufferHeight],pixelRatio:this.renderer.getPixelRatio(),gpu:debug?gl.getParameter(debug.UNMASKED_RENDERER_WEBGL):'unavailable'},
      finalState:this.state(), notes:'Frame intervals include scheduling and GPU backpressure. CPU is JS simulation/HUD/render submission, not GPU duration. JS heap excludes full WASM/GPU/browser memory. Regional residency and shifts are reported in finalState.streaming when enabled.' };
  }
}

declare global { interface Window { __flightDiagnostics?: Pick<FlightDiagnostics,'begin'|'finish'|'state'> } }
