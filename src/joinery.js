import {S,C,PI,TAU,rand,col,add,lerp,abs,max,min,WOOD,BARK,METAL,STONE,CLOTH,TILE,PLASTER,GLASS} from './core.js';
export const cedar=0x643925, frame=0x38251e, light=0x9a6038, vermilion=0xbf331d, dark=0x28232a, plaster=0xe5d5b3, ecru=0xf9e4bb, ink=0x233754, bronze=0x3c5552, gold=0xc99b4e;
export const roofs=[0x2c3b58,0x334a5b,0x293756,0x3f4453,0x344358];
export function mount(x,z,yaw,u,v){return [x+u*C(yaw)+v*S(yaw),z+v*C(yaw)-u*S(yaw)];}
export function pillar(b,x,z,h,w=.164,color=cedar,y=0){
  b.box(x,y+h*.5,z,w,h,w,color,BARK);
  b.box(x,y+.132,z,w+.084,.271,w+.084,0x636259,STONE);
  b.box(x,y+.274,z,w+.025,.08,w+.025,bronze,METAL);
}
export function panel(b,x,y,z,w,h,key,glow=.12,c=cedar){
  b.box(x,y,z,w+.073,h+.078,.082,c,WOOD);
  b.panel(x,y,z+.043,w,h,key,glow);
}
export function plaque(b,x,y,z,w,h,key,glow=.12,c=cedar){
  panel(b,x,y,z,w,h,'town-'+key,glow,c);
}
export function windowGrid(b,x,y,z,w,h,n=5,m=4,lit=true,color=cedar){
  let paper=lit===true?0xffc97d:lit===false?0x29313a:lit;
  b.glow(lit?-.966:0,()=>b.box(x,y,z,w,h,.043,paper,GLASS,2));
  for(let j=0;j<=n;j++)b.box(x+(j/n-.5)*w,y,z+.036,j===0||j===n?.083:.032,h+.068,.049,color,BARK);
  for(let j=0;j<=m;j++)b.box(x,y+(j/m-.5)*h,z+.039,w+.08,j===0||j===m?.079:.027,.058,color,WOOD);
  b.box(x,y-h/2-.04,z+.038,w+.164,.075,.23,frame,WOOD);
}
export function balustrade(b,x,y,z,w,h,n,c=frame){
  for(let i=0;i<=n;i++)b.box(x+(i/n-.5)*w,y+h*.5,z,i%5?.034:.063,h,.067,c,BARK);
  b.box(x,y+h,z,w+.104,.092,.13,c,WOOD);
  b.box(x,y+.101,z,w+.082,.067,.071,c,WOOD);
}
export function roof(b,w,d,y,h,curve=.115,tone=roofs[0],rich=false){
  // Two shallow concave planes, lifted hips, blue fired ridge and end caps.
  let count=Math.max(10,Math.round(w/(rich?.26:.366)));
  const point=(x,t,s)=>[x,y+h*(t*.704+t*t*.296)+curve*(Math.pow(abs(x)*2/w,3)+.2*t),s*d*.5*(1-t)];
  for(let s of [-1,1]){
    for(let i=0;i<count;i++){
      let a=w*(i/count-.5),k=a+w/count;
      let c=col(tone,rand(.86,1.12));
      for(let j=0;j<2;j++){
        let u=j*.5,v=u+.5;
        let p=point(a,u,s),q=point(k,u,s),r=point(k,v,s),t=point(a,v,s);
        b.face([p,q,r,t],c,TILE);
        if(rich)b.tube(p,t,.061,.052,col(c,1.25),TILE,5,false);
        else b.face([[p[0]-.034,p[1]+.016,p[2]],[p[0]+.042,p[1]+.016,p[2]],[t[0]+.042,t[1]+.016,t[2]],[t[0]-.034,t[1]+.016,t[2]]],col(c,1.246),TILE);
        if(i===0||i===count-1){
          const start=i===0?p:q,end=i===0?t:r;
          b.beam(add(start,[0,-.06,0]),add(end,[0,-.06,0]),.191,.201,c,TILE);
        }
      }
      let edge=point(a,0,s);
      let low=add(edge,[0,-.157,-.059*s]);
      const next=add(point(k,0,s),[0,-.157,-.059*s]);
      b.face([edge,point(k,0,s),next,low],col(tone,1.12),TILE);
      if(rich){
        b.tube(edge,add(edge,[0,0,.074*s]),.092,.092,col(tone,1.25),TILE,8);
        if(s>0)b.panel(edge[0],edge[1],edge[2]+.078,.139,.139,'tileEnd',.075);
        b.beam(low,add(point(a,.41,s),[0,-.19,0]),.097,.109,cedar,WOOD);
        b.box(low[0],low[1],low[2]+.019*s,.078,.079,.097,ecru,PLASTER);
      }
    }
    b.box(0,y-.167,s*(d/2-.127),w-.04,.158,.183,frame,WOOD);
  }
  b.box(0,y+h+.047,0,w+.068,.19,.36,tone,TILE);
  b.tube([-w*.5-.109,y+h+.156,0],[w*.5+.109,y+h+.156,0],.135,.135,col(tone,1.13),TILE,8);
  for(let s of [-1,1])b.box(s*(w*.5-.036),y+h+.148,0,.12,.421,.4,ink,TILE);
}
export function gable(b,w,d,y,h,tone=plaster){
  for(let s of [-1,1]){
    let x=s*(w/2-.018);
    b.face([[x,y-.18,-d/2],[x,y-.18,d/2],[x,y+h-.044,0]],tone,PLASTER);
    for(let j of [-1,1])b.beam([x,y,j*d*.5],[x,y+h,0],.109,.137,cedar,WOOD);
    b.box(x,y+h*.472,0,.094,h,.083,frame,BARK);
  }
}
export function canopy(b,w,y,z,depth=.845,h=.343,c=roofs[0]){
  let n=Math.ceil(w/.243);
  for(let j=0;j<n;j++){
    const a=(j/n-.5)*w,q=a+w/n;
    let p=[a,y,z+depth],t=[a,y+h,z];
    b.face([p,[q,y,z+depth],[q,y+h,z],t],col(c,rand(.88,1.1)),TILE);
    b.tube(p,t,.037,.037,col(c,1.156),TILE,5,false);
    b.panel(a,y-.028,z+depth+.043,.118,.118,'tileEnd',.058);
    b.box(a,y-.14,z+depth-.03,.069,.072,.073,ecru,PLASTER,2);
    b.beam([a,y-.11,z+depth-.048],[a,y+h-.11,z],.076,.094,cedar,WOOD);
  }
  b.box(0,y-.043,z+depth,w+.04,.081,.078,c,TILE);
  b.box(0,y-.14,z+depth-.102,w+.011,.125,.111,frame,WOOD);
}
export function noren(b,x,y,z,w,h,c,key,n=5){
  b.box(x,y+h*.5,z,w+.228,.041,.046,light,BARK);
  for(let i=0;i<n;i++){
    let a=x+w*((i+.5)/n-.5),q=w/n-.033;
    b.sway(.67,()=>{
      b.box(a,y,z,q,h-rand(0,.066),.018,c,CLOTH,3);
      b.box(a,y-h*.397,z+.012,q,.024,.008,col(ecru,.854),CLOTH,3);
      if(key&&(n%2===0?i===1||i===n-2:i===(n-1)/2)){
        const d=min(q,h)*.873;
        b.panel(a,y+.042,z+.013,d,d,key,.12);
      }
    });
  }
}
export function lantern(b,x,y,z,r=.187,c=0xe64022,key=null){
  const warm=c!==0xffefbd;
  b.glow(warm?-2.12:-1.79,()=>b.lathe(x,y,z,[[-r*1.22,r*.54],[-r*.85,r*.88],[0,r],[r*.85,r*.88],[r*1.22,r*.54]],c,CLOTH,9));
  for(let s of [-1,1])b.post(x,y+s*r*1.248,z,r*.583,.34*r,frame,BARK,8);
  b.post(x,y+1.86*r,z,.008,.91*r,0x2a2524,METAL,4);
  if(key)for(let side of [0,PI])b.group(x,y,z,side,()=>{
    for(let j=0;j<5;j++){
      const a=(j/5-.5)*1.67,e=a+1.67/5;
      let p=(t,v)=>[r*1.03*S(t),r*.775*v,r*1.03*C(t)];
      b.glow(-1.67,()=>b.face([p(a,-1),p(e,-1),p(e,1),p(a,1)],0xffffff,CLOTH,key,[[j/5,0],[(j+1)/5,0],[(j+1)/5,1],[j/5,1]]));
    }
  });
}
export function lanternPost(b,x,y,z,s=1){
  b.post(x,y+s*1.03,z,.061*s,2.32*s,frame,BARK,8);
  b.post(x,y+.187*s,z,.129*s,.374*s,0x5b615b,STONE,7);
  b.post(x,y+s*2.191,z,.285*s,.127*s,cedar,WOOD,6);
  b.glow(-1.982,()=>b.box(x,y+2.44*s,z,.305*s,.441*s,.305*s,0xffd681,GLASS));
  for(let j of [-1,1])for(let k of [-1,1])b.box(x+j*.151*s,y+2.439*s,z+k*.151*s,.031*s,.44*s,.031*s,frame,WOOD);
  b.box(x,y+2.696*s,z,.548*s,.095*s,.548*s,ink,TILE);
  b.tube([x,y+2.744*s,z],[x,y+2.953*s,z],.409*s,.055*s,ink,TILE,4,true,PI/4);
  b.post(x,y+2.97*s,z,.052*s,.141*s,gold,METAL,7);
}
export function bench(b,x=0,y=0,z=0,w=1.925,c=light){
  for(let j of [-1,1]){
    let a=x+j*w*.374;
    for(let s of [-1,1])b.box(a,y+.202,z+s*.197,.099,.459,.107,bronze,METAL);
    b.box(a,y+.394,z,.126,.081,.649,bronze,METAL);
    b.beam([a,y+.238,z-.183],[a,y+.963,z-.367],.061,.079,bronze,METAL);
  }
  for(let i=0;i<4;i++)b.box(x,y+.453,z+(i-1.5)*.15,w,.071,.144,c,WOOD);
  for(let i=0;i<3;i++)b.box(x,y+.651+i*.126,z-.232-i*.032,w,.114,.061,col(c,1.066),WOOD);
}
export function stool(b,x,y,z,r=.218,c=0xaa4228){
  for(let j=0;j<3;j++)b.beam([x+r*.96*S(j*TAU/3),y,z+r*.96*C(j*TAU/3)],[x+r*.61*S(j*TAU/3),y+.423,z+r*.61*C(j*TAU/3)],.054,.052,cedar,WOOD);
  b.post(x,y+.427,z,r,.066,c,WOOD,10);
}
export function crate(b,x,y,z,w=.72,d=.49,h=.41,c=light){
  b.box(x,y+h*.5,z,w,h,d,col(c,.75),WOOD);
  for(let s of [-1,1]){
    for(let j=0;j<3;j++)b.box(x,y+h*(j+.5)/3,z+s*d*.5,w+.017,h/3-.016,.032,col(c,1+.064*j),WOOD);
    for(let side of [-1,1])b.box(x+side*(w*.5-.061),y+h*.5,z+s*(d*.5+.018),.071,h+.026,.037,c,BARK);
  }
}
export function rope(b,a,d,sag=.4,n=12,w=.014,c=0x352c24){
  let prev=a;
  for(let j=1;j<=n;j++){
    let q=lerp(a,d,j/n);q[1]-=sag*S(PI*j/n);
    b.beam(prev,q,w,w,c,METAL);prev=q;
  }
}
