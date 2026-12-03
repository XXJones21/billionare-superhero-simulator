import * as THREE from 'three';
import { solids } from './worldData';

export function buildPlayground(scene: THREE.Scene): void {
  scene.background = new THREE.Color(0xa9c5ca);
  scene.fog = new THREE.Fog(0xa9c5ca, 220, 1250);
  scene.add(new THREE.HemisphereLight(0xe3f1ff, 0x4b6044, 2.2));
  const sun = new THREE.DirectionalLight(0xffdfad, 3.8);
  sun.position.set(-140, 200, 100);
  scene.add(sun);
  const boxGeometry = new THREE.BoxGeometry(1, 1, 1);
  const materials = new Map<number, THREE.MeshStandardMaterial>();
  const material = (color: number) => {
    if (!materials.has(color)) materials.set(color, new THREE.MeshStandardMaterial({ color, roughness: 0.75 }));
    return materials.get(color)!;
  };
  const box = (center: number[], size: number[], color: number) => {
    const mesh = new THREE.Mesh(boxGeometry, material(color));
    mesh.position.set(center[0], center[1], center[2]);
    mesh.scale.set(size[0], size[1], size[2]);
    scene.add(mesh);
    return mesh;
  };
  for (const solid of solids) box(solid.center, solid.size, solid.color);
  // Visual markings are flush with solid surfaces; architecture shares its data with physics.
  const pad = (x: number, y: number, z: number, radius: number) => {
    const ring = new THREE.Mesh(new THREE.RingGeometry(radius - 0.18, radius, 64), new THREE.MeshBasicMaterial({ color: 0xf1e5ad, side: THREE.DoubleSide }));
    ring.rotation.x = -Math.PI / 2;
    ring.position.set(x, y, z);
    scene.add(ring);
    box([x, y, z], [radius * 1.1, 0.015, 0.2], 0xf1e5ad);
    box([x, y, z], [0.2, 0.015, radius * 1.1], 0xf1e5ad);
  };
  pad(0, 1.01, 12, 9);
  pad(0, 28.01, -140, 11);
  for (let z = 0; z > -120; z -= 8) box([0, 0.01, z], [0.25, 0.02, 2.5], 0xcac7a5);
  for (let z = -153; z <= -126; z += 4) {
    box([-15.7, 28.1, z], [0.2, 0.15, 1], 0x94e9da);
    box([15.7, 28.1, z], [0.2, 0.15, 1], 0x94e9da);
  }
  // Windows are surface strips, not separate collision volumes.
  for (const solid of solids.filter((s) => s.id.startsWith('tower'))) {
    for (let y = 4; y < solid.size[1] - 2; y += 5) {
      box([solid.center[0], y, solid.center[2] + solid.size[2] / 2 + 0.015], [solid.size[0] - 3, 1.5, 0.02], 0xa1c7c7);
    }
  }
  const groundGrid = new THREE.GridHelper(1600, 80, 0x728b83, 0x728b83);
  groundGrid.position.y = 0.02;
  scene.add(groundGrid);
  // Distant landscape only: synthetic silhouettes, outside the marked yard.
  const hillGeometry = new THREE.ConeGeometry(1, 1, 6);
  for (let i = 0; i < 18; i++) {
    const hill = new THREE.Mesh(hillGeometry, material(0x7f9790));
    const angle = i * Math.PI * 2 / 18;
    const height = 100 + (i * 37 % 90);
    hill.position.set(Math.cos(angle) * 1150, height / 2 - 5, Math.sin(angle) * 1150);
    hill.scale.set(220, height, 180);
    scene.add(hill);
  }
  // Slim posts give close-up scale along the launch terrace.
  for (const x of [-13, 13]) for (const z of [0, 8, 16, 24]) {
    const post = box([x, 1.65, z], [0.18, 1.3, 0.18], 0x334b4e);
    post.userData.decorative = true;
  }
}
