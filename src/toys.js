import {PI,TAU,S,C,rand,col,GLASS,WOOD,BARK,METAL,STONE,CLOTH,LEAF,TILE,PAPER} from './core.js';

export function duck(b){
  const y=0xffc319;
  b.oval(0,.028,-.02,.132,.102,.165,y,GLASS,12,7);
  b.tube([0,.048,-.097],[0,.139,-.187],.083,.012,0xffd329,GLASS,8);
  b.oval(0,.152,.069,.105,.104,.109,0xffc916,GLASS,12,8);
  b.oval(0,.127,.173,.065,.026,.068,0xe8580b,GLASS,9,4);
  b.oval(0,.114,.165,.058,.016,.062,0xd7490d,GLASS,9,4);
  for(let i of [-1,1]){
    b.oval(i*.065,.168,.153,.013,.017,.011,0x301a14,WOOD,7,4);
    b.oval(i*.061,.174,.163,.0036,.0041,.0037,0xffffff,GLASS,6,3);
    b.oval(i*.113,.041,-.03,.034,.051,.084,0xf3aa15,GLASS,8,5);
  }
}
export function beachBall(b){
  const ball=[0xf4d322,0xfff5cd,0xed3824,0xfff9dd,0x225aaf,0xfff7db];
  b.oval(0,0,0,.257,.257,.257,(i,j)=>ball[Math.floor(j/3)],GLASS,18,10);
  for(let i of [-1,1])b.post(0,i*.245,0,.078,.013,0xedd6ad,TILE,10);
}
export function boat(b){
  b.light=.304;
  for(let s of [-1,1]){
    let a=[-.27,.153,0],d=[.277,.151,0],x=[-.173,-.019,.066*s],z=[.18,-.019,.066*s],t=[-.05,.081,.104*s],q=[.06,.081,.104*s];
    let paper=s<0?0xeee2cb:0xfff8df;
    b.face([a,x,t],paper,PAPER,'news',[[0,1],[.23,0],[.465,.76]]);
    b.face([t,x,z,q],paper,PAPER,'news',[[.29,.76],[.18,0],[.835,0],[.707,.78]]);
    b.face([d,q,z],paper,PAPER,'news',[[1,1],[.712,.78],[.824,0]]);
    b.face([[0,.231,0],[-.179,.009,.046*s],[.184,.009,.046*s]],paper,PAPER,'news',[[.5,.953],[.1,.028],[.952,.061]]);
    b.face([x,z,[.181,-.023,-.059*s],[-.18,-.023,-.059*s]],paper,CLOTH);
    b.beam([-.177,.009,.046*s],[0,.23,0],.005,.005,0xfff6dc,CLOTH);
    b.beam(t,q,.007,.008,0xfff8e3,CLOTH);
    b.beam([-.27,.153,0],t,.009,.007,0xfff7e8,CLOTH);
    b.beam([.273,.154,0],q,.009,.007,0xfff7e8,CLOTH);
  }
}
export function watermelon(b){
  b.post(0,.028,0,.304,.127,0x72522c,WOOD,15);
  b.post(0,.096,0,.294,.019,0x53c1ba,GLASS,15);
  for(let i=0;i<16;i++){
    let a=i*TAU/16;
    b.group(.296*S(a),0,.296*C(a),a,()=>b.box(0,.063,0,.111,.206,.034,col(0xb87b3c,rand(.864,1.22)),BARK));
  }
  b.post(0,.041,0,.326,.027,0x56472a,METAL,16);
  b.post(0,.13,0,.327,.022,0x876435,METAL,16);
  b.group(.017,.12,.028,.33,()=>{
    const rind=0x2c682f;
    for(let i=0;i<14;i++){
      let a=PI*i/14,d=PI*(i+1)/14;
      const point=(p,r,z)=>[r*C(p),r*S(p),z];
      b.face([point(a,.22,.057),point(d,.22,.057),point(d,.22,-.036),point(a,.22,-.036)],i%2?rind:0x62873a,LEAF);
      b.face([[0,0,.061],point(a,.214,.056),point(d,.214,.056)],0xe8e390,LEAF);
      b.face([[0,.008,.063],point(a,.19,.067),point(d,.19,.067)],0xe73521,LEAF);
      b.face([[0,0,-.037],point(a,.22,-.041),point(d,.22,-.041)],rind,LEAF);
    }
    for(let i=0;i<9;i++){
      let a=.165+rand(0,PI-.33),r=rand(.064,.17);
      b.oval(r*C(a),r*S(a),.069,.006,.012,.005,0x2a1d16,STONE,5,3);
    }
  },-.29);
  b.oval(-.07,.108,-.108,.16,.114,.138,(i,j)=>j%2?0x32652c:0x6e972d,LEAF,14,7);
}
export function bell(b){
  b.tube([0,0,0],[0,-.096,0],.003,.003,0x452721,CLOTH,4);
  b.lathe(0,-.095,0,[[-.139,.081],[-.116,.096],[-.059,.09],[-.014,.048],[0,.018]],0x64c6c1,GLASS,12);
  b.post(0,-.231,0,.087,.012,0x92ede5,GLASS,12);
  for(let i=0;i<6;i++)b.group(0,-.17,0,i*TAU/6,()=>{
    b.oval(0,0,.09,.026,.015,.008,i%2?0xe6462a:0xfdefb2,GLASS,6,4);
    b.face([[.012,.003,.091],[.042,-.016,.085],[.042,.018,.085]],0xf45b39,CLOTH);
  });
  b.tube([0,-.216,0],[0,-.413,0],.004,.003,0x513323,CLOTH,5);
  b.oval(0,-.265,0,.019,.018,.021,0xb73b16,METAL,8,4);
  b.panel(0,-.488,.0,.095,.216,'chime',.397);
}

export function butterfly(b,side){
  let s=side;
  b.face([[0,0,0],[.054*s,.004,.056],[.062*s,.007,.024],[.038*s,.003,-.001]],0xfff3a8,CLOTH);
  b.face([[0,0,0],[.039*s,.006,.001],[.049*s,.007,-.031],[.018*s,.004,-.039]],0xffffd4,CLOTH);
  b.face([[.04*s,.004,.04],[.054*s,.004,.056],[.062*s,.007,.024]],0x543829,CLOTH);
}
