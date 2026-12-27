import test from 'node:test';
import assert from 'node:assert/strict';
import {fixture} from './world.mjs';
import {findPath,lineClear} from './paths.mjs';
import {T,vec} from '../src/core.js';
import {ground,places,skyView} from '../src/land.js';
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

test('the sky entrance is walkable and fits the gate in both orientations',()=>{
  assert.ok(physics.traversable(skyView.x,skyView.z));
  for(const aspect of [390/844,3/4,16/9,21/9,32/9]){
    lens(aspect);
    nav.jump(skyView);
    nav.update(0);
    const view=nav.position;
    assert.ok(view.pitch>.31&&view.pitch<.4);
    assert.equal(nav.guidedMode,false);
    const aim=vec(skyView.tx,skyView.ty,skyView.tz).project(camera);
    assert.ok(Math.hypot(aim.x,aim.y)<.001);
    const gate=vec(0,2.88,-6.4).project(camera);
    assert.ok(Math.max(Math.abs(gate.x),Math.abs(gate.y))<1);
  }
  nav.reset();
});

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

test('all 22 map destinations have a smooth, interruptible water route',t=>{
  lens(1);
  let count=0,samples=0;
  for(const start of places){
    nav.jump(start);
    for(const goal of places){
      if(goal===start)continue;
      const plan=nav.plan(goal),label=start.id+' → '+goal.id;
      assert.ok(plan,label);
      const {point,duration}=plan;
      let last=point(0);
      assert.deepEqual(last,nav.position);
      for(let i=1;i<=Math.ceil(duration*30);i++){
        const q=point(i/30);
        assert.ok(physics.traversable(q.x,q.z,0),label);
        assert.ok(physics.passage(last,q,radius-.001),label);
        assert.ok(Math.hypot(last.x-q.x,last.z-q.z,last.y-q.y)*30<1.56,label);
        assert.ok(Math.hypot(last.yaw-q.yaw,last.pitch-q.pitch,last.roll-q.roll)*30<.91,label);
        last=q;samples++;
      }
      assert.ok(Math.hypot(last.x-goal.x,last.z-goal.z)<.001,label);
      count++;
    }
  }
  t.diagnostic(count+' guided routes, '+samples+' sampled poses');
  assert.equal(count,462);
});

test('a route can start against a wall, pause, change destination or yield to a drag',()=>{
  lens(9/20);nav.reset();
  nav.keys.add('KeyD');nav.keys.add('KeyC');walk(160);
  nav.resetInput();
  const plan=nav.plan('books');
  assert.ok(plan);
  const start=nav.position;
  nav.depart(plan);nav.update(0);
  assert.deepEqual(nav.position,start);
  walk(260);
  nav.guided(false);const paused=nav.position;
  walk(15);
  assert.deepEqual(nav.position,paused);
  nav.guided(true);nav.update(0);
  assert.deepEqual(nav.position,paused);
  assert.equal(nav.outing,plan);
  const next=nav.plan('lily');nav.depart(next);nav.update(0);
  assert.deepEqual(nav.position,paused);
  walk(70);
  const part=nav.position;
  nav.look(0,0);nav.update(0);
  assert.equal(nav.guidedMode,false);
  assert.equal(nav.outing,null);
  assert.deepEqual(nav.position,part);
  const last=nav.plan('cat');nav.depart(last);
  walk(Math.ceil(60*last.duration));
  assert.equal(nav.outing,null);
  assert.equal(nav.guidedMode,false);
  assert.deepEqual(nav.position,last.point(last.duration));
  nav.reset();lens(1);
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
  assert.ok(!space.passage({x:0,z:2},{x:0,z:-5}));
  assert.ok(space.passage({x:6,z:4},{x:6,z:-4}));
  assert.equal(space.traversable(51.5,0),false);
  assert.equal(space.traversable(0,-51.5),false);
});

test('both plaques, paper boats and the courtyard fit portrait through ultrawide displays',()=>{
  const points=[
    [0,0,3.303,6.723],[0,0,1.65,1.08],[4,0,1.235,1.04],
    [6,5.104,1.43,.581],[8,2.91,.03,-2.61],[10,1.217,.63,.21],
    [12,catSpot[0],1.32,catSpot[2]],[14,0,3.303,-6.077],
    ...[-1,1].flatMap(s=>[
      [0,s*.605,3.306,6.723],[14,s*.605,3.306,-6.077],
      [0,1.025+s*.208,.016,7.373],[14,1.014+s*.208,.017,-5.406],
      [12,catSpot[0]+s*.186,1.32,catSpot[2]]
    ])
  ];
  for(const aspect of [.35,9/20,9/16,3/4,.92,1,4/3,16/9,2,21/9,32/9]){
    lens(aspect);
    nav.guided();
    let last=nav.position;
    for(let i=0;i<=Math.ceil(nav.tour.duration*60);i++){
      nav.update(i?1/60:0);
      const p=nav.position;
      assert.ok(physics.traversable(p.x,p.z,0));
      assert.ok(p.y>.9&&p.y<1.33);
      assert.equal(camera.rotation.z,p.roll);
      assert.ok(Math.abs(p.roll)<.094);
      assert.ok(Math.abs(p.roll-last.roll)*60<.258);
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

test('rotating the viewport during a shot preserves the eye and clears the stone rim',()=>{
  for(let time of [0,3.5,5.9,9.87,12,13.68,14]){
    lens(1);nav.guided();nav.seek(time);nav.update(0);
    for(let aspect of [32/9,.38,1]){
      const start=nav.position;
      lens(aspect);nav.update(0);
      assert.deepEqual(nav.position,start);
      let last=start;
      for(let n=0;n<36;n++){
        nav.update(1/60);
        const p=nav.position;
        assert.ok(physics.traversable(p.x,p.z,0));
        assert.ok(Math.hypot(last.x-p.x,last.z-p.z,last.y-p.y)*60<3.1);
        assert.ok(Math.hypot(last.yaw-p.yaw,last.pitch-p.pitch)*60<1.9);
        last=p;
      }
    }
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
    nav.takeover();nav.update(0);
    assert.deepEqual(nav.position,pose);
    walk(12);
    assert.deepEqual({...nav.position,roll:pose.roll},pose);
    assert.ok(Math.abs(nav.position.roll)<=Math.abs(pose.roll)*.29);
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

test('the two gates line up after fourteen seconds and reduced motion keeps the horizon level',()=>{
  lens(1);
  nav.guided();nav.seek(0);
  const start=nav.position;
  nav.seek(14);
  const b=nav.position;
  assert.ok(Math.abs(start.z-b.z-12.8)<1e-6);
  for(const key of ['x','y','yaw','pitch','roll'])assert.ok(Math.abs(b[key]-start[key])<1e-6);
  nav.seek(3.81);assert.ok(Math.abs(nav.position.roll)>.055);
  app.uniforms.reducedFX.value=true;
  nav.guided();
  for(let i=0;i<435;i++){nav.update(1/30);assert.equal(camera.rotation.z,0);}
  app.uniforms.reducedFX.value=false;
  nav.reset();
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

test('courtyard koi round obstacles during a full circuit and after repeated feeding',()=>{
  lens(1);
  const targets=[[2.17,1.449],[-4.046,-3.22],[.5,-1.894],[-2.07,.214],[2.753,1.164],[2.771,-3.48]];
  for(const feed of [false,true]){
    nav.reset();nav.guided();nav.update(0);
    const last=pool.swimmers.map(f=>({p:f.o.position.clone(),atRest:0}));
    const count=(feed?42:14)*60;
    for(let j=0;j<count;j++){
      if(feed&&j%420===60){
        const [x,z]=targets[Math.floor(j/420)];
        pool.feed(vec(x,0,z));
      }
      nav.update(1/60);
      for(let i=0;i<pool.swimmers.length;i++){
        const pos=pool.swimmers[i].o.position,prev=last[i];
        const d=Math.hypot(pos.x-prev.p.x,pos.z-prev.p.z);
        assert.ok(d<.055,'unexpected movement of koi '+i);
        prev.atRest=d<.0014?prev.atRest+1:0;
        assert.ok(prev.atRest<30,'stalled koi '+i+' at '+[pos.x,pos.z]);
        prev.p.copy(pos);
      }
      if(!feed&&j===359){
        const [a,b]=pool.swimmers.map(f=>f.o.position);
        assert.ok(a.z>1.61&&b.z>2.74&&b.z<3.56&&b.x>a.x);
      }
    }
  }
  nav.reset();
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
