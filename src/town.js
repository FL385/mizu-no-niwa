import {summer} from './summer.js';
import {fireflies} from './motes.js';
import {springs} from './springs.js';
import {porches} from './porches.js';
import {shoals} from './shoals.js';
import {drift} from './drift.js';
import {lanes} from './lanes.js';
import {courts} from './courts.js';
import {river} from './river.js';
import {resetSeed,T,vec,S,C,clamp,proximity,mod} from './core.js';
import {workshop} from './workshop.js';
import {ground} from './land.js';

export function makeTown(app,audio,pond){
  let ctx=workshop(app,audio);
  const {physics,picks,mods}=ctx;
  let start=0;
  const state={time:0};
  ctx.state=state;
  ctx.pan=(x,z)=>{
    const c=app.camera,dx=x-c.position.x,dz=z-c.position.z;
    return clamp((dx*c.matrixWorld.elements[0]+dz*c.matrixWorld.elements[2])/Math.max(1,Math.hypot(dx,dz)),-1,1);
  };
  ctx.play=(x,z,dist)=>clamp(1-proximity(x,z,app.camera.position.x,app.camera.position.z)/dist);
  resetSeed(1428705);
  lanes(ctx);
  courts(ctx);porches(ctx);
  river(ctx);springs(ctx);summer(ctx);
  drift(ctx,pond);
  const fish=shoals(ctx,pond);
  // District builders register their own surfaces, interactors and motion.
  for(let [x,z] of [[0,5.9],[0,-6.8],[4.6,1.1],[-4.58,2.1],[-4.6,-2.6],[0,1]])ctx.addLight(x,z,4,.72);
  fireflies(ctx);
  ctx.finish();
  let tools=new T.Raycaster(),sphere=new T.Sphere(),pt=vec();
  const labels={ice:'拿起冰镇汽水',cat:'摸摸三花猫',daruma:'碰碰达摩',vending:'挑一瓶汽水',drink:'打开汽水',
    mail:'投寄明信片',capsule:'转动扭蛋机',shop:'摇响风铃',ball:'推开皮球',boat:'放纸船',duck:'捏小黄鸭',fish:'喂锦鲤',melon:'转动西瓜'};
  function targetAt(uv,perform=false,feeding=false,waterOnly=false){
    tools.setFromCamera(uv,app.camera);
    let ray=tools.ray;
    const pos=ray.origin;
    let best=null,limit=Infinity;
    if(!waterOnly)for(let p of picks){
      if(p.hidden?.())continue;
      if(pos.distanceToSquared(p.center)>(p.range+p.radius)**2)continue;
      sphere.set(p.center,p.radius);
      if(!ray.intersectSphere(sphere,pt))continue;
      let d=pt.distanceTo(pos);
      if(d>=limit||d>p.range||physics.blocked(ray,d,p.ignore))continue;
      best=p;limit=d;
    }
    if(best){
      if(perform)best.fn(state,best);
      return {id:best.id,label:typeof best.label==='function'?best.label():best.label};
    }
    const carp=fish.at(ray);
    if(carp){if(perform)fish.feed(carp.p);return {id:"carp",label:"喂锦鲤"};}
    if(Math.abs(pos.x)<11.6&&Math.abs(pos.z)<16.9){
      let id=pond.targetAt(uv,perform,feeding,waterOnly,physics);
      if(id)return {id,label:labels[id]||''};
    }
    if(perform&&ray.direction.y<-.034){
      let d=-pos.y/ray.direction.y;
      ray.at(d,pt);
      if(d<10&&ground(pt.x,pt.z)<-.025&&!physics.blocked(ray,d)&&physics.floor(pt.x,pt.z,pos.y).kind==='water'){
        if(feeding&&ctx.extraFeed?.(pt,true))return {id:'pond-koi',label:'喂锦鲤'};
        if(feeding){fish.feed(pt);return {id:'feed',label:'喂鱼'};}
        fish.scatter(pt.x,pt.z,1.841,.911);pond.splash(pt.x,pt.z,.89,12);ctx.pushWater(pt.x,pt.z,1.64,1.2);return {id:'water',label:''};
      }
    }
    return null;
  }
  const hullSize={duck:[.108,.133],duckling:[.108,.133],boat:[.161,.056],paper:[.161,.056],ball:[.239,.239],ball2:[.239,.239],melon:[.314,.314],suika:[.314,.314]};
  const floating=[...(Array.isArray(pond.floats)?pond.floats:[]),...ctx.floats];
  const shoal=Array.isArray(pond.swimmers)?pond.swimmers.map(f=>({f,p:f.o.position,k:f.o.scale.x})):[];
  function contacts(cp){
    // Keep the water shader independent of the size of the neighbourhood.
    // Only the nearest boats form menisci and the nearest fish cast shadows.
    const {hulls,fishAt,hullSize:sizes}=app.uniforms;
    for(const q of floating)q.dist=q.o.position.distanceToSquared(cp);
    floating.sort((a,b)=>a.dist-b.dist);
    for(let i=0;i<4;i++){
      const {o,name}=floating[i],v=o.position;
      hulls.value[i].set(v.x,v.z,S(o.rotation.y),C(o.rotation.y));
      sizes?.value[i].set(...hullSize[name]).multiplyScalar(o.scale.x);
    }
    const nearby=shoal.concat(fish.seen);
    for(let q of nearby)q.dist=q.p.distanceToSquared(cp);
    nearby.sort((a,b)=>a.dist-b.dist);
    for(let i=0;i<9;i++){
      const q=nearby[i];
      if(!q){fishAt.value[i].set(200,200,0,1);continue;}
      const a=q.f?q.f.turn:q.yaw;
      fishAt.value[i].set(q.p.x,q.p.z,S(a)/q.k,C(a)/q.k);
    }
  }
  function simulate(t,dt,camera,speed){
    state.time=t;
    pond.simulate(t,dt,camera,mod(t-start,14),speed);
    for(let fn of mods)fn(t,dt,camera.position);
    contacts(camera.position);
    audio.ambience?.(camera.position,app.daylight.tint,state.flow??1);
  }
  return {state,physics,simulate,targetAt,picks,outlines:ctx.outlines,
    rewind(){start=state.time;pond.reset(start);ctx.reset?.();},
    splash:pond.splash,floats:ctx.floats,pool:pond,fish,
    disturb(...args){pond.disturb(...args);ctx.pushWater(...args);fish.scatter(...args);}};
}
