import {S,C,rand,pick,col,BARK,STONE,LEAF} from './core.js';
const rock=[0x606d66,0x737977,0x5d6362,0x787c70,0x495558];
export const rockDesign=b=>{
  b.oval(0,.03,0,.78,.51,.66,(i,j)=>col(rock[(i*3+j)%rock.length],.91+i*.056),STONE,7,4);
  b.oval(.44,0,.36,.42,.34,.46,0x626c65,STONE,6,3);
};
// Fold each spray along its midrib. The brighter half catches the sun
// while the lower plane stays green in transmitted light.
function spray(b,r,key,color,n){
  for(let i=0;i<n;i++){
    let a=2.39996*i+key;
    let s=S(a),c=C(a),h=(.27+.51*C(2.89*i+key))*r;
    let len=r*(.7+.27*S(a+key*1.19));
    let w=r*(.199+.047*C(a*3.419));
    let x=len*s,z=len*c;
    let p=[0,0,0],tip=[x,h,z],mid=[x*.52,h*.5+.169*r,z*.52];
    for(let j of [-1,1]){
      let q=[mid[0]+w*c*j,mid[1]-.109*r,mid[2]-w*s*j];
      b.face([p,q,tip,mid],col(color,.977+.087*j+.235*h/r),LEAF);
    }
  }
}
function crown(b,x,y,z,r,green,detail){
  b.sway(.5,()=>{
    b.oval(x,y,z,r*.711,r*.492,r*.698,(i,j)=>col(green,.67+i*.13+.07*S(j*2.59)),LEAF,8,4);
    if(detail)for(let i=0;i<31;i++){
      let a=i*2.4,l=rand(-.998,1.344),q=r*C(l)*rand(.79,.998);
      b.group(x+S(a)*q,y+.57*r*S(l),z+C(a)*q,a,()=>{
        const tone=col(green,rand(.647,1.339)+.223*S(l));
        const scale=r*rand(.238,.493);
        if(i%3===0)b.box(.012*r,.013*r,.03*r,r*.287,r*.187,r*.254,col(tone,.883),LEAF);
        spray(b,scale,i+.316,tone,i%2?4:5);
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
    let a=2.4*k+side*.4,h=2.793+.246*k+.127*S(a),x=S(a)*(1.33-.11*k),z=C(a)*(1.33-.115*k);
    b.tube([.076*side,1.52+k*.287,0],[x,h,z],.137,.043,c,BARK,6,false);
    for(let j of [-1,1])b.tube([x*.83,h-.14,z*.83],[x+.447*C(a)*j,h+.453,z-.447*S(a)*j],.055,.019,c,BARK,5,false);
    let r=(k>4?1.113:1.135)+.113*C(k*5.31+index);
    crown(b,x,h+.463,z,r,hues[k<2?0:k<5?1:2],!b.compact);
    // Small sprays traced all the way down to the lower twig tips.
    if(!b.compact)for(let j of [-1,1]){
      const q=[x+j*.612*C(a),h+.195,z-j*.612*S(a)];
      b.tube([x,h,z],q,.029,.009,c,BARK,4,false);
      b.group(...q,j*1.13,()=>b.sway(.94,()=>spray(b,.405,j+a,hues[k%3],7)),-.27);
    }
  }
}
export function cedar(b,small=false){
  b.tube([0,-.55,0],[.126,7.29,-.201],.255,.068,0x4f3a27,BARK,7);
  // Irregular drooping fans, with clear spaces between the lower boughs.
  for(let k=0;k<5;k++){
    const h=2.187+k*1.141;
    const count=small?5:7;
    const radius=2.05-.321*k;
    for(let i=0;i<count;i++){
      const a=i*2.39+k*2.771;
      const u=S(a),v=C(a);
      const r=radius*(.822+.253*S(3.58*i+k*1.68));
      const y=h+.531*i/count+.147*C(a*.83);
      const tone=col([0x1b523a,0x235c40,0x2a6741,0x2e7344,0x468548][k],small?.962:rand(.827,1.126));
      const outer=[r*u,y+.24,r*v];
      b.tube([.078,y+.72,-.119],outer,.062,.023,0x503e2a,BARK,4,false);
      b.group(...outer,a,()=>b.sway(.49,()=>{
        const w=.354+.09*C(i+k)-.017*k;
        // Flatten the conifer boughs. Thin serrated tips and a rising
        // leading edge leave small windows of sky between the whorls.
        const depth=.458+r*.409;
        b.oval(0,.425,-r*.437,w*1.61,.381,depth,tone,LEAF,6,3);
        const stem=[0,.819,-r*.884];
        for(let j=-2;j<=2;j++){
          const dx=j*w*.687;
          const tip=[dx,.092+.14*S(i+j+k)+.063*Math.abs(j),.42-.061*j*j];
          const fin=[dx*.772,.315,-r*.237];
          const tint=col(tone,.944+.102*S(3*j+2*i+k));
          b.face([stem,[fin[0]-.193,fin[1]-.078,fin[2]],tip,fin],tint,LEAF);
          b.face([stem,fin,tip,[fin[0]+.191,fin[1]-.085,fin[2]]],col(tint,1.132),LEAF);
          if(!small&&j%2===0)b.group(dx,.238,.073,j*.409,()=>spray(b,.512,j+a,tint,6),.426);
        }
      }),-.118);
    }
  }
  b.tube([.12,6.61,-.091],[.17,8.72,-.32],.504,.021,0x528141,LEAF,7);
  if(!small)for(let k=0;k<12;k++)b.group(.105,7.55+k*.092,-.225,k*2.4,()=>spray(b,.568-.026*k,k,0x5d9251,4),-.721);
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
  b.oval(0,.275,0,.589,.402,.588,0x305531,LEAF,7,4);
  for(let i=0;i<(b.compact?5:18);i++){
    let a=2.4*i,h=rand(.2,.74),r=.633*Math.sqrt(1-(h-.2)**2/.34);
    b.group(S(a)*r*.87,h,C(a)*r*.87,a,()=>b.sway(.459,()=>{
      const c=pick([0x457833,0x629537,0x3d7b39,0x67a539]);
      b.oval(0,0,0,.19,.138,.154,col(c,.902),LEAF,5,3);
      if(!b.compact)spray(b,.226,a,c,8);
    }),rand(-.75,.1));
  }
}
