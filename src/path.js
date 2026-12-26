import {S,C,vec,clamp,approach,smooth} from './core.js';
import {byId} from './land.js';
import {arrival,route} from './route.js';
import {eyeHeight} from './walk.js';

export function setView(camera,p){
  camera.position.set(p.x,p.y,p.z);
  camera.rotation.set(p.pitch,-p.yaw,0,'YXZ');
  camera.updateMatrixWorld();
}
export function navigator3D(app,scene,audio){
  const {physics}=scene,tour=route(physics);
  let guidedMode=false,paused=false,tourTime=0,worldTime=0;
  let pose=arrival(byId.niwa,physics),yaw=pose.yaw,pitch=pose.pitch;
  let base=physics.floor(pose.x,pose.z),zoom=1,zoomLevel=1;
  let travel=0,lastRipple=0,strides=0,forward=false,touchFast=false;
  const keys=new Set(),stick=vec(),vel=vec();
  let sensitivity=1,head=pose.y,bending=false,dolly=0;
  function resetInput(){
    keys.clear();forward=false;stick.set(0,0,0);touchFast=false;vel.set(0,0,0);
  }
  function takeover(){
    if(guidedMode||paused){
      yaw=pose.yaw;pitch=pose.pitch;head=pose.y;vel.set(0,0,0);
      guidedMode=false;paused=false;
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
    setView(app.camera,pose);
  }
  function guided(active=true){
    if(!active){if(guidedMode){takeover();paused=true;}return;}
    if(!paused){jump('niwa');seek(0);scene.rewind?.();}
    paused=false;guidedMode=true;
  }
  // Keep the plaque, fish and cat inside a narrow upright viewport.
  // A very wide screen has less vertical room. Start a little farther
  // back to fit both the plaque and paper boat without a fisheye lens.
  // The offset tapers to zero before reaching the gate.
  function framed(t){
    const p=tour.point(t),aspect=app.camera.aspect;
    p.z+=dolly*smooth(1-t/3.48);
    const portrait=smooth((1-aspect)*2.016);
    const emphasis=(a,w)=>smooth(1-Math.abs(a-t)/w);
    if(portrait>0)p.yaw-=portrait*(.155*emphasis(0,2.92)+.046*emphasis(4,2.1)+
      .063*emphasis(7.45,1.25)+.128*emphasis(12.129,.993)+.105*emphasis(14.3,2.168));
    p.pitch+=smooth((aspect-1)*1.456)*emphasis(0,1.68)*.056;
    return p;
  }
  function seek(t){
    resetInput();tourTime=clamp(t,0,tour.duration);
    const {aspect}=app.camera;
    dolly=clamp((aspect-1.79)*1.69,0,1.97);
    const {feet,...view}=framed(tourTime);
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
      tourTime=Math.min(tourTime+dt,tour.duration);
      const view=framed(tourTime);
      pose.x=view.x;pose.z=view.z;pose.y=head=view.y;
      pose.yaw=yaw=view.yaw;pose.pitch=pitch=view.pitch;
      if(tourTime>=tour.duration){takeover();scene.state.routeEnd?.();}
    }else if(!paused){
      yaw+=(key('ArrowRight')-key('ArrowLeft'))*dt*1.56/zoom;
      pitch=clamp(pitch+dt*(key('ArrowUp')-key('ArrowDown'))*1.16/zoom,-1.432,1.396);
      pose.yaw=approach(pose.yaw,yaw,39,dt);
      pose.pitch=approach(pose.pitch,pitch,39,dt);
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
  return {update,guided,tour,seek,takeover,keys,stick,jump,resetInput,look,
    get paused(){return paused;},get guidedMode(){return guidedMode;},get time(){return worldTime;},
    get position(){return {...pose};},get floor(){return base;},get tourTime(){return tourTime;},
    walk(v){if(v)takeover();forward=v;},
    setSprint(v){touchFast=v;},
    sensitivity(v){sensitivity=v;},
    level(){takeover();pitch=0;zoomLevel=1;},
    scale(d){takeover();zoomLevel=clamp(zoomLevel*d,1,2.93);},
    reset(){jump('niwa');seek(0);scene.rewind?.();}
  };
}
