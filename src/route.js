import {PI,TAU,mod,clamp} from './core.js';
import {eyeHeight} from './walk.js';
export const turn=(from,to)=>mod(to-from+PI,TAU)-PI;
export function arrival(p,physics){
  const base=physics.floor(p.x,p.z);
  const y=base.y+eyeHeight(base);
  const yaw=Math.atan2(p.tx-p.x,p.z-p.tz);
  const pitch=Math.atan2(p.ty-y,Math.hypot(p.tx-p.x,p.tz-p.z));
  return {x:p.x,y,z:p.z,yaw,pitch,roll:0};
}

// Walk the same geometry as a visitor. The first few metres stay low in the
// water. Each key sets position, gaze in degrees and optional travel time.
// The eye never rolls. The walk can be interrupted at every sample.
const itinerary=[
  ['水之庭',[
    [1.202,10.019,-.2,-1.7,0,1.114],[1.063,9.549,1.3,-2.8,.66,1.078],
    [.863,8.928,2.9,-7.6,.631,1.041],[.686,8.337,3.2,-12.2,.617,1.017],
    [.547,7.864,.4,-16.8,.534,1.019],[.431,7.335,-3.6,-14.6,.578,1.033],
    [.36,6.74,-6.6,-10.6,.578,1.046],[.352,6.277,-5.3,-8.7,.465,1.041],
    [.444,5.632,5.2,-5.1,.682,1.024],[.726,5.087,18.2,-4.5,.659,.986],
    [1.014,4.493,28.4,-6.3,.626,.964],[1.24,3.918,31.3,-10.7,.605,.947],
    [1.53,3.41,23,-15.6,.656,.942],[1.703,3.003,13.5,-19.7,.537,.965],
    [1.937,2.531,1.8,-24,.671,1.005],[2.112,2.13,-10,-25.8,.625,1.067],
    [2.254,1.731,-22,-23.1,.568,1.137],[2.369,1.361,-31.1,-18.5,.496,1.188],
    [2.447,.973,-36.4,-13.6,.476,1.209],[2.487,.429,-39.9,-5.3,.651,1.225],
    [2.485,-.021,-41.8,2.4,.527,1.24],[2.419,-.53,-45.7,8.8,.614,1.251],
    [2.283,-1.08,-39.4,14.6,.427,1.258],[2.039,-1.598,-24.3,18.4,.423,1.214],
    [1.77,-2.119,-12.2,13.1,.398,1.168],[1.522,-2.722,-4.4,5.3,.469,1.134],
    [1.184,-3.397,-3,1.4,.612,1.103],[.396,-5.534,-3,1.54,1.994],
    [.078,-8.671,-1,-3,2.761],[.024,-10.18,1,-2,1.84]
  ]],
];
// Monotone cubic interpolation avoids overshoot around railings, turns and
// pauses. Head direction is interpolated on the short arc across north.
export function route(physics){
  const keys=[],chapters=[];
  const rad=PI/180;
  let duration=0;
  for(let [label,stops] of itinerary){
    chapters.push({label,start:duration});
    for(let [x,z,angle,tilt,seconds,head=1.056] of stops){
      const prev=keys.at(-1);
      const yaw=prev?prev.v[2]+turn(prev.v[2],angle*rad):angle*rad;
      if(prev){
        const [px,pz,q]=prev.v;
        duration+=Math.max(seconds||Math.hypot(x-px,z-pz)/2.639,Math.abs(yaw-q)*1.29,.316);
      }
      keys.push({v:[x,z,yaw,tilt*rad,head],t:duration});
    }
  }
  keys.forEach(({v,t},i)=>{
    const a=keys[i-1],c=keys[i+1];
    keys[i].slope=v.map((q,k)=>{
      if(!a||!c)return 0;
      const u=(q-a.v[k])/(t-a.t),w=(c.v[k]-q)/(c.t-t);
      return u*w>0?2*u*w/(u+w):0;
    });
  });
  function plan(time){
    let t=clamp(time,0,duration),lo=0,hi=keys.length-1;
    while(hi>lo+1){
      const j=lo+hi>>1;
      if(keys[j].t<t)lo=j;else hi=j;
    }
    const a=keys[lo],b=keys[hi],span=b.t-a.t;
    const u=(t-a.t)/span,w=1-u;
    const value=k=>a.v[k]*(1+2*u)*w*w+b.v[k]*(1+2*w)*u*u+
      span*u*w*(a.slope[k]*w-b.slope[k]*u);
    const x=value(0),z=value(1);
    return {x,z,yaw:value(2),pitch:value(3),roll:0,head:value(4)};
  }
  // A short symmetric window smooths eye height without lag.
  const hz=30,n=Math.ceil(hz*duration),foot=new Float32Array(n+1);
  const eye=new Float32Array(n+1),smoothEye=new Float32Array(n+1);
  for(let i=0;i<=n;i++){
    const p=plan(i/hz),f=physics.floor(p.x,p.z,foot[i-1]||0);
    foot[i]=f.y;eye[i]=f.y+(f.kind==='water'?p.head:eyeHeight(f));
  }
  for(let i=0;i<=n;i++){
    for(let j=-8;j<=8;j++)smoothEye[i]+=eye[clamp(i+j,0,n)]*(9-Math.abs(j))/81;
  }
  function point(time){
    const t=clamp(time*hz,0,n-.00001),i=Math.floor(t);
    const y=smoothEye[i]+(smoothEye[i+1]-smoothEye[i])*(t-i);
    const {head,...pose}=plan(time);
    return {...pose,y,feet:foot[Math.round(t)]};
  }
  return {duration,point,chapters};
}
