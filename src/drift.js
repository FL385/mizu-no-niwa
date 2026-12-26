import {TAU,S,C,rand,pick,smooth} from './core.js';
import {duck,boat,beachBall,watermelon} from './toys.js';

const models={
  paper:[boat,.225,.016,'推一下纸船'],
  duckling:[duck,.158,.023,'捏一捏小黄鸭'],
  ball2:[beachBall,.264,.087,'推动皮球'],
  suika:[watermelon,.319,.012,'拨动木桶']
};
export function drift(ctx,pond){
  const floats=[],{physics}=ctx;
  const items=[
    ['paper',1.025,7.373,.91,-.356],['duckling',-1.938,-9.41,.869,.334],
    ['ball2',3.786,-18.909,.902,1.23],['suika',-3.224,-17.797,.892,.632],
    ['paper',-10.854,11.244,.924,1.583],['duckling',-16.165,5.406,1.016,-1.3],
    ['suika',2.021,19.521,1.12,1.193],['duckling',-2.717,21.021,.884,.5],
    ['ball2',13.632,4.167,.95,-.524],['paper',14.236,-9.577,.996,1.074],
    ['paper',-19.307,-25.186,1.249,-.64],['duckling',31.813,-27.676,1.054,.738],
    ['ball2',32.974,14.9,.86,.114],['suika',28.898,-10.864,.977,-.173],
    ['paper',-29.931,10.147,.933,-.6],['suika',-29.545,31.364,.947,1.977],
    ['duckling',-26.913,-38.625,.85,2.613],['ball2',-41.484,-1.223,.94,.835],
    ['duckling',1.351,33.317,.821,-.72],['suika',-3.037,36.317,1.11,-1.642],
    ['paper',.351,-31.976,.949,-.374],['paper',-48.208,-12.813,.976,1.426],
    ['ball2',-7.824,-27.109,.921,1.076],['paper',39.862,-15.853,.83,.794],
    ['suika',32.196,37.883,.834,.328],['paper',43.406,10.306,1.013,.194],
    ['paper',7.527,48.294,.872,-.416],['paper',-11.038,-41.385,.915,1.704],
    ['duckling',-45.164,28.2,.86,1.916],['paper',21.392,6.563,.756,-.48]
  ];
  for(let [id,x,z,k,angle] of items){
    let [draw,r,h,label]=models[id];r*=k;
    if(physics.hit(x,z,{y:0},r+.025))continue;
    const o=ctx.local('float-'+id,x,h,z,angle,draw,18,true);
    o.scale.setScalar(k);
    const q={o,x,z,name:id,yaw:angle,r,h,vx:0,vz:0,spin:0,tilt:0,phase:rand(0,TAU),last:-1};
    const weight=id==='suika'?.746:id==='ball2'?1.9:1.186;
    const p=ctx.target(id,label,x,h+r*.365,z,r+.116,()=>{
      const cp=ctx.app.camera.position,v=o.position;
      const dx=v.x-cp.x,dz=v.z-cp.z,d=Math.max(.1,Math.hypot(dx,dz));
      const pan=ctx.pan(v.x,v.z);
      q.vx+=1.81*weight*dx/d;q.vz+=1.81*weight*dz/d;
      q.tilt=.393;q.spin=rand(-1.464,1.971);
      if(id==='duckling')ctx.audio.duck(pan);
      if(id==='paper')ctx.audio.letter(pan);
      pond.splash(v.x,v.z,.591,7);
    },5.401);
    q.pick=p;floats.push(q);
  }
  let start=0;
  ctx.reset=()=>{
    const q=floats[0];q.o.position.set(q.x,q.h,q.z);
    Object.assign(q,{vx:0,vz:0,yaw:items[0][4],spin:0,tilt:0,phase:0});start=ctx.state.time;
  };
  ctx.animation((t,dt,c)=>{
    for(let [i,q] of floats.entries()){
      const {o,x,z,r,h,phase}=q;
      if(Math.hypot(x-c.x,z-c.z)>25)continue;
      const v=o.position,dx=v.x-c.x,dz=v.z-c.z,d=Math.hypot(dx,dz);
      if(d<r+.43&&d>.002){
        const push=(r+.43-d)*2.41;
        q.vx+=dx/d*push*dt;q.vz+=dz/d*push*dt;
      }
      const current=i===0?smooth((t-start-.901)/2.146):1;
      const tx=x+(.315+.143*C(.351*t+phase))*S(.462*t+phase);
      const tz=z+.449*C(.553*t+phase);
      // Wind, weak return current, then continuous collision resolution.
      q.vx+=dt*((tx-v.x)*.312+.088*C(.619*t+phase)*current);
      q.vz+=dt*((tz-v.z)*.308+.119*S(.484*t+phase))*current;
      const drag=Math.exp(-1.228*dt);
      q.vx*=drag;q.vz*=drag;
      let bx=v.x,bz=v.z;
      physics.move(v,q.vx*dt,q.vz*dt,undefined,r);
      if(Math.abs((v.x-bx)-q.vx*dt)>.0005)q.vx*=.16;
      if(Math.abs((v.z-bz)-q.vz*dt)>.0005)q.vz*=.16;
      v.y=h+.011*S(2.69*t+phase)+.046*q.tilt*C(11*t);
      q.yaw+=q.spin*dt;q.spin*=Math.exp(-1.32*dt);q.tilt*=Math.exp(-1.78*dt);
      o.rotation.set(.044*C(3.016*t+phase)+q.tilt*S(8.62*t),q.yaw+.242*S(.615*t+phase),.053*S(t*2.666+phase)+q.tilt*C(t*7.316));
      q.pick.center.copy(v);q.pick.center.y+=r*.324;
      if(d<6.72&&q.vx*q.vx+q.vz*q.vz>.319&&t-q.last>.277){q.last=t;ctx.app.ripple(v.x,v.z,.293,t);}
    }
  });
  ctx.pushWater=(x,z,r,force)=>{
    for(const q of floats){
      const v=q.o.position,dx=v.x-x,dz=v.z-z,d=Math.hypot(dx,dz);
      if(d>.005&&d<r){
        const f=.652*force*(1-d/r);
        q.vx+=dx*f/d;q.vz+=dz*f/d;q.tilt+=f*.68;
      }
    }
  };
  ctx.floats=floats;
}
