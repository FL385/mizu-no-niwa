import {PI,TAU,S,C,rand,pick,col,STONE,METAL,BARK,WOOD,GLASS,CLOTH} from './core.js';
import {hydrangea,shoots,iris} from './plants.js';

export const islandTop=.323;
export const vend=[.017,islandTop,.709];
export const catSpot=[1.048,.886,-1.374];
export const coolerSpot=[1.227,.326,.261];
export const postSpot=[-2.542,.147,1.655];
const steel=0xa8b4b3;
const blue=0x196e91;
const dark=0x112738;
const cherry=0xbf1f14;
const glass=0x28b8c3;
const drinkTypes=[0x43ced0,0x269ddd,0x8e3021,0x57bc7d,0x235290,0xff9b23,0xe94f55];
export const capColor=k=>k===4?0x173d81:k===3?0x9fd329:k===2?0x9d2119:k===1?0xf33726:0x2673a7;
export function bottle(b,k=0,s=1,fancy=true,opened=false){
  const c=drinkTypes[k],r=.036*s,lid=capColor(k);
  const profile=[[0,.8],[.012,1],[.111,.98],[.134,.79],[.14,.559],[.152,.64],[.17,.414],[.192,.455],[.193,.63],[.207,.63,lid]].map(([y,w,a])=>[y*s,w*r,a]);
  if(opened){
    profile.pop();
    b.post(0,.194*s,0,r*.445,.004*s,0x163945,GLASS,8);
  }
  b.lathe(0,0,0,profile,c,GLASS,fancy?9:7);
  b.post(0,.188*s,0,r*.558,.008*s,0xc5ffff,GLASS,8);
  b.panel(0,.073*s,r*1.04,.063*s,.062*s,'can'+k,.13);
  if(fancy){
    b.box(-.014*s,.144*s,.023*s,.009*s,.022*s,.006*s,0xbcfff5,GLASS);
    b.box(-.021*s,.059*s,.026*s,.006*s,.083*s,.007*s,0xc6f7ee,GLASS);
  }
}
function drink(b,x,y,z,k,isBottle){
  b.group(x,y,z,0,()=>{
    if(isBottle)bottle(b,k,1,false);
    else{
      let h=k%2?.156:.169;
      b.post(0,h*.5,0,.037,h,drinkTypes[k],METAL,8);
      for(let q of [.003,h-.003])b.post(0,q,0,.038,.008,0xd6e8e7,METAL,8);
      b.panel(0,h*.53,.039,.069,.117,'can'+k,0);
    }
  });
}
const rows=[[2,2,5,5,0,1,4,3,6],[0,1,3,4,4,4,5,6,1],[0,0,1,1,4,5,6,0,3]];
export function itemAt(row,column){
  return rows[row][column]+(row===2||column%4===0||column>5&&row===1?7:0);
}
export function dispense(b,item,opened=false){
  if(item>=7)bottle(b,item-7,1.23,true,opened);
  else{
    b.base.scale({x:1.225,y:1.225,z:1.225});
    drink(b,0,0,0,item,false);
    const y=item%2?.162:.175;
    b.post(0,y,opened?-.009:.003,.008,.004,0x7a8485,METAL,6);
    if(opened)b.post(0,y,.011,.011,.004,0x1b2124,METAL,8);
  }
}
export function vending(b){
  b.group(...vend,0,()=>{
    b.base.scale({x:.915,y:.98,z:1});
    const W=1.20,D=.703;
    for(let x of [-.482,.482])for(let z of [-.252,.252]){
      b.box(x,.047,z,.115,.094,.126,0x35474a,METAL);
      b.box(x,.012,z,.166,.024,.154,0x566566,METAL);
    }
    b.box(0,1.058,-.012,W,1.968,D,0x799cac,METAL);
    b.box(0,2.029,-.011,1.185,.088,.663,0xa6c9d2,METAL);
    b.box(0,1.068,.339,1.186,1.956,.037,0x3b6072,METAL);
    b.box(0,1.079,.359,1.158,1.918,.031,0xb0dae0,METAL);
    b.box(0,1.93,.355,1.174,.271,.084,0x1c3c60,METAL);
    b.panel(0,1.93,.404,1.133,.235,'vender',1.16);
    for(let i of [-1,1]){
      b.box(i*.575,1.193,.37,.04,1.563,.067,0xe0f4ed,METAL);
      b.group(i*.602,0,0,i*PI/2,()=>{
        b.box(0,1.026,0,.662,1.887,.014,0x426e79,METAL);
        b.panel(.0,1.312,.009,.51,.907,'soda',.17);
        for(let j=0;j<7;j++)b.box(-.099,.178+.022*j,.019,.341,.008,.011,0x204052,METAL);
        b.box(-.123,.525,.019,.211,.078,.011,0xe3f0e6,METAL);
        b.panel(-.123,.525,.03,.198,.073,'news');
      });
    }
    b.variant=1;
    b.glow(1.82,()=>b.box(0,1.217,.379,1.094,1.095,.018,0x88f5ff,GLASS));
    for(let row=0;row<3;row++){
      let y=.701+row*.355;
      b.box(0,y-.014,.407,1.083,.101,.128,0x476f7d,METAL);
      b.glow(1.09,()=>b.box(0,y-.016,.472,1.066,.085,.011,0xd5ffff,GLASS));
      b.glow(1.81,()=>b.box(0,y+.269,.426,1.052,.019,.078,0xbbffff,GLASS));
      for(let i=0;i<9;i++){
        let x=(i-4)*.113,item=itemAt(row,i);
        b.glow(.826,()=>drink(b,x,y+.038,.43,item%7,item>=7));
        b.panel(x,y+.008,.485,.072,.032,'price',.65);
        b.box(x,y-.033,.487,.067,.023,.011,0x22363e,METAL);
        b.glow(1.5,()=>b.box(x,y-.033,.496,.046,.011,.012,i===4&&row===0?0xff5835:0x297fea,GLASS));
      }
    }
    b.variant=0;
    b.box(0,.406,.386,1.109,.492,.064,0x91c6d4,METAL);
    b.panel(-.167,.488,.429,.725,.254,'base',.27);
    b.box(-.166,.243,.438,.708,.197,.078,0x1e3848,METAL);
    b.panel(-.166,.233,.478,.616,.122,'delivery',.33);
    b.box(-.166,.342,.479,.748,.023,.066,0x516677,METAL);
    b.box(.362,.497,.436,.32,.265,.04,0x97a4a2,METAL);
    b.panel(.362,.51,.459,.29,.222,'pay',.5);
    b.glow(1.18,()=>b.box(.275,.531,.468,.082,.008,.007,0xff3714,GLASS));
    b.box(.456,.424,.476,.021,.072,.018,dark,METAL);
    b.box(.39,.265,.43,.212,.104,.037,0x213c4b,METAL);
    b.box(.39,.292,.453,.209,.042,.036,0x516b71,METAL);
    b.box(0,.121,.377,1.154,.078,.061,0x15354b,METAL);
    b.box(0,1.108,-.378,1.092,1.716,.035,0x748c94,METAL);
    for(let j=0;j<9;j++)b.box(0,.356+j*.03,-.406,.91,.016,.026,0x41515a,METAL);
  });
}
export function mailbox(b){
  b.group(...postSpot,.147,()=>{
    b.box(0,-.308,0,.572,.72,.574,0x878678,STONE);
    b.box(0,-.036,0,.661,.096,.632,0xc6c1a7,STONE);
    b.lathe(0,0,0,[[.02,.256],[.092,.255],[.162,.221],[.191,.202],[1.384,.207],[1.405,.245],[1.454,.25],[1.462,.227],[1.536,.219],[1.605,.162],[1.644,.07],[1.647,.02]],cherry,METAL,16);
    b.post(0,.069,0,.266,.091,0x34282a,METAL,14);
    b.post(0,.163,0,.23,.036,0x92241d,METAL,16);
    b.box(0,1.235,.194,.343,.256,.065,0xc22216,METAL);
    b.box(0,1.222,.232,.267,.092,.024,0x20191b,METAL);
    b.box(0,1.296,.246,.36,.044,.13,0xde321e,METAL);
    b.box(0,1.271,.302,.322,.009,.02,0x782519,METAL);
    b.panel(0,.728,.211,.278,.728,'mail',.336);
    for(let i of [-1,1]){
      b.group(0,.724,0,i*1.607,()=>{
        b.box(0,0,.19,.17,.433,.032,0x941e1a,METAL);
        b.box(0,0,.205,.149,.391,.026,cherry,METAL);
        b.box(.042,.022,.224,.028,.06,.029,0x573a24,METAL);
        b.box(0,.453,.214,.144,.021,.008,0xffe5bd);
        b.box(0,.412,.214,.144,.022,.008,0xffe5bd);
        b.box(0,.369,.214,.019,.07,.008,0xffe5bd);
      });
    }
  });
}

function cooler(b){
  b.group(...coolerSpot,.62,()=>{
    b.base.scale({x:1,y:1.154,z:1});
    b.lathe(0,0,0,[[0,.118],[.014,.133],[.239,.174],[.259,.178],[.273,.194],[.292,.191],[.297,.166],[.23,.159,0x5b807f]],0xadb5ae,METAL,12);
    b.post(0,.077,0,.147,.018,0x7c8073,METAL,12);
    b.post(0,.266,0,.19,.017,0x84938a,METAL,12);
    b.post(0,.231,0,.162,.013,0x64b7bb,GLASS,12);
    for(let i=0;i<9;i++){
      let t=i*TAU/9;
      b.group(.115*S(t),.236,.115*C(t),t,()=>b.box(0,0,0,.052,.042,.055,0xb1ece3,GLASS),.2,.31);
    }
    for(let s of [-1,1]){
      b.box(s*.184,.207,0,.024,.042,.047,0x787b72,METAL);
      b.beam([s*.201,.23,0],[s*.16,.096,.134],.012,.012,0x64635a,METAL);
      b.beam([s*.16,.096,.134],[s*.06,.065,.205],.012,.012,0x64635a,METAL);
    }
    b.box(0,.063,.206,.141,.017,.025,0x928066,WOOD);
  });
}
function summerHat(b){
  b.group(.959,.334,-.504,1.23,()=>{
    b.base.scale({x:.932,y:1.064,z:.932});
    b.lathe(0,0,0,[[.003,.233],[.015,.256],[.036,.222],[.051,.139],[.128,.114],[.152,.078],[.154,.001]],0xe1ae53,CLOTH,16);
    b.post(0,.067,0,.142,.044,0x323b99,CLOTH,16);
    for(let i=0;i<4;i++)b.post(0,.092+i*.013,0,.132-.004*i,.007,i%2?0xc29951:0xd5ad64,CLOTH,16);
    for(let i of [-1,1])b.group(i*.048,.071,.144,i*.44,()=>{
      b.box(0,0,0,.11,.054,.029,0x3b51a0,CLOTH);
      b.beam([0,-.01,0],[0,-.052,.169],.046,.007,0x4151b1,CLOTH);
      b.beam([0,-.052,.169],[0,-.072,.235],.054,.009,0x304699,CLOTH);
    });
  });
}
function sandals(b) {
  for(let i of [-1,1])b.group(1.192,.341,1.08+i*.109,1.782+.141*i,()=>{
    b.oval(0,.019,0,.082,.022,.161,0xca321d,CLOTH,10,4);
    b.oval(0,.002,0,.081,.014,.162,0xecd2a0,CLOTH,10,4);
    for(let j of [-1,1]){
      b.beam([j*.069,.026,-.031],[0,.074,.073],.025,.021,0x941c17,CLOTH);
      b.beam([0,.074,.073],[0,.035,.087],.022,.021,0xa42214,CLOTH);
    }
  });
}
export function stoneIsland(b){
  b.box(0,-.226,0,2.996,.769,3.113,0x817351,STONE);
  for(let s of [-1,1]){
    for(let j=0;j<6;j++){
      let a=(j-2.5)*.502,c=pick([0x988968,0x978864,0xaa9670,0x88805a]);
      b.box(a,-.031,s*1.513,.496,.423,.135,c,STONE);
      b.box(s*1.477,-.063,a,.117,.412,.494,c,STONE);
    }
  }
  for(let i=0;i<5;i++)for(let j=0;j<5;j++){
    let x=(i-2)*.623,z=(j-2)*.647;
    let edge=i===0||i===4||j===0||j===4;
    b.box(x,.227,z,.619,.192,.643,edge?col(0xeee0bb,rand(.9,1.063)):0xbbae89,STONE);
  }
  for(let i=-1;i<=1;i++){
    b.box(1.712,-.131,-.06+i*.462,.372,.465,.457,0xbfa979,STONE);
    b.box(1.717,.101,-.06+i*.462,.397,.103,.457,0xfff6dc,STONE);
  }
  b.box(catSpot[0],.405,catSpot[2],.418,.162,.391,0xcbbf9a,STONE);
  b.box(catSpot[0],.649,catSpot[2],.318,.368,.322,0xdaccaa,STONE);
  b.box(catSpot[0],.842,catSpot[2],.427,.099,.399,0xf6e3bb,STONE);
  b.box(catSpot[0],.892,catSpot[2],.338,.014,.317,0xdacca8,STONE);
  hydrangea(b,-1.068,.323,1.115,.85);
  iris(b,.589,.326,-1.278,.823);iris(b,-1.225,.326,-1.346,1.12);
  for(let [x,z,k] of [[-.669,1.328,1.08],[.724,1.273,1.18],[.989,1.446,.699],[1.347,.624,.513],[1.44,-.902,.506],[.817,.376,.83],[.021,-1.337,.92],[-1.172,-.835,.825],[-1.31,.315,.621]])shoots(b,x,.323,z,k);
  summerHat(b);cooler(b);sandals(b);
  b.beam([.017,.373,-.41],[.964,.378,.038],.143,.104,0x8d7136,BARK);
  b.beam([.91,.372,.035],[1.473,.381,-.127],.123,.106,0x84682d,BARK);
  b.beam([1.457,.38,-.128],[1.605,.329,-.163],.118,.105,0xa88e43,BARK);
  b.beam([1.597,.351,-.161],[1.635,.12,-.17],.113,.095,0x887237,BARK);
}
