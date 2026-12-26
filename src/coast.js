import {S,C,rand,pick,col,BARK,STONE,LEAF} from './core.js';
const rock=[0x606d66,0x737977,0x5d6362,0x787c70,0x495558];
export const rockDesign=b=>{
  b.oval(0,.03,0,.78,.51,.66,(i,j)=>col(rock[(i*3+j)%rock.length],.91+i*.056),STONE,7,4);
  b.oval(.44,0,.36,.42,.34,.46,0x626c65,STONE,6,3);
};
function crown(b,x,y,z,r,green,detail){
  b.sway(.5,()=>{
    b.oval(x,y,z,r*.913,r*.652,r*.86,(i,j)=>col(green,.67+i*.13+.07*S(j*2.59)),LEAF,8,4);
    if(detail)for(let i=0;i<31;i++){
      let a=i*2.4,l=rand(-.998,1.344),q=r*C(l)*rand(.79,.998);
      b.group(x+S(a)*q,y+.57*r*S(l),z+C(a)*q,a,()=>{
        const tone=col(green,rand(.672,1.32)+.186*S(l));
        b.box(0,0,0,r*rand(.196,.431),r*.217,r*.279,tone,LEAF);
        if(i%3===0)b.box(.102*r,.093*r,.149*r,r*.226,r*.144,r*.209,col(tone,1.117),LEAF);
      },rand(-.37,.16),rand(-.48,.19));
    }
  });
}
export function treeModel(b,index){
  const side=index%2?-1:1;
  let c=[0x5a4027,0x61472f,0x523c28,0x614026][index%4];
  let hues=[[0x618f28,0x81ac28,0x93b623],[0x226343,0x397c36,0x639730],[0x427322,0x6d982a,0x76ac37],[0x27543c,0x3a7340,0x649936]][index%4];
  b.tube([0,-.38,0],[.096*side,2.18,0],.255,.164,c,BARK,7);
  b.beam([.096*side,1.99,0],[.024,3.79,.21],.221,.194,c,BARK);
  for(let i=0;i<4;i++){
    let a=i*1.75;
    b.tube([0,.46,0],[.54*S(a),-.17,.58*C(a)],.119,.071,c,BARK,5,false);
  }
  for(let k=0;k<7;k++){
    let a=2.4*k+side*.4,h=2.76+.263*k,x=S(a)*(1.26-.118*k),z=C(a)*(1.26-.115*k);
    b.tube([.076*side,1.52+k*.287,0],[x,h,z],.137,.043,c,BARK,6,false);
    for(let j of [-1,1])b.tube([x*.83,h-.14,z*.83],[x+.447*C(a)*j,h+.453,z-.447*S(a)*j],.055,.019,c,BARK,5,false);
    crown(b,x,h+.465,z,k>4?1.15:1.17,hues[k<2?0:k<5?1:2],!b.compact);
  }
}
export function cedar(b,small=false){
  b.tube([0,-.55,0],[0,6.8,0],.252,.105,0x4f3a27,BARK,7);
  for(let k=0;k<5;k++){
    let r=1.54-.185*k,h=2.4+k*1.027;
    b.sway(.38,()=>b.tube([0,h,0],[0,h+2.87,0],r,.02,
      j=>col(k<2?0x1b5238:0x367144,.86+.18*C(j*1.3)),LEAF,small?6:9,true,k*.82));
    if(!small)for(let q=0;q<7;q++){
      let a=q*2.4+k;
      b.sway(.46,()=>b.tube([r*.79*S(a),h-.174+.024*q,r*.79*C(a)],[.32*S(a),h+.92,.28*C(a)],.475,.064,
        col(k<2?0x215741:0x408049,rand(.8,1.11)),LEAF,5,true));
    }
  }
}
export function bamboo(b){
  const c=pick([0x6f902b,0x788c37,0x658139,0x719b46]);
  b.tube([0,-.39,0],[0,9.3,0],.096,.051,c,BARK,8);
  for(let k=0;k<15;k++){
    const y=.18+k*.609,r=.093-.00265*k;
    if(b.compact&&k%3!==1)continue;
    b.post(0,y,0,r*1.12,.05,0x506932,BARK,7);
    if(!b.compact)b.post(0,y+.033,0,r*1.13,.017,0xbfc080,BARK,7);
    if(k>5){
      let a=k*2.4;
      b.group(0,y,0,a,()=>{
        b.beam([0,0,0],[.67,.56,.05],.02,.033,0x688830,LEAF);
        b.sway(.79,()=>{for(let p=0;p<6;p++){
          let x=.33+p*.065;
          b.face([[x,.8*x,0],[x+.2,.86*x,.069],[x+.512,.796*x-.156,(p%2?.27:-.24)]],pick([0x4e811f,0x6eab37,0x83b332]),LEAF);
        }});
      });
    }
  }
}
export function bush(b){
  b.oval(0,.275,0,.66,.44,.65,0x38652d,LEAF,7,4);
  for(let i=0;i<(b.compact?5:18);i++){
    let a=2.4*i,h=rand(.2,.74),r=.633*Math.sqrt(1-(h-.2)**2/.34);
    b.group(S(a)*r,h,C(a)*r,a,()=>b.sway(.322,()=>b.box(0,0,0,.273,.184,.254,pick([0x457833,0x628e27,0x3d7b39,0x67a539]),LEAF,31)),rand(-.75,.1));
  }
}
