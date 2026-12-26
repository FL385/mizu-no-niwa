import {S,C,clamp,abs,min,max,vec,T} from './core.js';
import {ground,inBounds} from './land.js';

// A shared spatial index keeps the walker, taps and lines of sight in sync.
// Feet stay at the water surface. Submerged stonework is rendered below it.
const stride=128;
const hash=(x,z)=>Math.floor(x/4)+stride*Math.floor(z/4);
export const radius=.226;
export const eyeHeight=()=>1.056;
const water=Object.freeze({y:0,kind:'water'});
export function walkMesh(){
  const bins=new Map(),walls=[],empty=[];
  const cell=(x,z)=>bins.get(hash(x,z))||empty;
  function put(o,margin){
    const w=abs(o.w*o.c)+abs(o.d*o.s)+margin,d=abs(o.w*o.s)+abs(o.d*o.c)+margin;
    for(let a=Math.floor((o.x-w)/4);a<=Math.floor((o.x+w)/4);a++){
      for(let b=Math.floor((o.z-d)/4);b<=Math.floor((o.z+d)/4);b++){
        let id=a+stride*b;
        if(!bins.has(id))bins.set(id,[]);
        bins.get(id).push(o);
      }
    }
    return o;
  }
  function wall(x,z,w,d,top=12,bottom=-1.6,yaw=0,id=''){
    const o={x,z,w:w*.5,d:d*.5,top,bottom,c:C(yaw),s:S(yaw),id};
    walls.push(o);return put(o,1);
  }
  const floor=()=>water;
  function constrain(v,r,feet,check){
    let top=feet+1.69;
    for(let o of cell(v.x,v.z)){
      if(top<o.bottom||o.top<=feet+.16)continue;
      let dx=v.x-o.x,dz=v.z-o.z,u=dx*o.c-dz*o.s,t=dx*o.s+dz*o.c;
      if(abs(u)>=o.w+r||abs(t)>=o.d+r)continue;
      let a=u-clamp(u,-o.w,o.w),b=t-clamp(t,-o.d,o.d);
      let distSq=a*a+b*b;
      if(distSq>=r*r-1.e-9)continue;
      if(check)return o;
      if(distSq<1.e-10){
        if(o.w-abs(u)<o.d-abs(t)){a=(o.w+r-abs(u))*Math.sign(u||1);b=0;}
        else {a=0;b=(o.d+r-abs(t))*Math.sign(t||1);}
      }else{
        let s=r/Math.sqrt(distSq)-1;
        a*=s;b*=s;
      }
      v.x+=a*o.c+b*o.s;v.z+=b*o.c-a*o.s;
    }
    return null;
  }
  function traversable(x,z,current=Infinity,r=radius){
    const surface=floor(x,z,current);
    return inBounds(x,z)&&
        (!Number.isFinite(current)||abs(current-surface.y)<.42)&&
        !constrain({x,z},r,surface.y,true);
  }
  function tryMove(pos,x,z,base,r){
    const q={x,z};
    let floor0=floor(x,z,base.y);
    for(let i=0;i<3;i++)constrain(q,r,floor0.y,false);
    const f=floor(q.x,q.z,base.y);
    // Limit the correction at thin walls and inside corners.
    if(!inBounds(q.x,q.z)||
      (q.x-pos.x)**2+(q.z-pos.z)**2>.09||constrain(q,r-.001,f.y,true))return null;
    pos.x=q.x;pos.z=q.z;return f;
  }
  function move(pos,dx,dz,base=floor(pos.x,pos.z),r=radius){
    const n=max(1,Math.ceil(Math.hypot(dx,dz)/.083));
    dx/=n;dz/=n;
    for(let i=0;i<n;i++){
      let f=tryMove(pos,pos.x+dx,pos.z+dz,base,r);
      if(!f&&dx&&dz){
        f=tryMove(pos,pos.x+dx,pos.z,base,r)||tryMove(pos,pos.x,pos.z+dz,base,r);
      }
      base=f||base;
    }
    return base;
  }
  const box=new T.Box3(),r=new T.Ray(),q=vec();
  function blocked(ray,dist,except=''){
    let seen=new Set(),start=ray.origin,dir=ray.direction;
    for(let i=0;i<=Math.ceil(dist*1.9);i++){
      const u=i/1.9;
      for(const o of cell(start.x+u*dir.x,start.z+u*dir.z)){
        if(seen.has(o)||except&&o.id===except)continue;
        seen.add(o);
        const dx=start.x-o.x,dz=start.z-o.z;
        r.origin.set(dx*o.c-dz*o.s,start.y,dx*o.s+dz*o.c);
        r.direction.set(dir.x*o.c-dir.z*o.s,dir.y,dir.x*o.s+dir.z*o.c);
        box.min.set(-o.w,o.bottom,-o.d);box.max.set(o.w,o.top,o.d);
        if(r.intersectBox(box,q)&&q.distanceTo(r.origin)<dist-.108)return true;
      }
      if(i%2===0&&u<dist-.18&&ground(start.x+u*dir.x,start.z+u*dir.z)>start.y+dir.y*u+.1)return true;
    }
    return false;
  }
  return {walls,wall,floor,move,blocked,traversable,
    hit(x,z,base=floor(x,z),r=radius){return constrain({x,z},r,base.y,true);}};
}
