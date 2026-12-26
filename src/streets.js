import {PI,TAU,C,rand,pick,col,abs,min,max,WOOD,BARK,TILE,METAL,STONE,PLASTER,GLASS,LEAF} from './core.js';
import {mount,cedar,frame,light,plaster,ink,bronze,gold,roofs,panel,plaque,windowGrid,balustrade,roof,gable,canopy,noren,lantern,crate,rope} from './joinery.js';
import {pot} from './plants.js';
import {climber,sill,rainChain,eaveDetail,washcloth} from './veranda.js';

function flowerBox(b,w){
  b.box(0,.134,0,w,.288,.397,0x905839,WOOD);
  b.box(0,.273,0,w+.056,.071,.467,0xb48055,WOOD);
  b.box(0,.307,0,w-.039,.021,.359,0x35231b,STONE);
  for(let j=0;j<w/.13;j++){
    let x=rand(.073-w/2,w/2-.054),y=rand(.392,.589),z=rand(-.121,.121);
    b.sway(.406,()=>{
      b.box(x,y-.097,z,.11,.214,.091,pick([0x39752e,0x629638,0x376e39]),LEAF);
      b.oval(x,y,z,.11,.104,.11,pick([0x755cac,0xdf76ae,0xffecbd,0x717ada]),LEAF,5,3);
    });
  }
}
// Split bamboo blinds under the eaves. The hem is a rolled bundle.
function sudare(b,x,top,z,w,length,code){
  const n=Math.ceil(length/.049),h=length/n,ochre=code%3?0xcd9954:0xbba966;
  for(let i=0;i<n;i++){
    const y=top-i*h,c=col(ochre,[.81,.91,1.04,.90,1][(code+i)%5]);
    b.face([[x-w/2,y,z],[x+w/2,y,z],[x+w/2,y-h*.87,z],[x-w/2,y-h*.87,z]],c,WOOD);
  }
  for(let j of [-.414,-.31,.31,.414])b.box(x+j*w,top-.5*length,z+.006,.021,length,.01,frame,WOOD);
  b.tube([x-w/2-.027,top-length,z],[x+w/2+.027,top-length,z],.057,.057,ochre,WOOD,8);
  for(let j of [-.37,.37])b.tube([x+j*w-.018,top-length,z],[x+j*w+.018,top-length,z],.06,.06,frame,WOOD,8);
}
function facade(b,w,key,i,two=true,high=5.76){
  const darkWood=[0x573626,0x714329,0x392721,0x7c4e36][i%4];
  const pale=i%3===1;
  const symbol=({spa:'seal-hot',tea:'seal-cha',tea2:'seal-cha',cafe:'seal-cha',fish:'seal-fish',goldfish:'seal-fish',iceBar:'seal-circle',book:'seal-book',camera:'seal-pic',flowers:'seal-flower',bread:'seal-bread',pot:'seal-pot',toy:'seal-toy',sound:'seal-wind',inn:'seal-inn',tools:'seal-fish',candyBar:'seal-sweet'})[key]||'seal-sake';
  const n=Math.max(3,Math.round(w/2.16)),step=(w-.36)/n;
  for(let j=0;j<n;j++){
    let x=(j+.5-n*.5)*step;
    const door=j===Math.floor(n/2);
    b.group(x,0,0,0,()=>{
      b.box(0,1.41,-.019,step+.011,2.765,.149,darkWood,BARK);
      if(door){
        b.box(0,1.31,.08,step*.87,2.494,.123,0x2f251d,BARK);
        windowGrid(b,0,1.44,.156,step*.739,1.473,6,4,i%4===1?0xe8c392:false,cedar);
        for(let side of [-1,1])b.box(side*(step*.4-.095),1.206,.24,.06,2.337,.058,frame,BARK);
        b.box(.102,1.11,.25,.057,.226,.08,gold,METAL);
        b.box(0,.15,.229,step*.99,.262,.709,0x939286,STONE);
        if(key)noren(b,0,2.245,.334,step*.96,.712,[ink,0x783320,0x275559,0x2e4c6b][i%4],symbol,3);
      }else{
        if((j+i)%3!==0)windowGrid(b,0,1.405,.067,step*.823,1.54,6,5,(j+i)%4!==0,darkWood);
        else{
          b.box(0,1.401,.06,step*.879,1.619,.119,0x2a2525,WOOD);
          for(let j=0;j<12;j++)b.box((j/11-.5)*step*.82,1.403,.152,.068,1.58,.119,col(light,.691),BARK);
          if(key)panel(b,.071,1.576,.221,.539,.76,'summerPost'+i%3);
        }
        b.box(0,.438,.098,step*.951,.355,.087,cedar,BARK);
      }
      for(let j of [-1,1])b.box(j*step*.5,1.447,.1,.122,2.884,.18,frame,BARK);
      if(two){
        b.box(0,(high+2.78)*.5,-.039,step+.018,high-2.729,.191,pale?plaster:darkWood,pale?PLASTER:BARK);
        b.box(-step*.5,4.269,.084,.114,2.793,.139,cedar,BARK);
        if(pale){
          b.box(0,4.447,.083,step*.633,1.388,.102,0x5c4a3a,PLASTER);
          windowGrid(b,0,4.481,.136,step*.49,1.137,3,3,false,frame);
        }else{
          windowGrid(b,0,4.34,.093,step*.79,1.449,6,4,j%3===1&&i%2===1?0xffcd86:false,darkWood);
          b.box(0,3.676,.23,step,.113,.609,frame,WOOD);
          balustrade(b,0,3.737,.478,step,.736,10,light);
          if(i%2===0&&j===n-1)b.panel(0,4.087,.524,.659,.81,'tenugui',.112);
        }
      }
    });
  }
  b.box(0,.132,.038,w,.227,.286,0x898578,STONE);
  b.box(0,2.745,.075,w,.194,.283,frame,WOOD);
  if(two)canopy(b,w+.073,2.914,.013,.906,.374,roofs[i%5]);
  if(key){
    plaque(b,0,two?3.45:2.962,two?.496:.233,Math.min(w*.62,2.55),.553,key,.273,frame);
    lantern(b,-step*.683,2.12,.607,.218,i%2?0xffefbd:0xed4424,symbol);
    lantern(b,step*.779,2.12,.607,.218,i%2?0xffefbd:0xed4424,symbol);
  }
  if(i%2===0)b.group(-w*.34,0,.399,0,()=>flowerBox(b,1.45));
  else crate(b,w*.36,0,.438);
}
export function house(ctx,x,z,w,d,yaw=0,key=null,i=0,two=true,alt=null){
  const y=alt??.06,h=two?5.52:3.189,lift=1.2+.26*C(i);
  const color=[0xac8b68,0xe4d5ae,0x947154,0xcbba92,0xe9dabc][i%5];
  const code=Math.abs(Math.round(x*21+z*13));
  const name=key||'home';
  ctx.site(name,x,z,yaw,w+.198,d+.309,h+y+lift,y-1.6);
  ctx.local(name,x,y,z,yaw,b=>{
    b.box(0,h*.5,0,w,h,d,color,i%2?PLASTER:BARK);
    b.box(0,-.452,0,w+.087,1.72,d+.067,0x797469,STONE);
    b.box(0,.405,0,w+.18,.121,d+.151,0xacaa93,STONE);
    b.box(0,h-.104,0,w+.196,.205,d+.27,frame,WOOD);
    if(two)b.box(0,2.889,0,w+.095,.17,d+.127,cedar,WOOD);
    gable(b,w+.044,d,h,1.08*lift,plaster);
    roof(b,w+.76,d+1.22,h,lift,.071,roofs[i%5]);
    for(let side of [-1,1])b.group(0,0,0,side<0?PI:0,()=>{
      eaveDetail(b,w+.72,h,d/2+.602,i);
      if(side>0&&two&&code%3===1){
        const n=Math.max(3,Math.round(w/2.16));
        if(i%3!==1)washcloth(b,((code%2)-.5)*(w-.36)/n,4.497,d/2+.521,code);
      }
    });
    for(let s of [-1,1]){
      for(let t of [-1,1])b.box(s*(w/2-.041),h*.5,t*(d/2-.024),.18,h,.163,frame,BARK);
      b.group(s*(w/2+.018),0,0,s*PI/2,()=>{
        b.box(0,1.501,0,d-.087,2.11,.035,i%2?0x734c35:plaster,i%2?BARK:PLASTER);
        windowGrid(b,.141,1.74,.07,d*.416,1.176,5,3,false);
        if(two)windowGrid(b,-.22,4.47,.05,d*.343,1.022,4,3,i%3===0);
        b.box(0,2.419,.164,d*.657,.116,.396,cedar,WOOD);
        const k=code+s+3;
        if(k%4===0||k%4===3)sill(b,.141,1.219,.139,Math.min(d*.378,1.59),k);
        if(k%3===2){
          const edge=.354*d;
          for(let r of [-1,1])b.box(edge+r*.164,1.527,.068,.042,2.013,.059,cedar,BARK);
          for(let j=0;j<6;j++)b.box(edge,.624+j*.361,.088,.505,.032,.046,light,WOOD);
          climber(b,edge-.096,2.45,.116,1.759,k);
        }
        if(k%5===0)rainChain(b,d*.417,.177,h-.124,k);
        if(two&&k%3===0){
          b.box(-.22,3.87,.146,d*.437,.074,.243,cedar,WOOD);
          washcloth(b,-.226,3.867,.269,k);
        }
        if(k%3===1)sudare(b,.141,2.379,.207,d*.457,.53+.16*(k%4),k);
        if(k%3!==2){
          b.box(0,.841,.081,d-.15,.073,.1,frame,WOOD);
          for(let t of [-1,1])b.box(t*d*.304,1.443,.057,.077,2.048,.103,cedar,BARK);
        }
        if(k%5===1)panel(b,-d*.298,1.64,.156,.472,.688,'summerPost'+k%3,.086);
        b.post(-d*.4,h*.5,.114,.054,h,bronze,METAL,6);
        for(let y of [.58,2.286,h-.194])b.post(-d*.4,y,.111,.079,.059,0x726650,METAL,7);
        b.tube([-d*.4,h-.05,.114],[-d*.4,h+.245,.311],.057,.057,bronze,METAL,6);
      });
    }
    b.group(0,0,-d/2,PI,()=>{
      b.box(0,1.473,.03,w-.34,2.07,.1,0x744f36,BARK);
      for(let j of [-1,1])windowGrid(b,j*w*.231,1.65,.089,1.364,1.237,5,3,i%3===1);
      if(two)for(let j of [-1,1])windowGrid(b,j*w*.286,4.324,.087,1.779,1.357,6,4,false);
      b.box(0,2.537,.117,w-.102,.089,.12,frame,WOOD);
      for(let j of [-1,1]){
        b.box(j*w*.104,1.503,.083,.137,2.119,.117,frame,BARK);
        const k=code+j+2;
        if(k%3!==1)sill(b,j*w*.231,1.099,.17,1.173,k);
        if(k%4===1)climber(b,j*w*.117,2.579,.166,1.184,k,false);
        if(k%5===2)panel(b,0,1.687,.103,.468,.751,'summerPost'+k%3,.092);
        if(k%3!==0){
          b.box(j*w*.231,2.43,.215,1.924,.094,.476,frame,WOOD);
          b.box(j*w*.231,2.481,.226,2.044,.064,.514,roofs[k%5],TILE);
          if(k%2===0)sudare(b,j*w*.231,2.394,.2,1.537,.474+.081*(k%6),k);
        }
        if(two&&k%2===1){
          balustrade(b,j*w*.286,3.587,.346,1.847,.593,12,light);
          if(k%3===1)washcloth(b,j*w*.286,4.176,.403,k);
        }
      }
      if(code%2)rainChain(b,-w*.409,.185,h-.141,code);
      b.post(w*.393,h*.5,.136,.059,h,0x354343,METAL,8);
      for(let a of [.61,2.31,h-.184])b.post(w*.393,a,.136,.077,.064,bronze,METAL,7);
    });
    b.group(0,0,d/2+.015,0,()=>facade(b,w,key,i,two,h));
  },103);
  const [ax,az]=mount(x,z,yaw,0,d*.5+.11);
  ctx.wall(ax,az,w,.594,y+2.9,y-.73,yaw,name);
  const [cx,cz]=mount(x,z,yaw,i%2?w*.36:-w*.34,d*.5+.4);
  ctx.wall(cx,cz,i%2?.719:1.44,.416,y+.439,y-.2,yaw,name);
  if(key)ctx.addLight(ax,az,4.91,.77);
}
export function courtyardBack(ctx){
  for(let s of [-1,1]){
    const ry=s*PI/2,w=12.8;
    const x=s*7.133;
    ctx.site('rear',x,0,ry,w+.44,3.758,6.82,-.5);
    ctx.local('garden-houses',x,0,0,ry,b=>{
      let west=s<0;
      // Complete the short gables and the unseen faces of the two townhouses.
      b.box(0,2.795,.37,w,5.89,3.066,west?0x67492e:0xdbccb0,west?BARK:PLASTER);
      b.box(0,.248,.335,w+.042,.762,3.246,0x797566,STONE);
      b.box(0,2.976,.327,w+.037,.16,3.21,frame,WOOD);
      b.box(0,5.684,.327,w+.062,.238,3.242,frame,WOOD);
      gable(b,w+.052,3.73,5.785,1.27,west?0x9b7853:plaster);
      roof(b,w+.319,4.573,5.825,1.195,.136,roofs[0]);
      for(let sign of [-1,1]){
        b.group(sign*(w*.5+.041),0,.27,sign*PI/2,()=>{
          for(let j=0;j<=5;j++)b.box((j-2.5)*.574,1.558,.033,.541,2.311,.068,west?0x65432c:0x856142,BARK);
          windowGrid(b,0,1.783,.095,1.784,1.308,6,4,west);
          windowGrid(b,.27,4.442,.067,1.278,1.063,4,3,false);
          b.box(0,2.58,.217,2.62,.124,.471,frame,WOOD);
          b.post(1.219,2.854,.148,.066,5.687,bronze,METAL,7);
          sill(b,-.291,1.196,.154,1.384,7+sign);
          climber(b,-1.203,2.613,.107,1.725,s+7);
          panel(b,.635,1.253,.203,.46,.668,'summerPost'+(west?2:0),.17);
        });
      }
      b.group(0,.214,1.921,0,()=>facade(b,w,west?'pot':'book',west?0:1,true,5.58));
    },114);
    ctx.wall(s*9.164,0,.482,12.81,5.74,-.24,0,'rear');
    ctx.wall(s*9.461,s<0?-4.35:-4.61,.534,1.475,.84,.1,0,'rear');
    ctx.addLight(s*9.378,0,5.18,.83);
  }
}
function utilityPole(b){
  b.tube([0,-.92,0],[0,7.984,0],.152,.091,0x807b70,STONE,9);
  for(let k=0;k<2;k++){
    b.box(0,7.5-.955*k,0,1.579,.09,.1,bronze,METAL);
    for(let j=-1;j<=1;j++){
      b.post(j*.632,7.602-.955*k,0,.055,.226,0xcdcbc2,TILE,6);
      b.post(j*.632,7.6-.955*k,0,.08,.072,0x647074,METAL,6);
    }
  }
  for(let j=0;j<6;j++)b.group(0,1.02,0,j*TAU/6,()=>b.panel(0,0,.148,.173,.941,'caution'));
  b.box(.21,5.582,0,.389,.793,.438,0x707778,METAL);
  b.post(.21,5.977,0,.274,.064,0x575d5c,METAL,7);
  b.beam([0,4.03,0],[.72,4.28,0],.077,.075,bronze,METAL);
  b.glow(-1.3,()=>b.box(.618,4.213,0,.62,.089,.234,0xffedad,GLASS));
}
export function powerLines(ctx,points,skipFirst=false){
  for(let i=0;i<points.length;i++){
    let [x,z]=points[i],a=points[Math.max(i-1,0)];
    if(!(skipFirst&&i===0)){
      ctx.place('utility',utilityPole,x,0,z,1,0,107);
      ctx.wall(x,z,.264,.264,7.99,-.42,0,'pole');
      ctx.addLight(x,z,4.14,.56);
    }
    if(i===0)continue;
    ctx.make('wires',b=>{
      for(let j=0;j<5;j++){
        let d=(j%3-1)*.632,h=7.709-Math.floor(j/3)*.954;
        rope(b,[x+d,h,z],[a[0]+d,h,a[1]],.39+.046*j,10,.022,0x35313a);
      }
    },81,false);
  }
}
