import test from 'node:test';
import assert from 'node:assert/strict';
import {setTimeout as delay} from 'node:timers/promises';
import {mouseLook} from '../src/mouse.js';
import {places,skyView} from '../src/land.js';
import {fixture} from './world.mjs';

// Pointer lock is simulated entirely in Node. Never acquire a system cursor.
function setup(nav){
  const canvas=new EventTarget(),doc=new EventTarget(),win=new EventTarget();
  canvas.ownerDocument=doc;doc.defaultView=win;
  canvas.getBoundingClientRect=()=>({left:0,top:0,width:800,height:600});
  const state={requests:0,exits:0,leaves:0,walking:false,yaw:0,pitch:0,actions:[],fallbacks:0};
  const send=(target,type,data)=>target.dispatchEvent(Object.assign(new Event(type),data));
  function lock(on){
    doc.pointerLockElement=on?canvas:null;
    send(doc,'pointerlockchange');
  }
  canvas.requestPointerLock=()=>{state.requests++;lock(true);};
  doc.exitPointerLock=()=>{state.exits++;lock(false);};
  const mouse=mouseLook(canvas,nav??{
    look(x,y){state.yaw+=x;state.pitch+=y;},
    walk(active){state.walking=active;}
  },{
    enter(){nav?.takeover();return true;},
    leave(){state.leaves++;mouse.stop();nav?.resetInput();},
    activate(...args){state.actions.push(['use',...args]);},
    feed(){state.actions.push(['feed']);},
    fallback(){state.fallbacks++;}
  });
  const down=(button=0)=>send(canvas,'mousedown',{button,clientX:400,clientY:300});
  const up=(button=0)=>send(win,'mouseup',{button,clientX:400,clientY:300});
  // Locked browsers keep client coordinates fixed, even across many turns.
  const move=(movementX,movementY=0,clientX=400,clientY=300)=>send(canvas,'mousemove',{
    buttons:0,movementX,movementY,clientX,clientY
  });
  return {mouse,canvas,doc,state,down,up,move,send,lock};
}

test('entry click locks once, unpressed relative motion turns, next click uses the reticle',()=>{
  const {mouse,canvas,doc,state,down,up,move,send}=setup();
  move(100);down(1);up(1);
  send(canvas,'mousedown',{button:0,sourceCapabilities:{firesTouchEvents:true}});
  assert.equal(state.requests,0);
  assert.equal(state.yaw,0);
  down();up();
  assert.equal(doc.pointerLockElement,canvas);
  assert.deepEqual(state.actions,[]);
  for(let i=0;i<80;i++)move(100,-1);
  assert.ok(state.yaw>4*Math.PI&&state.pitch>0);
  send(canvas,'mouseleave');
  move(0,0,799,599);
  const yaw=state.yaw;
  mouse.update(1);
  assert.equal(state.yaw,yaw);
  assert.ok(mouse.active);
  down();up();
  assert.deepEqual(state.actions,[['use']]);
  assert.equal(state.requests,1);
  mouse.stop();
  assert.equal(state.exits,1);
  move(-200);
  assert.equal(state.yaw,yaw);
  down();up();
  assert.equal(state.requests,2);
  assert.equal(state.actions.length,1);
});

test('browser Escape without keydown stops a held walk and cancels pending actions',()=>{
  const {mouse,state,down,up,move,lock}=setup();
  down(2);
  assert.ok(state.walking);
  down();lock(false);up();up(2);move(18);
  assert.equal(state.leaves,1);
  assert.equal(state.exits,0);
  assert.ok(!state.walking&&!mouse.active);
  assert.equal(state.yaw,0);
  assert.deepEqual(state.actions,[]);
});

test('late grants after focus loss get released, stale errors cannot cancel a new session',async()=>{
  const {canvas,doc,mouse,state,lock,down,up}=setup();
  let reject;
  canvas.requestPointerLock=()=>new Promise((_,fail)=>{reject=fail;});
  down();up();mouse.stop();lock(true);
  assert.equal(doc.pointerLockElement,null);
  assert.equal(state.exits,1);
  const old=reject;
  down();up();old(new Error('superseded'));await Promise.resolve();
  assert.equal(state.fallbacks,0);
  lock(true);
  assert.equal(doc.pointerLockElement,canvas);
  mouse.stop();
});

test('only unsupported or denied locks use edge turning, which stops on exit',async()=>{
  for(const kind of ['absent','legacy','denied','throw']){
    const {mouse,canvas,doc,state,send,down,up,move}=setup();
    canvas.requestPointerLock={
      legacy:()=>send(doc,'pointerlockerror'),
      denied:()=>Promise.reject(new Error('denied')),
      throw:()=>{throw new Error('unsupported');}
    }[kind];
    down();up();await Promise.resolve();
    assert.equal(state.fallbacks,1);
    move(0,0,799,300);
    for(let i=0;i<240;i++)mouse.update(1/60);
    assert.ok(state.yaw>2*Math.PI);
    move(0,0,640,300);
    const yaw=state.yaw;
    mouse.update(1);assert.equal(state.yaw,yaw);
    send(canvas,'mouseleave');mouse.update(1);
    assert.equal(state.yaw,yaw);
    assert.ok(!mouse.active);
  }
});

test('holding left feeds once, turning or releasing control cancels a press',async()=>{
  const {mouse,down,up,state,move}=setup();
  down();up();down();move(31);up();
  assert.deepEqual(state.actions,[]);
  down();await delay(555);up();
  down();mouse.stop();up();
  assert.deepEqual(state.actions,[['feed']]);
});

test('the camera turns both ways through 360 degrees at every entrance and stops immediately',t=>{
  const {nav,app}=fixture();
  const {state,down,up,lock,move}=setup(nav);
  const tick=(n=1)=>{while(n-->0)nav.update(1/60);};
  const entrances=[...places,skyView];
  for(const place of entrances){
    nav.jump(place);tick();down();up();
    const start=nav.position;
    const initial=app.camera.quaternion.clone();
    for(const dir of [1,-1]){
      for(let i=0;i<60;i++){move(dir*60);tick();}
      tick(30);
      if(dir>0)assert.ok(nav.position.yaw-start.yaw>2*Math.PI);
    }
    assert.ok(initial.angleTo(app.camera.quaternion)<1e-5);
    move(240,-80);tick();
    const stop=nav.position;
    assert.ok(stop.pitch>start.pitch);
    lock(false);move(192,114);tick(12);
    assert.equal(nav.position.yaw,stop.yaw);
    assert.equal(nav.position.pitch,stop.pitch);
    assert.equal(nav.position.x,start.x);
    assert.equal(nav.position.z,start.z);
  }
  assert.equal(state.leaves,entrances.length);
  t.diagnostic(entrances.length+' entrances, including the sky view');
});
