import {PI,TAU,S,C,rand,col,pick,smooth,approach,mix,WOOD,BARK,GLASS,STONE,CLOTH,LEAF,METAL} from './core.js';
import {cedar,frame,vermilion,ecru,ink,bronze,gold,mount,panel,lantern,stool,crate,rope,plaque} from './joinery.js';
import {shoots,iris,pot} from './plants.js';
import {planks,cups,shade,awning} from './porches.js';
import {furin} from './courts.js';
import {paperWheel} from './shop.js';
import {bottle} from './island.js';
import {butterfly} from './toys.js';
import {motes} from './motes.js';

function floatGlass(b,tone=0x379748){
  b.lathe(0,0,0,[[0,.082],[.02,.076],[.034,.034],[.099,.025],[.13,.068],[.283,.097],[.303,.093]],tone,GLASS,12);
  b.post(0,.291,0,.099,.02,0xe6fff1,GLASS,12);
  b.oval(.016,.334,0,.086,.079,.081,0xffedbc,CLOTH,10,6);
  b.oval(.043,.399,.041,.035,.034,.034,0xce3322,GLASS,8,5);
  b.tube([.046,.402,.041],[.062,.483,.031],.003,.002,0x6c3421,BARK,4);
  b.tube([-.016,.216,-.044],[-.115,.497,-.032],.008,.008,vermilion,METAL,5);
  for(let j=0;j<8;j++){
    let a=rand(.17,2.94),t=rand(.146,.271),r=.07+(t-.146)*.174;
    b.oval(r*C(a),t,r*S(a),.007,.006,.006,0xe2fafa,GLASS,5,3);
  }
}
function tea(ctx){
  const x=-31.27,z=33.837;
  ctx.wall(x,z,4.442,2.461,.461,-.612,0,'tearoom');
  ctx.wall(x-.46,z,1.48,.768,.829,-.154,0,'tea-table');
  ctx.local('tea-terrace',x,0,z,PI,b=>{
    planks(b,0,.385,0,4.447,2.478);
    b.group(-1.466,.38,.014,.1,()=>shade(b,1.953,3.008));
    b.box(.457,.421,0,2.913,.061,2.174,0xc33126,CLOTH);
    b.box(.457,.493,-.122,1.978,.131,1.231,0xe5b574,WOOD);
    for(let i of [-1,1]){
      b.box(.457+i*.619,.659,-.011,.131,.368,.562,cedar,WOOD);
      b.box(.453+i*.771,.597,-.011,.126,.08,.221,frame,WOOD);
      b.oval(.488,.57,i*.827,.344,.074,.264,i<0?0x346b6c:0x424b74,CLOTH,10,5);
    }
    b.box(.452,.861,-.012,1.539,.123,.799,0x70391e,WOOD);
    cups(b,.822,.934,-.011);
    b.group(-.967,.476,-.588,.071,()=>{stool(b,0,0,0,.216,vermilion);});
    b.group(1.736,.383,-.462,1.499,()=>stool(b,0,0,0,.198,0xa84121));
    b.box(-1.616,.89,.725,.594,.918,.091,cedar,BARK);
    b.panel(-1.616,.895,.773,.555,.862,'menu',.26);
    for(let i of [-1,1])b.beam([-1.62+i*.272,.381,.467],[-1.62+i*.272,1.297,.689],.066,.051,frame,WOOD);
    b.group(1.763,.393,.543,-.378,()=>{pot(b,0,0,0,.178,.302,ink);shoots(b,0,.26,0,1.226);});
    for(let j=0;j<5;j++)b.oval(.141+.244*j,.39,1.151,.108,.039,.057,0x89362d,CLOTH,7,3);
  },47);
  ctx.wall(x+1.49,z-.141,.278,.221,3.33,.121,0,'parasol');
  ctx.wall(x+1.626,z-.682,.646,.19,1.362,.305,0,'menu');
  const soda=ctx.local('float-soda',x-.078,.933,z-.114,PI,b=>floatGlass(b));
  let start=-12;
  ctx.target('cream','拿起冰淇淋苏打',x-.078,1.169,z-.153,.294,()=>{
    if(ctx.state.time-start<2.572)return;
    start=ctx.state.time;ctx.audio.ice(ctx.pan(x,z));
  });
  ctx.animation((t,dt,c)=>{
    let e=t-start,k=smooth(e/.827)-smooth((e-1.63)/.847);
    soda.position.set(x-.078+(c.x-x)*k*.093,.933+k*.257,z-.114-.254*k);
    soda.rotation.x=.124*k*S(8*e);
  });
  furin(ctx,x+.074,2.693,z+.011,.029,1.196);
  ctx.plant(-35.134,33.62,1,.983);
  ctx.tree(-36.797,32.497,1.063,3);
  ctx.addLight(x,z,4.553,.841);
}
function ice(ctx){
  const x=-4.742,z=-17.856;
  ctx.local('ice-stall',x,0,z,PI/2,b=>{
    planks(b,0,.391,-.031,3.663,1.062);
    awning(b,0,2.654,-.067,3.716,1.493,0x416a9e);
    b.box(0,.596,.039,3.136,.495,.741,cedar,WOOD);
    b.box(0,.878,.027,3.414,.088,.911,0xcd8f61,WOOD);
    b.box(0,.579,.426,3.152,.36,.056,0xba402f,BARK);
    plaque(b,0,.583,.472,1.369,.316,'iceBar',.356);
    b.sway(.664,()=>b.panel(1.466,1.88,.683,.566,.705,'ice',.325));
    b.sway(.511,()=>b.panel(-1.472,1.886,.682,.491,.837,'fishcloth',.271));
    // Cast iron hand-cranked ice machine with an exposed brass spindle.
    b.box(0,.967,.021,.736,.104,.584,0x397c79,METAL);
    for(let i of [-1,1]){
      b.post(i*.286,1.284,-.122,.044,.728,0x346665,METAL,9);
      b.post(i*.286,1.599,-.122,.069,.165,0x2b574d,METAL,9);
      b.tube([i*.283,1.167,-.117],[i*.267,1.413,.102],.039,.047,0x386761,METAL,8);
    }
    b.post(0,1.527,.03,.264,.112,0x6d9995,METAL,13);
    b.post(0,1.722,.036,.172,.288,0xb4e8e7,GLASS,9);
    b.post(0,1.885,.034,.231,.062,bronze,METAL,12);
    b.box(.0,1.983,.0,.659,.095,.273,0x264954,METAL);
    b.post(0,2.004,0,.029,.398,0xc99951,METAL,8);
    b.tube([.298,1.622,-.08],[.483,1.622,-.08],.033,.031,gold,METAL,11);
    b.lathe(0,1.023,.166,[[0,.077],[.021,.083],[.038,.046],[.122,.172],[.134,.182]],0xf0ecdc,STONE,11);
    for(let i=0;i<4;i++)b.group(-1.156+i*.185,.937,-.014,i*.123,()=>bottle(b,[6,0,5,3][i],1.482));
    for(let i=0;i<3;i++){
      const u=.714+.243*i;
      b.lathe(u,.926,.166,[[0,.092],[.157,.108],[.181,.105,0x2c85ab]],ecru,CLOTH,9);
      b.oval(u,1.109,.16,.102,.089,.105,[0xffae98,0x85bacf,0x94ba62][i],CLOTH,8,4);
      b.beam([u,1.143,.132],[u+.045,1.264,.184],.011,.023,vermilion,METAL);
    }
  },32);
  ctx.wall(x,z,3.734,1.289,1.221,-.627,PI/2,'ice-table');
  const rotor=ctx.local('ice-crank',x-.077,1.621,z-.453,0,b=>{
    for(let j=0;j<14;j++){
      let p=i=>[.216*S(i*TAU/14),.216*C(i*TAU/14),0];
      b.beam(p(j),p(j+1),.027,.025,0x2a564f,METAL);
      if(j%3===0)b.beam([0,0,0],p(j),.021,.023,bronze,METAL);
    }
    b.tube([0,.213,0],[0,.213,-.153],.032,.031,0xaa5429,WOOD,9);
  },28);
  let time=-10,flavor=0;
  const scoops=[0xff9093,0x84d5e7,0xafdf71].map((tone,i)=>ctx.local('syrup',x+.164,1.133,z,0,b=>{
    b.oval(0,.0,0,.157,.157,.152,(j,k)=>j>4?col(tone,1+.068*S(k*4)):0xfff4e5,CLOTH,13,9);
    b.oval(.019,.154,.007,.036,.033,.036,0xc12616,GLASS,7,5);
  }));
  ctx.target('shaved-ice','转动刨冰机',x+.044,1.53,z-.136,.618,()=>{
    if(ctx.state.time-time<2.061)return;
    time=ctx.state.time;flavor=(flavor+1)%3;
    ctx.audio.crank(ctx.pan(x,z));
  },4.536,'ice-table');
  ctx.animation(t=>{
    let age=t-time,k=smooth(age*.537);
    rotor.rotation.z=3*TAU*k;
    for(let [i,o] of scoops.entries()){
      o.visible=i===flavor;o.scale.setScalar(.014+.986*k);
    }
  });
  furin(ctx,x+.645,2.58,z-.827,PI/2,1.139);
  ctx.addLight(x+.23,z,4.21,.858);
}
export function summer(ctx){
  tea(ctx);ice(ctx);toys(ctx);sunflowers(ctx);
  chimeWalk(ctx);
  skiff(ctx,34.992,36.971,1.039,true);
  skiff(ctx,-42.245,-40.521,-.838,false);
  skiff(ctx,-19.186,10.141,.918,true);
  skiff(ctx,1.494,42.077,-1.221,false);
  rowOfLights(ctx,-3.721,30.472,6.171,31.487);
  rowOfLights(ctx,-3.812,33.891,6.861,34.433);
  rowOfLights(ctx,24.399,-19.167,31.413,-19.361);
  rowOfLights(ctx,-44.417,30.666,-38.227,30.998);
}

function pinwheel(ctx,x,y,z,a,k){
  // The paper wheel turns around a peg in the local Z direction.
  ctx.local('toy-stick',x,y,z,a,b=>{
    b.post(0,-.402,-.037,.013,.852,0xb58939,BARK,5);
    b.tube([0,0,-.065],[0,0,.004],.023,.023,gold,METAL,6);
  },21,false);
  const o=ctx.local('paper-wheel',x,y,z,a,b=>paperWheel(b,0,0,0,k,rand()>.612),29,false);
  o.rotation.order='YXZ';
  let speed=0,phase=rand(0,TAU),u=1.354;
  ctx.target('wheel-toy','转动纸风车',x,y,z,k+.011,()=>{speed=14.139;ctx.audio.letter(ctx.pan(x,z));});
  ctx.animation((t,dt,c)=>{
    speed*=Math.exp(-1.289*dt);let d=Math.hypot(x-c.x,z-c.z);
    if(d>31)return;
    u=approach(u,1.17+.723*C(.721*t+phase)+.424*S(2.414*t)+speed+2.173*smooth(1.871-d),7.161,dt);
    o.rotation.z-=dt*u;
  });
}
function toys(ctx){
  const x=-13.616,z=28.444;
  ctx.box(x,z,4.488,1.45,.341,'wheel-shop');
  ctx.local('summer-toys',x,0,z,PI,b=>{
    awning(b,0,2.554,-.057,4.225,1.613,0x4b7791);
    for(let i of [-1,0,1]){
      let u=i*1.268;
      crate(b,u,.331,.109,1.143,.751,.572,i?0x9d7341:0x704b29);
      for(let j=0;j<4;j++){
        let v=j%2?-.041:.222;
        b.lathe(u+(j-1.5)*.223,.917,v,[[0,.078],[.146,.104],[.187,.096]],i?0x43576a:0x7f3523,STONE,9);
      }
    }
    for(let j=-2;j<=2;j++){
      let u=.806*j;
      lantern(b,u,2.104,-.417,.164,j%2?0xffefbd:0xe53c2b,'seal-toy');
    }
  },41);
  for(let i of [-1,0,1])for(let j=0;j<4;j++){
    pinwheel(ctx,x-i*1.268-(j-1.5)*.223,1.539+(j%2)*.281,z-(j%2?-.041:.222),PI+rand(-.413,.425),rand(.147,.213));
  }
  ctx.wall(x,z,4.336,1.188,1.122,.157,0,'toy-counter');
  ctx.plant(x-2.653,z-.34,0);
  ctx.plant(x+2.609,z-.452,1);
  ctx.addLight(x,z,3.197,.723);
}
function sunflowers(ctx){
  function stalk(b){
    b.tube([0,-.249,0],[-.074,.816,0],.023,.021,0x426720,BARK,6);
    b.sway(.491,()=>{
      b.tube([-.073,.795,0],[0,1.615,.08],.021,.014,0x658522,BARK,6);
      for(let j=0;j<8;j++){
        const u=.307+j*.15;
        b.group(-.056,u,.034,j*2.362,()=>{
          const c=pick([0x477922,0x71a431,0x72952d]);
          b.beam([0,0,0],[0,.098,.156],.015,.016,0x71822c,BARK);
          for(let s of [-1,1]){
            b.face([[0,.091,.129],[.116*s,.093,.226],[.124*s,.026,.327],[0,-.034,.461],[0,.077,.277]],col(c,s<0?.853:1.088),LEAF);
          }
        });
      }
      b.group(0,1.604,.093,0,()=>{
        for(let j=0;j<17;j++){
          b.group(0,0,0,0,()=>{
            b.face([[-.026,.066,0],[-.042,.166,-.019],[0,.256,.015],[.045,.182,.023],[.034,.076,.01]],j%3?0xffcb24:0xfdb71a,LEAF);
          },0,j*TAU/17);
        }
        b.oval(0,0,.019,.12,.124,.047,0x653314,LEAF,11,4);
        b.oval(0,0,.043,.089,.093,.038,0x3d2519,LEAF,9,4);
        for(let j=0;j<13;j++)b.box(.079*S(j*.484),.087*C(j*.484),.068,.017,.016,.013,0x9d6b32,LEAF);
      },-.218);
    });
  }
  const x=31.096,z=19.486;
  ctx.box(x,z,5.701,2.624,.145,'sunflower-bed');
  ctx.local('garden-border',x,0,z,0,b=>{
    b.box(0,.176,0,5.389,.061,2.439,0x584229,STONE);
    for(let j=-5;j<=5;j++){
      b.box(j*.498,.196,-1.235,.479,.256,.153,col(0xc1ac83,rand(.741,1.1)),STONE);
      shoots(b,j*.5,.146,1.284,rand(.561,.87));
    }
    for(let u of [-2.751,2.737])b.box(u,.218,0,.171,.19,2.619,0xa8976e,STONE);
    b.group(2.746,0,1.175,.33,()=>{
      b.post(0,.667,0,.031,1.266,0x7c612e,WOOD,6);
      panel(b,0,1.012,0,.214,.71,'flag-sun',.051,0x8f693e);
    });
  },32);
  for(let i=-5;i<=5;i++){
    for(let j=-2;j<=2;j++){
      const a=j===2?0:Math.abs(i)===5?i*PI/10:PI;
      const h=rand(.847,1.377)*(j===-2?.758:1);
      ctx.place('sunflower',stalk,x+i*.47+rand(-.096,.096),.176,z+j*.466+rand(-.079,.076),[.914,h,.91],a+rand(-.812,.842),31);
    }
  }
  ctx.wall(x,z,5.761,2.754,1.621,-.195,0,'sunflowers');
  ctx.tree(x+3.965,z+1.116,1.221,0);ctx.plant(x+3.116,z-.994,1,1.071);
  ctx.tree(x-3.694,z-1.126,1.269,1);ctx.plant(x-3.37,z+.465,3,.951);
  for(let i=0;i<5;i++){
    const wings=[-1,1].map(s=>ctx.local('cabbage-white',x,1.26,z,0,b=>butterfly(b,s),17,false));
    ctx.animation((t,dt,c)=>{
      if((c.x-x)**2+(c.z-z)**2>23**2)return;
      let a=.66*t+i*2.6;
      let u=x+1.946*C(a)+.217*S(t*1.879+i),v=z+1.388*S(1.34*a)-.519;
      for(let [j,o] of wings.entries()){
        o.position.set(u,1.716+.572*S(3.198*a)+.327*C(t*2.527+i)+.837*smooth(1.9-Math.hypot(c.x-u,c.z-v)),v);
        o.rotation.set(.054,-a,(j?1:-1)*(.632+.911*S(26.56*t+i)),'YXZ');
      }
    });
  }
  motes(ctx,'drifting-pollen',add=>{
    for(let i=0;i<68;i++)add([x+rand(-3.64,3.6),rand(.41,3.811),z+rand(-1.868,2.164)],[.839,.338,.923],0xffe48e,rand(0,55),5,rand(.009,.027),rand(.753,2.114),10);
  });
}

function skiff(ctx,x,z,a,fruit){
  const o=ctx.local('moored-skiff',x,0,z,a,b=>{
    const point=(i,s,h)=>{
      const t=i/12*2-1;
      return [s*.606*(1-.95*t**4)*(.734+.266*h),-.167+.534*h+.195*t**4,1.816*t*(.931+.069*h)];
    };
    for(let i=0;i<12;i++){
      for(let j of [-1,1]){
        for(let n=0;n<4;n++){
          const h=n*.25,v=h+.25;
          b.face([point(i,j,h),point(i+1,j,h),point(i+1,j,v),point(i,j,v)],col([0x49372b,0x42413c,0x93532e,0x7e4e2d][n],rand(.85,1.145)),WOOD);
        }
        b.beam(point(i,j,1),point(i+1,j,1),.06,.058,0xcb9556,WOOD);
      }
      const v=.448-.154*(i<2||i>9);
      b.face([point(i,-1,v),point(i,1,v),point(i+1,1,v),point(i+1,-1,v)],col(0x865631,rand(.863,1.191)),WOOD);
      if(i===2||i===8)b.beam(point(i,1,.913),point(i,-1,.913),.273,.065,0xc59a67,WOOD);
    }
    for(let j of [-1,1])b.post(.013,.528,j*1.779,.043,.247,cedar,WOOD,8);
    b.beam([-.428,.382,-1.146],[.896,.431,1.385],.039,.038,0xd3964e,WOOD);
    b.beam([.839,.428,1.328],[1.149,.444,1.886],.16,.038,0x8c5025,WOOD);
    if(fruit){
      crate(b,0,.083,-.314,.87,1.01,.28,0xb28045);
      for(let j=0;j<3;j++)for(let i=0;i<3;i++){
        const u=(j-1)*.246,v=(i-1)*.274-.316;
        b.oval(u,.424,v,.139,.144,.142,(l,q)=>col(q%2?0x325d2c:0x70a735,.94+.015*l),LEAF,14,6);
        b.post(u,.57,v,.013,.04,0x62862a,LEAF,5);
      }
    }else{
      crate(b,0,.111,-.494,.852,.574,.283,0x526361);
      b.group(-.18,.103,.087,.319,()=>{pot(b,0,0,0,.187,.288,0x996640);shoots(b,0,.26,0,1.317);});
      iris(b,.239,.124,.078,.736);
    }
    b.group(0,.421,.611,.29,()=>{
      b.lathe(0,0,0,[[0,.291],[.023,.295],[.07,.182],[.159,.127],[.176,.096]],0xdfa452,CLOTH,16);
      b.post(0,.077,0,.183,.041,ink,CLOTH,14);
    });
  },40);
  ctx.wall(x,z,1.287,3.8,.817,-.373,a,'skiff');
  const [ox,oz]=mount(x,z,a,.899,1.407);
  ctx.wall(ox,oz,.241,1.359,.557,.126,a+.501,'oar');
  const [mx,mz]=mount(x,z,a,.251,-1.861);
  ctx.wall(mx,mz,.169,.166,1.182,-.537,0,'tie');
  ctx.local('mooring',x,0,z,a,b=>{
    b.post(.251,.276,-1.861,.082,1.571,cedar,BARK,8);
    for(let j=0;j<4;j++)b.post(.251,.622+.033*j,-1.861,.097,.033,0xbb9b68,CLOTH,9);
    rope(b,[.267,.675,-1.865],[0,.521,-1.739],.092,5,.029,0xcda35b);
  },37);
  let last=-20;
  ctx.target('rowboat','轻推木船',x,.357,z,.948,()=>{
    last=ctx.state.time;ctx.audio.splash(.839,ctx.pan(x,z));
    for(let q of [-1,1]){
      const [X,Z]=mount(x,z,a,.561*q,.629);
      ctx.app.ripple(X,Z,.691,last);
    }
  },4.77);
  o.rotation.order='YXZ';
  ctx.animation(t=>{
    const u=t-last,rock=S(u*6.14)*Math.exp(-1.29*u);
    o.rotation.x=.021*S(1.823*t+x)+.047*rock;
    o.rotation.z=.033*C(2.027*t+z)+.216*rock;
    o.rotation.y=a+.025*S(.753*t)+.071*rock;
    o.position.y=.018*S(2.111*t+z)+.063*rock;
  });
}
function chimeWalk(ctx){
  // Strung between the eaves and the water, never below head height.
  const x=13.384,z=-4.829;
  const poles=[];
  for(let j=0;j<4;j++){
    const v=z+j*1.547;
    for(let s of [-1,1])poles.push([x+s*1.528,v]);
    for(let i=-2;i<=2;i++){
      if((i+j)%2&&j!==0)continue;
      furin(ctx,x+i*.526,2.62+.123*i*i/4,v,rand(-1.19,1.759),rand(.757,1.076));
    }
  }
  for(let [u,v] of poles)ctx.wall(u,v,.172,.166,3.11,-.564,0,'wooden-post');
  ctx.local('wind-chimes',x,0,z,0,b=>{
    for(let j=0;j<4;j++){
      const v=j*1.547;
      for(let s of [-1,1]){
        b.post(s*1.528,1.161,v,.063,3.525,0x7c5926,BARK,8);
        for(let y of [.131,2.652,2.693,2.738])b.post(s*1.528,y,v,.077,.042,0x52371e,BARK,8);
        b.post(s*1.528,.053,v,.123,.396,0x726f5a,STONE,7);
      }
      b.tube([-1.741,2.763,v],[1.741,2.763,v],.071,.077,0x9c703c,BARK,8);
      rope(b,[-1.527,2.792,v],[1.527,2.792,v],.189,13,.013,0x604020);
    }
    for(let s of [-1,1])b.tube([1.528*s,2.866,-.339],[1.528*s,2.866,4.974],.071,.069,0x8c6538,BARK,8);
  },37);
  ctx.plant(x-1.449,z+5.138,0,1.013);
  ctx.plant(x+1.792,z+5.054,1,1.054);
  for(let j=0;j<4;j++){
    const u=x+1.201*S(j*TAU/4);
    ctx.addLight(u,z+j*1.45,2.478,.389);
  }
}
function rowOfLights(ctx,x,z,X,Z,h=3.156){
  const w=Math.hypot(X-x,Z-z),a=Math.atan2(z-Z,X-x),count=Math.ceil(w/1.142);
  ctx.local('paper-lanterns',(x+X)/2,0,(z+Z)/2,a,b=>{
    for(let s of [-1,1]){
      b.post(w/2*s,(h-.192)*.5,0,.052,h+.914,cedar,BARK,8);
      b.post(w/2*s,.052,0,.117,.35,0x706354,STONE,7);
    }
    rope(b,[-w/2,h+.29,0],[w/2,h+.29,0],.346,24,.014,0x513429);
    for(let i=0;i<count;i++){
      const u=(i+.5)/count;
      let t=h-.069-u*(1-u)*1.384;
      lantern(b,(u-.5)*w,t,0,.163,i%3?0xffefbd:0xff6845,i%2?'seal-circle':null);
    }
  },44);
  for(let [u,v] of [[x,z],[X,Z]])ctx.wall(u,v,.176,.176,h+.416,-.527,0,'wooden-post');
  for(let i=0;i<count;i+=2)ctx.addLight(mix(x,X,(i+.5)/count),mix(z,Z,(i+.5)/count),3.737,.693);
}
