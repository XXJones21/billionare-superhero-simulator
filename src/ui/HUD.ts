import type {Vector3} from 'three';
import {projectDirection} from './hudMath';
import type {DayController} from '../gameplay/DayController';

import type {Weapons} from '../gameplay/Weapons';

import type { WorldDefinition } from '../world/WorldDefinition';

import {nearestFacility} from '../world/WorldDefinition';

import type {JourneyController} from '../objectives/JourneyController';

import type { PerspectiveCamera } from 'three';

import { FlightInstruments } from './FlightInstruments';

import type { PlayerController } from '../player/PlayerController';

import type { EquipmentController } from '../player/EquipmentController';



export class HUD {

  readonly start: HTMLButtonElement;

  readonly reset: HTMLButtonElement;

  readonly sensitivity: HTMLInputElement;

  readonly invert: HTMLInputElement;

  readonly reduced: HTMLInputElement;

  readonly quality: HTMLSelectElement;

  readonly sound:HTMLInputElement;

  readonly assemblyMotion:HTMLInputElement;

  private overlay: HTMLElement;

  private status: HTMLElement;

  private speed: HTMLElement;

  private altitude: HTMLElement;

  private mode: HTMLElement;

  private telemetry: HTMLElement;

  private instruments: FlightInstruments;

  private footControls: HTMLElement;

  private error: HTMLElement;

  private world?: WorldDefinition;

  private destinationIndex=0;

  private followJourney=true;

  private journeyPhase='';



  constructor(root: HTMLElement) {

    root.insertAdjacentHTML('beforeend', `

      <header class="topbar">

        <div class="brand"><span class="brand-symbol">B<span>↗</span></span><div>BILLIONAIRE<br><span>SUPERHERO SIMULATOR</span></div></div>

        <div class="build-badge"><span class="live-dot"></span> TECH ARCHETYPE <span class="divider">/</span> BUILD 0.8.4</div>

      </header>

      <div id="world-label" class="world-label"><span class="small-label">FIRST FLIGHT</span><span>Private proving ground</span><small>Movement playground · synthetic geometry</small></div>

      <svg id="instruments" class="instruments" aria-label="Flight attitude and navigation instruments"></svg>

      <div id="destination" class="destination"></div>

      <section id="day-panel" class="day-panel" hidden aria-label="Daily responsibility"></section>

      <div id="target-lock" class="target-lock" hidden></div>
      <section id="weapon-panel" class="weapon-panel" hidden></section>

      <section id="journey-panel" class="journey-panel" hidden><span id="journey-message"></span><small id="journey-stats"></small></section>

      <section id="equipment-panel" class="equipment-panel" aria-label="Equipment station"><small id="identity">HERO MODE</small><div id="station-prompt"></div><progress id="equip-progress" max="1" value="0" hidden></progress><p id="equipment-message"></p></section>

      <div id="telemetry" class="telemetry" data-paused="true">

        <div class="speed-readout"><span class="small-label">SPD · KM/H</span><strong id="speed">000</strong></div>

        <div class="altitude-readout"><span class="small-label">ALT · AGL M</span><strong id="height">0.0</strong></div>

      </div>

      <div class="state-panel"><span id="mode" class="mode">GROUNDED</span><p id="flight-status">Preparing flight systems…</p></div>

      <footer class="flight-footer"><span id="context-controls"></span><span><kbd>ESC</kbd> PAUSE & SETTINGS</span></footer>

      <section class="menu-overlay" id="menu" aria-label="Flight controls">

        <div class="menu-copy">

          <div class="chapter">01 <span>THE TECHNOLOGY PATH</span></div>

          <h1>Money bought<br>the suit.<br><em>Learn to fly.</em></h1>

          <p class="intro">Take the first prototype off the pad. Find your hover, feel the momentum, and bring it home in one piece.</p>

          <button id="start" class="primary-button" disabled>Preparing flight systems… <span>↗</span></button>

          <p id="error" class="error" role="alert"></p>

          <p id="scope-note" class="scope-note">MOVEMENT FOUNDATION · SUIT ALREADY EQUIPPED<br>Open Foundry penthouse for the CEO / Hero loop.</p>

          <nav class="world-links" aria-label="Choose playable area"><a href="?world=bay">Bay Area / estate ↗</a><a href="?world=bay&life=0">Legacy 07 incident probe</a><a href="?world=tower">Original tower slice</a><a href="?world=sf">SF survey · equipped</a><a href="?world=playground">Movement playground</a><a href="docs/CREDITS.html">Map & asset credits</a><a href="docs/billionaire-superhero.html">Living design document ↗</a></nav>

        </div>

        <aside class="controls-card">

          <div class="card-heading"><span class="small-label">PILOT BRIEFING</span><span class="card-index">01—09</span></div>

          <div class="control-row"><span>Walk / apply thrust</span><span><kbd>W</kbd><kbd>A</kbd><kbd>S</kbd><kbd>D</kbd></span></div>

          <div class="control-row"><span>Look / steer</span><span class="key-word">MOUSE</span></div>

          <div class="control-row"><span>Jump / ascend</span><kbd>SPACE</kbd></div>

          <div class="control-row"><span>Engage / disengage flight</span><kbd>F</kbd></div>

          <div class="control-row"><span>Descend</span><kbd>C</kbd></div>

          <div class="control-row"><span>Sprint / forward boost</span><kbd>SHIFT + W</kbd></div>

          <div class="control-row"><span>Brake into hover</span><kbd>X</kbd></div>

          <div class="control-row"><span>Roll left / right</span><kbd>Q / E</kbd></div>

          <div class="control-row"><span>Level wings</span><kbd>Z</kbd></div>

          <p class="pilot-tip">Space jumps on foot. F launches; press again to fall. Q/E holds a bank when released; hold Z to level. Brake before landing.</p>

          <details><summary>Comfort & display <span>+</span></summary>

            <label>Mouse sensitivity <input id="sensitivity" type="range" min="0.25" max="2" step="0.05" value="1" /></label>

            <label>Invert vertical look <input id="invert" type="checkbox" /></label>

            <label>Disable speed FOV effect <input id="reduced" type="checkbox" checked /></label>

            <label>Suit & environment sound <input id="sound" type="checkbox" checked /></label>

            <label>Disable assembly motion <input id="assembly-motion" type="checkbox" /></label>

            <label>Render quality <select id="quality"><option value="1">Balanced</option><option value="1.5">High</option><option value="0.75">Low</option></select></label>

          </details>

          <button id="reset" class="text-button">↺ Return to launch pad <kbd>R</kbd></button>

          <small class="desktop-note">Desktop keyboard + mouse · Escape releases the pointer</small>

        </aside>

      </section>

    `);

    const get = <T extends HTMLElement>(id: string) => root.querySelector<T>(`#${id}`)!;

    this.start = get('start'); this.reset = get('reset'); this.sensitivity = get('sensitivity');

    this.invert = get('invert'); this.reduced = get('reduced'); this.quality = get('quality');

    this.sound=get('sound');this.assemblyMotion=get('assembly-motion');

    this.overlay = get('menu'); this.status = get('flight-status'); this.speed = get('speed');

    this.altitude = get('height'); this.mode = get('mode'); this.telemetry = get('telemetry');

    this.instruments = new FlightInstruments(root.querySelector<SVGSVGElement>('#instruments')!, get('destination'));

    this.footControls = get('context-controls'); this.error = get('error');

  }



  configureWorld(world: WorldDefinition,lifeMode=false): void {

    this.world = world;

    this.instruments.waypoint = world.destination;

    this.telemetry.dataset.world = world.id;

    if (world.id === 'sf' || world.id==='tower') {

      document.querySelector('#world-label')!.innerHTML = '<span class="small-label">SAN FRANCISCO · DATA SAMPLE</span><span>Downtown / Market Street</span><small>2 km × 2 km · DataSF historical footprints + USGS</small>';

      document.querySelector('.intro')!.textContent = 'Fly the first downtown survey: real building footprints, streets, shoreline, and sampled USGS terrain. Start on the marked survey roof.';

      document.querySelector('#scope-note')!.innerHTML = 'SF SAMPLE · SUIT ALREADY EQUIPPED<br>DataSF (PDDL) + USGS 3DEP · simplified roofs and road widths';

      this.reset.firstChild!.textContent = '↺ Return to survey roof ';

    }

    if(world.id==='tower'||world.id==='bay') {

      document.querySelector('#world-label')!.innerHTML='<span class="small-label">FOUNDRY TOWER</span><span>Executive workshop / Market Street</span><small>Fictional penthouse · adapted landmark footprint</small>';

      document.querySelector('h1')!.innerHTML='Two lives.<br>One city.<br><em>Suit up.</em>';

      document.querySelector('.intro')!.textContent='Start in your penthouse office. Walk straight to the lit assembly bay, press V to suit up, then head through the workshop to the flight terrace. Return to the bay to remove the suit.';

      document.querySelector('#scope-note')!.innerHTML='CEO MODE → ASSEMBLY → HERO MODE<br>V use station · B cancel · walking away cancels';

      this.reset.firstChild!.textContent='↺ Restart in office (CEO) ';

    }

    if(world.id==='bay'){

      document.querySelector('#world-label small')!.textContent='SF playable / Oakland scenery · real scale · N selects destination';

      document.querySelector('#scope-note')!.innerHTML='REGIONAL FLIGHT · N selects survey destination · T retries loading<br>© OpenStreetMap contributors / Overture Maps Foundation (ODbL) · DataSF + USGS';

      document.querySelector('.intro')!.textContent='Suit up in Foundry Tower, then explore San Francisco neighborhoods, with Oakland scenery across the bay. Press N to cycle named rooftop destinations. Nearby areas load as you fly; movement pauses safely if an area is not ready.';

      if(world.facility?.id==='hillside-estate'){

        document.querySelector('#world-label')!.innerHTML='<span class="small-label">BAY AREA · REGIONAL PROTOTYPE</span><span>San Francisco / estate corridor</span><small>Real scale · N explore destinations · J track journey</small>';

        document.querySelector('.intro')!.textContent='Begin at your hillside estate. Walk straight to the assembly ring and press V. Launch from the terrace, fly to Foundry Tower, land safely, then return home and remove the suit. The route spans about 25 km each way. N selects exploration destinations; J restores journey guidance. At either office, L opens life, agenda and debug time controls. Dining markers are at both bases; the rest marker is at home. LMB fires pulses; G fires a locked guided shot during incidents.';

      }

    }

    if(lifeMode){document.querySelector('.intro')!.textContent='Begin Monday at 07:00. Press L for your phone briefing. Fly to Foundry for the 09:00 review, remove the suit and take the office elevator to the boardroom, or attend remotely from home. Arrive early and prepare until the meeting. Commission a project, inspect the marked North Beach roof, then review what changed and rest. N explores other destinations. J restores your daily objective. Settings and debug time are inside L.';document.querySelector('#world-label small')!.textContent='SF playable · Oakland scenery · N explore · J daily objective';}
  }



  nextDestination():void {this.followLife=false;const destinations=this.world?.destinations;if(!destinations?.length)return;this.followJourney=false;this.destinationIndex=(this.destinationIndex+1)%destinations.length;const d=destinations[this.destinationIndex];this.instruments.waypoint={name:'EXPLORE · '+d.name,position:this.instruments.waypoint.position.clone().set(...d.position)};}

  private followLife=true;
  private lifeTarget:{name:string;position:Vector3}|null=null;
  lifeDestination(position:{name:string;position:Vector3}|null):void {if(this.lifeTarget?.name!==position?.name)this.followLife=true;this.lifeTarget=position;}

  trackJourney():void {this.followJourney=true;this.followLife=true;}



  ready(): void { this.start.disabled = false; this.start.innerHTML = (this.world?.facility?.id==='hillside-estate'?'Enter estate':this.world?.id==='tower'||this.world?.id==='bay'?'Enter penthouse':'Begin first flight')+' <span>↗</span>'; }

  showError(message: string): void { this.error.textContent = message; }



  setPaused(paused: boolean, hasStarted: boolean): void {

    this.overlay.hidden = !paused;

    this.telemetry.dataset.paused = String(paused);

    document.body.classList.toggle('playing', !paused);

    if (hasStarted) this.start.innerHTML = 'Resume flight <span>↗</span>';

  }



  update(player: PlayerController, yaw: number, pitch: number, roll: number, camera: PerspectiveCamera,equipment:EquipmentController,journey?:JourneyController,day?:DayController,weapons?:Weapons): void {

    const journeyPanel=document.querySelector<HTMLElement>('#journey-panel')!;journeyPanel.hidden=!journey;

    if(journey){if(this.journeyPhase!==journey.phase){this.journeyPhase=journey.phase;this.followJourney=true;}if(this.followJourney)this.instruments.waypoint=journey.target;document.querySelector('#journey-message')!.textContent='Optional commute · '+journey.message;document.querySelector('#journey-stats')!.textContent=`${(journey.distance/1000).toFixed(1)} km flown · ${Math.floor(journey.seconds/60)}:${String(Math.floor(journey.seconds%60)).padStart(2,'0')} · J track route`;}

    const dayPanel=document.querySelector<HTMLElement>('#day-panel')!,weaponPanel=document.querySelector<HTMLElement>('#weapon-panel')!;dayPanel.hidden=!day;weaponPanel.hidden=!day||day.phase!=='ACTIVE';

    if(day&&weapons){const office=day.atOffice({position:player.position,ceo:equipment.state==='CEO',grounded:player.mode==='GROUNDED'}),phase=day.phase;

      const instructions=phase==='AVAILABLE'?(office?'1 Respond now · 2 Brief board first (45 s)':'Optional incident · return to an office in CEO Mode to accept'):phase==='ACTIVE'?`${weapons.remaining} drones · ${Math.max(0,150-Math.floor(day.seconds))} s to contain · ${day.briefed?'Board briefed':day.boardMissed?'Board missed':'Board due in '+Math.max(0,180-Math.floor(day.seconds))+' s'}`:phase==='CLOSED'?(office?(day.upgraded?'Capacitor II installed · K New day':'U Capacitor upgrade (2 credits) · K New day'):'Return to office for upgrades / next day'):'Return to an office in CEO Mode · H debrief';

      dayPanel.innerHTML=`<small>DAY ${day.day} / ${phase==='AVAILABLE'?'CONTAINMENT ALERT':phase.replace('_',' ')}</small><strong>${instructions}</strong><span>${day.credits} credits · board trust ${day.trust}/5 · ${day.upgraded?'Capacitor II':'Capacitor I'} · session only</span><p>${day.message||'Three unmanned survey drones lost control near the estate. Contain them before the remote quarantine.'}</p>${phase==='ACTIVE'&&office&&!day.briefed&&!day.boardMissed?'<b>H · Board briefing (45 s)</b>':''}`;

      journeyPanel.hidden=phase==='ACTIVE'||phase==='RESOLVED'||phase==='FAILED';

      if(phase==='ACTIVE')this.instruments.waypoint={name:'CONTAINMENT · UNMANNED DRONES',position:weapons.center};

      else if(phase==='RESOLVED'||phase==='FAILED')this.instruments.waypoint={name:'HOME · RETURN / REMOVE SUIT / OFFICE',position:day.home.terrace};

      const lock=document.querySelector<HTMLElement>('#target-lock')!,target=weapons.target;lock.hidden=phase!=='ACTIVE'||!equipment.canFly||!target;
      if(target){const point=projectDirection(target.position.clone().sub(player.physics.origin).sub(camera.position),camera);lock.hidden=!point.front||Math.abs(point.x)>.95||Math.abs(point.y)>.9;lock.style.left=`${(point.x+1)*50}%`;lock.style.top=`${(point.y+1)*50}%`;lock.dataset.ready=String(weapons.lockProgress>=1);lock.innerHTML=`<span>DRONE ${target.id+1} / ${target.health}/3</span>`;}
      weaponPanel.innerHTML=`<b>${weapons.lockProgress>=1?'LOCK READY':weapons.lockId!==null?'ACQUIRING '+Math.round(weapons.lockProgress*100)+'%':'AIM AT A DRONE'}</b><span>LMB pulse · G guided / hold aim to lock</span><small>${weapons.message}</small>`;

    }

    this.speed.textContent = Math.round(player.velocity.length() * 3.6).toString().padStart(3, '0');

    this.altitude.textContent = Math.max(0, player.heightAboveSurface).toFixed(1);

    this.mode.textContent = player.boosted ? 'BOOST' : player.mode;

    this.mode.dataset.boost = String(player.boosted);

    const bounds = this.world?.bounds;

    const edge = Math.min(this.world?.streaming?.coverageDistance(player.position)??Infinity,bounds ? Math.min(player.position.x - bounds.minX, bounds.maxX - player.position.x, player.position.z - bounds.minZ, bounds.maxZ - player.position.z) : Infinity);

    this.status.textContent = (!equipment.equipped&&player.mode==='GROUNDED'?'On foot · suit available in the workshop':player.status) + (edge < 200 ? ` · Coverage edge ${Math.max(0, Math.round(edge))} m` : '');

    if(this.world?.streaming?.holding)this.status.textContent=this.world.streaming.status;

    this.telemetry.dataset.loading=String(this.world?.streaming?.holding??false);

    this.telemetry.dataset.x = player.position.x.toFixed(3);

    this.telemetry.dataset.y = player.position.y.toFixed(3);

    this.telemetry.dataset.z = player.position.z.toFixed(3);

    this.telemetry.dataset.landing = player.lastLanding ?? '';

    this.telemetry.dataset.roll = (roll * 180 / Math.PI).toFixed(2);

    this.telemetry.dataset.pitch = (pitch * 180 / Math.PI).toFixed(2);

    this.telemetry.dataset.equipment=equipment.state;

    this.telemetry.dataset.progress=equipment.progress.toFixed(3);

    this.telemetry.dataset.cycles=String(equipment.completedCycles);

    document.body.classList.toggle('civilian',!equipment.equipped);

    const panel=document.querySelector<HTMLElement>('#equipment-panel')!;

    panel.hidden=!this.world?.facility;

    document.querySelector('#identity')!.textContent=equipment.state.replace('CEO','CEO MODE').replace('HERO','HERO MODE');

    const context={position:player.position,grounded:player.mode==='GROUNDED',station:this.world?nearestFacility(this.world,player.position)?.station:undefined};

    const near=equipment.nearStation(context);

    const prompt=equipment.busy?`${equipment.state==='EQUIPPING'?'Assembling':'Removing'} suit · ${Math.round(equipment.progress*100)}% · B or move to cancel`:near?(context.grounded?`V · ${equipment.equipped?'Remove suit':'Suit up'}`:'Land in the bay to use the station'):(equipment.equipped?'Return to the assembly bay to remove the suit':'Walk to the lit assembly bay · flight requires the suit');

    document.querySelector('#station-prompt')!.textContent=prompt;

    const progress=document.querySelector<HTMLProgressElement>('#equip-progress')!;progress.hidden=!equipment.busy;progress.value=equipment.progress;

    document.querySelector('#equipment-message')!.textContent=equipment.message;

    const controls = !equipment.equipped?'<kbd>WASD</kbd> WALK <kbd>SHIFT</kbd> SPRINT <kbd>SPACE</kbd> JUMP <kbd>V</kbd> STATION':player.mode === 'AIRBORNE'

      ? '<kbd>WASD</kbd> THRUST <kbd>SPACE / C</kbd> UP / DOWN <kbd>SHIFT</kbd> BOOST <kbd>X</kbd> BRAKE <kbd>Q / E</kbd> ROLL <kbd>Z</kbd> LEVEL <kbd>F</kbd> FLIGHT OFF'

      : '<kbd>WASD</kbd> MOVE <kbd>SHIFT</kbd> SPRINT <kbd>SPACE</kbd> JUMP <kbd>F</kbd> ENGAGE FLIGHT';

    if (this.footControls.dataset.mode !== player.mode+equipment.state) {

      this.footControls.innerHTML = controls;

      this.footControls.dataset.mode = player.mode+equipment.state;

    }

    const destination=this.instruments.waypoint;
    if(this.lifeTarget&&this.followLife)this.instruments.waypoint=this.lifeTarget;
    this.instruments.update(player, yaw, roll, camera);
    if(this.lifeTarget&&this.followLife)this.instruments.waypoint=destination;

  }

}

