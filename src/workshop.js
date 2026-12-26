import {T,vec,Batch,assemble,projMat,S,C} from './core.js';
import {walkMesh} from './walk.js';
import {solids} from './pond.js';

// Building tools. Geometry has no external dependencies or image requests.
// Far decoration, local detail and the reflection share one mesh per chunk.
export function workshop(app,audio){
  const {world,atlas,worldMat,daylight}=app,physics=walkMesh();
  const {wall}=physics;
  for(let [x,z,w,d,h,y] of solids)wall(x,z,w*2,d*2,h,y,0,'garden');
  let all=[],picks=[],mods=[],outlines=[],cloud=new Map();
  const addLight=daylight.addLight;
  function add(o,name,range=Infinity,shadow=true){
    o.name=name;
    if(shadow)o.layers.enable(1);
    if(Number.isFinite(range))all.push({o,range,shadow});
    world.add(o);
    return o;
  }
  function make(name,draw,range,shadow){
    return add(assemble(atlas,worldMat,draw),name,range,shadow);
  }
  function local(name,x,y,z,angle,draw,range,shadow){
    const o=make(name,draw,range,shadow);o.position.set(x,y,z);o.rotation.y=angle;
    return o;
  }
  app.houses=[];
  function site(name,x,z,yaw,w,d,top,foot=-1.4){
    if(top>4.42&&w>=6&&d>=3.68&&Math.abs(S(yaw*2))<.0001){
      const rear=name==='rear',c=Math.abs(C(yaw)),s=Math.abs(S(yaw));
      const a=w/2-(rear?.39:.158),b=d/2-(rear?.842:.219);
      const u=a*c+b*s,v=a*s+b*c,ceiling=rear?5.586:top-1.667;
      app.houses.push({axis:'x',low:x-u,high:x+u,left:z-v,right:z+v,top:ceiling},
        {axis:'z',low:z-v,high:z+v,left:x-u,right:x+u,top:ceiling});
    }
    wall(x,z,w,d,top,foot,yaw,name);
    outlines.push({name,x,z,yaw,w,d});
  }
  function target(id,label,x,y,z,r,fn,range=4.4,ignore=id){
    let v={id,label,center:vec(x,y,z),radius:r,fn,range,ignore};
    picks.push(v);return v;
  }
  function animation(fn){mods.push(fn);}
  function place(key,design,x,y,z,scale=1,yaw=0,range=50,shadow=true,rx=0,rz=0){
    const span=range<44?13.6:23.5;
    let k=key+'@'+Math.floor(x/span)+','+Math.floor(z/span);
    if(!cloud.has(k))cloud.set(k,{key,design,range,shadow,instances:[]});
    const transform=projMat(x,y,z,yaw,rx,rz);
    transform.scale(typeof scale==='number'?vec(scale,scale,scale):vec(...scale));
    cloud.get(k).instances.push(transform);
  }
  function finish(){
    const forms=new Map();
    for(let {key,design,range,shadow,instances} of cloud.values()){
      if(!forms.has(key)){
        const b=new Batch(atlas);design(b);forms.set(key,b.finish());
      }
      let o=new T.InstancedMesh(forms.get(key),worldMat,instances.length);
      for(let i=0;i<instances.length;i++)o.setMatrixAt(i,instances[i]);
      o.computeBoundingSphere();
      add(o,key,range,shadow);
    }
    cloud.clear();
    const p=vec(),near=vec(),test=new T.Frustum(),pv=new T.Matrix4(),sphere=new T.Sphere();
    let low=app.software;
    world.updateMatrixWorld(true);
    app.limit=(cam,mode)=>{
      pv.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse);
      test.setFromProjectionMatrix(pv);
      p.copy(app.camera.position);
      for(const {o,range,shadow} of all){
        if(mode>=3&&(!shadow||mode===4&&range<38)){o.visible=false;continue;}
        const b=o.isInstancedMesh?o.boundingSphere:o.geometry.boundingSphere;
        if(!b)continue;
        sphere.copy(b).applyMatrix4(o.matrixWorld);
        if(!test.intersectsSphere(sphere)){o.visible=false;continue;}
        let distance=sphere.center.distanceTo(p)-sphere.radius;
        let cut=Math.min(range,low?31:app.mobile?42:58)*(low?.72:app.mobile?.884:1);
        if(mode===2)cut*=.659;
        if(mode===4)cut=Infinity;
        let allowed=distance<cut;
        o.visible=allowed;
      }
    };
    app.restore=()=>{for(let q of all)q.o.visible=true;};
  }
  return {app,audio,world,physics,wall,site,add,make,local,addLight,target,animation,place,finish,picks,mods,outlines};
}
