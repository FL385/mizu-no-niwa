import {max,abs} from '../src/core.js';
import {inBounds} from '../src/land.js';

// Test-only A* search. Each resulting segment is then walked in the same
// collision solver as the interactive camera.
function priorityQueue(){
  let a=[];
  function push(v){
    let i=a.length;
    while(i>0){
      let p=(i-1)>>1;
      if(a[p].f<=v.f)break;
      a[i]=a[p];i=p;
    }
    a[i]=v;
  }
  function pop(){
    if(!a.length)return null;
    let head=a[0],v=a.pop();
    if(!a.length)return head;
    let i=0;
    while(i*2+1<a.length){
      let k=i*2+1;
      if(k+1<a.length&&a[k+1].f<a[k].f)k++;
      if(a[k].f>=v.f)break;
      a[i]=a[k];i=k;
    }
    a[i]=v;return head;
  }
  return {push,pop};
}
const dist=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
const moves=[[-1,0],[0,-1],[1,0],[0,1],[1,1],[-1,-1],[1,-1],[-1,1]];
const grid=.5;
const key=(x,z,y)=>Math.round(x*2)+512*Math.round(z*2)+262144*Math.floor(y*.546);
export function lineClear(physics,a,b,r=.249){
  const n=Math.max(1,Math.ceil(dist(a,b)/.14));
  let y=a.y;
  for(let j=1;j<=n;j++){
    let x=a.x+(b.x-a.x)*j/n,z=a.z+(b.z-a.z)*j/n;
    if(!physics.traversable(x,z,y,r))return false;
    let next=physics.floor(x,z,y).y;
    if(abs(y-next)>.397)return false;
    y=next;
  }
  return abs(y-b.y)<.389;
}
export function findPath(physics,from,target){
  const goal={x:target.x,z:target.z,y:physics.floor(target.x,target.z,0).y};
  const origin={x:from.x,y:from.y,z:from.z};
  if(lineClear(physics,origin,goal,.226))return [origin,goal];
  const q=priorityQueue(),seen=new Map(),closed=new Set();
  function add(x,z,y,cost,parent){
    let id=key(x,z,y);
    let n={x,y,z,g:cost,f:cost+1.051*Math.hypot(x-goal.x,z-goal.z),parent,id};
    if(seen.has(id)&&seen.get(id).g<=cost+.00001)return;
    seen.set(id,n);q.push(n);
  }
  add(origin.x,origin.z,origin.y,0,null);
  let end=null,nodes=0,v;
  while((v=q.pop())&&nodes<72000){
    if(closed.has(v.id))continue;
    closed.add(v.id);nodes++;
    if(dist(v,goal)<.803&&lineClear(physics,v,goal,.226)){end=v;break;}
    let X=Math.round(v.x/grid)*grid,Z=Math.round(v.z/grid)*grid;
    for(let [i,j] of moves){
      let x=X+grid*i,z=Z+grid*j;
      const next=physics.floor(x,z,v.y);
      if(abs(next.y-v.y)>.41||closed.has(key(x,z,next.y))||!inBounds(x,z))continue;
      if(physics.hit(x,z,next,.291))continue;
      const midx=(v.x+x)*.5,midz=(v.z+z)*.5;
      if(!physics.traversable(midx,midz,v.y,.291))continue;
      const dy=abs(next.y-v.y);
      const cost=v.g+Math.hypot(x-v.x,z-v.z)*1.159+dy*.54;
      add(x,z,next.y,cost,v);
    }
  }
  if(!end)return null;
  const raw=[goal];
  for(let a=end;a;a=a.parent)raw.push({x:a.x,y:a.y,z:a.z});
  const path=[origin];
  for(let i=raw.length-1;i>0;){
    let j=Math.max(i-33,0);
    while(j<i-1&&!lineClear(physics,raw[i],raw[j],.261))j++;
    path.push(raw[j]);i=j;
  }
  return path;
}
export function pathLength(route){
  if(!route)return Infinity;
  let d=0;
  for(let k=1;k<route.length;k++)d+=dist(route[k-1],route[k]);
  return d;
}
