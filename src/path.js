import {S,C,vec,clamp,approach,smooth} from './core.js';
import {fieldOfView} from './lighting.js';
import {byId} from './land.js';
import {arrival,route} from './route.js';
import {eyeHeight} from './walk.js';
import {promenade} from './trail.js';

export function setView(camera,p){
  camera.position.set(p.x,p.y,p.z);
  camera.rotation.set(p.pitch,-p.yaw,p.roll||0,'YXZ');
  camera.updateMatrixWorld();
}
export function navigator3D(app,scene,audio){
  const {physics}=scene,tour=route(physics);
  let guidedMode=false,paused=false,tourTime=0,worldTime=0,outing=null;
  let pose=arrival(byId.niwa,physics),yaw=pose.yaw,pitch=pose.pitch;
  let base=physics.floor(pose.x,pose.z),zoom=1,zoomLevel=1;
  let travel=0,lastRipple=0,strides=0,forward=false,touchFast=false;
  const keys=new Set(),stick=vec(),vel=vec();
  let sensitivity=1,head=pose.y,bending=false;
  let dolly=0,portrait=0,wide=0,narrow=0;
  function resetInput(){
    keys.clear();forward=false;stick.set(0,0,0);touchFast=false;vel.set(0,0,0);
    // Stop any remaining turn at the displayed angle on Escape or focus loss.
    yaw=pose.yaw;pitch=pose.pitch;
  }
  function takeover(){
    if(guidedMode||paused){
      yaw=pose.yaw;pitch=pose.pitch;head=pose.y;vel.set(0,0,0);
      guidedMode=false;paused=false;outing=null;
    }
  }
  function jump(goal){
    const target=typeof goal==='string'?byId[goal]:goal;
    if(!target)return;
    resetInput();takeover();
    pose=arrival(target,physics);head=pose.y;
    base=physics.floor(pose.x,pose.z);
    yaw=pose.yaw;pitch=pose.pitch;zoom=zoomLevel=1;travel=0;bending=false;
    app.camera.zoom=1;app.camera.updateProjectionMatrix();
    if(target===byId.niwa)seek(0);
    else {app.cut?.();setView(app.camera,pose);}
  }
  function guided(active=true){
    if(!active){if(guidedMode){guidedMode=false;paused=true;}return;}
    if(!paused){jump('niwa');scene.rewind?.();}
    paused=false;guidedMode=true;
  }
  function plan(goal){
    const target=typeof goal==='string'?byId[goal]:goal;
    if(!target)return null;
    const start={...pose};
    let aim=arrival(target,physics);
    if(target===byId.niwa){
      const {feet,...view}=framed(0,framing());
      aim=view;
    }
    const path=promenade(physics,start,aim,!!app.uniforms.reducedFX.value);
    return path?{...path,goal:target}:null;
  }
  function depart(path){
    if(!path)return;
    resetInput();
    outing=path;tourTime=0;travel=0;bending=false;zoomLevel=1;
    paused=false;guidedMode=true;
  }
  // Ease the eye back at both gates on wide displays so the plaque and
  // the boat stay in view. The rightward arc keeps clear of the island.
  // Blend toward the new offset when the device rotates.
  function framing(dt){
    const {aspect}=app.camera;
    const offset=clamp(3.08*(.647/Math.tan(fieldOfView(aspect)*Math.PI/360)-1),0,1.046);
    const blend=(a,b,rate)=>dt===undefined?b:a+clamp(b-a,-dt*rate,dt*rate);
    return {dolly:blend(dolly,offset,1.16),
      portrait:blend(portrait,smooth((1-aspect)*2.016),2.41),
      wide:blend(wide,smooth((aspect-1)*1.52),3.33),
      narrow:blend(narrow,smooth((.587-aspect)*4.16),2.41)};
  }
  function framed(t,{dolly,portrait,wide,narrow}){
    const p=tour.point(t);
    if(app.uniforms.reducedFX.value)p.roll=0;
    const emphasis=(a,w)=>smooth(1-Math.abs(a-t)/w);
    const gate=emphasis(0,1.58)+emphasis(14,1.24);
    const returning=emphasis(14,t<14?2.07:3.65);
    p.z+=dolly*(emphasis(0,3.48)+returning);
    p.x+=dolly*.305*returning;
    if(portrait>0)p.yaw-=portrait*(.185*emphasis(0,2.92)+.051*emphasis(4,2.1)+
      .061*emphasis(7.67,1.25)+.233*emphasis(12.05,1.89)+.043*emphasis(9.92,1.14)+.175*emphasis(14.08,2.54));
    if(narrow>0){
      p.yaw+=narrow*(.065*emphasis(6,1.54)-.078*emphasis(10,1.3)-.089*emphasis(12,1.3)
        -.106*emphasis(0,2.95)-.116*emphasis(14,2.41));
      p.z+=narrow*.192*(emphasis(0,3.48)+returning);
    }
    p.pitch+=(.011+wide*.089)*gate;
    p.yaw-=(.018+.021*portrait)*emphasis(12.005,.755);
    return p;
  }
  function seek(t){
    app.cut?.();
    resetInput();tourTime=clamp(t,0,tour.duration);
    outing=null;
    const offsets=framing();
    ({dolly,portrait,wide,narrow}=offsets);
    const {feet,...view}=framed(tourTime,offsets);
    pose=view;yaw=view.yaw;pitch=view.pitch;head=view.y;
    base=physics.floor(view.x,view.z,feet);
    setView(app.camera,pose);
  }
  function look(dx,dy){
    takeover();yaw+=dx*sensitivity/zoom;pitch=clamp(pitch+dy*sensitivity/zoom,-1.432,1.396);
  }
  function update(dt){
    worldTime+=dt;
    const lastX=pose.x,lastZ=pose.z;
    const key=a=>+keys.has(a);
    if(guidedMode){
      const duration=outing?outing.duration:tour.duration;
      tourTime=Math.min(tourTime+dt,duration);
      let view;
      if(outing)view=outing.point(tourTime);
      else{
        const offsets=framing(dt);
        ({dolly,portrait,wide,narrow}=offsets);
        view=framed(tourTime,offsets);
      }
      pose.x=view.x;pose.z=view.z;pose.y=head=view.y;
      pose.yaw=yaw=view.yaw;pose.pitch=pitch=view.pitch;pose.roll=view.roll;
      if(tourTime>=duration){takeover();scene.state.routeEnd?.();}
    }else if(!paused){
      yaw+=(key('ArrowRight')-key('ArrowLeft'))*dt*1.56/zoom;
      pitch=clamp(pitch+dt*(key('ArrowUp')-key('ArrowDown'))*1.16/zoom,-1.432,1.396);
      pose.yaw=approach(pose.yaw,yaw,39,dt);
      pose.pitch=approach(pose.pitch,pitch,39,dt);
      pose.roll=approach(pose.roll,0,6.4,dt);
      const x=key('KeyD')-key('KeyA')+stick.x;
      const z=key('KeyW')-key('KeyS')-stick.y+(forward?1:0);
      const norm=Math.max(1,Math.hypot(x,z));
      const fast=key('ShiftLeft')||key('ShiftRight')||touchFast;
      const mult=(fast?3.63:1.81)*(key('KeyC')?.55:1)/norm;
      const si=S(pose.yaw),co=C(pose.yaw);
      const response=x||z?13.8:23;
      vel.x=approach(vel.x,(x*co+z*si)*mult,response,dt);
      vel.z=approach(vel.z,(x*si-z*co)*mult,response,dt);
      if(vel.lengthSq()>.000001)base=physics.move(pose,vel.x*dt,vel.z*dt,base);
      // Taking the camera leaves the eye exactly where the shot stopped.
      // Gently return to normal height only when walking again.
      if(x||z)head=approach(head,eyeHeight(base),1.55,dt);
      bending=!!key('KeyC');
      pose.y=approach(pose.y,bending?.485:head,8.42,dt);
    }
    const dx=pose.x-lastX,dz=pose.z-lastZ,moved=Math.hypot(dx,dz);
    const speed=dt>0&&moved<.55?moved/dt:0;
    if(speed)travel+=moved;
    if(travel>(speed>2.88?.951:.699)&&worldTime-lastRipple>.197){
      let s=++strides%2?1:-1;
      const energy=clamp(.31+.227*speed,.37,1);
      const x=pose.x+s*.154*C(yaw),z=pose.z+s*.154*S(yaw);
      const u=dx/(moved+.0001),v=dz/(moved+.0001);
      scene.splash(x+.21*u,z+.21*v,energy,6,false,u,v);
      app.ripple(x+.32*u,z+.32*v,-.72*energy,worldTime);
      scene.disturb(x,z,.81,.29);audio.walk(energy,s*.22);
      travel=0;lastRipple=worldTime;
    }
    zoom=approach(zoom,zoomLevel,12.3,dt);
    if(Math.abs(app.camera.zoom-zoom)>.00004){app.camera.zoom=zoom;app.camera.updateProjectionMatrix();}
    setView(app.camera,pose);
    scene.simulate(worldTime,dt,app.camera,speed);
  }
  setView(app.camera,pose);
  return {update,guided,tour,seek,takeover,keys,stick,jump,resetInput,look,plan,depart,
    get outing(){return outing;},
    get paused(){return paused;},get guidedMode(){return guidedMode;},get time(){return worldTime;},
    get position(){return {...pose};},get floor(){return base;},get tourTime(){return tourTime;},
    walk(v){if(v)takeover();forward=v;},
    setSprint(v){touchFast=v;},
    sensitivity(v){sensitivity=v;},
    level(){takeover();pitch=0;zoomLevel=1;},
    scale(d){takeover();zoomLevel=clamp(zoomLevel*d,1,2.93);},
    reset(){jump('niwa');scene.rewind?.();}
  };
}
