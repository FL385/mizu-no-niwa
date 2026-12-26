import {T,PI,TAU,S,C,H,L,rand,assemble,add,lerp,vec,clamp,mod,proximity,approach,GLASS,STONE,METAL} from './core.js';
import {pool,gate,cables,eastAndWest,daruma,sunkenSteps} from './architecture.js';
import {sacredTree} from './plants.js';
import {stoneIsland,mailbox,vending,bottle,postSpot,catSpot,coolerSpot,vend,itemAt,dispense,capColor} from './island.js';
import {candyShop,laundry,paperWheel} from './shop.js';
import {makeCat,koi} from './animals.js';
import {poolCurrents} from './swim.js';
import {duck,boat,beachBall,watermelon,bell,butterfly} from './toys.js';

export const TRACK=14;
export const solids=[
  // x, z, half width, half depth, top, optional bottom.
  [0,0,1.554,1.62,.33],[1.717,-.06,.199,.691,.1525],
  [0,.777,.566,.387,2.4],[-.35,-.544,.46,.46,4.085],
  [postSpot[0],postSpot[2],.31,.31,1.8],
  [-3.613,-H,1.997,.235,3.2],[3.613,-H,1.997,.235,3.2],
  [-3.613,H,1.997,.265,3.2],[3.613,H,1.997,.265,3.2],
  [-1.734,-7.21,.201,.85,3.22],[1.734,-7.21,.201,.85,3.22],
  [-6.72,0,1.99,6.4,6.1],[6.72,0,1.85,6.4,6.1],
  [-1.734,5.59,.161,.853,3.22],[1.734,5.59,.161,.853,3.22],
  [-3.927,-3.878,.167,.167,6.68],[4.755,-2.639,.124,.614,2.713],
  ...[-4.67,.51,4.63].map(x=>[-4.254,-x,.302,.784,.268]),
  [-4.011,-5.198,.669,.813,.98],[-2.575,-5.844,.445,.478,.96],
  [2.896,4.919,.162,.307,2.76],[4.26,-1.792,.358,.372,1.21],[4.066,-5.932,.371,.303,1.16],
  [4.637,1.538,.192,2.526,.44],[4.051,4.073,.302,.391,1.179],
  [-4.027,4.257,.49,.45,1.51],[4.64,4.815,.491,.442,1.454],
  ...[[3.886,-1.708],[-4.2,.34],[-4.42,1.94],[4.22,5.57]].map(([x,z])=>[x,z,.182,.199,.574]),
  [2.212,-2.978,.056,.058,2.65],[4.827,-4.182,.047,.046,2.69],
  // The hem of the wet towel billows farther out than its pole.
  ...Array.from({length:13},(_,i)=>{
    const towel=i>=3&&i<=9;
    return [2.311+i*.192,-3.025-i*.089+(towel?.055:.027),.115,towel?.152:.1,2.53,towel?.974:1.399];
  })
];

export function pushOut(v,r=.2,swimmer=false){
  for(let i=0;i<2;i++){
    v.x=clamp(v.x,-4.57+r,4.835-r);
    v.z=clamp(v.z,-H+r,H-r);
    for(let [x,z,w,d,h,base=-.62] of solids){
      if(base>0&&(swimmer||v.y+.112<base))continue;
      const dx=v.x-x,dz=(v.z-z);
      let u=dx-clamp(dx,-w,w),t=dz-clamp(dz,-d,d);
      let dist=Math.hypot(u,t);
      if(dist>=r)continue;
      if(dist<.00001){
        let a=w-Math.abs(dx),q=d-Math.abs(dz);
        if(a<q)v.x+=Math.sign(dx||1)*(r+a);else v.z+=Math.sign(dz||1)*(r+q);
      }else{
        v.x+=u*(r/dist-1);v.z+=t*(r/dist-1);
      }
    }
  }
  return v;
}
function floorPoint(ray,y){
  if(ray.direction.y>-.018)return null;
  const p=ray.at((y-ray.origin.y)/ray.direction.y,vec());
  if(p.distanceTo(ray.origin)>11)return null;
  return p;
}
function pickableRay(ray,center,r,limit=6){
  const p=ray.intersectSphere(new T.Sphere(vec(...center),r),vec());
  let d=p?ray.origin.distanceTo(p):Infinity;
  return d<=limit?d:Infinity;
}
export function makePond(app,audio){
  const {world,atlas,worldMat,ripple,uniforms}=app;
  let garden=new T.Group(),live=new T.Group();
  const rotors=[];
  const shadowed=new T.Group();garden.add(shadowed);
  const model=(draw,parent,name='')=>assemble(atlas,worldMat,draw,parent,name);
  for(let [draw,name] of [[pool,'pond'],[gate,'gate'],[b=>eastAndWest(b,-1),'west'],[b=>eastAndWest(b,1),'east'],[cables,'poles'],[sacredTree,'tree'],[stoneIsland,'steps'],[vending,'ramune'],[mailbox,'mailbox'],[b=>candyShop(b,rotors),'shop'],[laundry,'washing']])model(draw,garden,name);
  model(b=>b.group(0,0,L,0,()=>gate(b)),garden,'south-gate');
  model(sunkenSteps,garden,'submerged-landing');
  const doll=model(daruma,shadowed,'daruma');
  doll.position.set(-4.892,.306,1.56);
  doll.rotation.order='YXZ';
  doll.rotation.y=PI/2;
  let rocked=-10;
  const blades=rotors.map(({pivot,warm},i)=>{
    const wheel=model(b=>paperWheel(b,0,0,0,.099,warm),live,'windmill-'+i);
    wheel.position.set(...pivot);wheel.position.x-=.012;
    wheel.rotation.set(0,-PI/2,i*.47,'YXZ');
    return wheel;
  });
  const cat=makeCat(model,shadowed);
  const chime=model(bell,live,'wind-bell');chime.position.set(4.608,2.369,1.918);chime.rotation.y=-1.05;
  let blown=-9,vendAt=-12,returnAt=-8,letterAt=-9,nextBell=12.4,lastFood=-6,waterTime=0;
  // The ice pail contains three independently pivoted glass bottles.
  const ice=new T.Group();ice.position.set(...coolerSpot);ice.rotation.y=.62;shadowed.add(ice);
  const chilled=[1,0,0].map((flavour,i)=>{
    const glass=model(b=>bottle(b,flavour,1.28),ice,'chilled-'+i);
    const angle=i*TAU/3;
    glass.position.set(.067*S(angle),.182,.075*C(angle));
    glass.rotation.set(.226,angle,0,'YXZ');
    return glass;
  });
  let iceAt=-9,lifted=-1;
  const stock=Array.from({length:14},(_,i)=>model(b=>dispense(b,i),null).geometry);
  const opened=stock.map((_,i)=>model(b=>dispense(b,i,true),null).geometry);
  const caps=Array.from({length:7},(_,i)=>model(b=>b.post(0,0,0,.029,.015,capColor(i),METAL,9),null).geometry);
  let chosen=7;
  const cork=new T.Mesh(caps[0],worldMat);cork.name='cap';live.add(cork);
  const mist=model(b=>{
    for(let i=0;i<17;i++){
      const r=.019+.047*S(i*7.65)**2,k=.003+(i%4)*.00147;
      b.glow(1.19,()=>b.oval(r*C(i*2.4),i*.0135,r*S(i*2.4),k,k,k,0xeafffc,GLASS,5,3));
    }
  },live,'fizz');
  const soda=new T.Mesh(stock[7],worldMat);soda.name='drink';live.add(soda);
  const selection=model(b=>b.glow(2.,()=>b.box(0,0,0,.054,.015,.012,0xffcf62,GLASS)),live,'selection');
  const knobs=Array.from({length:3},(_,i)=>{
    const o=model(b=>b.box(0,0,0,.029,.103,.04,0xeb5739,METAL),live,'knob-'+i);
    o.position.set(5.392-.82*(.122+.279),(.28+.655*i+.136)*.954,.63-(.057+.095)*.868);
    return o;
  });
  const capsules=[0xe83322,0x1686bd,0xf7b423].map((color,i)=>{
    let o=model(b=>{
      b.oval(0,0,0,.058,.058,.058,(r,j)=>r<4?color:0xfff4d8,GLASS,10,8);
      b.post(0,0,0,.059,.006,0xffeace,GLASS,10);
    },live,'capsule-'+i);
    o.visible=false;return o;
  });
  let crankAt=-9,crank=0,landed=true;
  const flap=model(b=>b.box(0,-.069,0,.586,.144,.01,0x112633,METAL),live,'flap');
  const letter=model(b=>{
    b.box(0,0,0,.205,.122,.008,0xfff1ce,STONE);
    b.face([[-.1,.061,.006],[0,-.01,.007],[.1,.061,.006]],0xdbc69e);
    b.oval(0,.0,.01,.017,.017,.008,0xdf3923,GLASS,8,4);
  },live,'letter');
  const dropGeo=model(b=>b.oval(0,0,0,.014,.019,.014,0xd8fffe,GLASS,6,3),null,'drop');
  const drops=Array.from({length:52},()=>{
    const mesh=dropGeo.clone();mesh.visible=false;live.add(mesh);
    return {mesh,vel:vec(),age:99};
  });
  let nextDrop=0;
  function splash(x,z,strength=.65,count=9,noise=true,dx=0,dz=0){
    ripple(x,z,strength,waterTime);
    for(let j=0;j<count;j++){
      let d=drops[(nextDrop++)%drops.length],t=rand(0,TAU),speed=rand(.12,.86)*strength;
      const forward=.59+strength*.886;
      d.vel.set(speed*S(t)+dx*forward,rand(.55,1.975)*Math.sqrt(strength),speed*C(t)+dz*forward);
      d.age=0;d.mesh.visible=true;
      d.mesh.position.set(x,.009,(z));
      d.mesh.scale.setScalar(rand(.25,.91)*strength);
    }
    if(noise)audio.splash(strength,panAt(x,z));
  }
  const grains=[];
  let crumbGeo=model(b=>b.box(0,0,0,.026,.018,.023,0xf1bd69,STONE),null,'crumb');
  for(let j=0;j<13;j++){
    let o=crumbGeo.clone();live.add(o);o.visible=false;grains.push(o);
  }
  let food=vec(0,-1,0);
  function feed(p){
    if(!p)return;
    lastFood=waterTime;food.copy(p);food.z=(p.z);
    pushOut(food,.29,true);
    const gap=f=>proximity(f.o.position.x,f.o.position.z,food.x,food.z);
    let order=swimmers.slice().sort((a,b)=>gap(a)-gap(b));
    for(let i=0;i<order.length;i++){order[i].rank=i;order[i].bites=0;order[i].startle=0;}
    for(let q of grains){
      q.visible=true;q.position.set(food.x+rand(-.229,.229),.04,food.z+rand(-.235,.235));
      q.rotation.set(rand(0,1),rand(0,TAU),rand(0,1));
    }
    splash(food.x,food.z,.46,4);
  }
  // Boats and toys share the same buoyancy, drag and impulse response.
  let floats=[
    [duck,'duck',-1.965,3.476,.15,.027,.63],
    [beachBall,'ball',4.157,.852,.259,.088,.091],
    [boat,'boat',1.014,-5.406,.197,.017,-.344],
    [watermelon,'melon',2.966,-2.638,.312,.015,-.549]
  ].map(([draw,name,x,z,r,h,yaw],i)=>{
    const o=model(draw,live,name);o.position.set(x,h,z);if(name==="boat"||name==="duck")o.scale.setScalar(name==="boat"?.91:.975);
    return {o,name,x,z,r,h,yaw,vx:0,vz:0,vrot:0,tilt:0,phase:i*1.37,next:rand(1.2,4)};
  });
  const swimmers=[];
  const currents=poolCurrents(solids,pushOut);
  const lanes=[
    [0,2.74,.623,3.284,.056,1.024],[1,3.27,.42,3.271,-.155,.992],
    [2,3.219,.634,3.216,2.428,.768],[3,2.991,.861,3.369,2.143,.76],
    [0,-2.717,-.775,3.206,1.886,.96],[2,-2.778,-.693,3.537,2.381,1.12],
    [1,-2.599,-.724,3.104,5.412,.89],[2,.022,1.49,.362,3.89,1.027],
    [3,-.193,1.586,.686,.61,.81]
  ];
  // The two koi pass the shaded step together, then turn separately.
  // Waypoints are at one-second intervals, with a periodic cubic tangent.
  const eastRoutes=[
    [[3.074,-2.82],[3.016,-1.41],[3.196,.015],[3.232,1.47],[3.05,2.89],[2.53,2.975],[2.064,1.937],
     [2.055,1.475],[2.103,.968],[2.239,.349],[2.388,-.791],[2.479,-2.321],[2.724,-3.269],[2.983,-3.553]],
    [[3.498,-2.417],[3.484,-1.369],[3.718,.044],[3.714,1.51],[3.521,2.918],[3.061,3.664],[2.817,3.227],
     [2.787,2.142],[3.012,1.486],[3.275,.531],[3.398,-1.087],[3.251,-2.317],[3.415,-3.018],[3.627,-3.133]]
  ];
  const pattern=(i,t)=>{
    if(i<2){
      const pts=eastRoutes[i];
      const n=Math.floor(t),u=t-n;
      const coord=d=>{
        const a=pts[mod(n-1,TRACK)][d],b=pts[mod(n,TRACK)][d],c=pts[mod(n+1,TRACK)][d],f=pts[mod(n+2,TRACK)][d];
        return b+.5*u*(c-a+u*(2*a-5*b+4*c-f+u*(3*(b-c)+f-a)));
      };
      return vec(coord(0),0,coord(1));
    }
    let [type,x,r,rz,offset]=lanes[i];
    let a=TAU*(t-8.427)/TRACK+offset;
    if(i>6)return vec(x+r*C(a),0,(i===7?-5.364:-4.747)+rz*S(a));
    return vec(x-r*C(a)+.083*S(3*a+i),0,-rz*S(a));
  };
  for(let i=0;i<lanes.length;i++){
    let [type,,,,phase,scale]=lanes[i];
    const o=model(b=>koi(b,type,phase),live,'koi-'+i);
    o.scale.setScalar(scale);o.position.copy(pattern(i,0));o.position.y=-.146;
    let v=pattern(i,.07).sub(pattern(i,0));
    o.rotation.y=Math.atan2(v.x,v.z);
    swimmers.push({o,turn:o.rotation.y,speed:.73,startle:0,depth:rand(.124,.227),away:vec(),lastWake:-2,rank:i,bites:0});
  }
  let bloom=new T.Group();live.add(bloom);
  let wings=[-1,1].map(s=>model(b=>butterfly(b,s),bloom,'wing'));
  bloom.position.set(1.03,1.342,.34);
  let pollen=model(b=>{
    for(let i=0;i<47;i++){
      b.glow(1.11,()=>b.box(rand(-3.07,3.19),rand(.42,4.35),rand(-4.467,4.455),.007,.007,.006,0xffedab));
    }
  },live,'pollen');

  if(app.dynamicLight){
    garden.traverse(o=>o.layers.enable(1));
    for(let o of [doll,soda,letter,chime,...blades,...capsules,...floats.map(f=>f.o)])o.layers.enable(1);
  }
  world.add(garden,live);
  app.noShadow=[live];
  const rayTools=new T.Raycaster();rayTools.near=.028;rayTools.far=10;
  const right=vec();
  function panAt(x,z){
    let dx=x-app.camera.position.x,dz=(z-app.camera.position.z);
    return clamp((dx*right.x+dz*right.z)/Math.max(1,Math.hypot(dx,dz)),-.9,.9);
  }
  function touch(which,strength=1,rx=0,rz=0,pickPoint=null){
    let t=waterTime;
    if(which==='cat'){
      cat.pet(t);audio.cat(panAt(1.23,-1.245));
    }else if(which==='vending'||which==='drink'){
      if(which==='vending'&&t-vendAt>2.62&&t-returnAt>1.3){
        const localY=(pickPoint.y-vend[1])/.98;
        let column=clamp(Math.round((pickPoint.x-vend[0])/(.113*.915))+4,0,8);
        let row=clamp(Math.round((localY-.808)/.355),0,2);
        if(localY<.626||localY>1.775){column=0;row=2;}
        chosen=itemAt(row,column);
        soda.geometry=stock[chosen];
        selection.position.set(vend[0]+(column-4)*.113*.915,.323+.98*(.668+row*.355),1.214);
        vendAt=t;audio.coin(panAt(0,1.449));
      }else if(t-vendAt>.72&&soda.visible&&returnAt<vendAt){
        returnAt=t;soda.geometry=opened[chosen];cork.geometry=caps[chosen%7];
        audio.open(panAt(0,1.449));
      }
    }else if(which==='ice'){
      if(t-iceAt>.44){
        iceAt=t;lifted=(lifted+1)%3;audio.ice(panAt(coolerSpot[0],coolerSpot[2]));
      }
    }else if(which==='capsule'){
      if(t-crankAt>1.34){
        crankAt=t;landed=false;
        crank=clamp(Math.round((pickPoint.y/.954-.571)/.655),0,2);
        audio.crank(panAt(5.1,.58));
      }
    }else if(which==='daruma'){
      if(t-rocked>.27)rocked=t;
    }else if(which==='mail'){
      if(t-letterAt>2.53){letterAt=t;audio.letter(panAt(postSpot[0],postSpot[2]));}
    }else if(which==='shop'){
      if(t-blown>.42){
        blown=t;audio.bell(panAt(chime.position.x,chime.position.z),1);
      }
    }else {
      let f=floats.find(f=>f.name===which);
      if(f){
        let weight=f.name==='melon'?.68:f.name==='ball'?1.75:1;
        f.vx+=rx*strength*weight;f.vz+=rz*strength*weight;
        f.tilt+=strength*.251;f.vrot=rand(-1.045,1.38)*strength;
        if(f.name==='duck')audio.duck(panAt(f.o.position.x,f.o.position.z));
        splash(f.o.position.x,f.o.position.z,.85*strength,6);
      }
    }
  }
  function targetAt(uv,perform=false,feeding=false,waterOnly=false,physics){
    rayTools.setFromCamera(uv,app.camera);
    const ray=rayTools.ray;
    let obj=null,nearest=Infinity;
    const check=(name,c,r,range=6.8)=>{
      let d=pickableRay(ray,c,r,range);
      if(d<nearest){nearest=d;obj=name;}
    };
    for(let f of floats)check(f.name,f.o.position.toArray(),f.r+.113);
    check('ice',[coolerSpot[0],.612,coolerSpot[2]],.261,4.76);
    check('daruma',[-4.86,.542,1.56],.336);
    check('cat',[catSpot[0],1.198,catSpot[2]],.422);
    if(soda.visible&&waterTime-vendAt>.72){
      check('drink',[soda.position.x,soda.position.y+.121,soda.position.z],.157,6.18);
    }
    check('vending',[.017,1.565,.842],.696,9.53);
    check('vending',[.017,.829,.936],.615,8.63);
    check('vending',[.017,2.042,.987],.632,8.63);
    for(let j=0;j<3;j++)check('mail',[postSpot[0],.563+j*.478,postSpot[2]],.352);
    for(let p of [[4.45,2.11,1.931],[4.693,1.429,.753],[4.681,1.799,-.328],[4.709,1.172,2.47],[4.613,2.063,3.28],[4.89,1.343,1.164]])check('shop',p,.749);
    for(let f of swimmers)check('fish',f.o.position.toArray(),.211,5.78);
    // Reject hits on the other side of solid walls and the vending cabinet.
    let p=floorPoint(ray,0);
    const rayBox=new T.Box3(),at=vec();
    const range=Math.min(obj?nearest+.23:Infinity,p?p.distanceTo(ray.origin):Infinity);
    if(!isFinite(range))return null;
    let border=Infinity;
    for(let [x,z,w,d,h,base=-.62] of solids){
      if(obj==='mail'&&x===postSpot[0])continue;
      if((obj==='vending'||obj==='drink')&&x===0&&h===2.4)continue;
      {
        let k=z;
        rayBox.min.set(x-w,base,k-d);rayBox.max.set(x+w,h,k+d);
        if(ray.intersectBox(rayBox,at)){
          const dist=ray.origin.distanceTo(at);
          if(dist<range-.285)border=Math.min(border,dist);
        }
      }
    }
    if(border<range||physics?.blocked(ray,Math.max(0,range-.19),'garden'))return null;
    let selected=null;
    if(obj==='vending'){
      const faceZ=1.166;
      let d=(faceZ-ray.origin.z)/ray.direction.z;
      selected=ray.at(d>0&&d<nearest+1.1?d:nearest,vec());
    }
    if(obj==='shop'&&ray.direction.x>.04){
      const hit=ray.at((5.104-ray.origin.x)/ray.direction.x,vec());
      if(Math.abs((hit.z-.581))<.234&&hit.y>.259&&hit.y<2.151){
        obj='capsule';selected=hit;
      }
    }
    if(!perform)return obj;
    if(waterOnly&&obj&&obj!=='fish')return null;
    if(obj==='fish'||(feeding&&!obj)){
      if(p&&Math.abs(p.z)<H&&Math.abs(p.x)<4.875){
        feed(p);
        return 'food';
      }
    }else if(obj)touch(obj,1.18,ray.direction.x,ray.direction.z,selected);
    else if(p&&Math.abs(p.z)<H&&Math.abs(p.x)<4.91){
      splash(p.x,p.z,.924,16);
      disturb(p.x,p.z,1.22,.842);
      return 'water';
    }
    return obj;
  }
  function disturb(x,z,r,s){
    for(let f of swimmers){
      let p=f.o.position,d=proximity(p.x,p.z,x,z);
      if(d<r&&waterTime-lastFood>3.24){
        f.startle=Math.max(f.startle,s*(1-d/r*.632));
        f.away.set(p.x-x,0,(p.z-z)).normalize();
      }
    }
    for(let f of floats){
      const p=f.o.position,d=proximity(p.x,p.z,x,z);
      if(d<r&&d>.005){
        let v=.47*s*clamp(1-d/r);
        f.vx+=(p.x-x)/d*v;f.vz+=(p.z-z)/d*v;f.tilt+=v*.53;
      }
    }
  }
  function simulate(t,dt,camera,travel,walking){
    waterTime=t;
    const cp=camera.position;
    right.set(1,0,0).applyQuaternion(camera.quaternion);
    cat.update(t,dt,cp);
    const liftTime=t-iceAt;
    for(let i=0;i<chilled.length;i++){
      let o=chilled[i],lift=i===lifted?S(Math.PI*clamp(liftTime/1.48))**1.6:0;
      o.position.y=.182+.199*lift+.007*S(liftTime*13+i)*Math.exp(-3*liftTime);
      o.rotation.x=.226-.29*lift+.135*S(liftTime*16+i)*Math.exp(-1.991*liftTime);
      o.rotation.z=lift*.29;
    }
    const spin=t-crankAt;
    let height=(.28+.655*crank+.111)*.954,flight=Math.sqrt(2*(height-.037)/9.81);
    const air=clamp((spin-.364)/flight),sink=spin-.364-flight;
    for(let i=0;i<knobs.length;i++){
      const active=i===crank&&spin<5.84;
      const o=capsules[i];
      knobs[i].rotation.x=active?PI*clamp(spin/.319):0;
      o.visible=active&&spin>.226;
      if(!o.visible)continue;
      const lift=sink>0?.031*S(10*sink)*Math.exp(-2.64*sink)+.012*C(3.07*sink):0;
      const reach=.235*clamp((spin-.226)/.138)+.531*air;
      o.position.set(5.113-reach-.344*(1-Math.exp(-1.69*Math.max(0,sink))),height+(.037-height)*air*air+lift,.664-.234*air+.062*S(1.45*spin));
      o.rotation.z=spin*5.61;
      o.scale.setScalar(clamp((5.84-spin)/.486));
      if(!landed&&air>=1){
        landed=true;const wet=o.position;
        splash(wet.x,wet.z,.38,6,false);audio.drop(.64,panAt(wet.x,wet.z));
      }
    }
    let drinkTime=t-vendAt;
    selection.visible=drinkTime<1.896&&(drinkTime>.77||Math.floor(drinkTime*12)%2===0);
    const opening=t-returnAt;
    const remain=Math.max(4.25-drinkTime,1.61-opening);
    soda.visible=drinkTime>.319&&remain>0;
    mist.visible=cork.visible=false;
    flap.visible=drinkTime<.94;
    flap.position.set(-.134,.616,1.194);
    flap.rotation.x=-1.31*S(clamp((drinkTime-.293)*1.69)*PI);
    if(soda.visible){
      let el=clamp((drinkTime-.396)*2.041);
      let shrink=clamp(remain/.54);
      soda.position.set(-.294+.13*el,.559+.127*S(el*PI)-.221*el,1.21+el*.099);
      soda.rotation.z=-.5*PI*(1-el);
      soda.scale.setScalar(Math.max(.001,shrink));
      if(returnAt>vendAt&&opening<1.07){
        const hold=S(clamp(opening/1.069)*PI);
        soda.position.y+=.079*hold;soda.rotation.z-=.226*hold;
        const height=chosen>=7?.241:.202;
        const q=clamp(opening/.74);
        mist.visible=q<1;
        mist.position.copy(soda.position);
        mist.position.x+=.052*hold;
        mist.position.y+=height+.128*q;
        mist.scale.setScalar(Math.max(.001,S(q*PI)**.55));
        if(chosen>=7&&opening<.663){
          cork.visible=true;
          const flight=Math.min(opening,.453);
          cork.position.set(-.163-.43*flight,.581+1.686*flight-4.905*flight*flight,1.309+.34*flight);
          if(opening>.453)cork.position.y=.335+.027*S((opening-.453)*15);
          cork.scale.setScalar(clamp((.663-opening)*7.45));
          cork.rotation.set(0,flight*12,flight*15);
        }
      }
    }
    letter.visible=t-letterAt<2.272;
    if(letter.visible){
      let q=clamp((t-letterAt)/2.272);
      letter.position.set(postSpot[0]+.056,1.369-.264*S(q*PI),postSpot[2]+.24+.401*S(q*PI));
      letter.rotation.set(PI/2-.917*S(q*PI),.147,.104*S(q*TAU));
    }
    const bob=t-rocked;
    doll.rotation.x=.39*S(bob*10.78)*Math.exp(-1.57*bob);
    doll.rotation.z=.258*S(bob*9.646)*Math.exp(-1.16*bob);
    doll.position.z=1.56+.089*S(bob*9.646)*Math.exp(-1.16*bob);
    doll.position.y=.307+.017*Math.abs(S(bob*11.13))*Math.exp(-1.1*bob);
    const gust=clamp(.42+.45*S(t*1.12)+.278*C(t*.353));
    const puff=Math.exp(-1.152*(t-blown));
    uniforms.puff.value=puff;
    for(let i=0;i<blades.length;i++){
      const w=.573+.117*i;
      blades[i].rotation.z-=dt*w*(.26+gust*2.83+puff*19.33);
    }
    if(t>nextBell){
      nextBell=t+rand(12.2,24.6);
      if(proximity(cp.x,cp.z,4.4,1.47)<6.55){
        audio.bell(panAt(4.44,1.434),.28);blown=t-1.434;
      }
    }
    chime.rotation.x=.107*C(t*2.823)+.467*S((t-blown)*11)*Math.exp(-(t-blown)*.704);
    chime.rotation.z=.073*S(t*2.712)+.29*C((t-blown)*8)*Math.exp(-(t-blown)*.919);
    bloom.position.set(1.17+.524*S(t*.837),1.132+.217*S(t*2.221)+.403*C(t*.958),-.31+.923*C(t*.587));
    bloom.rotation.y=t*.452;
    for(let j=0;j<2;j++)wings[j].rotation.z=(j?1:-1)*(.58+S(34*t)*.841);
    pollen.position.set(.312*S(.436*t),.193*S(.712*t),.181*S(.33*t));
    for(let d of drops){
      if(d.mesh.visible){
        d.age+=dt;d.vel.y-=9.81*dt;
        d.mesh.position.addScaledVector(d.vel,dt);
        if(d.mesh.position.y<0){d.mesh.visible=false;}
      }
    }
    if(walking>.22)disturb(cp.x,cp.z,.816,.17*dt);
    for(let i=0;i<floats.length;i++){
      const f=floats[i],p=f.o.position;
      let dx=cp.x-p.x,dz=(cp.z-p.z),dist=Math.max(.02,Math.hypot(dx,dz));
      let frequency=t*.894+f.phase;
      let driftX=f.x+.097*S(frequency*.84),driftZ=f.z+.097*C(frequency*.73);
      f.vx+=(driftX-p.x)*dt*1.06;
      f.vz+=(driftZ-p.z)*dt*1.06;
      if(dist<f.r+.371){
        let r=dt*clamp((f.r+.372-dist)*3.46)*6.14;
        f.vx-=dx/dist*r;f.vz-=dz/dist*r;
        f.tilt+=r*.195;
      }
      p.x+=dt*f.vx;p.z=(p.z+dt*f.vz);
      p.y=f.h+.017*S(t*3.25+f.phase)+.011*C(t*2.34+f.phase)+.043*f.tilt*S(t*12.07);
      const u=p.x,w=p.z;
      pushOut(p,f.r,true);
      if(Math.abs(p.x-u)>.00001)f.vx*=-.57;
      if(Math.abs(p.z-w)>.00001)f.vz*=-.57;
      let slowdown=Math.exp(-dt*1.241);
      f.vx*=slowdown;f.vz*=slowdown;f.vrot*=slowdown;f.tilt*=slowdown;
      f.yaw+=dt*f.vrot;
      const ball=f.name==='ball';
      if(ball){
        f.o.rotation.x+=dt*(.169+f.vz/.29);
        f.o.rotation.z+=dt*(.073-f.vx/.29);
      }else{
        f.o.rotation.x=.076*C(t*3.18+f.phase)+f.tilt*S(10*t);
        f.o.rotation.z=.061*S(t*3.36)+f.tilt*.368*C(10*t);
      }
      f.o.rotation.y=f.yaw+.151*S(frequency*.57);
      if(f.next<t){
        const speed=Math.hypot(f.vx,f.vz);
        if(speed>.179||f.name==='duck'||f.name==='boat')ripple(p.x,p.z,.064+clamp(speed)*.228,t);
        f.next=t+(speed>.36?.21:rand(2.23,4.33));
      }
    }
    let age=t-lastFood;
    for(let i=0;i<grains.length;i++){
      const o=grains[i];
      if(!o.visible)continue;
      o.position.y=.011+.016*C(4*t+i)+.38*(1-clamp(age*2.71))**2;
      o.position.x+=dt*.037*S(i+t);o.position.z+=dt*.029*C(i+t);
      o.position.y-=Math.max(0,age-4.84-i*.091)*.086;
      if(age>5.53+i*.077)o.visible=false;
    }
    for(let i=0;i<swimmers.length;i++){
      const f=swimmers[i],p=f.o.position;
      const ahead=pattern(i,travel+.528),seek=vec(ahead.x-p.x,0,(ahead.z-p.z));
      const distance=proximity(p.x,p.z,food.x,food.z);
      let feeding=age>f.rank*.061&&age<6.195+f.rank*.071&&f.bites<3&&
        (distance<2.59||distance<4.91&&Math.sign(food.x)===Math.sign(p.x));
      if(feeding){
        // Follow an arc as the mouth rises to a grain. Finish one mouthful
        // before visiting the next, leaving room for fish arriving behind.
        const r=.293+.059*(i%3)+.11*S(age*3.5+i),a=i*TAU*.382+age*(.876+.069*(i%3));
        seek.set(food.x+r*S(a)-p.x,0,(food.z+r*C(a)-p.z));
        const mouthX=p.x+.209*S(f.turn),mouthZ=(p.z+.209*C(f.turn));
        if(t-f.lastWake>.69&&distance<.643&&age>.36){
          let best=.337,pellet=null;
          for(let q of grains){
            if(!q.visible)continue;
            const d=proximity(q.position.x,q.position.z,mouthX,mouthZ);
            if(d<best){best=d;pellet=q;}
          }
          if(pellet){
            ripple(mouthX,mouthZ,.197,t);f.lastWake=t;f.bites++;
            pellet.visible=false;audio.drop(.223,panAt(mouthX,mouthZ));
          }
        }
      }
      currents.steer(f,seek);
      let pd=proximity(cp.x,cp.z,p.x,p.z);
      if(walking>.2&&pd<.724&&!feeding){
        f.away.set(p.x-cp.x,0,(p.z-cp.z)).normalize();f.startle=Math.max(f.startle,.742);
      }
      // Steering and short range separation avoid snap turns and interpenetration.
      for(let j=0;j<swimmers.length;j++){
        if(i===j)continue;
        let q=swimmers[j].o.position;
        let dx=p.x-q.x,dz=(p.z-q.z),d=Math.hypot(dx,dz);
        const zone=feeding?.527:.39;
        if(d<zone&&d>.002){
          let k=(zone-d)*(feeding?1.84:.98)/d;seek.x+=k*dx;seek.z+=k*dz;
        }
      }
      if(f.startle>.031)seek.lerp(f.away,clamp(f.startle*1.841));
      f.startle*=Math.exp(-dt*2.07);
      let goal=Math.atan2(seek.x,seek.z);
      let err=mod(goal-f.turn+PI,TAU)-PI;
      f.turn+=clamp(err,-dt*4.8,dt*4.8);
      let desired=clamp(seek.length()*(feeding?1.744:1.901),feeding?.135:.198,feeding?1.532:1.319)+.872*f.startle;
      if(Math.abs(err)>1.3)desired*=.437;
      f.speed=approach(f.speed,desired,4.31,dt);
      p.x+=f.speed*S(f.turn)*dt;p.z+=f.speed*C(f.turn)*dt;
      let depth=feeding&&distance<.678?.091-.027*Math.exp(-5.*(t-f.lastWake))+.011*S(t*4.1+i):f.depth+.037*S(t*1.216+i*1.87);
      p.y=approach(p.y,-depth,3.11,dt);
      f.o.rotation.set(.049*C(t*1.134+i),f.turn,clamp(err*.23,-.237,.247),'YXZ');
      pushOut(p,.125,true);
    }
    currents.separate(swimmers,dt);
  }
  const startFloats=floats.map(f=>({yaw:f.yaw,next:f.next}));
  const startFish=swimmers.map(f=>({position:f.o.position.clone(),turn:f.turn}));
  function reset(now=0){
    waterTime=now;blown=-9;vendAt=-12;returnAt=-8;letterAt=-9;nextBell=now+12.4;lastFood=-6;
    rocked=-10;iceAt=-9;lifted=-1;crankAt=-9;crank=0;landed=true;nextDrop=0;
    cat.reset();
    food.set(0,-1,0);
    for(let d of drops){d.mesh.visible=false;d.age=99;}
    for(let g of grains)g.visible=false;
    for(let i=0;i<blades.length;i++)blades[i].rotation.z=i*.47;
    for(let i=0;i<floats.length;i++){
      const f=floats[i];
      Object.assign(f,startFloats[i],{vx:0,vz:0,vrot:0,tilt:0});
      f.o.position.set(f.x,f.h,f.z);f.o.rotation.set(0,0,0);
    }
    for(let i=0;i<swimmers.length;i++){
      const f=swimmers[i];
      f.o.position.copy(startFish[i].position);f.away.set(0,0,0);
      Object.assign(f,{turn:startFish[i].turn,speed:.73,startle:0,lastWake:-2,rank:i,bites:0});
    }
    for(let r of uniforms.ripples.value)r.set(0,0,-10,0);
    uniforms.flare.value=0;
  }
  return {simulate,reset,splash,targetAt,disturb,feed,swimmers,floats};
}
