export interface SolidBox { id: string; center: [number, number, number]; size: [number, number, number]; color: number; yaw?: number; collision?: 'tiled-floor' }

// Synthetic engineering yard. These coordinates do not represent San Francisco.
export const solids: SolidBox[] = [
  { id: 'ground', center: [0, -2, 0], size: [1800, 4, 1800], color: 0x718879, collision: 'tiled-floor' },
  { id: 'home-pad', center: [0, 0.5, 12], size: [28, 1, 32], color: 0xd2d0bc },
  { id: 'pad-step-upper', center: [0, 0.375, -4.5], size: [6, 0.75, 1], color: 0xb6b9a7 },
  { id: 'pad-step-middle', center: [0, 0.25, -5.5], size: [6, 0.5, 1], color: 0xb6b9a7 },
  { id: 'pad-step-lower', center: [0, 0.125, -6.5], size: [6, 0.25, 1], color: 0xb6b9a7 },
  { id: 'workshop', center: [-27, 5, 14], size: [20, 10, 28], color: 0xddd7c5 },
  { id: 'workshop-canopy', center: [-13, 9, 14], size: [9, 1, 28], color: 0x374f51 },
  { id: 'tower-pad', center: [0, 14, -140], size: [32, 28, 32], color: 0x465f65 },
  { id: 'tower-east', center: [80, 28, -200], size: [24, 56, 24], color: 0x60737a },
  { id: 'tower-west', center: [-65, 19, -220], size: [26, 38, 24], color: 0x8b9797 },
  { id: 'tower-far', center: [20, 40, -290], size: [26, 80, 28], color: 0x576a71 },
  { id: 'thin-wall', center: [60, 5, -40], size: [30, 10, 0.1], color: 0xb5815c },
];

export const homeFeet = { x: 0, y: 1.03, z: 19 };
