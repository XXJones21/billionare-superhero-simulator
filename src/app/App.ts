import {Simulation} from '../simulation/Simulation';
import {SaveGame} from '../simulation/SaveGame';
import {LifeRuntime} from '../simulation/LifeRuntime';
import {DayNightCycle} from '../presentation/DayNightCycle';
import {activityMarkers} from '../presentation/ActivityMarkers';
import { ACESFilmicToneMapping, BufferGeometry, Material, Mesh, LineSegments, Scene, SRGBColorSpace, Texture, WebGLRenderer } from 'three';
import { RollController } from '../camera/RollController';
import { CameraRig } from '../camera/CameraRig';
import { InputManager, idleInput } from '../input/InputManager';
import { CollisionWorld } from '../physics/CollisionWorld';
import { PlayerController } from '../player/PlayerController';
import { HUD } from '../ui/HUD';
import { buildPlayground } from '../world/playground';
import { solids } from '../world/worldData';
import { loadSFSample } from '../world/sfSample';
import type { WorldDefinition } from '../world/WorldDefinition';
import {nearestFacility} from '../world/WorldDefinition';
import { Vector3 } from 'three';
import { FixedStepLoop } from './FixedStepLoop';
import { FlightDiagnostics } from './FlightDiagnostics';
import { EquipmentController } from '../player/EquipmentController';
import { AssemblyBay } from '../presentation/AssemblyBay';
import { AssemblyAudio } from '../presentation/AssemblyAudio';
import { loadBayWorld } from '../world/RegionStreamer';
import {DayController} from '../gameplay/DayController';
import {Weapons} from '../gameplay/Weapons';
import {CombatPresentation} from '../gameplay/CombatPresentation';
import {JourneyController} from '../objectives/JourneyController';

export class App {
  private renderer: WebGLRenderer;
  private scene = new Scene();
  private rig = new CameraRig();
  private roll = new RollController();
  private input = new InputManager();
  private loop = new FixedStepLoop();
  private paused = true;
  private hasStarted = false;
  private lastTime = 0;
  private frame = 0;
  private events = new AbortController();
  private diagnostics?: FlightDiagnostics;
  private equipment:EquipmentController;
  private assemblies:AssemblyBay[]=[];
  private journey?:JourneyController;
  private audio=new AssemblyAudio();
  private day?:DayController;
  private weapons?:Weapons;
  private combat?:CombatPresentation;
  private wasLoading=false;
  private life?:LifeRuntime;
  private daylight?:DayNightCycle;

  constructor(private root: HTMLElement, private hud: HUD, private player: PlayerController, private world: WorldDefinition, loading: Record<string,number> = {},lifeState?:{sim:Simulation;saves:SaveGame}) {
    this.equipment=new EquipmentController(world.id!=='tower'&&world.id!=='bay');
    this.renderer = new WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
    this.renderer.outputColorSpace = SRGBColorSpace;
    this.renderer.toneMapping = ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.05;
    this.renderer.domElement.setAttribute('aria-label', 'First-person flight playground');
    root.prepend(this.renderer.domElement);
    world.build(this.scene);
    world.streaming?.attach(this.scene,this.player.physics);
    if(world.streaming)this.rig.camera.far=4500;
    this.scene.add(this.rig.camera);
    for(const [i,f] of (world.facilities??(world.facility?[world.facility]:[])).entries()){const assembly=new AssemblyBay(f,i===0?this.rig.camera:undefined);this.assemblies.push(assembly);(world.renderRoot??this.scene).add(assembly.root);}
    const home=world.facilities?.find(f=>f.id==='hillside-estate'),company=world.facilities?.find(f=>f.id==='foundry-tower');if(home&&company){this.journey=new JourneyController(home,company);this.day=new DayController(home,company);this.weapons=new Weapons(home.terrace.clone().add(new Vector3(450,180,-350)),player.physics.segmentObstruction);this.combat=new CombatPresentation();(world.renderRoot??this.scene).add(this.combat.root);}
    if(lifeState&&this.weapons){
      this.day=undefined;
      this.life=new LifeRuntime(root,lifeState.sim,lifeState.saves,player,this.equipment,world,this.weapons,open=>this.captureInterface(open));
      (world.renderRoot??this.scene).add(activityMarkers(world.facilities??[]));
    }
    if(world.environment)this.daylight=new DayNightCycle(this.scene,world.environment);
    this.input.yaw = world.yaw;
    this.hud.configureWorld(world,!!this.life);
    this.loadSettings();
    this.resize();
    this.bindEvents();
    if (new URLSearchParams(location.search).get('diagnostics') === '1') {
      loading.readyMs = performance.now();
      this.diagnostics = new FlightDiagnostics(this.renderer,this.player,this.loop,loading,this.equipment,world.facility,world.streaming,this.journey,this.day,this.weapons,this.life?.sim,this.input);
      window.__flightDiagnostics = this.diagnostics;
    }
    hud.ready();
    hud.setPaused(true, false);
    if (!matchMedia('(pointer: fine)').matches) hud.showError('Keyboard and mouse required. Touch flight is not available in this build.');
    this.animate(0);
  }

  static async create(root: HTMLElement, hud: HUD): Promise<App> {
    const start = performance.now();
    const selected=new URLSearchParams(location.search).get('world')??'bay';
    let lifeState:{sim:Simulation;saves:SaveGame}|undefined;
    if(selected==='bay'&&new URLSearchParams(location.search).get('life')!=='0'){
      const saves=new SaveGame({getItem:k=>localStorage.getItem(k),setItem:(k,v)=>localStorage.setItem(k,v),removeItem:k=>localStorage.removeItem(k)});
      const sim=saves.load()??new Simulation();lifeState={sim,saves};
      if(new URLSearchParams(location.search).get('start')==='foundry')sim.anchor='company';
    }
    const world: WorldDefinition = selected==='bay'?await loadBayWorld(lifeState?lifeState.sim.anchor==='company':new URLSearchParams(location.search).get('start')==='foundry'):selected !== 'playground' ? await loadSFSample(selected!=='sf') : {
      id: 'playground', boxes: solids, meshes: [], spawn: PlayerController.spawn(),
      bounds: { minX: -850, maxX: 850, minZ: -850, maxZ: 850 },
      destination: { position: new Vector3(0, 28.1, -140), name: 'ROOFTOP PAD' }, yaw: 0, build: buildPlayground,
    };
    const worldReady = performance.now();
    const physics = await CollisionWorld.create(world.boxes, world.spawn, world.meshes);
    try { return new App(root, hud, new PlayerController(physics, world.bounds, world.isWater,world.streaming?.hasCoverage), world, {worldLoadAndGeometryMs:worldReady-start,physicsMs:performance.now()-worldReady},lifeState); }
    catch (error) { physics.dispose(); throw error; }
  }

  private bindEvents(): void {
    const options = { signal: this.events.signal };
    const canvas = this.renderer.domElement;
    this.hud.start.addEventListener('click', async () => {
      if(this.life?.sim.activity&&!this.life.sim.activity.live){this.life.panel.open();return;}
      this.life?.panel.close(false);
      this.hud.showError('');
      this.audio.unlock();
      try {
        if (!canvas.requestPointerLock) throw new Error('Pointer lock is unavailable in this browser.');
        await canvas.requestPointerLock();
      } catch {
        this.hud.showError('Mouse capture was unavailable. Click Resume again, or open this page in desktop Chrome or Edge.');
      }
    }, options);
    document.addEventListener('pointerlockchange', () => {
      if (document.pointerLockElement === canvas) this.resume(); else if(this.life?.panel.panel.hidden!==false)this.pause();
    }, options);
    document.addEventListener('pointerlockerror', () => this.hud.showError('Mouse capture failed. Click the flight button again to retry.'), options);
    window.addEventListener('blur', () => this.pause(), options);
    document.addEventListener('visibilitychange', () => { if (document.hidden) this.pause(); }, options);
    window.addEventListener('keydown', (event) => { if (event.code === 'Escape') {this.life?.panel.close(false);this.pause();} }, options);
    window.addEventListener('keydown',event=>{
      if(event.code==='KeyL'&&!event.repeat&&!(event.target instanceof HTMLInputElement)&&!(event.target instanceof HTMLSelectElement)){if(this.life?.panel.panel.hidden)this.life.panel.open();else this.life?.panel.close();}
      if(event.code==='KeyT')this.world.streaming?.retry();
      if(event.code==='KeyR'&&this.world.streaming?.holding)this.resetPlayer();
      if(event.code==='KeyN'&&!event.repeat&&!this.paused)this.hud.nextDestination();
      if(event.code==='KeyJ'&&!this.paused)this.hud.trackJourney();
    },options);
    window.addEventListener('resize', () => this.resize(), options);
    this.hud.reset.addEventListener('click', () => this.resetPlayer(), options);
    for (const element of [this.hud.sensitivity, this.hud.invert, this.hud.reduced, this.hud.quality,this.hud.sound,this.hud.assemblyMotion]) {
      element.addEventListener('input', () => { this.applySettings(); this.saveSettings(); this.resize(); }, options);
    }
    canvas.addEventListener('webglcontextlost', (event) => {
      event.preventDefault(); this.pause(); this.hud.start.disabled = true;
      this.hud.showError('The graphics context was lost. Reload this page to restart the prototype.');
    }, options);
  }

  private captureInterface(open:boolean):void {
    this.input.clear();this.input.active=false;
    if(open){if(document.pointerLockElement===this.renderer.domElement)document.exitPointerLock();}
    else if(!this.paused){void this.renderer.domElement.requestPointerLock().catch(()=>this.pause());}
  }

  private pause(): void {
    this.paused = true;
    this.audio.setPaused(true);
    this.input.active = false;
    this.input.clear();
    this.loop.reset();
    this.player.previous.copy(this.player.position);
    this.roll.previous = this.roll.angle;
    if (document.pointerLockElement === this.renderer.domElement) document.exitPointerLock();
    this.hud.setPaused(true, this.hasStarted);
    if(this.life)this.life.saves.save(this.life.sim);
  }

  private resetPlayer():void {
    this.player.reset(this.world.facility&&this.world.id!=='sf'?'Returned to office · CEO Mode':'Returned to launch pad');
    this.equipment.reset();this.roll.reset();this.input.clear();
    this.journey?.reset();this.day?.recovery();this.life?.recovery();this.weapons?.clear();
  }

  private resume(): void {
    this.input.clear();
    this.input.active = !this.world.streaming?.holding&&this.life?.panel.panel.hidden!==false;
    this.loop.reset();
    this.lastTime = performance.now();
    this.paused = false;
    this.audio.setPaused(false);
    this.hasStarted = true;
    this.hud.setPaused(false, true);
  }

  private applySettings(): void {
    this.input.sensitivity = Number(this.hud.sensitivity.value);
    this.input.invertY = this.hud.invert.checked;
    this.rig.reducedMotion = this.hud.reduced.checked;
    this.audio.setEnabled(this.hud.sound.checked);
  }

  private loadSettings(): void {
    try {
      const settings: unknown = JSON.parse(localStorage.getItem('bss-settings-v1') ?? '{}');
      if (settings && typeof settings === 'object') {
        const values = settings as Record<string, unknown>;
        if (typeof values.sensitivity === 'number' && values.sensitivity >= 0.25 && values.sensitivity <= 2) this.hud.sensitivity.value = String(values.sensitivity);
        if (typeof values.invert === 'boolean') this.hud.invert.checked = values.invert;
        if (typeof values.reduced === 'boolean') this.hud.reduced.checked = values.reduced;
        if (typeof values.sound === 'boolean') this.hud.sound.checked = values.sound;
        if (typeof values.assemblyMotion === 'boolean') this.hud.assemblyMotion.checked = values.assemblyMotion;
        if (['0.75', '1', '1.5'].includes(String(values.quality))) this.hud.quality.value = String(values.quality);
      }
    } catch { /* Settings are optional; unavailable or invalid storage uses defaults. */ }
    this.applySettings();
  }

  private saveSettings(): void {
    try {
      localStorage.setItem('bss-settings-v1', JSON.stringify({ sensitivity: this.input.sensitivity, invert: this.input.invertY, reduced: this.rig.reducedMotion, quality: this.hud.quality.value,sound:this.hud.sound.checked,assemblyMotion:this.hud.assemblyMotion.checked }));
    } catch { /* Private/embedded browsers can deny storage without preventing play. */ }
  }

  private resize(): void {
    this.renderer.setPixelRatio(Math.min(devicePixelRatio, Number(this.hud.quality.value)));
    this.renderer.setSize(window.innerWidth, window.innerHeight);
    this.rig.resize(window.innerWidth, window.innerHeight);
  }

  private animate = (time: number): void => {
    const cpuStart = this.diagnostics ? performance.now() : 0;
    const dt = Math.max(0, (time - this.lastTime) / 1000);
    this.lastTime = time;
    let alpha = 1;
    this.world.streaming?.update(this.player.position,this.player.velocity);
    const loading=this.world.streaming?.holding??false;
    if(loading!==this.wasLoading){this.input.clear();this.input.active=!loading&&!this.paused&&this.life?.panel.panel.hidden!==false;this.loop.reset();this.wasLoading=loading;}
    if (!this.paused&&!loading) {
      alpha = this.loop.advance(dt, (step) => {
        this.world.streaming?.rebase(this.player.position);
        const recoveries = this.player.recoveryCount;
        let input = this.input.sample();
        if(this.life?.rooms.locked)input={...idleInput(),interact:input.interact,cancel:input.cancel};
        if(input.reset){this.resetPlayer();return;}
        this.equipment.step(input,{position:this.player.position,grounded:this.player.mode==='GROUNDED',station:nearestFacility(this.world,this.player.position)?.station},step);
        this.player.step(this.equipment.busy?{...input,toggleFlight:false}:input, this.input.yaw, this.input.pitch, step,this.equipment.canFly);
        this.diagnostics?.moved(this.player.position.distanceTo(this.player.previous));
        this.roll.step(input.roll, input.level, this.player.mode === 'AIRBORNE'&&this.equipment.canFly, step);
        if (this.player.recoveryCount !== recoveries) { this.input.clear(); this.roll.reset();this.equipment.reset();this.journey?.reset();this.day?.recovery();this.life?.recovery();this.weapons?.clear(); }
        if(this.day&&this.weapons){
          const context={position:this.player.position,ceo:this.equipment.state==='CEO',grounded:this.player.mode==='GROUNDED'},before=this.day.phase;
          if(input.respond||input.brief)this.day.start(!!input.brief,context);
          if(input.office)this.day.office(context);if(input.upgrade)this.day.upgrade(context);if(input.nextDay)this.day.next(context);
          if(before==='AVAILABLE'&&this.day.phase==='ACTIVE')this.weapons.begin();
          this.day.step(step);
          const active=this.day.phase==='ACTIVE',enabled=active&&this.equipment.canFly;
          const from=this.player.position.clone().add(new Vector3(0,.8,0)),direction=new Vector3(-Math.sin(this.input.yaw)*Math.cos(this.input.pitch),Math.sin(this.input.pitch),-Math.cos(this.input.yaw)*Math.cos(this.input.pitch));
          if(active){this.weapons.step(step,from,direction,enabled);if(input.fire)this.weapons.pulse(from,direction,enabled,this.day.upgraded);if(input.guided)this.weapons.guided(from,direction,enabled);if(this.weapons.remaining===0)this.day.resolve();}
          else this.weapons.clear();
        }
        this.life?.step(step,input,this.input.yaw,this.input.pitch);
        this.journey?.step(this.player.position,this.player.mode,this.player.lastLanding,this.equipment.state,step);
      });
    }
    if(this.life?.rooms.lookYaw!==undefined){this.input.yaw=this.life.rooms.lookYaw;this.input.pitch=0;this.life.rooms.lookYaw=undefined;}
    const roll = this.roll.sample(alpha);
    this.rig.update(this.player, this.input.yaw, this.input.pitch, alpha, roll);
    if(this.life?.rooms.seated)this.rig.camera.position.y-=.5;
    if(this.life)this.hud.lifeDestination(this.life.destination());
    this.hud.update(this.player, this.input.yaw, this.input.pitch, roll, this.rig.camera,this.equipment,this.life?undefined:this.journey,this.day,this.weapons);
    if(this.world.streaming&&this.rig.camera.far!==this.world.streaming.farClip){this.rig.camera.far=this.world.streaming.farClip;this.rig.camera.updateProjectionMatrix();}
    this.daylight?.update(this.life?.sim.clock.hour??12,this.rig.camera.position);
    if(this.life)this.life.render(this.paused,loading,this.rig.camera);
    this.assemblies.forEach(a=>a.update(this.equipment,this.player.position,!this.hud.assemblyMotion.checked));
    this.audio.setPaused(this.paused||loading);
    this.audio.update(this.equipment.state,this.equipment.progress);
    this.audio.flight(this.player.mode,this.player.velocity.length(),this.player.boosted,this.player.lastLanding);
    if(this.combat&&this.weapons)this.combat.update(this.weapons);
    this.renderer.render(this.scene, this.rig.camera);
    this.diagnostics?.frame(dt*1000,performance.now()-cpuStart,!this.paused);
    this.frame = requestAnimationFrame(this.animate);
  };

  dispose(): void {
    cancelAnimationFrame(this.frame);
    if (document.pointerLockElement === this.renderer.domElement) document.exitPointerLock();
    this.life?.dispose();this.events.abort(); this.input.dispose();this.world.streaming?.dispose(); this.player.physics.dispose();this.audio.dispose();
    if (window.__flightDiagnostics === this.diagnostics) delete window.__flightDiagnostics;
    const geometries = new Set<BufferGeometry>();
    const materials = new Set<Material>();
    const textures=new Set<Texture>();
    this.scene.traverse((object) => {
      if (object instanceof Mesh || object instanceof LineSegments) {
        geometries.add(object.geometry);
        for (const material of Array.isArray(object.material) ? object.material : [object.material]) {materials.add(material);for(const value of Object.values(material))if(value instanceof Texture)textures.add(value);}
      }
    });
    geometries.forEach((geometry) => geometry.dispose());
    materials.forEach((material) => material.dispose());
    textures.forEach(texture=>texture.dispose());
    this.renderer.dispose(); this.root.replaceChildren();
  }
}
