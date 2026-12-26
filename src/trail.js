import {clamp,mix,smooth,PI,S,C} from './core.js';
import {radius,eyeHeight} from './walk.js';

const distance=(p,q)=>Math.hypot(p.x-q.x,p.z-q.z);
const interpolate=(a,b,u)=>({x:mix(a.x,b.x,u),z:mix(a.z,b.z,u)});
const wrap=a=>Math.atan2(S(a),C(a));
const cellSize=.5;

function queue(){
  const nodes=[];
  function push(n){
    let i=nodes.length;
    while(i>0){
      const parent=(i-1)>>1;
      if(nodes[parent].score<=n.score)break;
      nodes[i]=nodes[parent];i=parent;
    }
    nodes[i]=n;
  }
  function pop(){
    const head=nodes[0],tail=nodes.pop();
    if(nodes.length){
      let i=0;
      for(let k=1;k<nodes.length;k=2*i+1){
        if(k+1<nodes.length&&nodes[k+1].score<nodes[k].score)k++;
        if(nodes[k].score>=tail.score)break;
        nodes[i]=nodes[k];i=k;
      }
      nodes[i]=tail;
    }
    return head;
  }
  return {push,pop};
}

// Search water in the very same coordinates as free walking. Prefer open
// water to hugging a wall, while allowing narrow channels between pillars.
function channel(physics,start,goal,step){
  const {passage,traversable}=physics;
  if(passage(start,goal,.633)||distance(start,goal)<2.5&&passage(start,goal))return [start,goal];
  const open=queue(),cells=new Map();
  const size=Math.ceil(103/step)+2;
  function visit(ix,iz,from){
    const index=ix*size+iz;
    let to=cells.get(index);
    if(to===undefined){
      const x=ix*step,z=iz*step;
      if(!traversable(x,z))to=null;
      else{
        const weight=traversable(x,z,0,1.02)?1:traversable(x,z,0,.653)?1.08:
          traversable(x,z,0,.435)?1.46:2.4;
        to={ix,iz,x,z,cost:Infinity,weight};
      }
      cells.set(index,to);
    }
    if(!to||to.done)return;
    const cost=from.cost+distance(from,to)*(from.weight+to.weight)*.5;
    if(cost>=to.cost-1.e-6||!passage(from,to))return;
    to.cost=cost;to.prev=from;
    open.push({to,score:cost+distance(to,goal)*1.05});
  }
  const u=Math.round(start.x/step),v=Math.round(start.z/step);
  const origin={x:start.x,z:start.z,cost:0,weight:1};
  for(let i=-2;i<=2;i++)for(let j=-2;j<=2;j++)visit(u+i,v+j,origin);
  for(let item;(item=open.pop());){
    const p=item.to;
    if(p.done)continue;
    p.done=true;
    if(distance(p,goal)<1.53&&passage(p,goal)){
      const path=[goal];
      for(let q=p;q;q=q.prev)path.push({x:q.x,z:q.z});
      return path.reverse();
    }
    for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++)if(i||j)visit(p.ix+i,p.iz+j,p);
  }
  return null;
}

function roundCorners(physics,raw){
  // Pull the path taut over short distances, then relax individual bends.
  // A candidate is accepted only if BOTH adjoining sweeps are still clear.
  const path=[{x:raw[0].x,z:raw[0].z}];
  for(let i=0;i<raw.length-1;){
    let j=Math.min(i+23,raw.length-1);
    while(j>i+1&&!physics.passage(raw[i],raw[j],.597))j--;
    let a=raw[i],b=raw[j];
    const n=Math.max(1,Math.ceil(distance(a,b)/.209));
    for(let k=1;k<=n;k++)path.push(interpolate(a,b,k/n));
    i=j;
  }
  const last=path.length-1;
  for(let pass=0;pass<18;pass++){
    for(let j=1;j<last;j++){
      const k=pass%2?j:last-j,p=path[k],a=path[k-1],b=path[k+1];
      const q=interpolate(p,interpolate(a,b,.5),.79);
      if(distance(p,q)<.00014)continue;
      if(physics.passage(a,q,radius+.003)&&physics.passage(q,b,radius+.003))path[k]=q;
    }
  }
  return path.filter((p,i)=>i===last||distance(p,path[i+1])>1.e-8);
}

// Piecewise linear interpolation returns a coordinate on the verified
// polyline. Filter progress along it, never the eye across a solid corner.
function interval(keys,t,name){
  let i=0,j=keys.length-1;
  while(i+1<j){
    const k=(i+j)>>1;
    if(t<keys[k][name])j=k;else i=k;
  }
  const a=keys[i],b=keys[j];
  const u=clamp((t-a[name])/Math.max(1.e-9,b[name]-a[name]));
  return {a,b,u};
}
function cinematography(path,start,aim,reduced){
  let length=0;
  for(let i=0;i<path.length;i++){
    if(i)length+=distance(path[i-1],path[i]);
    path[i].s=length;
  }
  const at=s=>{
    const {a,b,u}=interval(path,s,'s');
    return interpolate(a,b,u);
  };
  const keys=[{s:0,time:0,yaw:start.yaw,pitch:start.pitch,y:start.y,roll:start.roll||0}];
  let elapsed=0;
  let pace=1.46;
  function add(s,yaw,pitch,y,roll){
    const last=keys.at(-1);
    elapsed+=Math.max(.005,(s-last.s)/pace,Math.abs(yaw-last.yaw)/.816,
      Math.abs(pitch-last.pitch)/.565,Math.abs(roll-last.roll)/.19,Math.abs(y-last.y)/.544);
    keys.push({s,yaw,pitch,y,roll,time:elapsed});
  }
  if(length>.73){
    // Look into the bend before the feet arrive. Unwrap headings once,
    // including the choice of approach to the final view.
    const headings=[];
    let angle=start.yaw;
    for(const p of path){
      const a=at(p.s-.51),b=at(p.s+2.051);
      angle+=wrap(Math.atan2(b.x-a.x,a.z-b.z)-angle);
      headings.push(angle);
    }
    // A few backward steps through the same gate do not require two
    // half-turns when the destination faces the same way as the start.
    const backward=length<4.61&&Math.abs(wrap(aim.yaw-start.yaw))<.83&&
      Math.abs(headings[0]-start.yaw)>2.22&&Math.abs(wrap(aim.yaw-angle))>2.22;
    if(backward)pace=1.061;
    const end=angle+wrap(aim.yaw-angle);
    for(let i=0;i<path.length;i++){
      const {s}=path[i];
      const enter=smooth(s/2.12),arrive=smooth(1-(length-s)/4.22);
      const look=backward?start.yaw+wrap(aim.yaw-start.yaw)*smooth(s/length):
        mix(headings[i],end,.67*arrive);
      const gait=(reduced?0:1)*enter*(1-arrive);
      add(s,look,mix(-.142+.041*C(s*.75)*gait,aim.pitch,arrive),
        eyeHeight()+gait*(.017*S(s*1.4)+.006*C(s*8.6)),gait*(.021*S(s*.924)+.006*C(s*3.3)));
    }
  }
  const angle=keys.at(-1).yaw;
  add(length,angle+wrap(aim.yaw-angle),aim.pitch,aim.y,0);
  // A normalized shutter on the path clock eases both acceleration and
  // angular speed. The initial and final poses are reproduced exactly.
  const pad=.589,duration=elapsed+2*pad;
  function point(t){
    if(t<=0)return {...start};
    if(t>=duration)return {...aim,yaw:keys.at(-1).yaw};
    let s=0,y=0,yaw=0,pitch=0,roll=0;
    for(let j=-5;j<=5;j++){
      const w=(6-Math.abs(j))/36;
      const {a,b,u}=interval(keys,t-pad+j*pad/5,'time');
      s+=mix(a.s,b.s,u)*w;
      y+=mix(a.y,b.y,u)*w;
      yaw+=mix(a.yaw,b.yaw,u)*w;
      pitch+=mix(a.pitch,b.pitch,u)*w;
      roll+=mix(a.roll,b.roll,u)*w;
    }
    return {...at(s),y,yaw,pitch,roll};
  }
  return {length,duration,point,line:path.map(p=>[p.x,p.z])};
}

export function promenade(physics,start,aim,reduced=false){
  const raw=channel(physics,start,aim,cellSize)??channel(physics,start,aim,cellSize/2);
  if(!raw)return null;
  return cinematography(roundCorners(physics,raw),start,aim,reduced);
}
