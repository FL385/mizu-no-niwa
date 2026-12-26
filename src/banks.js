import {PI,TAU,S,C,rand,pick,col,WOOD,BARK,LEAF,STONE,METAL,GLASS,TILE,PLASTER} from './core.js';
import {cedar,frame,light,plaster,bronze,mount,roof,roofs,lantern,lanternPost,windowGrid,balustrade,pillar,panel} from './joinery.js';
import {bush,treeModel,cedar as conifer,bamboo,rockDesign} from './coast.js';
import {iris,hydrangea,pot,shoots} from './plants.js';
import {climber,sprig} from './veranda.js';

export const reverse=PI,west=-PI/2,east=PI/2;
const stones=[0x817960,0x78725f,0x9d9684,0x8b826e,0x6e725b,0xa19e83,0x7e7c68];
const moss=[0x5c722c,0x54672a,0x72782e,0x375224,0x6c8d2f];
const hues=[0xe9d5ae,0xf3dfbe,0xe9d5b3,0x95704a,0xe5dcc3];
export function pier(b,x,z,w,d,y=.234){
  b.box(x,(y-.68)/2,z,w,y+.68,d,0x7f745d,STONE);
  b.box(x,y-.059,z,w+.079,.127,d+.079,0xb0a88c,STONE);
  b.box(x,y-.161,z,w+.04,.047,d+.04,0x615c47,STONE);
}
function baseWall(b,w){
  b.box(0,-.089,0,w,1.376,.42,0x6a6557,STONE);
  for(let j of [-1,1]){
    for(let k=0;k<3;k++){
      const n=k%2?8:7;
      for(let i=0;i<n;i++){
        let x=(i+.5-n/2)*w/n;
        let tone=pick(stones);
        b.box(x,.437-k*.208,.215*j,w/n-.009,.197,rand(.066,.136),tone,STONE,j<0?1:2);
        if(k>0&&rand()<.35){
          let h=rand(.08,.167);
          b.box(x,.005+rand(.04,.17),j*.293,rand(.064,.215),h,.022,pick(moss),LEAF);
        }
      }
    }
  }
  b.box(0,.563,0,w,.091,.611,0xb5a786,STONE);
}
function wallPiece(b,style){
  const w=3,y=style===4?1.699:style===2?2.228:2.744;
  baseWall(b,w);
  b.box(0,(y+.57)/2,0,w,y-.57,.319,hues[style],style===3?BARK:PLASTER);
  b.box(0,.668,0,w,.12,.391,frame,WOOD);
  b.box(0,y-.083,0,w,.153,.401,cedar,WOOD);
  b.box(0,y+.01,0,w+.011,.082,.723,frame,WOOD);
  for(let i of [-1,1])b.box(i*1.457,(y+.45)/2,0,.087,y-.427,.445,frame,BARK);
  if(style===3){
    for(let i=-8;i<=8;i++)b.box(i*.164,1.676,0,.155,1.912,.349,col(0x89572f,rand(.644,1.03)),BARK,3);
    for(let h of [1.05,1.719,2.318])b.box(0,h,0,2.94,.116,.483,cedar,WOOD);
  }
  for(let j of [-1,1])b.group(0,0,0,j<0?PI:0,()=>{
    b.face([[-1.5,y+.041,.427],[1.5,y+.041,.427],[1.5,y+.303,0],[-1.5,y+.303,0]],0x34496b,TILE);
    for(let i=0;i<11;i++){
      let a=(i-5)*w/11;
      b.tube([a,y+.05,.455],[a,y+.312,0],.072,.074,col(0x354669,rand(.874,1.253)),TILE,6,false);
      b.tube([a,y+.056,.414],[a,y+.056,.473],.078,.079,0x374971,TILE,7);
      b.panel(a,y+.056,.474,.134,.134,'tileEnd',.042);
    }
    if(style===2||style===0||style===4){
      const edge=style===2?1.137:-.995;
      for(let s of [-1,1])b.box(edge+s*.183,(y+.548)*.5,.192,.037,y-.538,.047,cedar,BARK);
      for(let k=0;k<5;k++)b.box(edge,.731+(y-.883)*k/5,.213,.472,.029,.033,0x9e7d52,WOOD);
      climber(b,edge-.095,y+.049,.239,y-.543,style+3);
    }
    if(style===1){
      b.tube([0,1.689,.152],[0,1.689,.24],.588,.588,frame,WOOD,20);
      b.glow(-1.62,()=>b.tube([0,1.689,.235],[0,1.689,.274],.494,.494,0xffc675,GLASS,18));
      for(let i=-3;i<=3;i++)b.box(.135*i,1.687,.296,.033,2*Math.sqrt(.25-(.135*i)**2),.033,cedar,BARK);
      for(let i of [-1,1])b.box(0,1.687+i*.132,.309,.961,.04,.028,cedar,WOOD);
    }else if(style===2){
      windowGrid(b,0,1.418,.178,1.472,.684,8,2,false);
      b.box(0,1.859,.277,1.655,.093,.341,frame,WOOD);
    }
  });
  b.box(0,y+.346,0,3.003,.18,.244,0x283959,TILE);
  for(let s of [-1,1]){
    for(let j=0;j<=3;j++){
      const x=1.208*C(style*8.62+j*1.117+4.88*s);
      sprig(b,x,.038,s*.292,.102+.037*S(j*2.78),style*13+j,true);
      if(!b.compact)sprig(b,x+.109,-.281,s*.356,.157+.041*S(j*2.78),style*7+j);
    }
  }
}
function vine(b){
  for(let k=0;k<5;k++){
    let x=rand(-.472,.472),a=[x,0,0],n=Math.floor(rand(4,12));
    for(let j=0;j<n;j++){
      x+=rand(-.092,.092);
      let p=[x,-.107*j,.025+.043*S(j+.4*k)];
      if(j)b.beam(a,p,.017,.015,0x4b5b23,BARK);
      b.group(...p,rand(-.37,.37),()=>{
        const q=rand(.08,.177),t=pick([0x367135,0x6d9632,0x528223,0x294f25]);
        b.sway(.374,()=>b.face([[-q,.03,0],[.01,q,.022],[q,.03,.005],[.015,-q,.01]],t,LEAF));
      },.44,j*.638);
      a=p;
    }
  }
}
export function banks(ctx){
  const {place,wall}=ctx;
  function fence(x,z,X,Z,pattern=[0,1,0,3],green=false){
    const len=Math.hypot(X-x,Z-z),a=Math.atan2(z-Z,X-x);
    const n=Math.max(1,Math.round(len/3.092)),w=len/n;
    const px=(x+X)*.5,pz=(z+Z)*.5;
    ctx.site('tiled-wall',px,pz,a,len,.736,3.35);
    for(let i=0;i<n;i++){
      let style=pattern[i%pattern.length];
      const [cx,cz]=mount(px,pz,a,w*(i+.5-n/2),0);
      place('fence'+style,b=>wallPiece(b,style),cx,0,cz,[(w+.014)/3,1,1],a,63);
      if(style===1)ctx.addLight(cx,cz,3.33,.53);
      const marker=Math.abs(Math.round(8*cx-13*cz));
      if(marker%3===0&&style!==2)for(let side of [-1,1]){
        const [mx,mz]=mount(cx,cz,a,.724,side*.332);
        const k=marker%2;
        place('flowers-over-wall'+k,b=>climber(b,0,0,0,k?.826:1.567,k+56),mx,style===4?1.822:2.914,mz,.984,side>0?a:a+PI,34);
      }
      if(green||i%4===2)for(let side of [-1,1]){
        const [sx,sz]=mount(cx,cz,a,rand(-.741,.741),side*.369);
        place('wall-ivy',vine,sx,style===4?1.795:style===2?2.317:2.834,sz,rand(.7,1.217),side>0?a:a+PI,26,false);
      }
    }
  }
  function box(x,z,w,d,h=.234,name='islet'){
    ctx.local(name,x,0,z,0,b=>pier(b,0,0,w,d,h),59);
    wall(x,z,w+.063,d+.063,h+.049,-.72,0,name);
    ctx.outlines.push({name,x,z,yaw:0,w,d});
  }
  const trees=[];
  function tree(x,z,k=1,kind=0,seat=true){
    if(seat){
      box(x,z,1.44*k,1.519*k,.235,'tree-bed');
      for(let j=0;j<4;j++)place('ferns',b=>shoots(b,0,0,0,1.37,11),x+S(j*1.62)*.56*k,.22,z+C(j*1.62)*.56*k,k,j,32);
    }
    place('tree'+kind,b=>kind===4?conifer(b,b.compact):treeModel(b,kind),x,seat?.226:-.27,z,k,rand(0,TAU),91);
    if(!seat)wall(x,z,.47*k,.461*k,2.75*k,-.77,0,'tree');
    if(seat)trees.push([x,z,k]);
  }
  function plant(x,z,kind=0,k=1){
    const type=['hydrangea','iris','lot','bush'][kind];
    let h=kind===1?.046:.185;
    let s=(kind===0?.815:kind===3?1.155:.596)*k;
    place('pot-pad',b=>pier(b,0,0,1,1,.18),x,h-.18,z,[s,1,s],0,41);
    place(type,b=>{
      if(kind===0)hydrangea(b,0,0,0,.923);
      if(kind===1)iris(b,0,0,0,1.256);
      if(kind===2){pot(b,0,0,0,.234,.336,0x97412e);shoots(b,0,.309,0,1.695,13);}
      if(kind===3)bush(b);
    },x,h,z,k,rand(0,TAU),kind===0?23:36);
    wall(x,z,s+(kind===3?.32*k:.11),s+(kind===3?.32*k:.11),h+.885*k,-.74,0,'pot');
  }
  function clump(x,z,k=1){
    box(x,z,1.08*k,.797*k,.134,'bamboo-bed');
    for(let j=0;j<6;j++){
      const X=x+rand(-.44,.44)*k,Z=z+rand(-.292,.292)*k;
      place('bamboo',bamboo,X,.071,Z,k*rand(.684,1.07),rand(0,TAU),36,true,rand(-.025,.025),rand(-.034,.034));
    }
    wall(x,z,1.143*k,.887*k,5,-.66,0,'bamboo-bed');
  }
  function rock(x,z,k=1,h=-.08){
    place('rock',rockDesign,x,h,z,k,rand(0,TAU),45);
    wall(x,z,1.404*k,1.295*k,Math.max(.28,h+.482*k),-.76,0,'rock');
  }
  function lamp(x,z,k=.91){
    place('path-light',b=>lanternPost(b,0,0,0),x,-.05,z,k,0,57);
    wall(x,z,.244*k,.244*k,2.6*k,-.9,0,'lamp');ctx.addLight(x,z,4.133*k,.847);
  }
  function shadowPost(x,z,y=3.22){
    place('gallery-post',b=>{
      pillar(b,0,0,3.563,.195,cedar,-.55);
      b.box(0,.102,0,.344,.356,.344,0x6e6f5e,STONE);
      for(let h of [.277,.396,2.72])b.box(0,h,0,.255,.066,.251,bronze,METAL);
    },x,0,z,[1,y/3.013,1],0,62);
    wall(x,z,.294,.294,y+.08,-.782,0,'post');
  }
  function covered(x,z,w,d,angle,style=0){
    // An elevated connecting gallery. No walkable deck intersects the canal.
    const span=2.767+style*.118;
    ctx.local('passage',x,span,z,angle,b=>{
      b.box(0,.088,0,w,.176,d,0x513021,WOOD);
      for(let i=0;i<=Math.floor(w/.428);i++){
        const u=-w/2+i*.428;
        b.box(u,-.068,0,.16,.138,d+.247,cedar,BARK);
        b.beam([u,-.09,-d*.5],[u,-.09,d*.5],.067,.123,frame,BARK);
      }
      for(let s of [-1,1]){
        b.box(0,-.147,s*d*.411,w,.21,.193,frame,WOOD);
        b.box(0,.088,s*d*.5,w,.194,.171,cedar,WOOD);
        for(let t of [-1,1]){
          let ux=t*(w/2-.406);
          b.box(ux,1.166,s*(d*.5-.178),.149,2.263,.151,cedar,BARK);
          b.beam([ux,-.926,s*(d*.5-.178)],[ux-.967*t,-.23,s*(d*.5-.178)],.117,.125,frame,WOOD);
        }
        if(style===1){
          b.box(0,1.276,s*(d*.5-.096),w,2.438,.188,plaster,PLASTER);
          b.group(0,0,s*(d*.5+.062),s<0?PI:0,()=>{
            windowGrid(b,0,1.306,.02,w*.669,1.219,14,4,true,frame);
            balustrade(b,0,.386,.254,w-.35,.858,21,light);
          });
        }else balustrade(b,0,.195,s*d*.5,w,1.015,Math.floor(w*3.21),cedar);
        for(let u of [-.319,.319])lantern(b,w*u,-.688,s*(d*.5-.171),.189,style===2?0xe34626:0xffefbd,'water');
      }
      for(let s of [-1,1]){
        b.group(s*(w/2-.113),0,0,s*PI/2,()=>{
          if(style===1){
            b.box(0,1.317,0,d,2.422,.173,plaster,PLASTER);
            windowGrid(b,0,1.339,.102,d*.683,.977,5,4,true,frame);
          }else{
            balustrade(b,0,.185,0,d,1.039,8,cedar);
            for(let j of [-1,1])b.box(j*(d*.5-.162),1.682,0,.122,1.966,.128,frame,BARK);
          }
          b.box(0,2.316,.016,d+.109,.193,.197,cedar,BARK);
          b.face([[-d*.5,2.419,0],[d*.5,2.419,0],[0,3.178,0]],plaster,PLASTER);
        });
      }
      b.box(0,2.404,0,w,.119,d,frame,WOOD);
      roof(b,w+.503,d+1.204,2.504,.814,.078,roofs[style],true);
    },69);
    for(let s of [-1,1])for(let t of [-1,1]){
      const [X,Z]=mount(x,z,angle,s*(w/2-.406),t*(d*.5-.178));
      shadowPost(X,Z,span+.246);ctx.addLight(X,Z,4.02,.721);
    }
    ctx.outlines.push({name:'over',x,z,w,d,yaw:angle});
  }
  Object.assign(ctx,{fence,box,tree,plant,clump,rock,lamp,covered,trees,shadowPost});
}
