import {prepareChunk} from './chunkGeometry';
self.onmessage=({data})=>{
 try{const chunk=prepareChunk(data.data),buffers=new Set<ArrayBuffer>();for(const d of chunk.draws){buffers.add(d.positions.buffer as ArrayBuffer);buffers.add(d.normals.buffer as ArrayBuffer);if(d.indices)buffers.add(d.indices.buffer as ArrayBuffer);}for(const m of chunk.meshes){buffers.add(m.vertices.buffer as ArrayBuffer);buffers.add(m.indices.buffer as ArrayBuffer);}self.postMessage({job:data.job,chunk},{transfer:[...buffers]});}
 catch(error){self.postMessage({job:data.job,error:String(error)});}
};
