import {PI,TAU,S,C,rand,pick,col,add,mix,abs,max,smooth,approach,mod,vec,WOOD,BARK,METAL,STONE,PLASTER,CLOTH,LEAF} from './core.js';
import {ground} from './land.js';
import {cedar,frame,light,bronze,roofs,plaque,windowGrid,roof,gable,canopy,lantern,crate} from './joinery.js';
import {motes} from './motes.js';
import {iris} from './plants.js';
import {koi} from './animals.js';

function waterWheel(b){
  for(let s of [-1,1]){
    let d=.397*s;
    b.tube([0,0,d-.13],[0,0,d+.13],.374,.374,frame,BARK,12);
    b.tube([0,0,d-.137],[0,0,d+.137],.229,.229,bronze,METAL,12);
    for(let j=0;j<16;j++){
      let a=j*TAU/16,q=(j+1)*TAU/16;
      const pt=(v,k=1.744)=>[S(v)*k,C(v)*k,d];
      b.beam(pt(a,.326),pt(a,1.855),.107,.132,cedar,WOOD);
      b.beam(pt(a),pt(q),.162,.197,0x78482d,WOOD);
      b.beam(pt(a,1.39),pt(q,1.39),.132,.11,light,WOOD);
      b.tube(add(pt(a),[0,0,-.097]),add(pt(a),[0,0,.096]),.045,.045,bronze,METAL,6);
    }
  }
  for(let j=0;j<24;j++){
    let a=j*TAU/24;
    b.group(0,0,0,0,()=>{
      b.box(0,1.859,0,.097,.39,1.086,col(light,.831+.056*(j%3)),WOOD);
      b.box(-.052,2.032,0,.227,.067,1.142,0x704128,WOOD);
    },0,a);
  }
}
function mill(ctx){
  const x=-34.477,z=-34.17;
  ctx.site('millhouse',x,z,0,6.144,6.073,5.551);
  ctx.local('millhouse',x,.23,z,0,b=>{
    b.box(0,1.766,0,6.06,3.591,6.09,0x815030,BARK);
    b.box(0,.205,0,6.303,1.469,6.23,0x99927b,STONE);
    b.box(0,2.772,0,6.093,1.45,6.113,0xe4cc95,PLASTER);
    for(let j=0;j<4;j++)b.group(0,0,0,j*PI/2,()=>{
      for(let u of [-2.955,-1.487,0,1.487,2.955])b.box(u,1.996,3.077,.155,3.449,.157,frame,BARK);
      for(let h of [.909,2.596,3.462])b.box(0,h,3.084,6.111,.132,.161,cedar,WOOD);
      if(j!==1)for(let side of [-1,1])windowGrid(b,side*2.173,1.793,3.167,1.185,1.296,5,4,true,frame);
      if(j===0){
        for(let d of [-1,1]){
          b.box(d*.616,1.346,3.129,1.217,2.55,.14,0x845739,WOOD);
          for(let k of [-1,0,1])b.box(d*.616,1.36+k*.788,3.205,1.22,.14,.124,frame,WOOD);
          b.box(d*.184,1.412,3.317,.058,.228,.092,bronze,METAL);
        }
        canopy(b,5.934,2.81,3.127,.96,.502);
        plaque(b,0,3.253,3.722,2.337,.541,'mill',.276);
        for(let k=0;k<3;k++)b.box(0,.088+k*.128,3.762-k*.172,2.679,.158,1.112-k*.26,0xb6ae88,STONE);
        lantern(b,1.534,2.248,3.73,.222,0xffefbd);
        crate(b,-1.94,.04,3.476);
      }
    });
    gable(b,6.106,6.099,3.52,2.12);
    roof(b,7.139,7.533,3.572,1.985,.153,roofs[2],true);
    b.box(.617,5.114,0,1.109,1.441,1.35,0x856757,STONE);
    b.box(.617,5.847,0,1.234,.136,1.485,0x56524d,STONE);
  },119);
  const X=-30.503,Z=-34.098,Y=1.825;
  ctx.wall(X,Z,1.49,4.189,4.019,-1,0,'wheel');
  ctx.wall(x,z+3.52,5.647,1.047,.669,-1,0,'millhouse');
  ctx.local('wheel-flume',X,0,Z,0,b=>{
    b.tube([-1.283,Y,0],[1.177,Y,0],.137,.125,cedar,BARK,11);
    for(let j of [-1,1])b.beam([.764,-.525,j*.834],[.764,Y+.115,0],.162,.18,0x5e402a,BARK);
    b.tube([.759,Y,0],[1.149,Y,0],.234,.234,bronze,METAL,8);
    for(let j of [-1,1])b.box(j*.355,4.101,-3.455,.081,.362,6.696,cedar,WOOD);
    b.box(0,3.946,-3.455,.764,.091,6.733,0x654129,WOOD);
    for(let k of [-6.543,-2.441]){
      b.box(0,3.845,k,1.216,.163,.246,cedar,WOOD);
      for(let j of [-1,1])b.box(.456*j,1.591,k,.151,4.448,.157,cedar,BARK);
      ctx.wall(X,Z+k,1.219,.251,4.137,-.844,0,'flume');
    }
  },76);
  const flow=ctx.local('running-water',X,4.081,Z-6.817,0,b=>{
    b.box(0,0,3.361,.644,.091,6.722,0x83c9cd,15);
    for(let i=0;i<7;i++)b.box(rand(-.187,.187),.049,rand(.29,6.44),.031,.008,.467,0xd4f4ed,15);
  },39,false);
  const wheel=ctx.local('waterwheel',X,Y,Z,PI/2,waterWheel);
  const glints=motes(ctx,'mill-spray',add=>{
    for(let i=0;i<154;i++)add([X+rand(-.442,.388),.108,Z+rand(-.799,.81)],[rand(0,1.172),rand(.767,3.566),rand(-1.224,.116)],0xd6ffff,rand(0,6),0,rand(.019,.08),.861,.927);
    for(let i=0;i<133;i++)add([X+rand(-.311,.311),4.177,Z-.127],[rand(-.117,.117),rand(-.1,.093),rand(1.06,1.63)],0x96e3fb,rand(0,1),0,.11,.689,.464);
  });
  let active=true,spin=.548,prev=0,amount=1;
  ctx.animation((t,dt,cp)=>{
    amount=approach(amount,active?1:0,3.16,dt);
    ctx.state.flow=.069+.931*amount;
    spin=approach(spin,.682*amount,1.34,dt);
    wheel.rotation.z+=dt*spin;
    flow.position.y=4.004+.077*amount;
    flow.scale.z=Math.max(.001,amount);
    glints.visible=amount>.247;
    if(amount>.37&&Math.hypot(cp.x-X,cp.z-Z)<20&&t-prev>.472){prev=t;ctx.app.ripple(X+.643,Z+.8,.628,t);}
  });
  ctx.target('wheel',()=>active?'关闭水闸':'打开水闸',X+.481,Y,Z,1.925,()=>{
    active=!active;ctx.audio.splash(.68,0);
    ctx.state.gate=active;
  },9.4);
  ctx.addLight(-34.48,-30.41,4,.7);
}
function lily(b,pink){
  const k=pick([0x70a832,0x568835,0x689f31,0x377238]);
  for(let i=0;i<11;i++){
    let a=i*TAU/12,u=a+TAU/12;
    const p=v=>[.229*S(v),.006+.011*S(3*v),.229*C(v)];
    b.face([[0,0,0],p(a),p(u)],col(k,rand(.85,1.065)),LEAF);
  }
  if(pink){
    b.post(0,.066,0,.018,.155,0x568a43,LEAF,5);
    for(let i=0;i<13;i++){
      let a=i*2.4,x=.104*S(a),z=.104*C(a),side=i<8?.994:.637;
      b.sway(.213,()=>b.face([[0,.106,0],[x*.62-.042*C(a),.158,z*.62+.042*S(a)],[x*side,i>7?.261:.214,z*side],[x*.62+.042*C(a),.158,z*.62-.042*S(a)]],i%3?0xef9cb5:0xffd6d8,CLOTH));
    }
    b.post(0,.171,0,.043,.094,0xffc239,LEAF,7);
  }
}
function lilies(ctx){
  const X=-32.203,Z=6.258;
  for(let j=0;j<95;j++){
    let a=j*2.391,r=rand(2.75,5.644),x=X+r*S(a),z=Z+.699*r*C(a);
    if(z>Z+1.782&&abs(x-X)<2.251||ground(x,z)>-.076)continue;
    ctx.place('lotus'+Number(j%3===1),b=>lily(b,j%3===1),x,rand(.004,.024),z,rand(.53,1.438),a,44,false);
  }
  for(let j=0;j<26;j++){
    const t=j*2.419,x=X+5.972*S(t),z=Z+4.564*C(t);
    if(abs(x-X)<1.371||abs(z-Z)<.814)continue;
    let y=ground(x,z);
    ctx.place('iris',b=>iris(b,0,0,0),x,max(.01,y),z,rand(.62,1.265),t,28);
    ctx.rock(x+.351,z,.638,-.17);
    ctx.wall(x,z,.466,.485,.589,-.648,0,'lotus-iris');
  }
  let lure=vec(X,.008,Z),last=-25;
  function feed(){
    last=ctx.state.time;ctx.app.ripple(lure.x,lure.z,.467,last);
    ctx.audio.drop(.813,ctx.pan(lure.x,lure.z));
  }
  ctx.local('koi-feed',X-1.218,.272,Z+4.738,0,b=>{
    b.box(-1.579,.642,.351,.087,1.387,.124,cedar,BARK);
    plaque(b,-1.579,1.227,.397,1.562,.379,'lotus',.172);
    b.box(-1.579,.811,.591,.713,.169,.337,0x906736,WOOD);
    for(let j=0;j<22;j++)b.oval(-1.58+rand(-.311,.316),.914,.591+rand(-.128,.128),.048,.047,.045,0xcf9755,WOOD,5,3);
  },61);
  ctx.wall(X-2.797,Z+5.288,.753,.479,1.62,-.1,0,'koi-feed');
  ctx.target('koi-feed','给睡莲池的鱼喂食',X-2.797,1.45,Z+5.37,.629,()=>{
    lure.set(X-.91,.01,Z+2.766);feed();
  },6.226);
  const shoal=[];
  for(let i=0;i<7;i++){
    const o=ctx.local('river-koi',X,-.159,Z,0,b=>koi(b,i%4,i*.92));
    o.scale.setScalar(rand(1.056,1.41));o.layers.disable(1);
    const p=ctx.target('pond-koi','喂锦鲤',X,-.12,Z,.364,()=>{
      lure.copy(o.position);lure.y=.002;feed();
    },6.4);
    shoal.push({o,p,a:TAU*i/7});
  }
  ctx.extraFeed=(point,act)=>{
    if(Math.hypot(point.x-X,(point.z-Z)*1.387)>5.14)return false;
    if(act){lure.copy(point);feed();}return true;
  };
  let prev=-1;
  ctx.animation((t,dt,c)=>{
    let interested=smooth((t-last)*.51)*smooth((8.73-(t-last))*.31);
    for(let {o,p,a} of shoal){
      let phase=t*.28+a;
      let ab=phase*.783+a;
      const x=mix(X+(3.74+.58*C(ab))*S(phase),lure.x+.514*S(a+t*.66),interested);
      const z=mix(Z+(2.44+.58*S(ab))*C(phase),lure.z+.53*C(a+t*.66),interested);
      const yaw=Math.atan2(x-o.position.x,z-o.position.z);
      o.rotation.y+=mod(yaw-o.rotation.y+PI,TAU)-PI;
      o.position.set(x,-.195+.13*interested+.043*S(1.82*t+a),z);
      p.center.copy(o.position);
    }
    if(interested>.6&&t-prev>.473){
      prev=t;ctx.app.ripple(lure.x+rand(-.52,.52),lure.z+rand(-.48,.48),.322,t);
    }
  });
}
export function river(ctx){
  mill(ctx);lilies(ctx);
}
