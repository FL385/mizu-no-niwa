import test from 'node:test';
import assert from 'node:assert/strict';
import {setTimeout as delay} from 'node:timers/promises';
import {mouseLook} from '../src/mouse.js';

function setup(){
  const canvas=new EventTarget(),win=new EventTarget(),doc=new EventTarget();
  canvas.ownerDocument=doc;doc.defaultView=win;
  canvas.getBoundingClientRect=()=>({left:0,top:0,width:800,height:600});
  const state={clicks:0,feed:0,enters:0,walking:false,yaw:0,pitch:0};
  const send=(target,type,data)=>target.dispatchEvent(Object.assign(new Event(type),data));
  function lock(yes){
    doc.pointerLockElement=yes?canvas:null;
    send(doc,'pointerlockchange');
  }
  doc.exitPointerLock=()=>lock(false);
  const mouse=mouseLook(canvas,{
    look(x,y){state.yaw+=x;state.pitch+=y;},
    walk(active){state.walking=active;}
  },{
    enter(){state.enters++;return true;},leave(){mouse.stop();},
    activate(){state.clicks++;},feed(){state.feed++;}
  });
  const down=(button=0)=>send(canvas,'mousedown',{button,clientX:400,clientY:300});
  const up=(button=0)=>send(win,'mouseup',{button});
  const move=(movementX,movementY)=>send(canvas,'mousemove',{
    buttons:0,clientX:400+movementX,clientY:300+movementY,movementX,movementY
  });
  return {mouse,canvas,doc,state,lock,down,up,move,send};
}

test('the entry click takes control, unpressed motion turns, the next click interacts',()=>{
  const {mouse,canvas,down,up,move,lock,state}=setup();
  canvas.requestPointerLock=()=>lock(true);
  move(20,40);
  assert.equal(state.yaw,0);
  down();up();
  assert.ok(mouse.active);
  assert.equal(state.clicks,0);
  move(90,-20);move(30,0);
  assert.ok(Math.abs(state.yaw-120*.00216)<1e-8);
  assert.ok(state.pitch>0);
  down();up();
  assert.equal(state.clicks,1);
  assert.equal(state.enters,1);
  lock(false);
  const yaw=state.yaw;
  move(-180,55);
  assert.equal(state.yaw,yaw);
  assert.ok(!mouse.active);
});

test('a right press starts walking even before lock is granted and survives acquisition',()=>{
  const {mouse,canvas,down,up,lock,state}=setup();
  canvas.requestPointerLock=()=>{};
  down(2);
  assert.ok(state.walking);
  lock(true);
  assert.ok(state.walking);
  down();up();
  assert.equal(state.clicks,1);
  assert.ok(state.walking);
  up(2);
  assert.ok(!state.walking);
  down(2);down();
  mouse.stop();up();up(2);
  assert.ok(!state.walking);
  assert.equal(state.clicks,1);
});

test('closing before a pending request resolves cannot recapture the cursor',()=>{
  const {mouse,canvas,doc,lock,state,move}=setup();
  canvas.requestPointerLock=()=>{};
  mouse.start();mouse.stop();lock(true);
  move(60,40);
  assert.equal(doc.pointerLockElement,null);
  assert.ok(!mouse.active);
  assert.equal(state.yaw,0);
});

test('denied and missing pointer lock allow full turns at the edge without dragging',async()=>{
  for(const request of [undefined,()=>{throw new Error('sandbox');},()=>Promise.reject(new Error('denied'))]){
    const {mouse,canvas,state,down,up,move,send}=setup();
    canvas.requestPointerLock=request;
    down();up();await Promise.resolve();
    move(200,-40);
    assert.ok(state.yaw>0&&state.pitch>0);
    move(399,0);
    for(let i=0;i<240;i++)mouse.update(1/60);
    assert.ok(state.yaw>2*Math.PI);
    move(150,0);
    const yaw=state.yaw;
    mouse.update(1);
    assert.equal(state.yaw,yaw);
    move(-400,0);
    send(canvas,'mouseleave');
    const outside=state.yaw;
    mouse.update(1);
    assert.equal(state.yaw,outside);
    mouse.stop();move(399,0);mouse.update(1);
    assert.equal(state.yaw,outside);
  }
});

test('long press feeds once, camera movement and leaving cancel pending interactions',async()=>{
  const {mouse,down,up,state,move}=setup();
  mouse.start();
  down();move(40,20);up();
  assert.equal(state.clicks,0);
  down();await delay(560);up();
  assert.equal(state.feed,1);
  assert.equal(state.clicks,0);
  down();mouse.stop();up();
  assert.equal(state.clicks,0);
});
