import {PI,TAU,S,C,H,L,EDGE,rand,pick,col,add,WOOD,BARK,LEAF,STONE,METAL,GLASS,TILE,CLOTH,PLASTER,FLOOR} from './core.js';
import {iris,hydrangea,shoots,weeds} from './plants.js';
const timber=0x5a3521,deep=0x351f17,beam=0x442618,cream=0xf4e2b3,lightWood=0x9c6436,bronze=0x314f45;
const tiles=[0x2b385a,0x323d65,0x36466c,0x2b3b62,0x374867];
const stones=[0x686955,0xbeb696,0xaaa48a,0xc5c4a5,0x717054,0x625a48,0xc5ba97,0x746f65];

function plinth(b,x,z,w,d,h=.42){
  b.box(x,(h-.65)/2,z,w,h+.65,d,0x807959,STONE);
  b.box(x,h-.045,z,w+.075,.09,d+.075,0xc0b699,STONE);
}
function foundation(b,w,y=.555){
  b.box(0,-.063,-.03,w,1.14,.31,0x706451,STONE);
  for(let j=0;j<3;j++){
    let n=Math.floor(w*5.73)+j;
    for(let i=0;i<n;i++)b.box(w*((i+.5)/n-.5),y-.105-j*.213,.176,w/n-.006,.208,rand(.133,.201),pick(stones),STONE);
  }
  // Irregular repairs and small pale corners break up the waterline.
  for(let i=0;i<Math.floor(w*3.1);i++){
    let x=(i+.407+.225*S(i*2.8+w))/Math.floor(w*3.1)-.5;
    let z=.247+.015*C(i*3.71);
    b.box(x*w,y-.059-.242*(.5+.5*C(2.16*i)),z,.086+.033*S(i),.098,.076,
      i%3?0xd7cdaa:0x635b48,STONE);
  }
  b.box(0,y,.09,w+.03,.059,.257,0x958567,STONE);
}
function plank(b,x,y,z,w,h,d=0.13,c=timber){b.box(x,y,z,w,h,d,c,WOOD)}
function upright(b,x,y,z,w,h,d=.13,c=beam){b.box(x,y,z,w,h,d,c,BARK)}
function lampWindow(b,x,y,z,w,h,cols=6,rows=5,strength=.78){
  b.glow(strength,()=>b.box(x,y,z,w,h,.03,0xffcc78,GLASS,2));
  for(let j=0;j<=cols;j++){
    const size=(j===0||j===cols)?.084:.022;
    upright(b,x-w/2+w*j/cols,y,z+.033,size,h+.075,.047,j%3===0?deep:timber);
  }
  for(let j=0;j<=rows;j++){
    const size=j===0||j===rows?.064:.021;
    plank(b,x,y-h/2+h*j/rows,z+.031,w+.02,size,.048,j%3===0?deep:timber);
  }
}
function lantern(b,x,y,z,r=.198,key='water') {
  b.post(x,y+.296,z,.012,.26,deep,METAL,6);
  b.group(x,y,z,0,()=>{
    let arr=[[-1,.42],[-.86,.75],[-.53,.945],[0,1],[.55,.957],[.86,.72],[.97,.41]].map(([v,w])=>[v*r*1.2,w*r]);
    b.glow(.88,()=>b.lathe(0,0,0,arr,0xffe3a1,CLOTH,12));
    for(let i of [-1,1]){
      b.post(0,1.136*r*i,0,r*.532,.32*r,0x822218,METAL,10);
      b.post(0,1.308*r*i,0,r*.476,.086*r,0x3d281d,WOOD,10);
    }
    for(let i=0;i<8;i++){
      let v=(i-3.5)/4.1;
      b.post(0,v*r*1.1,0,r*(1.003-.227*v*v),.028*r,0xeec18a,CLOTH,12);
    }
    for(let i=0;i<2;i++)b.group(0,0,0,i*PI,()=>{
      const n=8;
      for(let j=0;j<n;j++){
        let a=(j/n-.5)*1.62,q=((j+1)/n-.5)*1.62,m=1.022*r;
        b.glow(.81,()=>b.face([[S(a)*m,-r*.718,C(a)*m],[S(q)*m,-r*.718,C(q)*m],[S(q)*m,r*.718,C(q)*m],[S(a)*m,r*.718,C(a)*m]],0xffebbd,CLOTH,key,[[j/n,0],[(j+1)/n,0],[(j+1)/n,1],[j/n,1]]));
      }
    });
  });
}
function rail(b,w,y,z,h,n){
  for(let j=0;j<=n;j++)upright(b,-w*.5+w*j/n,y,z,.033,h,.047,timber);
  for(let s of [-1,1])plank(b,0,y+s*h*.5,z,w,.071,.102,beam);
}

// Curved eave, ceramic half-round runs, ridge caps and end medallions.
function eave(b,w,y,z,depth,lift,curve,n,detail=true){
  if(b.compact)detail=false;
  const step=w/n;
  const raise=x=>curve*Math.pow(Math.abs(x*2/w),3.05);
  const off=t=>lift*(t*.55+t*t*.45);
  const point=(x,t)=>[x,y+raise(x)+off(t),z-t*depth];
  const r=step*.294;
  for(let i=0;i<n;i++){
    let x=-w/2+i*step,q=x+step;
    let a=point(x,0),d=point(q,0);
    const seg=detail?3:2;
    let c=pick(tiles);
    for(let j=0;j<seg;j++){
      let t=j/seg,u=(j+1)/seg;
      let p=point(x,t),m=point(q,t),l=point(q,u),o=point(x,u);
      b.face([p,m,l,o],c,TILE);
      b.tube(p,o,r,r,col(c,1.21),TILE,detail?7:5,false,.1);
      if(detail)b.beam(add(p,[0,.013,0]),add(m,[0,.013,0]),.038,.021,col(c,1.21),TILE);
    }
    b.tube(a,add(a,[0,0,.046]),r*1.23,r*1.23,col(c,1.33),TILE,8);
    if(detail)b.panel(x,a[1],z+.047,r*1.983,r*1.983,'tileEnd',.238);
    b.beam(add(a,[0,-.105,-.052]),add(d,[0,-.105,-.052]),.156,.145,0x392524,WOOD);
    if(detail||i%2===0){
      let center=x+step*.5;
      let start=add(point(center,0),[0,-.185,-.094]),end=add(point(center,1),[0,-.185,0]);
      b.beam(start,end,.096,.135,0x75452d,WOOD);
      b.box(center,start[1],start[2]+.052,.091,.122,.042,0xffedc1,PLASTER);
    }
    b.face([add(a,[0,-.078,-.042]),add(point(x,1),[0,-.082,0]),add(point(q,1),[0,-.082,0]),add(d,[0,-.078,-.042])],timber,WOOD);
  }
  b.tube(point(w/2,0),point(w/2,1),r*1.12,r*1.12,tiles[1],TILE,7);
  for(let s of [-1,1]){
    const x=w*.5*s;
    let p=point(x,0),q=point(x,1);
    b.beam(add(p,[0,-.016,.015]),add(q,[0,-.02,0]),.088,.21,0x26334e,TILE);
    b.tube(add(p,[0,.085,0]),add(q,[0,.083,0]),.065,.077,0x3a4d78,TILE,8);
  }
}
function wallWing(b,w,isRight,isFront) {
  foundation(b,w);
  plank(b,0,.625,.114,w,.111,.124,beam);
  // Each face owns its half of the wall. The opposite backing must
  // finish at the centre plane, behind the exposed wooden uprights.
  b.box(0,1.639,.047,w,2.026,.125,0xe1cfa7,PLASTER);
  for(let i of [-1,1])upright(b,i*(w*.5-.031),1.61,.12,.148,2.18,.13);
  for(let i of [-1,1])upright(b,i*w*.355,1.608,.118,.114,2.044,.096,0x5d341e);
  plank(b,0,2.62,.105,w,.174,.196,0x4f2b1b);
  plank(b,0,2.74,.166,w+.051,.081,.242,0x72442c);
  if(isRight){
    b.box(-.61,1.701,.174,.674,1.391,.054,deep,WOOD);
    b.panel(-.61,1.701,.205,.599,1.31,'ramune',.146);
    b.box(.398,1.931,.158,.856,.91,.073,timber,BARK);
    b.panel(.398,1.93,.20,.81,.87,'ice',.08);
    for(let j=0;j<3;j++)b.beam([.15+j*.29,2.411,.198],[.15+j*.29,2.322,.198],.027,.027,deep,METAL);
  }else{
    upright(b,0,1.58,.145,.067,2.053,.07,deep);
    // Circular shoji and its dark turned wood surround.
    b.tube([0,1.542,.156],[0,1.542,.211],.652,.652,0x331c16,WOOD,20);
    b.glow(.66,()=>b.tube([0,1.542,.213],[0,1.542,.214],.524,.524,0xffc46f,GLASS,20));
    for(let j=-3;j<=3;j++){
      let x=.14*j,h=Math.sqrt(.534**2-x*x)*2;
      upright(b,x,1.542,.237,j%3?.032:.073,h,.047,beam);
    }
    for(let j=-2;j<=2;j++){
      let x=.207*j,h=Math.sqrt(.534**2-x*x)*2;
      plank(b,0,1.542+x,.233,h,.039,.05,deep);
    }
    for(let j=0;j<20;j++){
      const point=a=>[.585*S(a),1.542+.585*C(a),.248];
      b.beam(point(j*TAU/20),point((j+1)*TAU/20),.13,.107,timber,WOOD);
    }
  }
  if(isFront)eave(b,w+.2,2.89,.341,.46,.192,.027,15,true);
  else eave(b,w+.2,2.89,.341,.46,.192,.027,15,false);
}
function door(b,sign) {
  b.group(sign*1.596,0,-.08,sign*(PI-.133),()=>{
    const w=1.558;
    b.group(0,0,w*.5,0,()=>{
      for(let j=0;j<8;j++){
        let z=((j+.5)/8-.5)*w;
        b.box(0,1.445,z,.106,3.002,w/8-.009,col(0x5e3925,rand(.793,1.109)),BARK);
      }
      for(let s of [-1,1]){
        b.box(0,1.473,s*(w*.5-.025),.155,3.029,.071,0x362216,BARK);
        for(let y of [.428,1.542,2.698]){
          b.box(s*.064,y,0,.058,.146,w,0x322722,METAL);
          for(let i=0;i<6;i++){
            const z=((i+.5)/6-.5)*w;
            b.tube([s*.093,y,z],[s*.119,y,z],.032,.021,0x5f5348,METAL,5);
            if(y===1.542){
              // Oxidised bronze nail heads midway between the iron straps.
              b.tube([s*.052,1.024,z],[s*.084,1.024,z],.078,.069,0x28463a,METAL,6);
              b.tube([s*.084,1.024,z],[s*.139,1.024,z],.071,.029,0x476443,METAL,4);
              b.tube([s*.137,1.024,z],[s*.147,1.024,z],.033,.024,0xb8dca9,METAL,4);
            }
          }
        }
        for(let j of [-1,1])b.box(s*.079,1.554,.61*j,.027,2.404,.034,0x41251a,WOOD);
      }
    });
  });
}

export function gate(b){
  b.group(0,0,-H,0,()=>{
    b.base.scale({x:1,y:.957,z:1});
    for(let s of [-1,1]){
      let x=s*1.794;
      plinth(b,x,0,.545,.596,.327);
      upright(b,x,1.997,0,.415,3.389,.447,0x4d2c1d);
      for(let y of [.432,.719,2.877,3.242]){
        let size=y<1?.468:.45;
        b.box(x,y,0,size,y<1?.147:.102,size+.028,y<1?bronze:deep,METAL);
      }
      b.box(x,.344,0,.494,.084,.502,0x5b8d79,METAL);
      for(let j of [-1,1]){
        upright(b,x+.144*j,1.719,.221,.035,2.544,.046,timber);
        b.box(x,3.396,j*.218,.63,.17,.254,timber,WOOD);
        b.beam([x,3.071,j*.062],[x,3.658,j*.884],.165,.197,0x5d3424,WOOD);
      }
      b.box(x,3.493,0,.425,.204,1.634,deep,WOOD);
      for(let j of [-1,1]){
        b.box(x,3.659,j*.364,.823,.145,.276,0x78482d,WOOD);
        b.box(x,3.755,j*.427,1.105,.088,.335,timber,WOOD);
      }
      door(b,s);
      for(let side of [-1,1]) {
        b.group(s*3.666,0,side*.012,side>0?0:PI,()=>wallWing(b,3.414,s===1,side>0));
      }
    }
    for(let s of [-1,1]){
      plank(b,0,3.141,s*.129,4.098,.316,.212,0x57311f);
      plank(b,0,2.971,s*.188,3.758,.085,.136,deep);
      b.group(0,3.247,s*.259,s>0?0:PI,()=>{
        b.box(0,0,0,1.21,.476,.12,0x33191a,WOOD);
        b.panel(0,0,.064,1.135,.395,'gate',.116);
      });
      plank(b,0,3.643,s*.451,4.966,.205,.209,0x54321e);
      b.group(0,0,0,s>0?0:PI,()=>eave(b,5.36,3.924,1.085,1.117,.758,.257,22,true));
    }
    b.box(0,3.579,0,4.57,.175,1.192,0x54311b,WOOD);
    for(let i=-9;i<=9;i++)b.box(i*.236,3.452,0,.058,.098,1.34,timber,WOOD);
    for(let i=-2;i<=2;i++)plank(b,0,3.435,i*.286,4.55,.07,.036,timber);
    for(let j=0;j<22;j++){
      const ridge=x=>[x,4.697+.253*Math.pow(Math.abs(x/2.68),3),0];
      let a=ridge(j*5.36/22-2.68),q=ridge((j+1)*5.36/22-2.68);
      b.beam(a,q,.283,.235,0x21314d,TILE);
      b.tube(add(a,[0,.154,0]),add(q,[0,.154,0]),.104,.104,0x3f5076,TILE,8);
    }
    for(let i of [-1,1])b.box(i*2.647,5.022,0,.132,.46,.34,0x303e61,TILE);
    plank(b,0,3.228,-1.136,3.693,.318,.168,0x4c311d);
    b.box(0,3.334,-.776,3.74,.096,1.121,0x684429,WOOD);
    for(let i=-7;i<=7;i++)b.box(i*.243,3.232,-.748,.062,.085,1.264,0x937455,WOOD);
    for(let i=0;i<5;i++)plank(b,0,3.23,-.245-i*.24,3.724,.056,.046,0x905b32);
    // Continue the coffered ceiling across the lantern bay.
    for(let j=-7;j<=7;j++){
      b.box(j*.243,2.963,-.896,.072,.117,1.188,0x96734b,WOOD);
      b.box(j*.243,2.948,-1.492,.053,.058,.021,cream,PLASTER);
    }
    for(let j=0;j<5;j++)plank(b,0,2.985,-.366-j*.272,3.707,.127,.064,0x906c43);
    b.box(0,3.077,-.907,3.556,.094,1.217,0x45321c,WOOD);
    plank(b,0,2.871,-1.332,3.672,.144,.169,0x5b3e27);
    lantern(b,0,2.814,-.579,.199);
  });
}

function siding(b,w,h,y,z,c=timber) {
  const n=Math.ceil(w/.168);
  for(let i=0;i<n;i++)upright(b,-w/2+(i+.5)*w/n,y,z,w/n-.008,h,.083,col(c,rand(.785,1.1)));
}
function storey(b,w,y,pale,sign=1){
  b.group(0,y,0,0,()=>{
    b.box(0,1.34,-.566,w,2.84,1,pale?0xded2ae:0x6b4734,pale?PLASTER:BARK);
    for(let y of [.018,.28,2.32,2.56])plank(b,0,y,.038,w+.02,.142,.174,pale?0xb8aa87:0x422317);
    let n=Math.round(w/2.47);
    for(let i=0;i<n;i++){
      let x=-w/2+(i+.5)*w/n;
      b.group(x,0,.0,0,()=>{
        let W=w/n;
        if(pale){
          b.box(0,1.421,.02,W*.564,1.357,.109,0x948972,STONE);
          b.box(0,1.429,.082,W*.454,1.085,.067,0x4a3d35,WOOD);
          b.box(0,1.429,.149,W*.364,1.023,.086,0x292c2d);
          for(let side of [-1,1]){
            upright(b,side*W*.336,1.42,.11,W*.158,1.144,.142,0xc7b898);
            for(let y of [.97,1.874])b.box(side*W*.334,y,.196,W*.103,.052,.042,0x594b39,METAL);
          }
          rail(b,W*.396,1.42,.204,.995,7);
          plank(b,0,2.061,.14,W*.784,.112,.27,0x998c6b);
        }else{
          b.box(0,1.467,.026,W*.927,1.788,.124,0xc7a579,PLASTER);
          b.box(0,1.306,.109,W*.83,1.383,.087,0x392f2c);
          for(let j=-4;j<=4;j++)upright(b,j*W*.091,1.343,.171,.031,1.34,.04,0x775441);
          for(let j=-2;j<=2;j++)plank(b,0,j*.257+1.344,.178,W*.79,.034,.041,0x72482b);
          for(let j of [-1,0,1])upright(b,j*W*.424,1.353,.182,.078,1.539,.076,beam);
          plank(b,0,.598,.27,W,.099,.57,0x40281d);
          b.group(0,0,0,0,()=>rail(b,W*.977,.984,.501,.756,12));
          if(i===1||i===n-1){
            let k=i===1?'tenugui':'stripe';
            b.box(.105,1.216,.522,.814,.929,.03,0xbda780,CLOTH);
            b.panel(.105,1.216,.54,.81,.93,k,.152);
          }
        }
        upright(b,W*.493,1.319,.04,.14,2.622,.196,pale?0xaa9b7e:deep);
      });
    }
    eave(b,w+.203,2.773,.916,1.515,.719,.093,Math.round(w/.275),false);
    b.box(0,3.022,-.748,w,.864,1.09,0x47362b,WOOD);
    for(let s of [-1,1]){
      b.group(s*w/2,0,-1.41,s*PI/2,()=>{
        let c=pale?0xd8cbab:0x784e34;
        b.box(0,1.283,0,3.678,2.998,.098,c,PLASTER);
        b.face([[-1.997,2.71,0],[1.977,2.71,0],[0,3.999,0]],c,PLASTER);
        for(let j of [-1,1])b.beam([j*2,2.768,.046],[0,4.08,.046],.165,.157,tiles[1],TILE);
        b.post(0,3.305,.065,.127,.21,0x473526,BARK);
      });
    }
  });
}
export function eastAndWest(b,side){
  b.group(side*EDGE,0,0,-side*PI/2,()=>{
    const west=side<0;
    if(west){
      storey(b,L,3.022,false);
      b.box(0,1.341,-.117,L,3.643,.085,0x251916,BARK);
      siding(b,L,3.49,1.208,-.026,0x533321);
      for(let j=-3;j<=3;j++){
        let x=j*1.89;
        b.group(x,0,.032,0,()=>{
          if(Math.abs(j)%2===1||j===0){
            lampWindow(b,0,1.605,.03,1.619,1.91,8,6,j===1?-.83:j===3?-1.17:.67);
            siding(b,1.632,.471,.65,.132,0x5e3720);
          }else{
            b.box(0,1.5,.049,1.702,2.11,.06,0x261813,WOOD);
            for(let i=-8;i<=8;i++)upright(b,i*.09,1.5,.11,.055,1.995,.068,timber);
            plank(b,0,1.923,.14,1.63,.084,.061);
          }
          upright(b,.943,1.523,.134,.151,3.037,.201,beam);
        });
      }
      plank(b,0,2.684,.148,L,.159,.285);
      b.box(0,2.878,.058,L,.226,.193,0xe0c594,PLASTER);
      for(let i=-6;i<=6;i++)upright(b,i*.965,2.862,.156,.091,.421,.168);
      eave(b,L,3.056,.846,.958,.482,0,52,true);
      b.box(0,-.29,.166,L,1.03,.907,0x544837,STONE);
      for(let j=0;j<4;j++)plank(b,0,.256,.098+.185*j,L,.102,.18,col(timber,.94+j*.083));
      for(let i=-8;i<=8;i++)upright(b,i*.768,.015,.721,.11,.59,.101);
      for(let j of [-4.67,.51,4.63]){
        plinth(b,j,.922,1.46,.47,.185);
        plinth(b,j,1.228,1.25,.269,.05);
      }
      for(let x of [-5.1,2.78]){
        b.group(x,.309,.483,0,()=>{
          b.box(0,.292,0,.89,.57,.29,0xa87d42,WOOD);
          b.box(0,.51,0,.929,.067,.322,deep,WOOD);
          for(let y of [.192,.43])b.box(0,y,.156,.911,.023,.021,timber,WOOD);
          b.panel(0,.26,.157,.294,.222,'news');
        });
      }
      lantern(b,4.782,2.431,.53,.183);
    }else{
      b.group(1.274,0,0,0,()=>storey(b,L-2.548,3.059,true));
      // The gap between upper storeys reveals the gable of a distant kura.
      b.group(5.43,-.528,.907,PI/2,()=>{
        b.box(0,3.642,0,3.514,.426,.658,0xdbcba5,PLASTER);
        b.box(0,3.611,-.283,3.514,.492,.989,0xcfbd99,PLASTER);
        b.box(0,3.358,-.221,3.61,.133,1.169,0x6f4d32,WOOD);
        b.face([[1.862,3.825,-.79],[-1.862,3.825,-.79],[0,4.759,-.79]],0xe3d2a3,PLASTER);
        for(let s of [-1,1]){
          b.face([[0,4.923,.378],[1.981*s,3.89,.378],[1.981*s,3.89,-.924],[0,4.923,-.924]],0x323e5a,TILE);
          b.beam([1.981*s,3.89,-.924],[0,4.923,-.924],.164,.161,0x263753,TILE);
          b.beam([1.931*s,3.86,.416],[1.931*s,3.86,-.928],.199,.148,0x344568,TILE);
        }
        b.beam([0,4.966,.375],[0,4.966,-.925],.211,.151,0x323a52,TILE);
        b.face([[-1.862,3.825,.356],[1.862,3.825,.356],[0,4.759,.356]],0xe7d7b3,PLASTER);
        for(let sign of [-1,1]){
          b.beam([sign*1.98,3.793,.39],[0,4.804,.39],.189,.139,0x403f43,WOOD);
          b.beam([sign*1.98,3.91,.39],[0,4.921,.39],.431,.142,0x2e3955,TILE);
        }
        for(let i=-1;i<=1;i++)b.box(.109*i,4.154,.399,.058,.249,.039,0x564838,WOOD);
        for(let i=-1;i<=1;i++)b.box(.109*i,4.154,-.806,.058,.249,.039,0x564838,WOOD);
        for(let i=-7;i<=7;i++)b.box(i*.234,3.271,-.206,.085,.144,1.178,timber,BARK);
        for(let s of [-1,1])b.box(0,3.173,-.225+s*.415,3.513,.183,.178,beam,WOOD);
        plinth(b,-1.527,-.511,.337,.686,.746);
        for(let v of [-.37,-.659])b.box(-1.527,.881,v,.211,.116,.206,0x415b50,METAL);
        b.box(-1.527,1.842,-.37,.169,2.594,.181,timber,BARK);
        b.box(-1.527,1.843,-.659,.169,2.622,.181,beam,BARK);
        b.box(-1.527,3.084,-.43,.296,.149,.854,timber,BARK);
        b.beam([-1.525,2.492,-.66],[-.832,3.121,-.66],.123,.116,timber,WOOD);
        b.beam([.908,2.391,-.66],[.092,3.112,-.66],.119,.124,timber,WOOD);
        b.post(0,4.976,.283,.123,.165,0x35415c,TILE,8);
      });
      // The shop leaves a recess behind the awning.
      b.box(0,1.23,-.967,L,3.68,.191,0x3b2e21,WOOD);
      b.box(0,-.211,-.097,L,.872,1.042,0x92866f,STONE);
      for(let [x,w] of [[-4.16,4.48],[5.133,2.534]]){
        b.group(x,0,0,0,()=>{
          b.box(0,1.711,-.352,w,2.814,.74,0xddcca4,PLASTER);
          foundation(b,w,.603);
          for(let i of [-1,1])upright(b,i*(w/2-.044),1.778,.065,.141,2.63,.186,0x896044);
          plank(b,0,2.855,.104,w,.144,.147,0x6e4731);
          if(w>3){
            b.box(.472,1.39,.075,2.523,1.598,.112,0x4a3726,BARK);
            for(let i=-6;i<=6;i++)upright(b,.472+i*.196,1.408,.167,.122,1.547,.097,0x744032);
            for(let i of [-1,1])plank(b,.471,1.45+i*.573,.221,2.549,.113,.087,beam);
            plank(b,.471,2.266,.181,2.676,.124,.304,0x9f8960);
            for(let i of [-1,1])b.box(.46+i*.669,1.379,.225,.095,.04,.082,deep,METAL);
          }else{
            b.box(0,1.675,.078,1.77,1.87,.11,0x392c27,BARK);
            rail(b,1.765,1.675,.161,1.88,12);
            b.panel(.23,1.604,.189,.673,1.123,'soda',.22);
          }
          eave(b,w,2.99,.525,.678,.39,.039,Math.ceil(w/.247),true);
        });
      }
      // Low warehouse lattice in relief.
      b.group(-1.245,0,.045,0,()=>{
        b.box(0,1.118,-.152,2.451,1.94,.331,0x303743,PLASTER);
        b.box(0,2.493,-.154,2.451,.82,.318,0xd8c299,PLASTER);
        for(let s of [-1,1])for(let j=-5;j<=5;j++){
          let v=j*.442;
          let a=Math.max(-1.209,-.893-v),q=Math.min(1.209,.893-v);
          if(q-a<.08)continue;
          b.beam([a,1.12+s*(a+v),.039],[q,1.12+s*(q+v),.039],.035,.034,0xd5cfb5,PLASTER);
        }
        plank(b,0,2.02,.031,2.456,.093,.12,0xb3a486);
      });
      for(let j of [-4.94,-2.883,-1.58,4.8]){
        plinth(b,j,.331,1.458,.758,.179);
      }
      for(let k=0;k<3;k++){
        let x=-2.731+.026*k;
        b.box(x,.383+.393*k,.38,.694,.39,.527,0x915934,WOOD);
        for(let j of [-.12,.121])b.box(x,.383+.393*k+j,.65,.695,.046,.037,0x503421,WOOD);
        if(k===2)b.panel(x,.409+k*.393,.652,.29,.157,'news');
      }
      eave(b,5.11,3.37,.524,.713,.365,.036,21,true);
    }
  });
}

export function cables(b){
  const X=-3.908,Z=-3.88;
  b.group(X,0,Z,0,()=>{
    b.tube([0,-.59,0],[0,7.997,0],.144,.104,0x827f78,STONE,12);
    for(let y of [.16,.45,1.499,3.,4.43,5.24,6.47,7.454])b.post(0,y,0,.159,.075,0x4b4b45,METAL);
    for(let j=0;j<8;j++)b.group(0,1.003,0,j*TAU/8,()=>b.panel(0,0,.147,.122,1.013,'caution'));
    for(let i=0;i<3;i++)b.group(0,2.093,0,i*TAU/3,()=>{
      b.box(0,0,.13,.229,.6,.07,0x434544,METAL);b.panel(0,0,.17,.227,.595,'address',.16);
    });
    b.post(.175,5.714,.189,.214,.721,0x747d80,METAL,12);
    for(let i of [-1,1])b.post(.175,5.714+i*.332,.189,.235,.054,0x565e65,METAL);
    for(let i=0;i<2;i++){
      b.box(0,6.534+i*.969,0,1.486,.069,.123,0x505763,METAL);
      for(let side of [-1,1])b.beam([0,5.99+i*.969,0],[side*.596,6.527+i*.969,0],.037,.031,0x3a474b,METAL);
    }
    for(let j=0;j<5;j++){
      let x=(j%3-1)*.632,y=7.709-Math.floor(j/3)*.954;
      b.post(x,y-.12,0,.05,.197,0xc6c3ad,TILE,6);
      b.post(x,y-.1,0,.082,.071,0x6d7774,METAL,6);
      let wire=t=>[x-1.26*t,y-S(PI*t)*(.405+.059*j),-t*15.86];
      for(let k=0;k<14;k++)b.tube(wire(k/14),wire((k+1)/14),.012,.012,0x282934,METAL,4,false);
    }
    b.beam([0,4.811,0],[.325,4.618,.207],.056,.056,0x47484a,METAL);
    b.beam([.325,4.618,.207],[.532,4.618,.218],.048,.048,0x464848,METAL);
    b.lathe(.529,4.371,.224,[[0,.185],[.072,.179],[.192,.069],[.261,.046]],0x494648,METAL,10);
    b.glow(.633,()=>b.oval(.533,4.364,.224,.105,.089,.105,0xffeeba,GLASS,8,5));
  });

}

export function pool(b){
  b.box(0,-.609,0,12,.104,L,0xffffff,FLOOR,16);
  for(let [x,z,s] of [[-3.82,-5.3,.96],[-3.97,-4.65,.74],[-2.58,-5.81,.72],[4.25,-1.8,.91],[-4.01,4.26,1.17],[4.68,4.81,1.18],[4.12,-5.92,.92]]){
    plinth(b,x,z,.761*s,.596*s,.15);
    hydrangea(b,x,.15,z,s,true);
  }
  for(let [x,z] of [[-3.22,-5.74],[-2.69,-5.55],[-4.12,-4.12],[3.886,-1.708],[-4.2,.34],[-4.42,1.94],[4.22,5.57]]){
    iris(b,x,.043,z,1.19);weeds(b,x,z);
  }
  for(let [x,z] of [[1.492,.87],[1.614,-1.26],[-1.49,-.615],[-1.383,1.54],[4.51,-.727],[-4.28,1.064],[2.415,5.715],[-3.224,2.475]])weeds(b,x,z);
  for(let j=0;j<4;j++)b.group(4.025+j*.146,.16,-5.85,j*.2,()=>shoots(b,0,0,0,1.6));
}

export function daruma(b){
  b.oval(0,.2,0,.236,.234,.201,0xb82e17,WOOD,10,7);
  b.oval(0,.274,.141,.174,.126,.048,0xe5c492,PLASTER,9,5);
  for(let s of [-1,1]){
    b.oval(s*.065,.286,.183,.054,.048,.014,0xfff2cd,PLASTER,8,4);
    b.oval(s*.068,.287,.196,.021,.027,.011,0x171719,GLASS,7,3);
    b.beam([s*.02,.343,.19],[s*.136,.368,.175],.026,.019,0x301811,WOOD);
  }
  b.panel(0,.126,.199,.14,.138,'seal',.06);
}

export function sunkenSteps(b){
  // Below the shop, a line of ashlar is visible through the shallow water.
  for(let i=0;i<8;i++){
    const z=-.581+i*.622;
    const top=-.454+.014*S(i*4.19);
    b.box(3.378,(top-.571)*.5,z,.314,top+.571,.616,col(0xe6ddb4,.946+.049*C(i*7.53)),STONE);
    b.box(3.389,top-.019,z,.343,.038,.606,0xeae5ce,STONE);
    b.box(3.106,-.516,z,.221,.086,.618,0x99a792,STONE);
  }
  for(let [x,z] of [[3.106,.14],[3.175,1.929],[3.111,2.542],[3.672,3.42],[3.649,-.52]]){
    for(let j=0;j<11;j++){
      let a=j*2.4+z,h=.179+.106*S(11.2*j+z);
      let p=[x+.102*C(a),x<3.3?-.483:-.552,z+.098*S(a)];
      let q=add(p,[.056*C(a),h*.66,.041*S(a)]);
      let tip=add(q,[.059+.024*C(a),h*.34,-.041]);
      b.sway(.93,()=>{
        b.beam(p,q,.035,.018,j%3?0x3e9e53:0x4fa752,LEAF,a);
        b.beam(q,tip,.032,.012,j%3?0x77c84c:0xa7da56,LEAF,a);
      });
    }
  }
}
