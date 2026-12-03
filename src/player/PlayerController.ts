import type { WorldBounds } from '../world/WorldDefinition';
import { Vector3 } from 'three';
import { bodyHeight, tuning } from '../config/tuning';
import type { FlightInput } from '../input/InputManager';
import { CollisionWorld } from '../physics/CollisionWorld';
import { homeFeet } from '../world/worldData';
import { brakeVelocity, getThrust } from './flightMath';

export class PlayerController {
  readonly position = new Vector3();
  readonly previous = new Vector3();
  readonly velocity = new Vector3();
  mode: 'GROUNDED' | 'FALLING' | 'AIRBORNE' = 'GROUNDED';
  status = 'Ready on the launch pad';
  heightAboveSurface = 0;
  surfaceId: string | null = 'home-pad';
  boosted = false;
  lastLanding: 'safe' | 'hard' | null = null;
  recoveryCount = 0;
  private landingLock = 0;
  private speedLimit = Number(tuning.flightSpeed);
  private thrust = new Vector3();
  private displacement = new Vector3();

  private spawnPosition: Vector3;
  constructor(readonly physics: CollisionWorld, private bounds: WorldBounds = { minX: -tuning.worldLimit, maxX: tuning.worldLimit, minZ: -tuning.worldLimit, maxZ: tuning.worldLimit }, private isWater?: (x: number, z: number) => boolean,private canTravel?:(position:Vector3)=>boolean) {
    this.spawnPosition = new Vector3().copy(physics.body.translation()).add(physics.origin);
    this.position.copy(this.spawnPosition);
    this.previous.copy(this.position);
  }

  static spawn(): Vector3 { return new Vector3(homeFeet.x, homeFeet.y + bodyHeight, homeFeet.z); }

  /** Authored elevator arrival; unlike emergency recovery this does not reset progress. */
  arrive(position:Vector3):void {
    this.position.copy(position);this.previous.copy(position);this.physics.teleport(position);
    this.velocity.set(0,0,0);this.mode='GROUNDED';this.landingLock=0;this.boosted=false;
    this.lastLanding=null;this.heightAboveSurface=0;this.status='Elevator arrived';
  }

  reset(reason = 'Returned to launch pad'): void {
    this.position.copy(this.spawnPosition);
    this.previous.copy(this.position);
    this.physics.teleport(this.position);
    this.velocity.set(0, 0, 0);
    this.mode = 'GROUNDED';
    this.status = reason;
    this.landingLock = 0;
    this.boosted = false;
    this.lastLanding = null;
    this.speedLimit = tuning.flightSpeed;
    this.heightAboveSurface = 0;
    this.surfaceId = 'home-pad';
    this.recoveryCount++;
  }

  private land(incomingDown: number, incomingHorizontal: number): void {
    if (this.mode !== 'GROUNDED') {
      const safeDownSpeed = this.mode === 'FALLING' ? tuning.safeFootVertical : tuning.safeVertical;
      this.lastLanding = incomingDown <= safeDownSpeed && incomingHorizontal <= tuning.safeHorizontal ? 'safe' : 'hard';
      this.status = this.lastLanding === 'safe' ? 'Touchdown · ready to walk' : 'Hard landing · ready to walk';
      // A supported touchdown hands control to feet, with no flight-speed skating.
      this.velocity.set(0, 0, 0);
      this.speedLimit = tuning.flightSpeed;
    }
    this.mode = 'GROUNDED';
    this.velocity.y = 0;
    this.boosted = false;
  }

  step(input: FlightInput, yaw: number, pitch: number, dt: number, canFly=true): void {
    if (input.reset) { this.reset(); return; }
    this.previous.copy(this.position);
    this.landingLock = Math.max(0, this.landingLock - dt);
    this.boosted = false;
    if(!canFly && this.mode==='AIRBORNE') this.mode='FALLING';

    // Resolve existing support before interpreting WASD. Only a deliberate jump
    // or takeoff temporarily suppresses grounding; flight state is not a latch.
    if (this.mode !== 'GROUNDED' && this.landingLock === 0 && this.physics.surfaceBelow().supporting) {
      this.land(Math.max(0, -this.velocity.y), Math.hypot(this.velocity.x, this.velocity.z));
    }

    if (input.toggleFlight && canFly) {
      if (this.mode === 'AIRBORNE') {
        this.mode = 'FALLING';
        this.status = 'Thrusters off · falling';
      } else {
        this.mode = 'AIRBORNE';
        this.velocity.y = Math.max(this.velocity.y, tuning.launchVelocity);
        this.landingLock = 0.2;
        this.lastLanding = null;
        this.status = 'Flight engaged';
      }
    }

    if (this.mode !== 'AIRBORNE') {
      const grounded = this.mode === 'GROUNDED';
      getThrust(this.thrust, input.forward, input.right, 0, yaw, 0);
      this.thrust.multiplyScalar(input.boost ? tuning.fastWalkSpeed : tuning.walkSpeed);
      // Air steering changes horizontal momentum gradually; gravity owns vertical motion.
      const rate = grounded ? (this.thrust.lengthSq() ? tuning.groundAcceleration : tuning.groundBraking) : tuning.airControl;
      const dx = this.thrust.x - this.velocity.x, dz = this.thrust.z - this.velocity.z;
      const difference = Math.hypot(dx, dz);
      const fraction = difference > 0 ? Math.min(1, rate * dt / difference) : 0;
      this.velocity.x += dx * fraction;
      this.velocity.z += dz * fraction;
      this.velocity.y = grounded ? -0.5 : Math.max(-tuning.terminalSpeed, this.velocity.y - tuning.gravity * dt);
      if (grounded) {
        this.status = this.thrust.lengthSq() ? (input.boost ? 'Sprinting' : 'Walking') : canFly ? 'On foot · Space jump / F launch' : 'On foot · Space jump';
        if (input.jump) {
          this.mode = 'FALLING';
          this.velocity.y = tuning.jumpVelocity;
          this.landingLock = 0.1;
          this.lastLanding = null;
          this.status = 'Jump · thrusters off';
        }
      } else this.status = this.velocity.y > 0 ? 'Jump · thrusters off' : canFly ? 'Falling · F engages flight' : 'Falling · suit required for flight';
    } else {
      this.boosted = input.boost && input.forward > 0 && !input.brake;
      const targetLimit = this.boosted ? tuning.boostSpeed : tuning.flightSpeed;
      this.speedLimit += Math.max(-30 * dt, Math.min(30 * dt, targetLimit - this.speedLimit));
      getThrust(this.thrust, input.forward, input.right, input.vertical, yaw, pitch);
      if (input.brake) {
        brakeVelocity(this.velocity, tuning.brake, dt);
        this.status = 'Braking to hover';
      } else if (this.thrust.lengthSq() > 0) {
        this.velocity.addScaledVector(this.thrust, (this.boosted ? tuning.boostAcceleration : tuning.acceleration) * dt);
        if (input.forward === 0 && input.vertical !== 0) this.velocity.y = Math.max(-18, Math.min(18, this.velocity.y));
        this.status = this.boosted ? 'Boost · leave room to brake' : 'Powered flight';
      } else {
        this.velocity.multiplyScalar(Math.pow(0.5, dt / tuning.hoverHalfLife));
        if (this.velocity.lengthSq() < 0.0001) this.velocity.set(0, 0, 0);
        this.status = this.velocity.length() < 0.5 ? 'Hover stabilized' : 'Settling into hover';
      }
      this.velocity.clampLength(0, this.speedLimit);
    }

    const incomingDown = Math.max(0, -this.velocity.y);
    const incomingHorizontal = Math.hypot(this.velocity.x, this.velocity.z);
    const wasAirborne = this.mode !== 'GROUNDED';
    this.displacement.copy(this.velocity).multiplyScalar(dt);
    if(this.canTravel&&!this.canTravel(this.position.clone().add(this.displacement))){this.displacement.x=0;this.displacement.z=0;this.velocity.x=0;this.velocity.z=0;this.status='Released coverage edge · turn back';}
    const result = this.physics.move(this.displacement, this.mode === 'GROUNDED');
    this.position.copy(this.physics.body.translation()).add(this.physics.origin);
    // Walking uses the resolved displacement: an autostep can succeed after a
    // riser contact, so projecting against every intermediate normal would stall it.
    if (!wasAirborne) {
      this.velocity.x = (this.position.x - this.previous.x) / dt;
      this.velocity.z = (this.position.z - this.previous.z) / dt;
    }
    for (const normal of wasAirborne ? result.normals : []) {
      const into = this.velocity.dot(normal);
      if (into < 0) this.velocity.addScaledVector(normal, -into);
      if (into < -8 && normal.y < 0.7) this.status = 'Impact · momentum arrested';
    }
    const surface = this.physics.surfaceBelow();
    this.heightAboveSurface = surface.distance;
    this.surfaceId = surface.id;
    const supported = result.grounded || surface.supporting;
    // Support is authoritative even if collision correction added upward velocity.
    if (supported && this.landingLock === 0) {
      this.land(incomingDown, incomingHorizontal);
    } else if (this.mode === 'GROUNDED') {
      this.mode = 'FALLING';
      this.status = 'Stepped off ledge · thrusters off';
    }
    if (this.isWater?.(this.position.x, this.position.z) && this.position.y - bodyHeight < 0.3) this.reset('Water reached · returned to survey roof');
    if (this.position.x < this.bounds.minX || this.position.x > this.bounds.maxX || this.position.z < this.bounds.minZ || this.position.z > this.bounds.maxZ || this.position.y < -10 || this.position.y > tuning.ceiling) {
      this.reset('Playable coverage boundary reached · returned to pad');
    }
  }
}
