import {PI,S,C,rand,pick,col,STONE,METAL,BARK,WOOD,GLASS,CLOTH,EDGE} from './core.js';
import {pot,shoots} from './plants.js';
const lacquer=0x5a2b19,tea=0x744026,red=0xbb2816,green=0x259e76,gold=0xf4c958,cream=0xffefbd,ivory=0xfff4d7,night=0x241715;
const palette=[0xefd23f,0x459ace,0xdd2819,0x589d66,0x842518,0xf39224,0xda6777,0xda3619];

function cloth(b,x,y,z,w,h,key,amp=.08,hue=0xfffffa,light=.06){
  let nx=12,ny=5;
  let pos=(s,t)=>[x+w*(s-.5)+amp*.23*S(t*2.7+x),y-h*t+.009*S(21*s+z)*t,z+amp*(.26+.89*t)*(.32*S(s*22+x)+.64*C(9*s+y)+.67*t)];
  b.glow(light,()=>{
    for(let i=0;i<nx;i++){
      for(let j=0;j<ny;j++){
        let s=i/nx,r=(i+1)/nx,t=j/ny,d=(j+1)/ny;
        const folded=key===null&&j===0;
        const tint=folded?col(hue,.808+.043*S(i*1.98)):hue;
        b.sway(p=>.003+.87*Math.max(0,Math.min(1,(y-p[1])/h)),()=>b.face([pos(s,d),pos(r,d),pos(r,t),pos(s,t)],tint,CLOTH,key,[[s,1-d],[r,1-d],[r,1-t],[s,1-t]]));
      }
    }
  });
  for(let s of [-.423,.423]){
    b.box(x+s*w,y+.009,z,.032,.089,.037,0xcfad64,WOOD);
  }
}
export function laundry(b) {
  b.group(3.532,0,-3.587,.432,()=>{
    for(let x of [-1.452,1.421]){
      b.post(x,1.07,0,.033,3.347,0xb08c47,BARK,8);
      b.post(x,2.592,0,.047,.081,0x453827,METAL,7);
      for(let j=0;j<5;j++)b.post(x,.276+j*.507,0,.041,.031,0x826630,BARK,8);
    }
    b.tube([-1.582,2.529,0],[1.56,2.529,0],.027,.027,0x8d6f32,BARK,8);
    cloth(b,-1.149,2.524,.011,.543,1.028,'stripe',.089,0xf7f4dd,.308);
    cloth(b,-.134,2.524,.014,1.348,1.442,null,.164,0xfffce4,.743);
    cloth(b,1.013,2.524,.014,.666,1.092,'fishcloth',.132,0xfff9f0,.402);
    b.tube([1.367,2.414,.017],[1.489,2.636,.021],.013,.011,0xb0a056,BARK,7);
  });
}
function jar(b,x,y,z,i){
  const h=.238+rand(.0,.078);
  b.lathe(x,y,z,[[0,.091],[.02,.111],[h*.72,.111],[h*.87,.091],[h,.077]],pick([0x94ae9a,0xb7a57d,0x9c9170,0xbd8051]),GLASS,8);
  b.post(x,y+h,z,.091,.045,i%2?0xd72e1b:0xe8b238,METAL,9);
  b.panel(x,y+h*.408,z+.117,.161,.116,'can'+i%7,.231);
  b.box(x-.072,y+h*.55,z+.071,.015,h*.511,.012,0xffeab6,GLASS);
}
function gacha(b,x,y,z,i){
  b.group(x,y,z,0,()=>{
    b.box(0,.311,0,.49,.611,.395,i===0?red:0xecdbc1,METAL);
    b.box(0,.412,.171,.451,.354,.114,0xbfcaba,GLASS);
    b.panel(0,.415,.231,.386,.308,'lottery',.26);
    b.box(0,.628,0,.529,.062,.443,red,METAL);
    b.box(0,.131,.208,.409,.17,.055,0xf1d9ac,METAL);
    b.tube([-.094,.139,.236],[-.094,.139,.264],.068,.068,0x8e3520,METAL,10);
    b.box(.093,.111,.246,.121,.107,.042,0x35261f);
  });
}
export function paperWheel(b,x,y,z,r,warm=false) {
  const colors=warm?[0xe64425,0xffae25,0xf67932,0xc62d1a]:[0x6dbf9a,0xf5d965,0xa1dbea,0xe64425];
  for(let i=0;i<4;i++)b.group(x,y,z,0,()=>{
    let c=colors[i];
    b.face([[0,0,0],[-r*.36,r*.93,0],[r*.36,r*.93,0]],c,CLOTH);
    b.face([[r*.36,r*.93,0],[r*.32,r*.44,.049],[0,0,.034]],col(c,1.3),CLOTH);
  },0,i*PI/2);
  b.tube([x,y,z],[x,y,z+.059],.019,.021,gold,METAL,7);
}
export function candyShop(b,rotors=[]){
  // Local +Z points from the counter into the water. x here runs along +Z.
  b.group(EDGE+.062,0,.63,-PI/2,()=>{
    b.base.scale({x:.868,y:.954,z:.82});
    const mid=1.518;
    b.box(mid,.144,.04,4.694,.227,.749,0x98886b,STONE);
    for(let j=0;j<8;j++){
      b.box(-.51+j*.584,.237,.193,.579,.082,.761,col(0xd4c59d,rand(.87,1.042)),STONE);
    }
    b.box(mid,2.94,-.23,4.73,1.015,.841,0x372119,WOOD);
    b.box(mid,3.09,.292,4.683,.503,.218,0x603823,WOOD);
    b.box(mid,3.087,.41,4.424,.448,.036,0x41281e,WOOD);
    b.panel(mid,3.092,.435,3.239,.437,'shop',.332);
    for(let x of [-.71,1.083,3.706]){
      b.box(x,1.497,.024,.158,2.712,.269,lacquer,BARK);
      b.box(x,.349,.009,.209,.174,.312,0x695131,METAL);
    }
    for(let z of [.049,.265]){
      for(let y of [.363,2.636])b.box(mid,y,z,4.567,.107,.108,tea,WOOD);
    }
    // Striped canvas awning with an individually scalloped valance.
    for(let i=0;i<22;i++){
      const x=mid+(i-10.5)*.2171;
      let c=i%2===0?green:cream;
      b.glow(.181,()=>{
        b.beam([x,2.887,.164],[x,2.477,1.081],.218,.039,c,CLOTH);
        b.sway(.32,()=>{
          b.box(x,2.387,1.077,.218,.187,.04,c,CLOTH);
          b.box(x,2.288,1.078,.187,.071,.042,c,CLOTH);
          b.box(x,2.251,1.078,.119,.041,.039,c,CLOTH);
        });
      });
    }
    b.box(mid,2.451,1.05,4.868,.034,.047,0x64432d,METAL);
    for(let x of [-.706,1.12,3.738]){
      b.beam([x,2.452,1.03],[x,1.996,.13],.032,.032,0x705747,METAL);
    }
    b.box(-.592,1.364,.281,.413,2.01,.091,0x402a1c,WOOD);
    b.panel(-.592,1.355,.338,.382,1.805,'shopV',.35);
    // An angled bracket lets a visitor see the shaved-ice banner
    // from the gate as well as when facing the counter.
    b.beam([-1.116,2.509,.17],[-1.116,2.509,1.123],.036,.036,tea,WOOD);
    b.group(-1.116,0,1.105,.457,()=>{
      b.tube([-.403,2.484,0],[.403,2.484,0],.021,.021,tea,WOOD,6);
      cloth(b,0,2.461,.002,.725,1.013,'ice',.064,0xffffe9,.704);
    });
    for(let [x,k] of [[-.209,'lottery'],[.423,'sweet'],[1.487,'soda'],[2.638,'lottery'],[3.021,'sweet']]){
      b.box(x,1.562,-.481,.426,.856,.046,tea,WOOD);
      b.panel(x,1.564,-.451,.408,.826,k,.267);
    }
    // Boxes of sweets in rows behind the glass.
    for(let j=0;j<5;j++){
      let y=.521+.392*j;
      b.box(2.518,y,-.56,2.332,.058,.466,tea,WOOD);
      for(let i=0;i<12;i++){
        let x=1.495+i*.181,h=rand(.19,.323);
        b.box(x,y+h/2+.03,-.528,.162,h,.174,pick(palette),CLOTH);
        b.panel(x,y+h/2+.031,-.434,.147,h*.768,'can'+(i+j)%7,.143);
      }
    }
    for(let j=0;j<2;j++){
      b.box(2.458,.524+j*.392,.024-j*.256,2.273,.481,.577,j===0?tea:0x4d2c1d,WOOD);
      b.box(2.469,.763+j*.381,.093-j*.244,2.392,.055,.59,0x94603b,WOOD);
      for(let i=0;i<8;i++)jar(b,1.492+i*.269,.789+.38*j,.189-.276*j,i+j);
    }
    for(let i=0;i<5;i++)b.panel(1.654+i*.426,.73,.399,.287,.122,'price',.247);
    for(let r=0;r<3;r++)gacha(b,-.057,.28+.655*r,.122,r%2);
    b.box(.654,.822,-.018,.694,1.11,.466,0x9faba3,METAL);
    b.box(.649,1.39,.013,.714,.085,.568,0x194361,METAL);
    b.panel(.646,.939,.219,.596,.578,'base',.14);
    b.panel(.649,.544,.217,.369,.109,'delivery',.08);
    // Noren and hand-lettered hang tags.
    for(let j=0;j<5;j++){
      let x=.351+.708*j;
      b.glow(.239,()=>b.sway(.321,()=>{
        b.box(x,2.155,.598,.515,.366,.021,0xffebbc,CLOTH);
        b.box(x,1.949,.597,.462,.117,.023,0xffebbc,CLOTH);
        b.box(x,1.877,.598,.36,.061,.023,0xffebbc,CLOTH);
      }));
    }
    for(let [x,k,w,h] of [[.419,'lottery',.269,.564],[1.16,'sweet',.23,.612],[1.822,'ice',.32,.47],[3.55,'sweet',.262,.62]]){
      b.post(x,2.156,.786,.008,.535,tea,WOOD,4);
      cloth(b,x,2.07,.792,w,h,k,.022,0xffffff,.591);
    }
    for(let i=0;i<4;i++){
      let x=-.028+i*.96;
      b.post(x,2.331,.633,.009,.281,night,METAL,5);
      b.glow(.891,()=>b.oval(x,2.112,.633,.113,.146,.115,gold,GLASS,7,4));
    }
    b.group(-.473,.282,.553,0,()=>{
      pot(b,0,0,0,.169,.248,0x2e6f8e);
      for(let i=0;i<6;i++){
        let x=rand(-.238,.236),y=rand(.566,1.221),z=rand(-.056,.08);
        b.beam([0,.22,0],[x,y,z],.011,.011,0xdeb366,WOOD);
        const pivot=b.point([x,y,z]);
        rotors.push({pivot,warm:i%2});
        b.tube([x,y,z-.008],[x,y,z+.051],.014,.016,gold,METAL,6);
      }
    });
    for(let i=0;i<2;i++)b.group(3.501,.279,.429+i*.082,0,()=>shoots(b,0,0,0,1.247));
  });
}
