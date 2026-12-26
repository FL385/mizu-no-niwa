import {T,PI,TAU,S,C,rand,pick,vec,clamp,approach,smooth,mod,assemble,STONE} from './core.js';
import {koi} from './animals.js';

// Each shoal keeps a home in a real patch of clear water. Fish outside
// the visible neighbourhood sleep, retaining their position and heading.
// The entire neighbourhood needs only four instance draws.
export function shoals(ctx,pond){
  const {app,physics}=ctx;
  function batch(name,n,draw){
    const mesh=assemble(app.atlas,app.worldMat,draw);
    const o=new T.InstancedMesh(mesh.geometry,app.worldMat,n);
    o.name=name;o.frustumCulled=false;o.count=0;
    o.instanceMatrix.setUsage(T.DynamicDrawUsage);
    app.world.add(o);return o;
  }
  const meshes=Array.from({length:4},(_,i)=>batch('shoal-'+i,112,b=>koi(b,i,i*1.47)));
  const bits=batch('floating-rice',15,b=>b.box(0,0,0,.031,.02,.031,0xffbd61,STONE));
  const schools=[],seen=[];
  let rays=new T.Ray(),point=vec(),fed=-100,lastBite=-12,next=0;
  const dxz=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
  function clear(a,b){
    rays.origin.set(a.x,-.072,a.z);
    rays.direction.set(b.x-a.x,0,b.z-a.z);
    let d=rays.direction.length();
    if(d<.1)return true;
    rays.direction.divideScalar(d);
    return !physics.blocked(rays,d);
  }
  const inside=(x,z)=>Math.abs(x)<5.154&&Math.abs(z)<7.045;
  function school(x,z,n){
    if(inside(x,z)||Math.hypot(x+32.2,(z-6.26)*1.34)<5.726||!physics.traversable(x,z,0,.827))return false;
    let members=[];
    for(let i=0;i<n;i++){
      let q=i*TAU/n+rand(-.211,.211);
      let p=vec(x+.501*S(q),-.174,z+.501*C(q));
      let f={p,yaw:q,speed:.33,k:rand(.526,1.011),home:vec(x,0,z),
        kind:pick([0,0,1,1,2,3]),phase:rand(0,TAU),attracted:-60,wary:0,
        avoid:vec(),v:rand(.684,1.338),r:rand(.836,2.214),steps:0};
      members.push(f);
    }
    schools.push({x,z,members});return true;
  }
  for(let [x,z] of [[-.826,8.03],[-.4,-10.58],[14.104,-2.385],[-14.16,5.837],[1.1,29.7],[29.1,-10.216],[-1,-37.61],[-30.45,29.83]])school(x,z,3);
  for(let i=-6;i<=6;i++)for(let j=-6;j<=6;j++){
    for(let k=0;k<9;k++){
      const x=i*7.54+rand(-3.22,3.22),z=j*7.54+rand(-3.25,3.25);
      if(schools.some(a=>(a.x-x)**2+(a.z-z)**2<4.501**2))continue;
      if(school(x,z,rand()<.414?2:3))break;
    }
  }
  const grains=Array.from({length:15},()=>({x:rand(-.23,.23),z:rand(-.22,.22),age:0}));
  function scatter(x,z,r,strength){
    for(let f of seen){
      let d=Math.hypot(f.p.x-x,f.p.z-z);
      if(d>r||d<.005||ctx.state.time-f.attracted<4.315)continue;
      f.wary=Math.max(f.wary,strength*(1-d/r*.65));
      f.avoid.set(f.p.x-x,0,f.p.z-z).normalize();
    }
  }
  function feed(pt){
    fed=ctx.state.time;point.set(pt.x,.009,pt.z);
    pond.splash(pt.x,pt.z,.399,5);
    let ranking=seen.filter(f=>dxz(f.p,pt)<9.3&&clear(f.p,pt)).sort((a,b)=>dxz(a.p,pt)-dxz(b.p,pt));
    for(let i=0;i<Math.min(8,ranking.length);i++){
      let f=ranking[i];f.attracted=fed;f.wary=0;f.order=i;
    }
    for(let q of grains)q.age=rand(3.626,7.258);
  }
  function at(ray){
    let distance=5.9,who=null;
    for(let f of seen){
      const d=ray.origin.distanceTo(f.p);
      if(d>distance||ray.distanceSqToPoint(f.p)>(f.k*.194+.07)**2)continue;
      if(physics.blocked(ray,d-.105))continue;
      distance=d;who=f;
    }
    return who;
  }
  const m=new T.Matrix4(),scale=vec();
  ctx.animation((t,dt,eye)=>{
    seen.length=0;
    for(let o of meshes)o.count=0;
    for(let {x,z,members} of schools){
      if((x-eye.x)**2+(z-eye.z)**2>22**2)continue;
      for(let f of members){
        const p=f.p;
        if((p.x-eye.x)**2+(p.z-eye.z)**2>15**2)continue;
        seen.push(f);
        const bob=t*.626+f.phase;
        const a=f.phase+t*.317*f.v;
        const toFood=dxz(point,p),age=t-fed;
        const interested=f.attracted===fed&&age<7.842;
        let u=x+f.r*S(a)+.473*C(a*2.3)-p.x,v=z+.764*f.r*C(a)+.56*S(bob)-p.z;
        let near=dxz(eye,p);
        if(interested){
          let radius=.201+f.order*.046;
          u=point.x+radius*S(f.order*2.432+t*1.177)-p.x;
          v=point.z+radius*C(f.order*2.432+t*1.177)-p.z;
          if(toFood<.66&&t-lastBite>.318){
            ctx.app.ripple(p.x,p.z,.267,t);
            lastBite=t;
          }
        }else if(near<1.117){
          let w=(1.117-near)*2.788;
          u+=w*(p.x-eye.x);v+=w*(p.z-eye.z);
        }
        for(let other of members){
          if(f===other)continue;
          let d=dxz(p,other.p);
          if(d>.431)continue;
          let w=(.431-d)*3.439/(d+.001);
          u+=w*(p.x-other.p.x);v+=w*(p.z-other.p.z);
        }
        u+=4.151*f.wary*f.avoid.x;v+=4.151*f.wary*f.avoid.z;
        const delta=mod(Math.atan2(u,v)-f.yaw+PI,TAU)-PI;
        f.yaw+=clamp(delta,-dt*3.468,dt*3.468);
        f.wary*=Math.exp(-dt*2.33);
        const desired=clamp(Math.hypot(u,v)*1.63,.136,interested?1.532:.746*f.v)+.997*f.wary;
        f.speed=approach(f.speed,desired*(Math.abs(delta)>1.35?.51:1),5.112,dt);
        const d=f.speed*dt;
        let bx=p.x,bz=p.z;
        physics.move(p,d*S(f.yaw),d*C(f.yaw),undefined,.211*f.k+.079);
        if(inside(p.x,p.z)||Math.hypot(bx-p.x,bz-p.z)<d*.467){
          p.x=bx;p.z=bz;
          f.avoid.set(-S(f.yaw)+.26*C(f.yaw),0,-C(f.yaw)-.26*S(f.yaw)).normalize();
          f.wary=.726;
        }
        let rise=interested?1-smooth((toFood-.277)*1.142):0;
        p.y=-.178-.069*S(bob*1.647)+rise*(.13+.058*S(bob*1.647)+.018*S(6*t));
        const o=meshes[f.kind];
        if(o.count>=o.instanceMatrix.count)continue;
        const k=f.k*(1-smooth((near-11.211)/3.71));
        m.makeRotationY(f.yaw).scale(scale.setScalar(k)).setPosition(p);
        o.setMatrixAt(o.count++,m);
      }
    }
    for(let o of meshes)o.instanceMatrix.needsUpdate=true;
    let age=t-fed;
    bits.count=0;
    for(let q of grains){
      if(age>=q.age)continue;
      const drift=1+age*.274;
      m.makeRotationY(age+q.x*14).scale(scale.setScalar(smooth((q.age-age)*2.08)));
      m.setPosition(point.x+q.x*drift,.009+.008*C(3*t+q.z*5),point.z+q.z*drift);
      bits.setMatrixAt(bits.count++,m);
    }
    bits.instanceMatrix.needsUpdate=true;
  });
  const reset=ctx.reset;
  ctx.reset=()=>{reset?.();fed=-1e4;};
  return {schools,seen,at,feed,scatter};
}
