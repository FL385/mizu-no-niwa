import test from 'node:test';
import assert from 'node:assert/strict';
import {fixture} from './world.mjs';
import {findPath,lineClear} from './paths.mjs';
import {T,vec} from '../src/core.js';
import {ground,places} from '../src/land.js';
import {compactView} from '../src/compact.js';
import {fieldOfView} from '../src/lighting.js';
import {eyeHeight,walkMesh,radius} from '../src/walk.js';
import {catSpot,postSpot} from '../src/island.js';

const {town,app,pool,physics,nav,sounds}=fixture();
const {camera}=app;
const center=new T.Vector2();
const walk=(count,dt=1/60)=>{for(let i=0;i<count;i++)nav.update(dt);};
const lens=aspect=>{
  camera.aspect=aspect;
  camera.fov=fieldOfView(aspect);
  camera.updateProjectionMatrix();
};
const point=(x,z,goal)=>{
  assert.ok(physics.traversable(x,z),'standing room at '+[x,z]);
  camera.position.set(x,eyeHeight(),z);
  camera.lookAt(goal);
  camera.updateMatrixWorld();
};

test('every pair of water alleys connects in both directions at walking clearance',t=>{
  let checked=0,steps=0;
  for(const from of places){
    const origin={...from,y:0};
    assert.ok(physics.traversable(origin.x,origin.z),from.id);
    for(const dest of places){
      if(from===dest)continue;
      const path=findPath(physics,origin,dest);
      const label=from.id+' → '+dest.id;
      assert.ok(path,label);
      const pos={...origin};
      let base=physics.floor(pos.x,pos.z);
      for(let j=1;j<path.length;j++){
        const a=path[j-1],b=path[j],dx=b.x-a.x,dz=b.z-a.z;
        assert.ok(lineClear(physics,a,b,radius),label);
        const n=Math.ceil(Math.hypot(dx,dz)/.05);
        for(let k=0;k<n;k++){
          base=physics.move(pos,dx/n,dz/n,base);
          if(base.kind!=='water'||ground(pos.x,pos.z)>=0)assert.fail(label);
          steps++;
        }
        assert.ok(Math.hypot(pos.x-b.x,pos.z-b.z)<.01,label);
      }
      checked++;
    }
  }
  t.diagnostic(checked+' routes, '+steps+' walking samples');
  assert.equal(checked,places.length*(places.length-1));
  assert.ok(checked>=462);
});

test('diagonal walls prevent tunnelling and block taps past their faces',()=>{
  const space=walkMesh(),p={x:0,z:0};
  space.wall(0,-2,6,.03,4,-1,Math.PI/4,'door');
  space.move(p,0,-2.3);
  assert.ok(p.x+p.z>-2);
  assert.equal(space.hit(p.x,p.z,undefined,radius-.001),null);
  const line=new T.Ray(vec(0,1,0),vec(0,0,-1));
  assert.equal(space.blocked(line,1.3),false);
  assert.equal(space.blocked(line,3),true);
  assert.equal(space.blocked(line,3,'door'),false);
  assert.equal(space.traversable(51.5,0),false);
  assert.equal(space.traversable(0,-51.5),false);
});

test('the opening fits the gate, ramune, shop, bucket and cat on four screens',()=>{
  const points=[
    [0,0,3.303,6.723],[0,0,1.65,1.08],[4,0,1.235,1.04],
    [6,5.104,1.43,.581],[8,2.91,.03,-2.61],[10,1.217,.63,.21],
    [12,catSpot[0],1.32,catSpot[2]],[14,0,3.303,-6.077]
  ];
  for(const aspect of [1,16/9,9/20,21/9]){
    lens(aspect);
    nav.guided();
    let last=nav.position;
    for(let i=0;i<=Math.ceil(nav.tour.duration*60);i++){
      nav.update(i?1/60:0);
      const p=nav.position;
      assert.ok(physics.traversable(p.x,p.z,0));
      assert.ok(p.y>.9&&p.y<1.33);
      assert.equal(camera.rotation.z,0);
      assert.ok(Math.hypot(last.x-p.x,last.z-p.z,last.y-p.y)*60<1.78);
      assert.ok(Math.hypot(last.yaw-p.yaw,last.pitch-p.pitch)*60<.85);
      for(let [s,x,y,z] of points)if(i===s*60){
        const q=vec(x,y,z).project(camera);
        assert.ok(Math.abs(q.x)<1&&Math.abs(q.y)<1&&Math.abs(q.z)<1,[aspect,s,q.x,q.y].join(' '));
      }
      last=p;
    }
    assert.equal(nav.guidedMode,false);
  }
});

test('a pause, a manual takeover and a zoom never teleport the eye',()=>{
  lens(1);
  for(const second of [0,3.31,7.62,11.34,13.24,17.29,21.34]){
    nav.guided();nav.seek(second);nav.update(0);
    const pose=nav.position;
    nav.guided(false);walk(16);
    assert.equal(nav.paused,true);
    assert.deepEqual(nav.position,pose);
    nav.guided();nav.update(0);
    assert.deepEqual(nav.position,pose);
    nav.takeover();walk(12);
    assert.deepEqual(nav.position,pose);
    nav.look(.2,.09);walk(12);
    assert.ok(nav.position.yaw>pose.yaw+.19);
    assert.equal(nav.position.y,pose.y);
    nav.scale(20);walk(32);
    assert.ok(camera.zoom>2.8&&camera.zoom<=2.93);
    nav.level();walk(60);
    assert.ok(Math.abs(nav.position.pitch)<.00001&&camera.zoom<1.001);
  }
  nav.reset();nav.keys.add('KeyC');walk(44);
  assert.ok(nav.position.y<.49);
  nav.resetInput();walk(60);
  assert.ok(nav.position.y>1.04);
  nav.keys.add('KeyW');walk(17);
  assert.ok(nav.position.z<9.78);
  nav.resetInput();
});

test('each individual prop is within reach, even when many share an action',t=>{
  nav.reset();nav.update(0);
  const handlers=town.picks.map(obj=>obj.fn);
  let called;
  town.picks.forEach(obj=>obj.fn=()=>{called=obj;});
  let checked=0;
  try{
    for(const prop of town.picks){
      let found=false;
      search:for(let step of [1.61,.81,2.5,.45,3.11,4.02,5.66]){
        for(let k=0;k<64;k++){
          const a=k*Math.PI/32;
          const x=prop.center.x+(prop.radius+step)*Math.sin(a);
          const z=prop.center.z+(prop.radius+step)*Math.cos(a);
          if(!physics.traversable(x,z))continue;
          point(x,z,prop.center);
          if(town.targetAt(center)?.id!==prop.id)continue;
          called=null;
          town.targetAt(center,true);
          if(called===prop){found=true;break search;}
        }
      }
      assert.ok(found,prop.id+' '+prop.center.toArray());
      checked++;
    }
  }finally{
    town.picks.forEach((obj,i)=>obj.fn=handlers[i]);
  }
  t.diagnostic(checked+' individually reachable objects');
  assert.ok(checked>=88);
});

test('courtyard taps play the corresponding sounds and dispense a bottle',()=>{
  nav.reset();nav.update(0);sounds.length=0;
  function use(id,x,z,tx,ty,tz){
    point(x,z,vec(tx,ty,tz));
    assert.equal(town.targetAt(center)?.id,id);
    assert.equal(town.targetAt(center,true)?.id,id);
  }
  use('cat',2.78,-.56,catSpot[0],1.19,catSpot[2]);
  use('mail',-2.54,3.5,postSpot[0],1.26,postSpot[2]);
  use('vending',0,2.85,0,1.56,.998);
  walk(61);
  const soda=app.world.getObjectByName('drink');
  assert.ok(soda.visible);
  const closed=soda.geometry;
  use('drink',-.16,3.16,soda.position.x,soda.position.y+.121,soda.position.z);
  assert.notEqual(soda.geometry,closed);
  use('shop',3.14,.62,4.45,2.11,1.931);
  use('capsule',3.25,.58,5.104,1.44,.581);
  use('daruma',-3.55,2.87,-4.86,.542,1.56);
  use('ice',2.52,1.53,1.212,.563,.226);
  for(const name of ['cat','letter','coin','open','bell','crank','ice']){
    assert.ok(sounds.some(([event])=>name===event),name);
  }
  walk(162);
  assert.ok(soda.visible);
  walk(42);
  assert.equal(soda.visible,false);
});

test('the four courtyard floats respond to taps and koi gather at food',()=>{
  nav.reset();nav.update(0);
  const origin={duck:[-.67,5.78],ball:[3.42,-.75],boat:[1.76,-3.7],melon:[2.97,-.79]};
  for(const f of pool.floats){
    point(...origin[f.name],f.o.position);
    assert.equal(town.targetAt(center,true)?.id,f.name);
    assert.ok(Math.hypot(f.vx,f.vz)>.2);
  }
  point(0,5.5,vec(0,0,3.44));
  assert.equal(town.targetAt(center,true,true,true)?.id,'food');
  walk(323);
  assert.ok(pool.swimmers.some(f=>f.bites>0));
  for(const f of pool.swimmers)assert.ok(f.o.position.y<0);
});

test('compact geometry retains water, picking and finite contact shadows',()=>{
  const c=fixture({compact:true});
  const {world,camera}=c.app;
  const original=new Map();
  world.traverse(o=>{if(o.isMesh)original.set(o,o.geometry);});
  const visibility=compactView(world,true,false,c.app.houses);
  let batches=0;
  for(let place of places){
    c.nav.jump(place);
    c.nav.update(.0167);
    const p=c.nav.position;
    assert.ok(c.physics.traversable(p.x,p.z));
    world.updateMatrixWorld(true);
    c.app.limit(camera,1);visibility.limit(camera,camera,1,true);
    world.traverseVisible(o=>{
      if(!o.isMesh||!o.geometry?.index||!Number.isFinite(o.geometry.drawRange.count))return;
      const n=o.geometry.drawRange.count;
      assert.ok(n>=0&&n<=o.geometry.index.count&&n%3===0);
      if(n>0)batches++;
    });
    visibility.restore();c.app.restore();
    for(const [o,geometry] of original)assert.equal(o.geometry,geometry);
    for(const key of ['fishAt','hulls','hullSize']){
      for(let v of c.app.uniforms[key].value)assert.ok(v.toArray().every(Number.isFinite));
    }
  }
  assert.ok(batches>0);
  assert.equal(c.town.picks.length,town.picks.length);
  c.app.camera.position.set(0,1.056,2.85);
  c.app.camera.lookAt(0,1.56,.998);
  c.app.camera.updateMatrixWorld();
  assert.equal(c.town.targetAt(center)?.id,'vending');
});
