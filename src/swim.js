import {S,C,H,vec} from './core.js';
import {walkMesh} from './walk.js';

// A fish looking for food can switch sides of the island. Once it has
// eaten, a straight line back to its school may cross a submerged step.
export function poolCurrents(solids,pushOut){
  const basin=walkMesh();
  const radius=.125,margin=.267;
  const nodes=[];
  for(const [x,z,w,d,,bottom=-1] of solids){
    if(bottom>0)continue;
    basin.wall(x,z,2*w,2*d);
  }
  for(const [x,z,w,d,,bottom=-1] of solids){
    if(bottom>0)continue;
    for(const u of [-1,1])for(const v of [-1,1]){
      const a=x+u*(w+margin),b=z+v*(d+margin);
      if(a<=-4.36||a>=4.62||Math.abs(b)>H-.2||!basin.traversable(a,b,0,.166))continue;
      if(!nodes.some(p=>(p.x-a)**2+(p.z-b)**2<.013))nodes.push(vec(a,0,b));
    }
  }
  const clear=(a,b)=>basin.passage(a,b,radius-.001);
  const cost=nodes.map(p=>nodes.map(q=>clear(p,q)?p.distanceTo(q):Infinity));
  const size=nodes.length;
  for(let k=0;k<size;k++)for(let i=0;i<size;i++)for(let j=0;j<size;j++){
    cost[i][j]=Math.min(cost[i][j],cost[i][k]+cost[k][j]);
  }
  const far=new Float32Array(size),target=vec();
  function steer(f,seek){
    const p=f.o.position;
    target.copy(p).add(seek);
    if(clear(p,target))return;
    pushOut(target,.19,true);
    if(clear(p,target)){seek.set(target.x-p.x,0,target.z-p.z);return;}
    let best=Infinity,next=null;
    for(let j=0;j<size;j++)far[j]=clear(nodes[j],target)?target.distanceTo(nodes[j]):Infinity;
    const dx=S(f.turn),dz=C(f.turn);
    for(let i=0;i<size;i++){
      const q=nodes[i],x=q.x-p.x,z=q.z-p.z;
      const distance=Math.hypot(x,z);
      if(distance<.034||distance>=best||!clear(p,q))continue;
      const turn=1-(x*dx+z*dz)/distance;
      const start=distance+.137*turn;
      for(let j=0;j<size;j++){
        const length=start+cost[i][j]+far[j];
        if(length<best){best=length;next=q;}
      }
    }
    if(next)seek.set(next.x-p.x,0,next.z-p.z);
  }

  // A minimum clearance still applies during a startle or a group turn.
  function separate(school,dt){
    if(!dt)return;
    for(let i=0;i<school.length;i++)for(let j=0;j<i;j++){
      const p=school[i].o.position,q=school[j].o.position;
      const x=p.x-q.x,z=p.z-q.z;
      const d2=x*x+z*z;
      if(d2>=.174**2)continue;
      const d=Math.sqrt(d2);
      const offset=Math.min(dt*.457,(.174-d)*.5);
      const u=d>.0001?x/d:1,v=d>.0001?z/d:0;
      p.x+=offset*u;p.z+=offset*v;q.x-=offset*u;q.z-=offset*v;
      pushOut(p,radius,true);pushOut(q,radius,true);
    }
  }
  return {steer,separate};
}
