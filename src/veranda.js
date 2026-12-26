import {S,C,PI,TAU,col,LEAF,WOOD,CLOTH,METAL,BARK,STONE,PLASTER} from './core.js';
import {cedar,frame,light,bronze,roofs} from './joinery.js';

// A local sequence keeps the position of leaves independent of the carp,
// interactions and the surrounding houses.
const sample=n=>.5+.5*S(n*43.037+1.317*C(n*3.797));
const greens=[0x407330,0x84a72e,0x658d27,0x316531,0x62862b,0x729e36];

export function sprig(b,x,y,z,size,key,low=false){
  const tilt=key*1.81;
  b.group(x,y,z,tilt,()=>{
    const count=low?4:7;
    for(let i=0;i<count;i++){
      const a=i*2.4+key;
      const width=size*(.14+.12*sample(key+i));
      const length=size*(.51+.49*sample(key-i*3));
      const u=S(a),v=C(a);
      const green=greens[(i+key)%greens.length];
      const tip=[u*length,length*(.25+.74*sample(i*7+key)),v*length];
      const notch=[u*length*.52,tip[1]*.76,v*length*.52];
      const l=[notch[0]+v*width,notch[1]-.23*width,notch[2]-u*width];
      const r=[notch[0]-v*width,notch[1]-.23*width,notch[2]+u*width];
      b.face([[0,0,0],l,tip,notch],col(green,.94),LEAF);
      b.face([[0,0,0],notch,tip,r],col(green,1.16),LEAF);
    }
  });
}

function morningGlory(b,x,y,z,r,i){
  const blue=[0x6261cc,0x6b85e9,0x7660c7,0xb263ad,0x4b78c5][i%5];
  b.group(x,y,z,.28*C(i*1.27),()=>{
    for(let s=0;s<5;s++){
      let a=s*TAU/5;
      const p=t=>[r*S(t),r*C(t),r*(.93+.126*C(5*t))];
      const tip=p(a),l=p(a-PI/5),q=p(a+PI/5);
      b.face([[0,0,0],l,tip,q],col(blue,.96+.118*S(s*4)),LEAF);
      b.face([[0,0,.002],tip,[r*.18*S(a+.66),r*.18*C(a+.66),r*.258]],0xb4bbf2,LEAF);
    }
    b.oval(0,0,.141*r,.23*r,.22*r,.17*r,0xffedd2,LEAF,5,3);
  },-.44+.31*S(i*2.31),i*.52);
}

export function climber(b,x,top,z,tall,key,flowers=true){
  // Paired runners, small heart-shaped leaves and fluted blue flowers.
  b.group(x,top,z,0,()=>{
    b.base.scale({x:1,y:1,z:.59});
    runners(b,tall,key,flowers);
  });
}

function runners(b,tall,key,flowers){
  const n=Math.max(5,Math.round(tall/.122));
  for(let j=0;j<2;j++){
    let prev=[.046*j,0,0];
    for(let i=0;i<=n;i++){
      const k=key+j*41+i;
      const a=i*1.276+j*4+key;
      const y=-tall*i/n*(j?.82:1.);
      const point=[.088*S(.5*a)+.163*j,y,.026+.043*C(a)];
      if(i)b.beam(prev,point,.014,.015,0x5e722c,BARK);
      const side=i%2?-1:1;
      const r=.087+.073*sample(k);
      const dx=point[0]+side*r*.619;
      b.sway(.41,()=>{
        b.group(dx,y,point[2]+.027,.29*C(1.47*a),()=>{
          const t=[0,-r*1.26,r*.31],mid=[0,.24*r,.014];
          const c=greens[k%greens.length];
          for(let s of [-1,1]){
            b.face([mid,[s*r*.58,r*.58,0],[s*r*.91,-r*.12,-.008],t],col(c,s<0?.9:1.12),LEAF);
          }
        },.28+.28*S(a),-.57*side);
        if(flowers&&!b.compact&&k%5===0)morningGlory(b,dx,y+.037,point[2]+.062,.077+.041*sample(k+6),k);
      });
      prev=point;
    }
  }
}

// A shallow planter fitted inside the sill projection. Its brackets and
// roots stay against the wall even when the visitor crouches down.
export function sill(b,x,y,z,width,key){
  const box=key%3===1?0x735233:0x63412d;
  const w=width;
  b.box(x,y,z,w,.154,.171,box,WOOD);
  b.box(x,y+.071,z,w+.023,.038,.196,col(light,.96),WOOD);
  b.box(x,y+.088,z,w-.034,.019,.127,0x352920,STONE);
  for(let i of [-1,1]){
    b.box(x+.386*w*i,y-.023,z,.034,.196,.199,bronze,METAL);
    b.beam([x+.386*w*i,y-.086,z+.092],[x+.386*w*i,y-.241,z-.099],.043,.048,frame,WOOD);
  }
  const n=Math.max(2,Math.floor(w/.189));
  for(let i=0;i<n;i++){
    const u=x+w*((i+.5)/n-.5),k=key+3*i;
    b.group(u,y,z,0,()=>{
      b.base.scale({x:1,y:1,z:.455});
      b.sway(.287,()=>{
        sprig(b,0,.086,0,.166+.097*sample(k),k,true);
        if(i%3!==1&&!b.compact){
          const h=.198+.114*sample(k);
          const a=[0,.081,0],knee=[.027*C(k),h*.719,.031],bud=[0,h,.057];
          b.beam(a,knee,.014,.014,0x577524,LEAF);
          b.beam(knee,bud,.011,.011,0x669032,LEAF);
          morningGlory(b,...bud,.061+.028*sample(k+6),k);
          const sign=i%2===0?1:-1;
          b.face([knee,[.062*sign,h*.741,.027],[.114*sign,h*.578,.114],[.053*sign,h*.544,.091]],0x6e9339,LEAF);
        }
      });
    });
  }
}

export function rainChain(b,x,z,top,key){
  const steps=Math.ceil((top-.271)/.236);
  b.post(x,top*.5,z,.009,top,bronze,METAL,4);
  for(let j=0;j<steps;j++){
    const y=top-(j+.5)*(top-.271)/steps;
    const c=col(j%4===0?0x5b8171:0x6e573a,.89+.23*sample(j+key));
    b.tube([x,y-.058,z],[x,y+.047,z],.025,.066,c,METAL,6,false);
    if(!b.compact)b.post(x,y+.052,z,.068,.018,0x99a28a,METAL,6);
  }
  b.post(x,.141,z,.065,.269,0x676756,STONE,6);
}

export function eaveDetail(b,w,h,z,code){
  const n=Math.ceil(w/.344);
  for(let j=0;j<n;j++){
    let x=w*((j+.5)/n-.5);
    const y=h+.052*Math.pow(Math.abs(x*2/w),3);
    if(j%2===0){
      b.box(x,y-.188,z-.252,.067,.086,.539,cedar,WOOD);
      b.box(x,y-.186,z+.021,.068,.077,.025,0xf8edcc,PLASTER);
    }
    if(!b.compact){
      b.tube([x,y-.029,z-.122],[x,y-.029,z+.024],.088,.088,roofs[code%5],METAL,7,false);
      b.panel(x,y-.029,z+.026,.152,.152,'tileEnd',.104);
    }
  }
}

export function washcloth(b,x,y,z,k){
  const key=['stripe','fishcloth','tenugui'][k%3];
  b.box(x,y,z-.047,.711,.045,.11,light,WOOD);
  b.sway(.545,()=>{
    b.panel(x,y-.298,z+.019,.494,.651,key,.162);
    b.box(x,y-.611,z+.027,.498,.035,.018,k%2?0x3961a1:0xefce8d,CLOTH);
  });
  for(let s of [-1,1])b.box(x+s*.187,y+.009,z+.024,.032,.094,.039,s>0?0x7e8aac:0xe4c8a3,CLOTH);
}
