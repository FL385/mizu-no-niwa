import {T,PI,TAU,S,C,rand,add,mul,clamp,approach,FUR,FISH,GLASS} from './core.js';
import {catSpot} from './island.js';
const fur=0xfff1d4,light=0xfff9e5,belly=0xeee0cc,black=0x2b2423,rust=0xcd6020,nose=0xdc8775,eye=0xa7aa4c,ink=0x131c18;
function ringShape(b,rings,n,paint,kind,alongZ=false){
  let last;
  for(let i=0;i<rings.length;i++){
    let [h,rx,rz,x=0,z=0]=rings[i];
    let next=Array.from({length:n},(_,j)=>{
      let a=(j+.5)*TAU/n;
      return alongZ?[x+rx*S(a),z+rz*C(a),h]:[x+rx*S(a),h,z+rz*C(a)];
    });
    if(last){
      for(let j=0;j<n;j++){
        let k=(j+1)%n,p=[last[j],last[k],next[k],next[j]];
        if(alongZ)p.reverse();
        let mid=p.reduce((r,v)=>add(r,mul(v,.25)),[0,0,0]);
        let c=typeof paint==='function'?paint(...mid,i,j):paint;
        b.face(p,c,kind);
      }
    }
    last=next;
  }
}
function body(b){
  const bodyLayers=[
    [.009,.012,.023,0,-.022],[.037,.124,.136,0,-.041],[.113,.141,.149,0,-.045],[.203,.117,.136,0,-.049],
    [.314,.097,.105,0,.002],[.383,.103,.108,0,.017],[.436,.082,.081,0,.024],[.472,.074,.072,0,.028],
    [.483,.016,.015,0,.032]
  ];
  ringShape(b,bodyLayers,14,(x,y,z,i,j)=>{
    if(z>.029&&Math.abs(x)<.078)return light;
    if(z<-.079&&y<.224)return x>0?black:rust;
    if(y>.215&&z<-.021)return x<.014&&y<.414?black:rust;
    return fur;
  },FUR);
  for(let s of [-1,1]){
    b.oval(s*.083,.105,-.074,.072,.116,.115,(i,j)=>i>3&&j<5?s<0?rust:black:belly,FUR,9,6);
    b.oval(s*.104,.034,.032,.052,.037,.073,belly,FUR,8,4);
    b.tube([s*.061,.046,.101],[s*.073,.307,.053],.032,.044,light,FUR,9);
    b.oval(s*.06,.036,.131,.043,.035,.056,light,FUR,9,4);
    for(let j=-1;j<=1;j++)b.oval(s*.061+j*.021,.025,.169,.012,.015,.019,fur,FUR,6,3);
  }
  // White ruff.
  for(let i=0;i<7;i++){
    let a=(i-3)*.349;
    b.tube([.086*S(a),.383,.019+.087*C(a)],[.111*S(a),.312+.028*Math.abs(i-3),.032+.118*C(a)],.036,.009,light,FUR,5);
  }
}
function head(b){
  let layers=[[-.086,.031,.041,0,.027],[-.065,.095,.084,0,.012],[-.029,.131,.106,0,.01],[.017,.139,.113,0,0],[.068,.124,.094,0,-.004],[.103,.089,.065,0,-.01],[.112,.04,.041,0,-.01],[.113,.001,.001]];
  ringShape(b,layers,16,(x,y,z,i,j)=>{
    if(y<-.023||z>.0&&Math.abs(x-.007)<Math.max(.012,.046-y*.38))return light;
    if(x<.011)return i>3&&j%5===1?0x413536:black;
    return j%3===0&&y>.025?0xad491a:rust;
  },FUR);
  for(let s of [-1,1]){
    const c=s<0?black:rust;
    let tip=[s*.116,.18,-.017],a=[s*.137,.033,.019],e=[s*.039,.072,.06],q=[s*.09,.019,-.079];
    b.face([a,tip,e],c,FUR);b.face([tip,a,q],c,FUR);b.face([tip,e,q],c,FUR);
    b.face([[s*.115,.059,.035],[s*.111,.144,.014],[s*.067,.081,.055]],s<0?0xaf6f65:0xffb292,FUR);
    b.oval(s*.028,-.039,.102,.043,.033,.029,light,FUR,9,5);
    b.oval(s*.072,-.016,.078,.047,.034,.026,fur,FUR,8,4);
    for(let j=0;j<3;j++){
      b.tube([s*.053,-.038+j*.012,.124],[s*(.16+.006*j),-.058+.022*j,.117-.007*j],.0016,.00055,0xfdf3dc,FUR,4);
    }
    b.beam([0,-.055,.13],[s*.017,-.05,.13],.003,.003,0x734f43,FUR);
  }
  b.face([[-.017,-.023,.137],[0,-.039,.142],[.017,-.023,.137]],nose,FUR);
  b.beam([0,-.037,.138],[0,-.054,.13],.0028,.003,0x684538,FUR);
}
function catEyes(b) {
  for(let s of [-1,1]){
    b.group(s*.064,0,.099,s*.35,()=>{
      b.oval(0,0,0,.027,.026,.008,0x25191a,FUR,10,5);
      b.glow(.32,()=>b.oval(0,-.001,.006,.022,.021,.006,eye,GLASS,10,5));
      b.oval(-s*.002,0,.011,.009,.02,.004,ink,FUR,9,5);
      b.glow(1.41,()=>b.oval(-.006,.009,.016,.0049,.0049,.002,0xfaffff,GLASS,6,4));
    });
  }
}
function tail(b,onStone){
  let path=[
    [-.056,.103,-.113],[-.13,.107,-.084],[-.184,.076,.043],[-.185,.062,.223],
    [-.169,.035,.358],[-.151,-.046,.383],[-.123,-.151,.388],[-.079,-.225,.386],[-.011,-.263,.387],[.059,-.244,.412]
  ];
  if(onStone)path=[
    [-.067,.112,-.107],[-.156,.101,-.094],[-.223,.063,.017],[-.291,.055,.132],
    [-.346,.024,.17],[-.366,-.071,.138],[-.355,-.184,.124],[-.319,-.299,.122],
    [-.274,-.325,.16],[-.232,-.283,.194]
  ];
  let paint=[black,rust,rust,black,rust,0xe68531,black,rust,black];
  for(let i=1;i<path.length;i++){
    let r=.03-i*.00136;
    b.tube(path[i-1],path[i],r+.0025,r,paint[i-1],FUR,8);
    if(i!==path.length-1)b.oval(...path[i],r,r,r,paint[i-1],FUR,7,4);
  }
  b.oval(...path.at(-1),.017,.018,.017,black,FUR,7,4);
}
export function makeCat(model,parent,place=catSpot,facing=1.083,size=.806) {
  const root=new T.Group();parent.add(root);root.position.set(...place);root.rotation.y=facing;root.scale.setScalar(size);
  model(body,root,'cat-body');
  const face=model(head,root,'cat-face');
  const eyes=model(catEyes,face,'cat-eyes');
  const brush=model(b=>tail(b,place===catSpot),root,'cat-tail');
  eyes.position.y=.011;
  let pet=-16,wait=3.183,at=-1,heading=.12;
  return {
    root,
    reset(){pet=-16;wait=3.183;at=-1;heading=.12;},
    pet(t){pet=t;},
    update(t,dt,camera){
      const age=t-pet;
      if(t>wait){at=t;wait=t+rand(2.9,6.55);}
      let blink=clamp(1-Math.abs((t-at)-.103)*9.74);
      let p=clamp(1-age/2.18);
      let x=camera.x-root.position.x,z=camera.z-root.position.z;
      let look=Math.atan2(x,z)-root.rotation.y;
      let dist=Math.hypot(x,z);
      if(look<-PI)look+=TAU;
      if(look>PI)look-=TAU;
      const observing=dist<4.58&&Math.abs(look)<2.67;
      let target=observing?clamp(look,-.97,.97):.226*S(t*.836)+.173;
      heading=approach(heading,target,4.02,dt);
      face.position.set(0,.484+.005*S(t*3.15)+.009*p*S(age*7),.036);
      face.rotation.set((observing?clamp((1.406-camera.y)/dist,-.41,.28):.042)+p*.118*S(age*5.1),heading,.028*S(t*2.032)+p*.212*S(age*3.6),'YXZ');
      eyes.scale.y=1-.947*Math.max(blink,clamp(p*2)*clamp(age*7));
      brush.rotation.y=.072*S(t*1.68)+p*.269*S(age*8.5);
      brush.rotation.x=.044*S(t*1.46)+p*.038;
    }
  };
}

const redFish=0xf34712,blackFish=0x342a2c,ivory=0xffedc1,goldFish=0xfab823;
export function koi(b,type,phase=0){
  b.wind=-5.6-rand(0,1.7);b.variant=phase;
  const gold=type===1,calico=type===2,inky=type===3;
  const fins=gold?0xffe45a:inky?0xbb9878:0xffdfc2;
  const paint=(x,y,z,i,j)=>{
    if(gold)return y<-.01?0xfec460:i%3===0&&j%5===0?0xffde38:goldFish;
    if(inky)return z>.146&&y>.011?rust:blackFish;
    if(y<-.018)return ivory;
    if(z>.126&&z<.214&&Math.abs(x)<.059)return redFish;
    if(z<.102&&z>-.054&&x>-.026&&y>.022)return calico?blackFish:redFish;
    if(z<-.099&&z>-.174&&y>-.02)return calico?blackFish:redFish;
    if(calico&&x<-.012&&y>.021&&z<.063&&z>-.06)return 0xe97618;
    return ivory;
  };
  ringShape(b,[[-.234,.015,.024],[-.182,.024,.034],[-.133,.038,.059],[-.066,.054,.074],[.016,.065,.081],[.083,.068,.077],[.123,.064,.065],[.176,.055,.051,0,-.006],[.209,.043,.034,0,-.011],[.233,.02,.017,0,-.014],[.24,.001,.001,0,-.014]],12,paint,FISH,true);
  for(let s of [-1,1]){
    b.face([[s*.055,-.006,.123],[s*.119,-.014,.049],[s*.124,-.007,-.009],[s*.065,.019,.01]],fins,FISH);
    b.face([[s*.04,.007,-.071],[s*.088,-.009,-.16],[s*.035,-.014,-.141]],fins,FISH);
    b.face([[0,.025,-.213],[s*.072,.038,-.337],[s*.037,-.002,-.373],[0,-.011,-.33],[0,-.021,-.222]],fins,FISH);
    b.oval(.046*s,.013,.179,.011,.012,.016,0x332b23,FISH,7,4);
    b.tube([s*.027,-.018,.22],[s*.054,-.023,.243],.003,.0007,fins,FISH,4);
  }
  b.face([[0,.074,.066],[0,.102,-.048],[0,.068,-.161],[0,.034,-.153]],gold?0xffcf36:ivory,FISH);
  b.wind=0;b.variant=0;
}
