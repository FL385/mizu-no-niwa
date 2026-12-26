import {TAU,S,C,rand,pick,col,add,lerp,BARK,LEAF,TILE,CLOTH} from './core.js';

export function pot(b,x,y,z,r,h,color=0x283858){
  b.lathe(x,y,z,[[0,r*.64],[.06*h,r*.68],[.1*h,r*.72],[.86*h,r*.93],[.89*h,r],[.99*h,r],[h,r*.94],[h*.94,r*.81,0x2e2520]],color,TILE,10);
}
export function shoots(b,x,y,z,scale=1,n=6,palette=[0x8aac28,0xc7dc2e,0x769716,0x82b221]){
  b.sway(.16,()=>{
    for(let i=0;i<n;i++){
      let a=rand(0,TAU),w=rand(.034,.086)*scale,h=rand(.083,.265)*scale,d=rand(.04,.135)*scale;
      let end=[x+d*S(a),y+h,z+d*C(a)];
      b.beam([x,y-.02,z],end,w,.65*w,pick(palette),LEAF,a);
    }
  });
}
export function iris(b,x,y,z,h=1){
  const green=[0x357335,0x739834,0x458547,0x6bae35];
  for(let j=0;j<7;j++){
    const a=rand(0,TAU),r=rand(.03,.22)*h;
    let p=[x+r*S(a),y,z+r*C(a)];
    let m=add(p,[.05*S(a),h*rand(.16,.36),.05*C(a)]);
    let q=add(m,[.05*S(a),h*rand(.07,.23),.05*C(a)]);
    let c=pick(green);
    b.sway(.32,()=>{b.beam(p,m,.029*h,.016*h,c,LEAF,a);b.beam(m,q,.021*h,.012*h,c,LEAF,a)});
  }
  for(let j=0;j<3;j++){
    let a=j*2.09,X=x+.127*S(a)*h,Z=z+.127*C(a)*h,Y=y+h*rand(.37,.69);
    b.sway(.33,()=>{
      b.post(X,(Y+y)/2,Z,.011*h,Y-y,0x658d24,LEAF,4);
      for(let i=0;i<5;i++){
        let t=i*TAU/5;
        b.group(X,Y,Z,t,()=>{
          let pur=pick([0x7260d1,0x513b91,0x9f88ef,0x6351bf]);
          b.beam([0,0,0],[0,.024*h,.054*h],.044*h,.02*h,pur,LEAF);
          b.beam([0,.027*h,.053*h],[0,-.013*h,.079*h],.054*h,.027*h,pur,LEAF);
          b.beam([0,.01*h,.01*h],[0,.069*h,.031*h],.025*h,.016*h,col(pur,1.16),LEAF);
        });
      }
      b.box(X,Y+.027*h,Z,.033*h,.036*h,.036*h,0xffdc65,LEAF);
    });
  }
}
export function hydrangea(b,x,y,z,k=1,inPot=true){
  let base=y;
  if(inPot){pot(b,x,y,z,.302*k,.367*k,0x283c5c);base+=.327*k}
  b.post(x,base+.208*k,z,.046*k,.49*k,0x594c29,BARK,6);
  const greens=[0x133f28,0x2c5b32,0x2c7f42,0x387547,0x245335,0x579541];
  b.sway(.26,()=>{
    for(let i=0;i<38;i++){
      let a=rand(0,TAU),r=rand(.055,.386)*k;
      let X=x+r*S(a),Z=z+r*C(a),Y=base+(.41-r*.43+rand(-.165,.18))*k;
      b.group(X,Y,Z,a,()=>b.box(0,0,0,rand(.11,.23)*k,.083*k,rand(.16,.295)*k,pick(greens),LEAF),rand(-.57,.75),rand(-.3,.3));
    }
    for(let n=0;n<8;n++){
      let a=n*TAU/7+.37,r=(n===7?0:rand(.188,.35))*k;
      const X=x+r*S(a),Z=z+r*C(a),Y=base+(n===7?.755:rand(.454,.656))*k;
      b.beam([x,base+.19*k,z],[X,Y,Z],.025*k,.024*k,0x3f6836,BARK);
      let baseCol=pick([0x556abc,0x5366b2,0x8884da,0x7162b1,0x474583,0x738ae1]);
      b.oval(X,Y,Z,.167*k,.129*k,.165*k,col(baseCol,.78),LEAF,7,4);
      for(let i=0;i<25;i++){
        let t=i*2.4,e=rand(-.44,1.55),q=.152*k*C(e),g=rand(.045,.082)*k;
        b.box(X+q*C(t),Y+.122*k*S(e),Z+q*S(t),g,g*.82,g,col(baseCol,rand(.85,1.45)),LEAF);
      }
    }
  });
}
export function weeds(b,x,z,k=1){
  for(let j=0;j<14;j++){
    let a=rand(0,TAU),d=rand(0,.21),c=pick([0x238c71,0x217a50,0x298056,0x45ac71]),h=rand(.15,.47)*k;
    let p=[x+d*S(a),-.553,z+d*C(a)];
    let q=add(p,[.12*S(a),h*.58,.1*C(a)]);
    b.sway(1.1,()=>{
      b.beam(p,q,.041,.021,c,LEAF,a);
      b.beam(q,add(q,[.054,h*.42,.028]),.032,.017,col(c,1.22),LEAF,a);
    });
  }
}
function leaves(b,x,y,z,r) {
  let p=[0x43751a,0x84b21b,0x6aa91a,0x5daa1b,0x457317,0x9dcc1a,0x578c1b,0x91c728];
  for(let j=0;j<43;j++){
    let a=j*2.4,h=rand(-.94,1),rad=Math.sqrt(1-h*h)*rand(.5,1)*r;
    let X=x+S(a)*rad,Y=y+h*r*.866,Z=z+C(a)*rad;
    let size=r*rand(.132,.355);
    let color=col(pick(p),.89+h*.18+rand(-.14,.12));
    b.sway(1.08+h*.42,()=>{
      b.group(X,Y,Z,rand(-.57,.57),()=>{
        b.box(0,0,0,size,size*rand(.59,1.19),size*rand(.61,1.32),color,LEAF);
      },rand(-.26,.26),rand(-.38,.38));
    });
  }
  for(let j=0;j<23;j++){
    let a=rand(0,TAU),dist=r*rand(.79,1.19);
    let X=x+S(a)*dist,Z=z+C(a)*dist,Y=y+rand(-.65,.39)*r;
    const sz=rand(.079,.169);
    b.sway(1.47,()=>b.group(X,Y,Z,a,()=>{
      b.box(0,0,0,sz,.022,sz*1.69,col(pick(p),1.22),LEAF);
    },rand(-1.52,1.05),rand(-.72,.85)));
  }
}
export function sacredTree(b) {
  const wood=[0x69522d,0x826535,0x9a7740,0x70552a,0x4e3922,0x876530,0x514323];
  b.group(-.33,.303,-.54,0,()=>{
    // Tapered roots stitched to the island's edge.
    for(let j=0;j<9;j++){
      let a=j*TAU/9;
      let p=[.22*S(a),rand(.34,.88),.22*C(a)],q=[.54*S(a),.16,.54*C(a)],r=[rand(.79,1.07)*S(a),.022,rand(.81,1.05)*C(a)];
      let c=pick(wood);
      b.tube(p,q,.15,.134,c,BARK,6,false);
      b.tube(q,r,.134,.068,c,BARK,6);
    }
    const trunks=[[0,0,0,.46],[-.06,.46,0,.37],[0,1.31,.028,.308],[-.11,2.27,0,.27],[-.055,2.96,-.035,.135],[.05,4.12,-.19,.087],[.14,4.93,-.26,.039]];
    for(let a of trunks){
      a[2]-=Math.max(0,a[1]-1.98)*.127;
      a[1]-=Math.max(0,a[1]-2.389)*.232;
    }
    for(let i=1;i<trunks.length;i++){
      let a=trunks[i-1],d=trunks[i];
      b.tube(a,d,a[3],d[3],j=>wood[(j+3)%wood.length],BARK,10);
    }
    for(let j=0;j<13;j++){
      let a=j*TAU/13;
      let p=[.34*S(a),.18,.34*C(a)],q=[.317*S(a),1.35,.034+.317*C(a)],r=[-.099+.273*S(a),2.43,.27*C(a)];
      b.beam(p,q,.053,.042,pick(wood),BARK,a);
      b.beam(q,r,.044,.033,pick(wood),BARK,a);
    }
    const branches=[
      [-.879,3.88,.11,.62],[-1.04,3.59,-.18,.57],[-.811,4.28,-.48,.637],
      [-.493,4.887,.021,.424],[.321,5.178,-.16,.668],[.428,4.839,.225,.374],
      [1.316,4.032,-.051,.578],[1.545,3.423,-.28,.683],[1.307,3.711,-.7,.476],
      [1.018,4.357,-.624,.526],[-.851,3.671,-.955,.613]
    ];
    for(let [x,y,z,r] of branches){
      z-=.281+.106*(y-3.24);x*=.892;y-=Math.max(0,y-2.389)*.264;r*=.917;
      let t=[-.08,y*.556,-.054],a=[x*.858,y*.777,z*.792],q=[x,y,z],color=pick(wood);
      b.tube(t,a,.062,.043,col(color,.798),BARK,6);
      b.tube(a,q,.045,.026,col(color,.814),BARK,6);
      b.tube(lerp(a,q,.4),[x-.38,y-.07,z+.32],.049,.019,color,BARK,5);
      leaves(b,x,y,z,r);
    }
    // Braided shimenawa with individual folded paper streamers.
    let r=.399;
    for(let j=0;j<48;j++){
      let a=j*TAU/48;
      b.group(r*S(a),1.335+.032*S(2*a),r*C(a),a,()=>{
        b.box(0,0,0,.064,.123,.095,pick([0xe4be6c,0xe0b663,0xcfa55b,0xffd67d]),BARK);
      },0,-.40);
    }
    for(let j=0;j<8;j++){
      let a=j*TAU/8+.21;
      b.group((r+.06)*S(a),1.292+.032*S(2*a),(r+.06)*C(a),a,()=>{
        b.sway(.48,()=>{
          for(let i=0;i<4;i++)b.group(i%2?.025:-.025,-i*.087,0,0,()=>b.box(0,0,0,.096,.112,.009,i%2?0xfffce2:0xe4d9bd,CLOTH),0,i%2?-.28:.07);
        });
      });
    }
  });
}
