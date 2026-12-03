import { PerspectiveCamera, Vector3 } from 'three';
import { tuning } from '../config/tuning';
import type { PlayerController } from '../player/PlayerController';
import { headingDegrees, projectDirection, signedDegrees } from './hudMath';

export class FlightInstruments {
  waypoint = { position: new Vector3(0, 28.1, -140), name: 'ROOFTOP PAD' };
  constructor(private svg: SVGSVGElement, private destination: HTMLElement) {}

  update(player: PlayerController, yaw: number, roll: number, camera: PerspectiveCamera): void {
    const flying = player.mode === 'AIRBORNE';
    const height = 1000 / camera.aspect, cy = height / 2;
    this.svg.setAttribute('viewBox', `0 0 1000 ${height}`);
    const project = (direction: Vector3) => {
      const p = projectDirection(direction, camera);
      return { x: (p.x + 1) * 500, y: (p.y + 1) * height / 2, front: p.front };
    };
    const heading = headingDegrees(yaw);
    let marks = '';
    for (let angle = 0; angle < 360; angle += 15) {
      const offset = signedDegrees(angle - heading);
      if (Math.abs(offset) > 52) continue;
      const x = 500 + offset * 4;
      const label = ({ 0: 'N', 90: 'E', 180: 'S', 270: 'W' } as Record<number, string>)[angle] ?? String(angle).padStart(3, '0');
      marks += `<path d="M${x} 70 v8"/><text x="${x}" y="62">${label}</text>`;
    }
    let ladder = '';
    if (flying) for (let degrees = -80; degrees <= 80; degrees += 10) {
      const elevation = degrees * Math.PI / 180;
      const width = degrees === 0 ? 0.42 : 0.18;
      const point = (azimuth: number) => project(new Vector3(-Math.sin(azimuth) * Math.cos(elevation), Math.sin(elevation), -Math.cos(azimuth) * Math.cos(elevation)));
      const left = point(yaw + width), right = point(yaw - width);
      if (!left.front || !right.front) continue;
      const gapLeft = point(yaw + 0.035), gapRight = point(yaw - 0.035);
      const dash = degrees < 0 ? 'stroke-dasharray="5 4"' : '';
      const tilt = Math.atan2(right.y - left.y, right.x - left.x) * 180 / Math.PI;
      ladder += `<path ${dash} d="M${left.x} ${left.y} L${gapLeft.x} ${gapLeft.y} M${gapRight.x} ${gapRight.y} L${right.x} ${right.y}"/>
        <text transform="translate(${left.x - 13} ${left.y}) rotate(${tilt})" dominant-baseline="middle">${degrees}</text>`;
    }
    let velocityMarker = '';
    if (flying && player.velocity.length() > 0.5) {
      const p = project(player.velocity);
      if (p.front && p.x > 230 && p.x < 770 && p.y > 100 && p.y < height - 90) velocityMarker = `<g id="flight-path-marker" transform="translate(${p.x} ${p.y})"><circle r="8"/><path d="M-19 0 h11 M8 0 h11 M0 -8 v-9"/></g>`;
    }
    this.svg.innerHTML = `<defs><clipPath id="ladder-clip"><rect x="280" y="${cy - 135}" width="440" height="270"/></clipPath></defs>
      <g class="compass">${marks}<path d="M495 82 l5 6 5 -6"/><text id="heading" x="500" y="108">${String(Math.round(heading) % 360).padStart(3, '0')}°</text></g>
      <g id="pitch-ladder" clip-path="url(#ladder-clip)" opacity="0.8">${ladder}</g>
      <path class="boresight" d="M475 ${cy} h16 l9 5 9 -5 h16 M500 ${cy - 8} v4"/>
      ${velocityMarker}
      ${flying ? `<text x="500" y="${height - 100}">BANK ${Math.round(signedDegrees(roll * 180 / Math.PI))}° · V/S ${player.velocity.y >= 0 ? '+' : ''}${player.velocity.y.toFixed(1)} M/S</text>` : ''}`;

    const toPad = this.waypoint.position.clone().sub(player.physics.origin).sub(camera.position);
    const pad = projectDirection(toPad, camera);
    const inView = pad.front && Math.abs(pad.x) < 0.8 && Math.abs(pad.y) < 0.7;
    let x = pad.x, y = pad.y;
    if (!inView) {
      if (!pad.front && Math.hypot(x, y) < 0.01) x = 1;
      const scale = Math.max(Math.abs(x) / 0.8, Math.abs(y) / 0.7, 1);
      x /= scale; y /= scale;
      if (!pad.front) { x = Math.sign(x || 1) * 0.8; y = Math.max(-0.7, Math.min(0.7, y)); }
    }
    this.destination.style.left = `${(x + 1) * 50}%`;
    this.destination.style.top = `${(y + 1) * 50}%`;
    const distance=this.waypoint.position.distanceTo(player.position),stop=player.velocity.lengthSq()/(2*tuning.brake);
    const approach=flying&&distance<Math.max(300,stop+25)?(distance<stop+25?' · BRAKE NOW':player.velocity.y < -4?' · SLOW DESCENT':' · APPROACH'):'';
    const arrowAngle = Math.atan2(y, x) * 180 / Math.PI;
    this.destination.innerHTML = `<span style="transform:rotate(${inView ? 0 : arrowAngle}deg)">${inView ? '◇' : '▷'}</span> ${this.waypoint.name} <b>${Math.round(toPad.length())} m${inView ? '' : ' · OFF SCREEN'}${approach}</b>`;
  }
}
