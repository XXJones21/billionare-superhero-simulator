export type Ring = number[][];
export interface TerrainData { size: number; heights: number[] }
export function inRing(x: number, z: number, ring: Ring): boolean {
  let inside = false;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const [xi, zi] = ring[i], [xj, zj] = ring[j];
    if ((zi > z) !== (zj > z) && x < (xj - xi) * (z - zi) / (zj - zi) + xi) inside = !inside;
  }
  return inside;
}
export function inPolygon(x: number, z: number, rings: Ring[]): boolean {
  return inRing(x, z, rings[0]) && !rings.slice(1).some(r => inRing(x, z, r));
}
export function terrainHeight(terrain: TerrainData, extent: number, x: number, z: number): number {
  const n = terrain.size, spacing = extent / (n - 1);
  const cx = Math.max(0, Math.min(n - 1, (x + extent / 2) / spacing));
  const rz = Math.max(0, Math.min(n - 1, (z + extent / 2) / spacing));
  const col = Math.min(n - 2, Math.floor(cx)), row = Math.min(n - 2, Math.floor(rz));
  const u = cx - col, v = rz - row, h = terrain.heights;
  const a = h[row * n + col], b = h[row * n + col + 1], c = h[(row + 1) * n + col], d = h[(row + 1) * n + col + 1];
  return u + v <= 1 ? a + (b - a) * u + (c - a) * v : d + (c - d) * (1 - u) + (b - d) * (1 - v);
}
