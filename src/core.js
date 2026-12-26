import * as T from '../vendor/three.module.min.js';
export {T};
export const L=12.8, H=L/2, EDGE=5.33, PI=Math.PI, TAU=2*PI, {sin:S,cos:C,sqrt,abs,min,max,exp}=Math;
let seed=537119;
export function resetSeed(n=537119){seed=n;}
export function rand(a=0,b=1) {
  seed = (Math.imul(1664525,seed)+1013904223)>>>0;
  return a+(b-a)*seed/4294967296;
}
export const pick=arr=>arr[Math.floor(rand()*arr.length)];
export const clamp=(x,a=0,b=1)=>min(b,max(a,x));
export const mix=(a,b,s)=>a+(b-a)*s;
export const smooth=x=>clamp(x)**2*(3-2*clamp(x));
export const mod=(x,s)=>(x%s+s)%s;
export const approach=(a,b,k,dt)=>mix(a,b,1-exp(-k*dt));
export const vec=(x=0,y=0,z=0)=>new T.Vector3(x,y,z);
export const col=(h,mul=1)=>typeof h==='number'?[(h>>16&255)*mul/255,(h>>8&255)*mul/255,(h&255)*mul/255]:[h[0]*mul,h[1]*mul,h[2]*mul];
export const add=(a,b)=>[a[0]+b[0],a[1]+b[1],a[2]+b[2]];
export const sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]];
export const mul=(a,k)=>[a[0]*k,a[1]*k,a[2]*k];
export const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
export const norm=a=>mul(a,1/(Math.hypot(...a)||1));
export const axis=(a,b)=>norm(sub(b,a));
export const lerp=(a,b,t)=>add(a,mul(sub(b,a),t));
export const FLAT=0, STONE=1, WOOD=2, BARK=3, LEAF=4, METAL=5, TILE=6, CLOTH=7, FLOOR=8, GLASS=9, FISH=10, FUR=11, PLASTER=12, PAPER=13;
export const projMat=(x,y,z,ry=0,rx=0,rz=0)=>new T.Matrix4().makeRotationFromEuler(new T.Euler(rx,ry,rz,'YXZ')).setPosition(x,y,z);
const boxFaces=[
 [1,0,3,2], // -Z
 [4,5,6,7], // +Z
 [0,4,7,3], // -X
 [5,1,2,6], // +X
 [3,7,6,2], // +Y
 [0,1,5,4], // -Y
];
const squareUV=[[0,0],[1,0],[1,1],[0,1]];
const XYZ=[0,0,0];
export class Batch {
  constructor(atlas) {
    this.atlas=atlas;this.compact=atlas.compact;
    this.floats=[];this.indices=[];
    if(this.compact)this.shells=[];
    this.base=new T.Matrix4();
    this.v=vec();
    this.wind=0;this.light=0;this.ao=1;this.variant=0;
  }
  point(p) {
    return this.v.fromArray(p).applyMatrix4(this.base).toArray();
  }
  group(x,y,z,ry,f,rx=0,rz=0){
    const m=this.base;
    this.base=m.clone().multiply(projMat(x,y,z,ry,rx,rz));
    f(this);
    this.base=m;
    return this;
  }
  attr(key,value,fn){let old=this[key];this[key]=value;fn(this);this[key]=old;return this}
  glow(amount,f){return this.attr('light',amount,f)}
  shade(amount,f){return this.attr('ao',amount,f)}
  sway(w,f){return this.attr('wind',w,f)}
  faceWorld(pts,color,kind=0,tex=null,uv=null,ns=null) {
    const c=col(color,this.ao);
    const n=ns?null:norm(cross(sub(pts[1],pts[0]),sub(pts[2],pts[0])));
    const idx=this.floats.length/16;
    const rect=tex?this.atlas.rects[tex]:null;
    if(tex&&!rect)throw Error('Unknown texture '+tex);
    for(let i=0;i<pts.length;i++){
      const p=pts[i], nn=ns?ns[i]:n;
      let u=0,v=0,ink=0;
      if(rect){
        const st=uv?uv[i]:squareUV[i];
        u=rect[0]+rect[2]*st[0];v=rect[1]+rect[3]*st[1];ink=1;
      }
      this.floats.push(p[0],p[1],p[2],nn[0],nn[1],nn[2],c[0],c[1],c[2],
        u,v,kind,this.light,typeof this.wind==="function"?this.wind(p):this.wind,ink,this.variant);
    }
    for(let i=2;i<pts.length;i++) this.indices.push(idx,idx+i-1,idx+i);
    return this;
  }
  face(pts,color,kind=0,tex=null,uv=null){
    return this.faceWorld(pts.map(p=>this.point(p)),color,kind,tex,uv);
  }
  box(x,y,z,w,h,d,color,kind=0,faces=63) {
    const start=this.indices.length;
    const a=x-w/2,b=x+w/2,u=y-h/2,v=y+h/2,i=z-d/2,j=z+d/2;
    let p=[[a,u,i],[b,u,i],[b,v,i],[a,v,i],[a,u,j],[b,u,j],[b,v,j],[a,v,j]].map(q=>this.point(q));
    if(this.compact&&kind===LEAF&&w<.093&&h<.089)faces&=22;
    for(let f=0;f<6;f++) if(faces&(1<<f))this.faceWorld(boxFaces[f].map(k=>p[k]),color,kind);
    if(this.compact&&faces===63)this.shells.push(start,this.indices.length);
    return this;
  }
  panel(x,y,z,w,h,key,amount=0,tone=0xffffff,kind=0) {
    const old=this.light;this.light+=amount;
    this.face([[x-w/2,y-h/2,z],[x+w/2,y-h/2,z],[x+w/2,y+h/2,z],[x-w/2,y+h/2,z]],tone,kind,key);
    this.light=old;
    return this;
  }
  beam(a,b,w,h,color,kind=WOOD,twist=0){
    const start=this.indices.length;
    // A local prism with its long axis along the segment.
    const dir=axis(a,b);
    let u=norm(cross(abs(dir[1])<.999?[0,1,0]:[0,0,1],dir));
    if(twist)u=add(mul(u,C(twist)),mul(cross(dir,u),S(twist)));
    const v=mul(cross(dir,u),h/2);u=mul(u,w/2);
    let q=[sub(mul(u,-1),v),sub(u,v),add(u,v),sub(v,u)];
    let p=[...q.map(t=>add(a,t)),...q.map(t=>add(b,t))].map(t=>this.point(t));
    if(this.compact&&kind===LEAF) {
      for(let f of [boxFaces[2],boxFaces[4]])this.faceWorld(f.map(k=>p[k]),color,kind);
    }else for(let f of boxFaces)this.faceWorld(f.map(k=>p[k]),color,kind);
    if(this.compact&&kind!==LEAF)this.shells.push(start,this.indices.length);
    return this;
  }
  tube(a,b,r,rr,color,kind=0,count=10,cap=true,angle=0) {
    const start=this.indices.length;
    if(this.compact&&typeof color!=='function')count=min(count,r<.091?4:7);
    const dir=axis(a,b);
    const x=norm(cross(abs(dir[1])>.999?[0,0,1]:[0,1,0],dir)),y=cross(dir,x);
    const p=[],q=[];
    for(let j=0;j<count;j++){
      const t=TAU*j/count+angle,off=add(mul(x,C(t)),mul(y,S(t)));
      p.push(this.point(add(a,mul(off,r))));
      q.push(this.point(add(b,mul(off,rr))));
    }
    for(let i=0;i<count;i++){
      let k=(i+1)%count;
      this.faceWorld([p[i],p[k],q[k],q[i]],typeof color==='function'?color(i):color,kind);
    }
    if(cap){
      let c=typeof color==='function'?color(0):color;
      if(rr>0)this.faceWorld(q,c,kind);
      if(r>0)this.faceWorld(p.reverse(),c,kind);
    }
    if(this.compact&&cap)this.shells.push(start,this.indices.length);
    return this;
  }
  post(x,y,z,r,h,c,k=0,n=10) {
    return this.tube([x,y-h/2,z],[x,y+h/2,z],r,r,c,k,n);
  }
  lathe(x,y,z,profile,color,kind=0,n=12,cap=true) {
    for(let i=1;i<profile.length;i++){
      let [a,r]=profile[i-1], [b,s,t]=profile[i];
      this.tube([x,y+a,z],[x,y+b,z],r,s,t??color,kind,n,false);
    }
    if(cap){
      for(let j=0;j<2;j++){
        let [a,r,c]=j?profile.at(-1):profile[0];if(!r)continue;
        this.face(Array.from({length:n},(_,i)=>[x-r*C(TAU*i/n),y+a,z+r*S(TAU*i/n)*(j?1:-1)]),c??color,kind);
      }
    }
    return this;
  }
  oval(x,y,z,w,h,d,color,kind=0,n=10,m=6) {
    const start=this.indices.length;
    if(this.compact&&typeof color!=='function'){n=min(6,n);m=min(m,4);}
    const point=(i,j)=>{
      const a=PI*(i/m-.5),b=TAU*j/n;
      return this.point([x+w*C(a)*C(b),y+h*S(a),z+d*C(a)*S(b)]);
    };
    let p=Array.from({length:n},(_,j)=>point(0,j));
    for(let i=1;i<=m;i++){
      let q=Array.from({length:n},(_,j)=>point(i,j));
      for(let j=0;j<n;j++){
        const k=(j+1)%n;
        this.faceWorld(i===1?[p[j],q[j],q[k]]:i===m?[p[j],q[j],p[k]]:[p[j],q[j],q[k],p[k]],typeof color==='function'?color(i,j):color,kind);
      }
      p=q;
    }
    if(this.compact)this.shells.push(start,this.indices.length);
    return this;
  }
  finish() {
    let g=new T.BufferGeometry();
    const attr=new T.InterleavedBuffer(new Float32Array(this.floats),16);
    for(let [a,n,k] of [['position',3,0],['normal',3,3],['pigment',3,6],['uv',2,9],['data',4,11],['variant',1,15]])g.setAttribute(a,new T.InterleavedBufferAttribute(attr,n,k));
    g.setIndex(this.indices);
    if(this.compact&&this.shells.length){
      const closed=new Uint8Array(this.indices.length/3);
      for(let n=0;n<this.shells.length;n+=2)closed.fill(1,this.shells[n]/3,this.shells[n+1]/3);
      g.userData.closed=closed;this.shells.length=0;
    }
    g.computeBoundingSphere();
    this.floats=[];this.indices=[];return g;
  }
}
export function assemble(atlas,mat,fn,scene,name=''){
  let b=new Batch(atlas);fn(b);
  let o=new T.Mesh(b.finish(),mat);
  o.name=name;
  if(scene)scene.add(o);
  return o;
}
export const proximity=(x,z,a,b)=>Math.hypot(x-a,z-b);
