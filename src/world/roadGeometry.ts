import { BufferGeometry, Float32BufferAttribute } from 'three';
import { terrainHeight, type TerrainData } from './geoMath';

type Point = [number,number];
type Road = { name:string; points:number[][] };
const side = (a:Point,b:Point,p:Point) => (b[0]-a[0])*(p[1]-a[1])-(b[1]-a[1])*(p[0]-a[0]);

function clipTriangle(polygon:Point[],triangle:Point[]):Point[] {
  for(let edge=0;edge<3;edge++) {
    const a=triangle[edge],b=triangle[(edge+1)%3],output:Point[]=[];
    for(let i=0;i<polygon.length;i++) {
      const p=polygon[i],q=polygon[(i+1)%polygon.length],dp=side(a,b,p),dq=side(a,b,q);
      if(dp>=0)output.push(p);
      if((dp>=0)!==(dq>=0)) { const t=dp/(dp-dq);output.push([p[0]+(q[0]-p[0])*t,p[1]+(q[1]-p[1])*t]); }
    }
    polygon=output;
  }
  return polygon;
}

/** Cut street ribbons at DEM triangle edges so the whole surface hugs collision. */
export function roadGeometry(roads:Road[],terrain:TerrainData,extent:number):BufferGeometry {
  const vertices:number[]=[],spacing=extent/(terrain.size-1),half=extent/2,seen=new Set<string>();
  const index=(v:number) => Math.max(0,Math.min(terrain.size-2,Math.floor((v+half)/spacing)));
  for(const road of roads)for(let i=1;i<road.points.length;i++) {
    const a=road.points[i-1],b=road.points[i],dx=b[0]-a[0],dz=b[2]-a[2],length=Math.hypot(dx,dz);
    if(length<.01)continue;
    const width=road.name.includes('MARKET')?10:4;
    const key=[a[0],a[2],b[0],b[2],width].join(',');if(seen.has(key))continue;seen.add(key);
    const x=-dz/length*width,z=dx/length*width;
    const quad:Point[]=[[a[0]+x,a[2]+z],[b[0]+x,b[2]+z],[b[0]-x,b[2]-z],[a[0]-x,a[2]-z]];
    const minX=index(Math.min(...quad.map(p=>p[0]))),maxX=index(Math.max(...quad.map(p=>p[0])));
    const minZ=index(Math.min(...quad.map(p=>p[1]))),maxZ=index(Math.max(...quad.map(p=>p[1])));
    for(let row=minZ;row<=maxZ;row++)for(let col=minX;col<=maxX;col++) {
      const left=col*spacing-half,top=row*spacing-half;
      const p:Point=[left,top],q:Point=[left+spacing,top],r:Point=[left,top+spacing],s:Point=[left+spacing,top+spacing];
      for(const triangle of [[p,q,r],[q,s,r]]) {
        const polygon=clipTriangle(quad,triangle);
        for(let j=1;j<polygon.length-1;j++) {
          const points=[polygon[0],polygon[j],polygon[j+1]];
          const area=side(points[0],points[1],points[2]);if(Math.abs(area)<1e-8)continue;
          if(area>0)points.reverse();
          for(const [px,pz] of points)vertices.push(px,terrainHeight(terrain,extent,px,pz)+.025,pz);
        }
      }
    }
  }
  const geometry=new BufferGeometry();geometry.setAttribute('position',new Float32BufferAttribute(vertices,3));geometry.computeVertexNormals();return geometry;
}
