import {T,clamp,vec,mix,min,max,smooth,PI} from './core.js';

export const hours=['晴昼','晚霞','星夜'];
export function fieldOfView(aspect,preference=1){
  // An upright phone needs additional headroom, but using the full desktop
  // horizontal span vertically creates extreme stretching at both ends.
  const v=aspect<1?75.65+5.1*smooth((1-aspect)*1.8):75.65-10.36*smooth((aspect-1)*1.12);
  // Ease the horizontal limit on cinema displays and landscape phones.
  // The shallow vertical field at 32:9 would otherwise hide the water.
  const span=Math.tan(49.6*PI/180)+.334*clamp(aspect-1.83,0,1.9);
  return Math.min(v*preference,360/PI*Math.atan(span*preference/aspect));
}
export function lighting(software){
  const lightCanvas=document.createElement('canvas');
  lightCanvas.width=lightCanvas.height=software?512:1024;
  const ctx=lightCanvas.getContext('2d');
  ctx.fillStyle='#000';ctx.fillRect(0,0,lightCanvas.width,lightCanvas.height);
  ctx.globalCompositeOperation='lighter';
  const scale=lightCanvas.width/176;
  ctx.scale(scale,scale);ctx.translate(88,88);
  const lamps=new T.CanvasTexture(lightCanvas);
  lamps.flipY=false;
  const sun=vec(-.121,.742,-.659).normalize();
  const west=vec(.66,.302,.688).normalize(),moon=vec(.354,.487,-.797).normalize();
  const midday=sun.clone();
  let target=0,blend=0,start=0,elapsed=0,ease=1,transition=2.45;
  const tint=new T.Vector2(0,0);
  function addLight(x,z,r=4,strength=.84){
    const g=ctx.createRadialGradient(x,z,0,x,z,r);
    g.addColorStop(0,'rgba(255,255,255,'+clamp(strength)+')');
    g.addColorStop(.34,'rgba(255,255,255,'+clamp(strength*.54)+')');
    g.addColorStop(1,'rgba(255,255,255,0)');
    ctx.fillStyle=g;ctx.fillRect(x-r,z-r,r*2,r*2);lamps.needsUpdate=true;
  }
  function change(hour,instant=false,seconds=2.45){
    transition=seconds;
    start=blend;target=hour;elapsed=0;ease=instant?1:0;
    if(instant)update(0);
  }
  function update(dt){
    elapsed+=dt;
    ease=max(ease,smooth(elapsed/transition));
    blend=mix(start,target,ease);
    let dusk=min(blend,2-blend),night=max(0,blend-1);
    tint.set(dusk,night);
    sun.copy(midday).multiplyScalar(1-dusk-night).addScaledVector(west,dusk).addScaledVector(moon,night).normalize();
    return ease<1;
  }
  return {sun,tint,lamps,addLight,change,update,get hour(){return target;},get moving(){return ease<1;}};
}
