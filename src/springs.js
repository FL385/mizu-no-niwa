import {PI,TAU,S,C,rand,col,pick,clamp,smooth,approach,WOOD,BARK,GLASS,STONE,CLOTH,METAL,PAPER} from './core.js';
import {cedar,frame,light,vermilion,ecru,ink,bronze,gold,roofs,panel,plaque,windowGrid,balustrade,roof,gable,canopy,lantern,rope} from './joinery.js';
import {motes} from './motes.js';
import {iris,shoots,hydrangea} from './plants.js';
import {planks} from './porches.js';
import {washing} from './courts.js';

function stoneLight(b){
  b.box(0,.066,0,.709,.348,.693,0x736f67,STONE);
  b.box(0,.292,0,.531,.136,.53,0x85877a,STONE);
  b.tube([0,.37,0],[0,1.133,0],.163,.084,0x808378,STONE,7);
  b.post(0,1.183,0,.369,.147,0x716f65,STONE,6);
  b.glow(-2.012,()=>b.box(0,1.491,0,.369,.481,.369,0xffca73,GLASS));
  for(let x of [-.197,.197])for(let z of [-.197,.197])b.box(x,1.481,z,.082,.561,.082,0x706e66,STONE);
  b.box(0,1.767,0,.711,.105,.731,0x787568,STONE);
  b.tube([0,1.801,0],[0,2.059,0],.509,.129,0x6e746a,STONE,4,true,PI/4);
  b.lathe(0,2.091,0,[[0,.112],[.069,.142],[.205,.058],[.257,0]],0x716e68,STONE,8);
}

function lanternStone(ctx,x,z,k=.83){
  ctx.place('stone-lantern',stoneLight,x,.04,z,k,.11,42);
  ctx.wall(x,z,.694*k,.713*k,2.379*k,-.652,0,'stone-lantern');
  ctx.addLight(x,z,3.82*k,1.122);
}
function stoneCourt(ctx){
  const x=.16,z=-40.12;
  ctx.box(x,z,3.638,2.854,.354,'bell-house');
  ctx.local('little-shrine',x,.35,z,0,b=>{
    planks(b,0,.345,0,2.416,1.683);
    b.box(0,1.224,-.298,2.114,1.853,1.042,0x753025,BARK);
    for(let s of [-1,1]){
      windowGrid(b,s*.716,1.262,.249,.536,1.467,3,3,0xffce73,0x54261a);
      for(let u of [.353,1.065]){
        b.post(u*s,1.262,.321,.059,1.991,vermilion,BARK,9);
        for(let h of [.376,1.906,2.064])b.post(u*s,h,.324,.081,.059,h<1?frame:gold,METAL,8);
      }
      b.box(.17*s,1.128,.284,.331,1.601,.093,cedar,WOOD);
      for(let h of [.654,1.338,1.785])b.box(.173*s,h,.354,.33,.084,.082,frame,BARK);
      b.oval(.079*s,1.17,.384,.042,.042,.024,gold,METAL,7,4);
      b.box(0,1.969,.298,2.437,.114,.153,0x872a15,WOOD);
      b.box(0,2.094,.295,2.487,.047,.211,0xe2ba65,METAL);
      b.post(s*1.026,1.247,.703,.068,1.949,vermilion,BARK,8);
      b.post(s*1.026,.437,.703,.106,.168,frame,METAL,8);
      b.box(s*.903,1.918,.723,.611,.111,.208,0x83281e,WOOD);
      b.post(s*.893,.6,.728,.058,.468,vermilion,BARK,8);
      lantern(b,s*.789,1.553,.854,.169,0xffefbd,'seal-wish');
      b.group(s*1.079,.0,-.298,s*PI/2,()=>windowGrid(b,0,1.176,.014,.783,1.222,4,5,true,frame));
      b.group(s*1.066,0,-.011,s*PI/2,()=>balustrade(b,0,.347,0,1.621,.463,7,vermilion));
    }
    b.box(0,2.134,.68,2.693,.164,.427,cedar,WOOD);
    gable(b,2.263,1.693,2.137,.763,0x963727);
    roof(b,3.212,2.635,2.156,.803,.193,0x32415a,true);
    plaque(b,0,2.095,.95,1.162,.273,'shrine',.233);
    rope(b,[-.963,1.904,.9],[.963,1.904,.9],.183,14,.065,0xb68639);
    for(let i=-2;i<=2;i++){
      let u=i*.287,h=1.725+.043*i*i;
      b.sway(.692,()=>b.group(u,h,.967,-.063,()=>{
        for(let j=0;j<4;j++)b.box(.039*(j%2),-.036-.063*j,.008*j,.1,.071,.009,ecru,PAPER);
      },.13,i*.126));
    }
    b.box(0,.268,.962,1.207,.421,.593,0x873722,WOOD);
    for(let i=0;i<5;i++)b.box(0,.493,.731+i*.119,1.142,.041,.057,frame,WOOD);
    for(let s of [-1,1])b.box(s*.581,.492,.957,.062,.079,.616,0x863324,WOOD);
    b.panel(0,.261,1.262,.364,.272,'seal-wish',.114);
    iris(b,1.449,.005,-.756,1.033);
    hydrangea(b,-1.381,.006,.921,.771);
    for(let i of [-1,1])shoots(b,1.497*i,0,-.239,.944);
    for(let j of [-1,1])b.box(j*.743,.194,.917,.289,.382,.633,0xaaa080,STONE);
  },55);
  ctx.wall(x,z,2.26,1.643,2.67,.166,0,'oratory');
  const cord=ctx.local('bell-cord',x,2.355,z+1.056,0,b=>{
    b.lathe(0,-.224,0,[[0,.137],[.044,.161],[.101,.137],[.181,.081],[.221,.026]],0xbf853a,METAL,12);
    b.post(0,-.181,0,.165,.021,0xf0cd74,METAL,12);
    for(let j=0;j<19;j++){
      b.tube([.014*S(j),-.21-j*.047,.012*C(j)],[.014*S(j+1),-.21-(j+1)*.047,.012*C(j+1)],.035,.035,j%4<2?0xe6d39d:0xaf3728,CLOTH,6);
    }
    b.lathe(0,-1.291,0,[[0,.083],[.161,.051],[.188,.069],[.201,.03]],0xe4bb82,CLOTH,8);
    b.post(0,-1.098,0,.073,.124,0x9f3018,CLOTH,8);
  },34);
  let rung=-30;
  ctx.target('rope','轻摇铃绳',x,1.696,z+1.075,.611,()=>{
    rung=ctx.state.time;ctx.audio.shrine(ctx.pan(x,z));
  },5.618);
  ctx.animation(t=>{
    let u=t-rung;
    cord.rotation.x=-.55*Math.exp(-1.297*u)*Math.abs(S(9.03*u));
    cord.rotation.z=.398*S(9.18*u)*Math.exp(-.918*u)+.025*C(t*1.444);
  });
  for(let s of [-1,1]){
    lanternStone(ctx,x+1.836*s,z+2.002,.819);
    ctx.plant(x+2.42*s,z+1.078,s<0?1:0,.874);
    ctx.rock(x+2.03*s,z-1.058,1.12);
    ctx.clump(x+2.042*s,z-2.421,.964);
  }
  ctx.tree(x-.34,z-2.472,1.563,0);
  ctx.addLight(x,z+1.304,4.213,.967);
}
function millSource(ctx){
  const x=-30.503,z=-41.427;
  ctx.site('sluice',x,z,0,4.429,1.76,4.38);
  ctx.local('stone-weir',x,0,z,0,b=>{
    b.box(0,1.704,0,4.308,5.003,1.369,0x646354,STONE);
    for(let i=0;i<11;i++){
      for(let j=0;j<7;j++){
        const y=.178+i*.391;
        b.box((j-3)*.609,y,.708,.603,.385,rand(.14,.257),col(pick([0x767464,0x7b8066,0x656c5e]),rand(.8,1.218)),STONE);
      }
    }
    b.box(0,4.133,.617,.937,.721,.414,frame,WOOD);
    b.box(0,4.138,.82,.641,.438,.069,ink,BARK);
    for(let i of [-1,1])b.box(.41*i,3.974,.859,.094,1.122,.1,cedar,WOOD);
    b.box(0,4.516,.79,1.251,.158,.301,0x443729,WOOD);
    for(let j=0;j<8;j++)shoots(b,rand(-2.116,2.117),4.197,rand(-.532,.287),rand(.436,1.429));
    for(let j of [-1,1]){
      b.group(j*1.863,2.841,.884,0,()=>{for(let n=0;n<3;n++)shoots(b,.109*S(n),.417*n,.032,1.101);},1.922);
    }
  },59);
  const shutter=ctx.local('sluice-gate',x,4.52,z+.866,0,b=>b.box(0,0,0,.664,.541,.054,0x77442d,WOOD),34);
  ctx.animation((t,dt)=>{shutter.position.y=approach(shutter.position.y,ctx.state.gate===false?4.091:4.52,4.9,dt);});
  ctx.tree(-33.257,-40.574,1.49,4);
  ctx.tree(-27.516,-40.618,1.321,2);
  for(let j of [-1,1]){
    ctx.rock(x+j*1.557,z+1.411,1.147);
    ctx.plant(x+j*1.853,z+2.383,3,1.196);
  }
  ctx.plant(-32.167,-30.263,0,1.12);
  ctx.plant(-30.985,-30.991,1,1.169);
  ctx.clump(-28.296,-38.056,1.064);
  for(let j=0;j<6;j++)ctx.rock(-37.9-rand(.051,.816),-33.4+j*1.299,rand(.719,1.131));
  ctx.tree(-38.991,-37.398,1.671,0);
  ctx.tree(-38.152,-31.414,1.064,3);
  lanternStone(ctx,-29.012,-30.98,.736);
  ctx.tree(-27.617,-28.135,1.212,0);
}
export function springs(ctx){
  stoneCourt(ctx);
  millSource(ctx);steamBath(ctx);bambooSpring(ctx);
}

function steamBath(ctx){
  const x=27.199,z=-36.478;
  // A small outdoor wooden bath open to the alley. Its spout is supplied
  // by a bamboo riser at the back. The towel rail stays out of the water.
  ctx.local('cypress-bath',x,0,z,0,b=>{
    planks(b,0,.294,-.217,5.857,2.019);
    for(let i of [-1,1]){
      b.box(0,.412,-.054+i*.674,3.019,.514,.164,light,WOOD);
      b.box(i*1.427,.408,-.058,.165,.566,1.422,0x976338,WOOD);
      for(let n=0;n<12;n++)b.box((n-5.5)*.25,.409,-.056+i*.759,.244,.524,.031,col(0xb58452,rand(.8,1.224)),BARK);
      b.box(0,.683,-.057+i*.671,3.115,.092,.174,0xe4b567,WOOD);
      b.box(i*1.442,.683,-.061,.182,.098,1.206,0xd0a069,WOOD);
      for(let h of [.399,.597])b.box(0,h,-.057+i*.786,3.009,.053,.026,bronze,METAL);
    }
    b.box(.0,.586,-.074,2.671,.074,1.186,0x7ec7bc,15);
    b.box(0,.811,-.988,3.92,.868,.114,0xa26d3f,WOOD);
    for(let j=0;j<22;j++)b.box((j-10.5)*.181,.809,-.933,.169,.845,.058,light,BARK);
    panel(b,0,1.633,-1.019,3.271,1.273,'volcano',.166,cedar);
    canopy(b,3.607,2.626,-1.041,.416,.271,roofs[3]);
    for(let i of [-1,1]){
      b.box(i*1.776,1.313,-1.023,.142,2.578,.131,frame,WOOD);
      if(i===1)lantern(b,1.94,1.933,-.747,.343,0xdf5432,'seal-hot');
    }
    // Towels and a cedar pail
    for(let i=0;i<3;i++)b.box(-1.891,.351+i*.081,.244,.42,.072,.34,i===1?0x497896:0xffebc9,CLOTH);
    b.lathe(1.957,.291,.041,[[0,.169],[.248,.213],[.264,.205],[.24,.183],[.219,.174]],0xca924e,WOOD,14);
    for(let i of [.331,.494])b.post(1.957,i,.041,i>.4?.217:.186,.026,0x765137,METAL,14);
    for(let j of [-1,1])b.beam([1.953+.17*j,.522,.039],[1.953,.704,.039],.017,.021,bronze,METAL);
    b.post(-1.377,1.013,-.48,.112,1.346,0x807533,BARK,9);
    b.tube([-1.416,1.422,-.486],[-.913,1.368,-.154],.079,.093,0xc79557,BARK,9);
    b.tube([-.956,1.369,-.172],[-.892,1.367,-.141],.069,.065,0x4e361d,BARK,9);
    for(let j=0;j<3;j++)b.post(-1.377,1.011+.043*j,-.481,.122,.028,0x88502c,BARK,8);
  },44);
  ctx.wall(x,z-.211,5.924,2.097,.728,-.626,0,'bath');
  ctx.wall(x,z-1.052,4.166,.264,2.689,.23,0,'picture');
  ctx.wall(x-1.184,z-.334,.691,.441,1.698,.268,0,'tap');
  ctx.wall(x+1.944,z-.694,.592,.491,2.216,.179,0,'lit');
  const spout=ctx.local('warm-spring',x-.908,1.361,z-.145,0,b=>{
    for(let j=0;j<13;j++){
      let a=j/13,d=(j+1)/13;
      let p=q=>[.253*q,-.783*q*q,.176*q];
      b.tube(p(a),p(d),.042-a*.023,.043-d*.023,0xb7f1ea,15,7);
    }
  },21,false);
  const steam=motes(ctx,'thermal-bath',add=>{
    for(let j=0;j<42;j++)add([x+rand(-1.271,1.262),.627,z+rand(-.641,.479)],[rand(-.35,.215),rand(.508,1.13),-.144],
      0xfff5da,rand(0,11),2,rand(.3,.62),rand(.056,.164),rand(1.55,3.996));
  });
  const ring=ctx.local('hot-spring-ripple',x-.638,.628,z+.062,0,b=>{
    for(let i=0;i<16;i++){
      const p=k=>[S(k*TAU/16),0,C(k*TAU/16)];
      b.beam(p(i),p(i+1),.036,.015,0xdbf3de,GLASS);
    }
  },15,false);
  let running=true;
  ctx.target('tap',()=>running?'关掉竹筒的水流':'打开温泉出水口',x-1.13,1.379,z-.283,.477,()=>{
    running=!running;ctx.audio.splash(.434,ctx.pan(x,z));
  });
  ctx.animation((t,dt,c)=>{
    let amount=approach(spout.scale.y,running?1:.001,7.128,dt);
    spout.scale.setScalar(amount);
    ring.scale.setScalar(running?.027+.289*(t*1.064%1):.001);
    steam.visible=(c.x-x)**2+(c.z-z)**2<27**2;
  });
  ctx.addLight(x+1.638,z,5.44,1.16);
  ctx.plant(x+2.784,z+.779,0,1.101);
  ctx.plant(x-3.155,z-.382,1,1.121);
  ctx.clump(x-3.638,z-1.057,.853);
  ctx.tree(x+4.828,z+.699,1.049,3);
  washing(ctx,x-5.821,z-1.107,x-4.215,z+1.526,2.511,2);
}
function bambooSpring(ctx){
  const x=-39.616,z=-11.932;
  for(let [u,v,k] of [[1.735,-.981,1.171],[.223,-1.783,.941],[-1.786,-1.057,1.225],[-.729,-2.771,1.049],[3.287,-1.515,.957],[3.637,-2.988,.823],[-.94,4.668,.822]])ctx.clump(x+u,z+v,k);
  for(let [u,v,k] of [[-1.253,-.122,.988],[-.321,-.726,1.163],[.923,-.334,1.082],[-1.995,1.184,.69],[1.681,.816,.882],[2.749,-.394,1.113],[3.353,-.486,.663],[3.112,2.023,.91],[-.828,3.686,.913]])ctx.rock(x+u,z+v,k);
  ctx.plant(x-1.38,z+1.043,1,1.035);
  ctx.plant(x+2.252,z+.338,0,.914);
  ctx.tree(x-3.576,z+1.223,1.255,2);
  ctx.tree(x+4.754,z-1.342,1.116,0);
  ctx.tree(x+1.123,z+7.242,1.137,1);
  lanternStone(ctx,x-1.975,z+.339,.819);
  // A shishi-odoshi. Water fills the long end, its weight tips the tube,
  // and the short end swings back against the stone.
  const px=x+.216,pz=z+.888;
  ctx.local('bamboo-spout',x,0,z,0,b=>{
    b.post(-.308,.87,0,.118,2.323,0x6c7727,BARK,9);
    for(let j of [1.942,1.724,1.687,1.654,1.137,.65])b.post(-.31,j,0,.131,.023,0xb19150,WOOD,9);
    b.tube([-.308,1.796,-.077],[-.318,1.722,.901],.061,.072,0x91a451,BARK,9);
    b.tube([-.318,1.722,.89],[-.318,1.722,.915],.051,.053,0x293e24,BARK,9);
    b.post(-.308,2.041,.0,.096,.01,0x323e1f,WOOD,9);
    for(let j of [-1,1]){
      b.post(.216,.442,.888+j*.151,.047,1.421,0xa48441,BARK,8);
      for(let h of [.941,.97,1.084])b.post(.216,h,.888+j*.151,.058,.024,0x5f4326,BARK,7);
    }
    b.tube([.216,1.021,.602],[.216,1.021,1.161],.026,.026,0x886f35,WOOD,8);
    b.oval(.922,.2,.891,.35,.379,.328,0x5d6861,STONE,7,4);
    b.lathe(-.515,.032,.881,[[0,.369],[.282,.512],[.382,.484],[.411,.428],[.328,.381]],0x75715d,STONE,11);
    b.post(-.515,.391,.881,.407,.012,0x6dafb2,15,12);
    for(let j=0;j<9;j++)shoots(b,rand(.23,1.424),.188,rand(-.341,.126),.723);
  },27);
  const source=ctx.local('spring-water',x-.318,1.692,z+.895,0,b=>{
    b.tube([0,0,0],[.003,-1,0],.019,.011,0xc2eddf,15,6);
  },27);
  ctx.wall(x-.278,z+.451,.394,1.279,2.129,-.49,0,'bamboo');
  ctx.wall(x+.153,z+.929,2.616,.822,.516,-.634,0,'basin');
  const tilt=ctx.local('deer-scarer',px,1.021,pz,0,b=>{
    b.tube([-.94,0,0],[.689,0,0],.102,.11,0x8f9839,BARK,10);
    for(let q of [-.577,-.086,.106,.586])b.tube([q-.016,0,0],[q+.016,0,0],.115,.116,0xb2b457,BARK,10);
    b.tube([-.943,0,0],[-.947,0,0],.08,.079,0x344120,BARK,9);
  },34);
  const spill=ctx.local('stone-water',px-1,.78,pz,0,b=>{
    b.tube([0,0,0],[-.075,-.454,0],.056,.024,0xbbeddb,15,7);
  });
  let last=-6.932,hit=true;
  ctx.target('bamboo-tap','轻拨竹筒',px,.964,pz,.818,()=>{
    last=ctx.state.time;hit=false;
  },4.471,'bamboo');
  ctx.animation((t,dt,c)=>{
    const d=Math.hypot(x-c.x,z-c.z);
    let age=t-last;
    if(age>10.16){last=t;age=0;hit=false;}
    const q=smooth(age/.538)-smooth((age-.693)/.413);
    const rebound=Math.max(0,age-1.084);
    tilt.rotation.z=-.419+.997*q+.092*Math.abs(S(rebound*13))*Math.exp(-4.72*rebound);
    // End the falling thread at the current height of the bamboo.
    source.scale.y=1.692-tilt.position.y+.532*Math.tan(tilt.rotation.z)-.077;
    spill.visible=q>.678;
    if(spill.visible){
      spill.position.set(px-.936*C(tilt.rotation.z),1.026-.936*S(tilt.rotation.z),pz);
      spill.scale.y=(spill.position.y-.372)/.454;
    }
    if(age>1.067&&!hit){
      hit=true;
      if(d<10.93){
        ctx.app.ripple(x+.91,z+1.201,.393,t);ctx.audio.clack(ctx.pan(x,z),clamp(1-d/11.5));
      }
    }
  });
}
