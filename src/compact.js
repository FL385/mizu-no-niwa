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
