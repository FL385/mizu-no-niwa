import {PI,TAU,S,C,col,rand,mix,pick,smooth,approach,assemble,METAL,CLOTH,WOOD,BARK,STONE,GLASS,LEAF,PAPER} from './core.js';
import {cedar,light,frame,bronze,ink,ecru,vermilion,crate,lantern,plaque} from './joinery.js';
import {iris,shoots,hydrangea,pot} from './plants.js';
import {bottle} from './island.js';
import {washing,furin} from './courts.js';
import {makeCat,koi} from './animals.js';

export function planks(b,x,y,z,w,d){
  const n=Math.round(d/.168);
  for(let j=0;j<n;j++)b.box(x,y-.044,z+(j+.5-n/2)*d/n,w,.084,d/n-.005,col(0x9b653c,rand(.89,1.122)),WOOD);
  for(let s of [-1,1])for(let j of [-1,1])b.box(x+s*(w/2-.183),y/2-.289,z+j*(d/2-.159),.165,y+.421,.143,cedar,BARK);
  for(let s of [-1,1])b.box(x,y-.149,z+s*(d/2-.122),w,.141,.126,frame,WOOD);
}
export function awning(b,x,y,z,w,d,c){
  const n=Math.ceil(w/.253);
  for(let i=0;i<n;i++){
    let l=x+w*(i/n-.5),r=l+w/n,k=i%2?0xffedc7:c;
    b.face([[l,y+.238,z-d/2],[r,y+.238,z-d/2],[r,y,z+d/2],[l,y,z+d/2]],k,CLOTH);
    b.sway(.543,()=>b.face([[l,y,z+d/2],[r,y,z+d/2],[r,y-.212,z+d/2],[(l+r)/2,y-.274,z+d/2],[l,y-.212,z+d/2]],k,CLOTH));
  }
  for(let s of [-1,1]){
    b.box(x+s*(w/2-.115),y/2-.213,z+d/2-.093,.066,y+.493,.066,bronze,METAL);
    b.beam([x+s*(w/2-.119),y-.036,z+d/2],[x+s*(w/2-.119),y+.197,z-d/2],.053,.049,bronze,METAL);
  }
  b.box(x,y-.026,z+d/2-.038,w,.054,.05,bronze,METAL);
}
export function cups(b,x,y,z,n=2){
  b.post(x,y+.013,z,.288,.026,0x551a17,WOOD,16);
  b.post(x,y+.025,z,.259,.008,0xa83422,WOOD,16);
  for(let i=0;i<n;i++){
    let u=x+.147*S(i*TAU/n+.416),v=z+.147*C(i*TAU/n+.416);
    b.lathe(u,y+.03,v,[[0,.033],[.012,.043],[.029,.061],[.096,.059],[.104,.063,0x2f5769]],0xffefce,STONE,10);
    b.post(u,y+.135,v,.051,.006,0x918b35,GLASS,10);
  }
  b.lathe(x,y+.03,z,[[0,.051],[.066,.09],[.115,.077],[.139,.041],[.159,.055],[.179,.027]],0x43342b,STONE,10);
  b.tube([x+.055,y+.094,z],[x+.146,y+.154,z-.026],.045,.017,0x463726,STONE,7);
}
export function shade(b,r,top,hue=0xb2322b){
  b.post(0,top*.5,0,.047,top,0x6c462d,BARK,10);
  b.post(0,top+.036,0,.082,.164,bronze,METAL,8);
  const n=24;
  function point(i,d,y){return [r*d*S(TAU*i/n),top-y*r,r*d*C(TAU*i/n)];}
  for(let j=0;j<n;j++){
    const tone=col(hue,.89+.136*(j%2));
    for(let [u,v,h,g,c] of [[0,.31,0,.058,tone],[.31,.349,.058,.078,0xebca9f],[.349,.824,.078,.364,tone],[.824,.871,.364,.395,0xf4ce93],[.871,1,.395,.485,tone]]){
      b.face([point(j,u,h),point(j,v,g),point(j+1,v,g),point(j+1,u,h)],c,CLOTH);
    }
    b.beam(point(j,0,.016),point(j,.337,.085),.016,.021,cedar,BARK);
    b.beam(point(j,.337,.085),point(j,1.024,.508),.015,.016,light,BARK);
    b.beam(point(j,0,.406),point(j,.596,.241),.013,.011,light,BARK);
  }
}
function fan(ctx,x,y,z){
  const body=ctx.local('desk-fan',x,y,z,0,b=>{
    b.oval(0,.044,0,.201,.046,.182,0xb3d9d4,METAL,14,5);
    b.post(0,.229,-.048,.041,.389,0x9bbebe,METAL,9);
    b.tube([0,.429,-.188],[0,.429,.036],.111,.129,0x4d9398,METAL,14);
    for(let i of [-1,0,1])b.box(i*.046,.084,.101,.035,.023,.056,i?0x366d75:0xd7583e,METAL);
    for(let i=0;i<28;i++){
      const q=i*TAU/28,q2=(i+1)*TAU/28;
      let p=(a,r,z)=>[r*S(a),.429+r*C(a),z];
      b.tube(p(q,.031,.117),p(q,.295,.052),.003,.004,0xbec9bd,METAL,4);
      for(let [r,d] of [[.166,.085],[.295,.052],[.295,-.015]])b.tube(p(q,r,d),p(q2,r,d),.006,.006,0x98aca9,METAL,4);
      if(!(i%4))b.tube(p(q,.296,.052),p(q,.294,-.015),.005,.005,0xa6bbb9,METAL,4);
    }
    b.tube([0,.429,.116],[0,.429,.141],.069,.065,0x2f7483,METAL,14);
    b.tube([0,.429,.143],[0,.429,.148],.035,.032,ecru,METAL,10);
  },29);
  let blade=ctx.local('fan-blades',x,y+.429,z,0,b=>{
    for(let i=0;i<4;i++)b.group(0,0,0,0,()=>{
      b.face([[0,0,.021],[.094,.079,.009],[.132,.197,.016],[.059,.25,.036],[-.067,.256,.047],[-.047,.147,.034]],0x50c2bb,GLASS);
      b.tube([0,.026,0],[.014,.212,.031],.021,.011,0x63afbb,METAL,6);
    },0,i*PI/2);
  },19,false);
  let on=true,rpm=9.676;
  ctx.target('breeze','按下电扇开关',x,y+.381,z,.371,()=>{on=!on;ctx.audio.crank(ctx.pan(x,z));});
  ctx.animation((t,dt)=>{
    rpm=approach(rpm,on?9.676:0,1.426,dt);
    blade.rotation.z-=dt*rpm;
    body.rotation.y=blade.rotation.y=approach(body.rotation.y,on?.643*S(.69*t):body.rotation.y,1.14,dt);
  });
}
function radio(ctx,x,y,z){
  ctx.local('radio',x,y,z,.1,b=>{
    b.box(0,.14,0,.452,.274,.146,0x913f25,WOOD);
    b.box(0,.144,.08,.442,.241,.054,0xefddaf,METAL);
    b.box(-.068,.135,.109,.249,.169,.012,0x342b22,METAL);
    for(let i=0;i<9;i++)b.box(-.068,.062+i*.018,.117,.251,.007,.009,0xb09875,METAL);
    b.box(.122,.188,.11,.112,.071,.012,ink,GLASS);
    for(let j=0;j<9;j++)b.box(.077+j*.011,.183,.119,.003,.025,j===3?.014:.009,j===3?vermilion:ecru,METAL);
    for(let j of [0,1])b.tube([.092+j*.071,.088,.096],[.092+j*.071,.088,.142],.031,.031,0x573b28,WOOD,9);
    b.tube([-.136,.259,-.033],[.116,.814,-.049],.009,.004,0x95a6af,METAL,6);
    b.box(0,.341,0,.262,.027,.03,frame,METAL);
    for(let j of [-1,1])b.box(j*.116,.302,0,.021,.076,.031,frame,METAL);
  },20);
  const led=ctx.local('power-light',x+.153,y+.221,z+.106,0,b=>b.glow(1.88,()=>b.box(0,0,0,.023,.011,.015,0xff7d22,GLASS)));
  ctx.target('radio','开关收音机',x,y+.159,z,.247,()=>{
    ctx.audio.setMusic(!ctx.audio.music);
    ctx.audio.ice(ctx.pan(x,z));
  });
  ctx.animation(()=>{led.visible=!!ctx.audio.music;});
}
function cooling(ctx){
  let x=-.474,z=17.476;
  ctx.box(x,z,3.827,2.412,.182,'rest');
  ctx.local('pavilion',x,0,z,0,b=>{
    planks(b,0,.381,0,3.812,2.371);
    b.box(-.235,.409,.052,2.838,.04,1.737,0xb8b674,CLOTH);
    for(let i of [-1,1])b.box(-.235,.431,.052+.847*i,2.838,.032,.061,ink,CLOTH);
    for(let i=0;i<29;i++)b.box(-1.572+i*.095,.431,.05,.014,.005,1.626,0xd7c592,CLOTH);
    for(let s of [-1,1])b.group(.114,.49,.058+.535*s,.17*s,()=>b.oval(0,0,0,.323,.074,.28,s<0?0x275971:0x834131,CLOTH,8,5));
    for(let u of [-1,1])for(let v of [-1,1])b.box(u*.451,.622,v*.25,.058,.394,.064,cedar,WOOD);
    b.box(0,.831,0,1.137,.086,.738,0x7b4329,WOOD);
    cups(b,.19,.876,0,2);
    b.group(-.277,.872,.065,.197,()=>bottle(b,0,1.19));
    b.group(-.419,.872,-.023,-.56,()=>bottle(b,3,1.146));
    b.group(-.996,.364,-.927,0,()=>shade(b,2.146,2.966,0x2d827c));
    crate(b,1.491,.394,-.548,.681,.472,.511,0xc29051);
    b.group(-1.302,.446,.566,.36,()=>{
      b.box(0,0,0,.354,.037,.36,0xefebc2,CLOTH);
      b.panel(0,.02,.165,.284,.06,'news');
    });
    iris(b,-1.644,.361,.916,.731);
    for(let s of [-1,1])shoots(b,s*1.69,.354,-1.039,.814);
    b.group(1.647,.386,.713,.395,()=>{pot(b,0,0,0,.157,.237);shoots(b,0,.23,0,.927,8);});
  },55);
  radio(ctx,x+1.471,.914,z-.525);
  fan(ctx,x-1.017,.458,z+.307);
  ctx.wall(x-.985,z-.917,.155,.16,3.38,.05,0,'pole');
  ctx.wall(x,z,1.151,.747,.892,.379,0,'table');
  ctx.wall(x+1.487,z-.544,.696,.54,.924,.252,0,'crate');
  furin(ctx,x+.704,2.343,z-.894,.662,1.252);
  ctx.addLight(x-.6,z,3.792,.547);
  ctx.plant(x+2.272,z+.681,0,1.066);
  ctx.plant(x-2.3,z-.756,1,1.247);
  washing(ctx,-5.072,18.711,-2.765,20.951,2.518,0);
}
export function porches(ctx){
  cooling(ctx);books(ctx);flowers(ctx);goldfish(ctx);
}

function neighbourhoodCat(ctx,x,y,z,a,k=.825){
  function shape(fn,parent,key){
    const o=assemble(ctx.app.atlas,ctx.app.worldMat,fn,parent,key);
    if(ctx.app.dynamicLight)o.layers.enable(1);
    let tone=o.geometry.getAttribute('pigment');
    if(tone&&key!=='cat-eyes'){
      for(let i=0;i<tone.count;i++){
        let r=tone.getX(i),g=tone.getY(i),b=tone.getZ(i);
        if(r<.251&&b>.085&&g>.087)tone.setXYZ(i,.716,.337,.166);
        else if(r>.55&&r>g*1.7&&b<.22)tone.setXYZ(i,.903,.502,.237);
      }
    }
    return o;
  }
  const cat=makeCat(shape,ctx.world,[x,y,z],a,k);
  ctx.animation((t,dt,c)=>{
    cat.root.visible=Math.hypot(c.x-x,c.z-z)<22;
    if(cat.root.visible)cat.update(t,dt,c);
  });
  ctx.target('ginger','摸一摸橘猫',x,y+.335*k,z,.396*k,()=>{cat.pet(ctx.state.time);ctx.audio.cat(ctx.pan(x,z));});
}
function books(ctx){
  const x=-16.484,z=.271,a=PI/2;
  ctx.wall(x,z,4.531,1.221,.499,-.749,a,'porch');
  ctx.local('reading-porch',x,0,z,a,b=>{
    planks(b,0,.422,0,4.565,1.272);
    const palette=[0xa4452f,0xe4cc87,0x5d7959,0x25395b,0x5e7b87,0x493002,0x752d27,0xbeb595];
    for(let i=0;i<2;i++){
      const span=1.649,u=(i?1:-1)*1.192;
      b.group(u,.422,-.215,0,()=>{
        b.box(0,.715,-.205,span,1.406,.075,frame,BARK);
        for(let s of [-1,1])b.box(s*.5*span,.72,0,.064,1.514,.466,light,WOOD);
        for(let j=0;j<4;j++)b.box(0,.038+.477*j,0,span+.084,.061,.486,cedar,WOOD);
        for(let q=0;q<3;q++){
          let u=-.787;
          while(u<.684){
            const w=rand(.048,.126),h=rand(.237,.394),y=.071+.477*q,z=rand(-.027,.039);
            const c=pick(palette);
            b.box(u+w/2,y+h/2,z,w-.003,h,.281,c,CLOTH);
            b.box(u+w/2,y+h*.863,z+.144,w-.016,.017,.008,ecru,PAPER);
            b.box(u+w/2,y+h*.177,z+.144,w-.016,.027,.008,col(c,1.292),CLOTH);
            if(rand()<.765)b.box(u+w/2,y+h*.581,z+.145,w*.432,.091,.011,0xffe5b9,PAPER);
            u+=w+.007;
          }
        }
      });
    }
    for(let j=0;j<5;j++){
      b.group(1.48,.46+.062*j,.332,.086*S(j*2.1),()=>{
        b.box(0,0,0,.362,.057,.234,pick(palette),CLOTH);
        b.box(0,.001,.009,.364,.041,.226,ecru,PAPER);
      });
    }
    for(let i of [-1,1])b.box(.066+i*.42,.558,.426,.067,.286,.071,cedar,WOOD);
    b.box(.066,.716,.431,1.079,.074,.445,light,WOOD);
    b.box(.019,.867,.319,.312,.21,.076,cedar,WOOD);
    b.group(.019,.873,.43,0,()=>{
      b.box(0,0,0,.616,.025,.384,0x723629,CLOTH);
      for(let j of [-1,1])b.group(j*.15,.042,0,0,()=>{
        b.box(0,0,0,.289,.062,.359,0xe9d4a9,PAPER);
        b.group(0,.035,0,0,()=>b.panel(0,0,0,.285,.356,j>0?'poem':'summerPost1',.199),-PI/2);
      },0,.041*j);
    },.584);
    b.group(-1.79,1.941,-.17,.379,()=>{pot(b,0,0,0,.127,.168,0x325064);shoots(b,0,.16,0,.775,9);});
  },26);
  ctx.wall(x-.204,z,4.143,.491,1.942,.41,a,'bookcase');
  ctx.wall(x+.445,z-.06,1.132,.489,.792,.4,a,'bookstand');
  neighbourhoodCat(ctx,x+.437,.429,z+1.166,1.381,.941);
  let flip=-12;
  const leaf=ctx.local('turning-page',x+.477,.945,z-.019,a,b=>{
    b.group(.145,0,0,0,()=>{
      b.box(0,0,0,.287,.004,.351,0xf6dcaf,PAPER);
      b.group(0,.003,0,0,()=>b.panel(0,0,0,.283,.349,'poem',.184),-PI/2);
      b.group(0,-.003,0,0,()=>b.panel(0,0,0,.283,.349,'tenugui',.106),PI/2);
    });
  },17,false);
  leaf.rotation.order='YXZ';leaf.rotation.x=.584;
  ctx.animation(t=>{leaf.rotation.z=.03+(PI-.06)*smooth((t-flip)*1.112);});
  ctx.target('book','翻开一页',x+.474,.974,z-.01,.347,()=>{
    if(ctx.state.time-flip<1.076)return;
    flip=ctx.state.time;ctx.audio.letter(ctx.pan(x,z));
  },4.464);
  furin(ctx,x+.197,2.66,z+2.061,1.571,.975);
  ctx.addLight(x,z,4.143,.748);
}
function flowers(ctx){
  const x=16.365,z=.371;
  ctx.box(x,z,1.39,4.161,.311,'flowers');
  ctx.local('flower-stall',x,0,z,-PI/2,b=>{
    awning(b,0,2.649,-.028,4.135,1.573,0x497e64);
    for(let row=0;row<2;row++){
      const h=.36+.467*row,v=.382-row*.675;
      b.box(0,h-.041,v,3.795,.068,.636,light,WOOD);
      for(let i of [-1,0,1])b.box(1.673*i,h-.246,v,.157,.447,.462,cedar,BARK);
      for(let i=0;i<6;i++){
        const u=(i-2.5)*.594;
        if((i+row)%4===0){hydrangea(b,u,h,v,.612);continue;}
        const tone=pick([0xffede1,0x6996cb,0xffaf4e,0xb2a0f9,0xff8b89]);
        pot(b,u,h,v,.207,.334,pick([0xbd6231,0x434e85,0xe5c59e]));
        shoots(b,u,h+.298,v,.984,11);
        for(let j=0;j<6;j++){
          let a=2.391*j,X=u+.134*S(a),Y=h+rand(.496,.791),Z=v+.128*C(a);
          b.tube([u,h+.296,v],[X,Y,Z],.009,.007,0x307844,BARK,5);
          b.sway(.744,()=>{
            for(let k=0;k<5;k++){
              const v=k*TAU/5;
              b.oval(X+.043*S(v),Y+.041*C(v),Z,.032,.035,.026,tone,LEAF,5,3);
            }
            b.oval(X,Y,Z+.024,.028,.024,.03,0xffdc4e,LEAF,6,3);
          });
        }
      }
    }
  },22);
  ctx.wall(x+.101,z,1.437,4.152,1.619,.201,0,'flower-stand');
  ctx.wall(x-.666,z-1.933,.133,.133,2.66,0,0,'awning');
  ctx.wall(x-.666,z+1.933,.133,.133,2.66,0,0,'awning');
  furin(ctx,x-.7,2.525,z+.96,-PI/2,1.136);
  ctx.addLight(x,z,4.2,.773);
}

function goldfish(ctx){
  // A shallow cypress trough, seen obliquely from the water. A paper net
  // dips in, lifts a fish just to the surface and lets it slide back in.
  const x=31.856,z=-9.791,a=-PI/2;
  ctx.local('goldfish-stand',x,0,z,a,b=>{
    planks(b,0,.29,-.532,4.724,1.379);
    awning(b,0,2.624,-.486,4.163,1.968,0xb83e34);
    b.box(0,.049,.103,2.467,.443,1.058,cedar,BARK);
    b.box(0,.331,.097,2.328,.088,.951,0x35a5af,15);
    for(let s of [-1,1]){
      b.box(0,.242,.106+s*.544,2.532,.466,.079,0xa96932,WOOD);
      b.box(s*1.226,.242,.106,.11,.466,1.062,0xa96932,WOOD);
      b.box(0,.488,.106+s*.544,2.609,.074,.12,0xe0ad63,WOOD);
      b.box(s*1.236,.488,.106,.112,.074,1.077,0xe0ad63,WOOD);
      for(let h of [.174,.264,.359])b.box(0,h,.106+s*.585,2.536,.018,.021,0x815127,WOOD);
      for(let j of [-1,1])b.box(s*1.166,.228,.106+j*.596,.074,.467,.019,bronze,METAL);
      lantern(b,s*1.371,2.079,.425,.193,0xdc422f,'seal-fish');
    }
    b.group(.037,0,.711,0,()=>plaque(b,0,.289,0,.891,.217,'goldfish',.218));
    crate(b,-1.697,.291,-.052,.674,.496,.354);
    b.lathe(-1.697,.65,-.052,[[0,.108],[.166,.171],[.207,.184]],0x315463,STONE,12);
    for(let j=0;j<4;j++)b.group(-1.68+(j%2)*.071,.831,-.117+.036*j,rand(-.67,.51),()=>{
      b.box(0,.183,0,.028,.367,.017,0xc79b5b,WOOD);
      b.tube([0,.411,.006],[0,.411,.027],.112,.112,j%2?0xeb6044:0xf8dd51,CLOTH,12);
      b.tube([0,.411,.028],[0,.411,.031],.092,.092,ecru,PAPER,12);
    },0,(j-1.5)*.382);
    b.group(1.755,.296,-.184,-.466,()=>{pot(b,0,0,0,.151,.191,0x364179);shoots(b,0,.164,0,.98,7);});
    b.group(1.43,.295,-.674,.217,()=>{pot(b,0,0,0,.134,.214,0xbb481b);shoots(b,0,.193,0,.789,7);});
  },32);
  ctx.wall(x-.453,z,4.745,1.497,.556,-.584,a,'goldfish-stand');
  ctx.wall(x+.333,z,2.62,.764,.533,-.566,a,'goldfish-stand');
  for(let d of [-1,1])ctx.wall(x-.404,z+d*1.977,.141,.141,2.769,-.537,0,'awning');
  ctx.wall(x,z-1.594,.647,.838,1.464,.284,0,'nets');
  ctx.wall(x+.602,z+1.554,.935,.837,.829,.179,0,'pots');
  furin(ctx,x-.453,2.478,z+.363,a,.918);
  ctx.addLight(x-.436,z,3.957,.947);
  const net=ctx.local('net',x,.58,z,0,b=>{
    for(let j=0;j<16;j++){
      let r=j*TAU/16,s=r+TAU/16;
      b.beam([.147*S(r),0,.147*C(r)],[.147*S(s),0,.147*C(s)],.019,.016,vermilion,METAL);
    }
    b.post(0,-.005,0,.14,.006,0xf3eccd,PAPER,16);
    b.beam([-.118,0,.047],[-.579,.169,.17],.028,.031,0xdf5428,METAL);
  },16);
  let last=-20,which=0;
  const fishes=Array.from({length:11},(_,i)=>{
    const o=ctx.local('red-fry',x,.414,z,0,b=>koi(b,i%3,i*2.12),15,false);
    o.scale.setScalar(rand(.179,.262));return o;
  });
  const scoop=()=>{if(ctx.state.time-last>3.7){last=ctx.state.time;which=(which+1)%fishes.length;ctx.audio.drop(.81,ctx.pan(x,z));}};
  for(let j of [-1,0,1])ctx.target('scoop','试试纸网',x-.247,.45,z+j*.838,.461,scoop,4.099,'goldfish-stand');
  let splashed=true;
  ctx.animation((t,dt,c)=>{
    if(Math.hypot(x-c.x,z-c.z)>20)return;
    const age=t-last;
    const out=smooth((age-.911)/.738),back=smooth((age-2.25)*1.494),dip=smooth(age/.761);
    const into=dip-smooth((age-2.98)*1.576),lift=out-back;
    net.position.set(x-.291-.105*lift,.553-.184*into+.479*lift,z+.886-.935*into);
    net.rotation.z=.08*(1-into)+.351*lift;net.rotation.x=.516*S(PI*back);
    for(let [i,o] of fishes.entries()){
      let phase=i*TAU/11+t*(.728+.08*i);
      let x1=x-.098+.318*C(phase),z1=z+.994*S(phase*.913+.058*i);
      let ride=which===i?smooth(age/.849)-smooth((age-2.43)/.62):0;
      let X=mix(x1,net.position.x,ride),Z=mix(z1,net.position.z+.06*S(11*t),ride);
      let angle=Math.atan2(X-o.position.x,Z-o.position.z);
      o.position.set(X,mix(.392+.006*S(phase*3.4),net.position.y+.023,ride),Z);
      o.rotation.y=mix(angle,.699+.217*S(24*t),ride);
      o.rotation.z=ride*.343*S(37*t);
    }
    if(age<2.041)splashed=false;
    if(!splashed&&age>2.706){splashed=true;ctx.audio.drop(.59,ctx.pan(x,z));}
  });
}
