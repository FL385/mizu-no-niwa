import {T,vec} from './core.js';

// Reuse vertex storage at every level. Only the index buffers differ.
function subset(full,indices){
  const g=new T.BufferGeometry();
  g.attributes=full.attributes;
  g.boundingSphere=full.boundingSphere;
  g.boundingBox=full.boundingBox;
  g.setIndex(new T.BufferAttribute(new full.index.array.constructor(indices),1));
  return g;
}
function reductions(full){
  const cuts=[.0021,.0094,.033,.12,.36],layers=cuts.map(()=>[]);
  const p=full.attributes.position,material=full.attributes.data;
  const indices=full.index.array;
  const a=vec(),b=vec(),c=vec();
  for(let n=0;n<indices.length;n+=3){
    const i=indices[n],j=indices[n+1],k=indices[n+2];
    a.fromBufferAttribute(p,i);b.fromBufferAttribute(p,j);c.fromBufferAttribute(p,k);
    const area=b.sub(a).cross(c.sub(a)).lengthSq();
    const labelled=material.getW(i)>.5;
    for(let l=0;l<layers.length;l++){
      if(area>cuts[l]**2||labelled)layers[l].push(i,j,k);
      else break;
    }
  }
  return [full,...layers.map(list=>subset(full,list))];
}
// Only the solid core of a house can be an occluder. Project the entire
// bounds onto one opaque face. Unless even the outermost corners are
// hidden, the object stays visible. Never reuse this test for a reflection.
function behindHouse(b,eye,houses){
  const lo=b.min,hi=b.max;
  const h=Math.max(0,hi.y-eye.y);
  for(const a of houses){
    const along=a.axis==='x',v=along?eye.x:eye.z,u=along?eye.z:eye.x;
    const near=along?lo.x:lo.z,far=along?hi.x:hi.z;
    let first,last;
    if(v<a.low&&near>a.low){
      first=(a.low-v)/(near-v);last=(a.low-v)/(far-v);
    }else if(v>a.high&&far<a.high){
      first=(v-a.high)/(v-far);last=(v-a.high)/(v-near);
    }else continue;
    if(h*first+eye.y>a.top)continue;
    let l=(along?lo.z:lo.x)-u,r=(along?hi.z:hi.x)-u;
    if(u+l*(l<0?first:last)>a.left&&u+r*(r>0?first:last)<a.right)return true;
  }
  return false;
}
// In a browser without graphics acceleration, even tiny hidden triangles
// cost CPU time. Divide a large facade or flower bed into small local cells.
// All cells still draw in a single submission with the original vertices.
function clusters(full){
  const groups=new Map(),p=full.attributes.position,data=full.attributes.data;
  const v=vec(),a=vec(),b=vec(),c=vec(),bounds=new T.Box3();
  const src=full.index.array,closed=full.userData.closed;
  const eyeLocal=vec(),previous=vec(1e4,1e4,1e4),inv=new T.Matrix4();
  const planes=new Float32Array((src.length/3)*4);
  const mesh=subset(full,src.length);
  mesh.index.setUsage(T.DynamicDrawUsage);
  const cuts=[.0013,.0044,.014,.039,.109,.35];
  for(let n=0;n<src.length;n+=3){
    const i=src[n],j=src[n+1],k=src[n+2];
    a.fromBufferAttribute(p,i);b.fromBufferAttribute(p,j);c.fromBufferAttribute(p,k);
    v.copy(a).add(b).add(c).multiplyScalar(1/3);
    const id=Math.floor(v.x/1.84)+Math.floor(v.z/1.84)*256+Math.floor(v.y/1.57)*65536;
    let cell=groups.get(id);
    if(!cell){
      cell={box:new T.Box3(),faces:Array.from({length:cuts.length+1},()=>[]),prev:-2};
      groups.set(id,cell);
    }
    cell.box.expandByPoint(a).expandByPoint(b).expandByPoint(c);
    // A face of a closed object can be culled from behind. Keep cloth,
    // open meshes and all thin sheets double sided. The margin accounts
    // for vertex displacement by the breeze between visibility updates.
    const h=4*n/3;
    if(closed?.[n/3]){
      v.fromBufferAttribute(full.attributes.normal,i);
      v.toArray(planes,h);
      planes[h+3]=-v.dot(a)+.066+Math.abs(data.getZ(i))*.11;
    }
    b.sub(a);c.sub(a);
    const width=Math.max(b.lengthSq(),c.lengthSq());
    let size=b.cross(c).lengthSq();
    // Keep broad petals, window lattice and long, thin roof edges.
    if(data.getX(i)===4&&size>.0041**2)size*=65;
    if(width>.213&&size<width*.011)size*=12;
    let keep=0;
    while(keep<cuts.length&&size>=cuts[keep]**2)keep++;
    if(data.getW(i)>.5)keep=cuts.length;
    cell.faces[keep].push(n);
  }
  const cells=[...groups.values()];
  for(const cell of cells){
    let count=0;
    cell.lengths=cell.faces.map(f=>f.length);
    for(let i=cell.lengths.length-1;i>=0;i--)cell.lengths[i]=count+=cell.lengths[i];
    cell.indices=new Uint32Array(cell.faces.reverse().flat());
    cell.faces=null;
  }
  return (o,eye,frustum,houses)=>{
    eyeLocal.copy(eye.position).applyMatrix4(inv.copy(o.matrixWorld).invert());
    let dirty=previous.distanceToSquared(eyeLocal)>.044**2;
    for(const cell of cells){
      bounds.copy(cell.box).applyMatrix4(o.matrixWorld).expandByScalar(.158);
      let level=-1;
      if(frustum.intersectsBox(bounds)&&!behindHouse(bounds,eye.position,houses)){
        const d=bounds.distanceToPoint(eye.position)/eye.zoom;
        level=d>30?6:d>18?5:d>11?4:d>7.5?3:d>4.46?2:d>2.35?1:0;
      }
      if(cell.prev!==level){dirty=true;cell.prev=level;}
    }
    if(dirty){
      previous.copy(eyeLocal);
      const dst=mesh.index.array;
      let begin=0;
      for(let cell of cells){
        if(cell.prev<0)continue;
        const len=cell.lengths[cell.prev];
        for(let i=0;i<len;i++){
          const n=cell.indices[i],h=n/3*4;
          if(planes[h]*eyeLocal.x+planes[h+1]*eyeLocal.y+planes[h+2]*eyeLocal.z+planes[h+3]<0)continue;
          dst[begin++]=src[n];dst[begin++]=src[n+1];dst[begin++]=src[n+2];
        }
      }
      mesh.setDrawRange(0,begin);
      if(begin){
        mesh.index.clearUpdateRanges();mesh.index.addUpdateRange(0,begin);
        mesh.index.needsUpdate=true;
      }
    }
    return mesh;
  };
}

export function compactView(world,software=false,mobile=false,houses=[]){
  const levels=new Map(),entries=[],changed=[];
  const frustum=new T.Frustum(),view=new T.Matrix4(),bounds=new T.Box3();
  world.updateMatrixWorld(true);
  world.traverse(o=>{
    const g=o.geometry;
    if(!o.isMesh||!o.frustumCulled||!g.index||!g.attributes.data)return;
    if(!o.isInstancedMesh&&g.index.count<(software?540:1272))return;
    if(!levels.has(g)){
      g.computeBoundingBox();
      levels.set(g,reductions(g));
    }
    if(o.isInstancedMesh&&!o.boundingBox)o.computeBoundingBox();
    const box=o.isInstancedMesh?o.boundingBox:g.boundingBox;
    const cap=/tree|flower|pot|grass|hedge|iris|bamboo|lantern/.test(o.name)?3:5;
    entries.push({o,detail:levels.get(g),box,cap});
  });
  return {
    limit(camera,eye,mode,low){
      view.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse);
      frustum.setFromProjectionMatrix(view);
      const shadow=mode>2;
      const factor=software?(shadow?1.21:1):mode===4?.54:mode===3?.35:mode===2?.475:(mobile||low?.349:.153);
      for(const item of entries){
        const {o,detail,box,cap}=item;
        if(!o.visible||o.geometry!==detail[0])continue;
        bounds.copy(box).applyMatrix4(o.matrixWorld).expandByScalar(.178);
        if(!frustum.intersectsBox(bounds)||mode===1&&behindHouse(bounds,eye.position,houses)){
          o.visible=false;changed.push(item);continue;
        }
        if(software&&mode===1&&!o.isInstancedMesh&&detail[0].index.count>3894){
          item.region??=clusters(detail[0]);
          o.geometry=item.region(o,eye,frustum,houses);
          changed.push(item);
          continue;
        }
        const range=bounds.distanceToPoint(eye.position)*factor/(shadow?1:eye.zoom);
        let level=range>33?5:range>16?4:range>8.5?3:range>4.7?2:range>2.6?1:0;
        if(software&&shadow)level=Math.max(2,level);
        if(level){
          o.geometry=detail[Math.min(cap,level)];changed.push(item);
        }
      }
    },
    restore(){
      for(const {o,detail} of changed){o.visible=true;o.geometry=detail[0];}
      changed.length=0;
    }
  };
}
