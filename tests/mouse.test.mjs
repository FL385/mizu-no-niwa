import test from 'node:test';
import assert from 'node:assert/strict';
import {setTimeout as delay} from 'node:timers/promises';
import {mouseLook} from '../src/mouse.js';

// These are plain EventTargets in Node. No browser or system input is used.
function setup(){
  const canvas=new EventTarget(),win=new EventTarget();
  canvas.ownerDocument={defaultView:win};
  canvas.getBoundingClientRect=()=>({left:0,top:0,width:800,height:600});
  const state={actions:[],enters:0,walking:false,yaw:0,pitch:0,captures:0};
  canvas.setPointerCapture=canvas.requestPointerLock=()=>{state.captures++;};
  const send=(target,type,data)=>target.dispatchEvent(Object.assign(new Event(type),data));
  const mouse=mouseLook(canvas,{
    look(x,y){state.yaw+=x;state.pitch+=y;},
    walk(active){state.walking=active;}
  },{
    enter(){state.enters++;return true;},leave(){mouse.stop();},
    activate(x,y,feed){state.actions.push({x,y,feed});}
  });
  const down=(button=0,x=400,y=300)=>send(canvas,'mousedown',{button,clientX:x,clientY:y});
  const up=(button=0,x=400,y=300)=>send(win,'mouseup',{button,clientX:x,clientY:y});
  const move=(clientX,clientY)=>send(canvas,'mousemove',{buttons:0,clientX,clientY});
  const leave=()=>send(canvas,'mouseleave');
  return {mouse,state,down,up,move,leave};
}

test('one click enables unpressed motion, the next click uses the cursor position',()=>{
  const {mouse,down,up,move,state}=setup();
  move(20,40);
  assert.equal(state.yaw,0);
  down();up();
  assert.ok(mouse.active);
  assert.equal(state.actions.length,0);
  move(490,280);move(520,280);
  assert.ok(Math.abs(state.yaw-120*.00216)<1e-8);
  assert.ok(state.pitch>0);
  down(0,520,280);up(0,520,280);
  assert.deepEqual(state.actions,[{x:520,y:280,feed:false}]);
  assert.equal(state.enters,1);
  assert.equal(state.captures,0);
});

test('keyboard entry and leaving the viewport never take ownership of the cursor',()=>{
  const {mouse,move,leave,state,down,up}=setup();
  mouse.start();move(300,328);move(311,335);
  assert.ok(state.yaw>0&&state.pitch<0);
  leave();
  const yaw=state.yaw;
  move(195,340);mouse.update(1);
  assert.equal(state.yaw,yaw);
  assert.ok(!mouse.active);
  down();up();move(200,310);mouse.stop();
  assert.equal(state.captures,0);
});

test('a right press walks until release or exit, and pending clicks cancel on exit',()=>{
  const {mouse,down,up,leave,state}=setup();
  down(2);
  assert.ok(state.walking);
  down();up();
  assert.equal(state.actions.length,1);
  assert.ok(state.walking);
  up(2);
  assert.ok(!state.walking);
  down(2);down();leave();up();up(2);
  assert.ok(!state.walking&&!mouse.active);
  assert.equal(state.actions.length,1);
  assert.equal(state.captures,0);
});

test('the edge allows a full turn which stops on moving back or crossing the edge',()=>{
  const {mouse,state,down,up,move}=setup();
  down();up();move(799,300);
  for(let i=0;i<240;i++)mouse.update(1/60);
  assert.ok(state.yaw>2*Math.PI);
  move(680,300);
  const yaw=state.yaw;
  mouse.update(1);
  assert.equal(state.yaw,yaw);
  move(-2,250);mouse.update(1);
  assert.equal(state.yaw,yaw);
  assert.ok(!mouse.active);
  assert.equal(state.captures,0);
});

test('long press feeds once, movement and leaving cancel pending interactions',async()=>{
  const {mouse,down,up,state,move}=setup();
  mouse.start();move(400,300);
  down();move(440,320);up();
  assert.equal(state.actions.length,0);
  down(0,440,320);await delay(560);up();
  assert.deepEqual(state.actions,[{x:440,y:320,feed:true}]);
  down();mouse.stop();up();
  assert.equal(state.actions.length,1);
});
