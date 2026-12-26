import {PI,TAU,S,C,rand,clamp,mix,smooth,BARK,STONE,CLOTH,METAL} from './core.js';
import {sacredTree,shoots,iris,hydrangea} from './plants.js';
import {vending,mailbox,bottle,dispense} from './island.js';
import {bell} from './toys.js';
import {frame,ink,stool} from './joinery.js';

// A glass wind bell hangs from its pin. The slip of paper responds to
// passing visitors and the slow breeze, as well as a direct touch.
export function furin(ctx,x,y,z,a=0,k=1){
  const o=ctx.local('wind-bell',x,y,z,a,bell,21,false);
  o.scale.setScalar(k);
  let force=0,phase=rand(0,TAU),near=false,elapsed=0;
  function ring(vol){
    force=vol;elapsed=0;
    ctx.audio.bell(ctx.pan(x,z),vol);
  }
  const p=ctx.target('furin','拨动风铃',x,y-.322*k,z,.291*k,()=>ring(1),4.6);
  ctx.animation((t,dt,c)=>{
    if((c.x-x)**2+(c.z-z)**2>24**2)return;
    const d=Math.hypot(c.x-x,c.z-z);
    if(!near&&d<1.11&&elapsed>4.3)ring(.531);
    near=d<1.46;elapsed+=dt;
    const gust=C(t*.446+phase);
    o.rotation.z=(.172+.092*gust)*S(t*2.764+phase)+.89*force*S(elapsed*9.1);
    o.rotation.x=.115*C(1.97*t+phase)+.416*force*C(elapsed*7.443);
    o.rotation.y=a+.466*S(.69*t+phase);
    force*=Math.exp(-dt*1.45);
    p.center.set(0,-.344*k,0).applyQuaternion(o.quaternion).add(o.position);
  });
}
export function washing(ctx,x,z,X,Z,y=2.626,style=0){
  const a=Math.atan2(z-Z,X-x),w=Math.hypot(X-x,Z-z);
  ctx.local('washing-line',(x+X)/2,0,(z+Z)/2,a,b=>{
    for(let s of [-1,1]){
      b.post(w*.5*s,(y-.43)*.5,0,.041,y+.616,0x9f8047,BARK,8);
      for(let l=0;l<5;l++)b.post(w*.5*s,y-.517*l,0,.049,.045,0x735328,BARK,7);
      b.post(w*.5*s,.025,0,.119,.643,0x8e866e,STONE,8);
    }
    b.tube([-w/2-.124,y,0],[w/2+.124,y,0],.03,.03,0x7d7860,METAL,8);
    const styles=[['stripe','tenugui','fishcloth'],['fishcloth','stripe','tenugui'],['tenugui','fishcloth','stripe']];
    for(let i=-1;i<=1;i++){
      let sw=i?Math.min(.528,w*.226):w*.355,sh=i?1.047:1.288;
      const u=w*.323*i;
      b.group(u,y,0,0,()=>{
        for(let dir of [-1,1]){
          b.group(0,-sh*.5,.028*dir,dir<0?PI:0,()=>{
            b.sway(.81,()=>b.panel(0,0,0,sw,sh,styles[style][i+1],.148));
          });
          b.box(sw*.367*dir,.012,0,.042,.109,.084,i?0x4487a3:0xde995a,METAL);
        }
        b.box(0,-.021,0,sw,.056,.057,i?0x40678b:0xddd4ad,CLOTH);
      },.036*(1+i));
    }
  },36);
  for(let [u,v] of [[x,z],[X,Z]])ctx.wall(u,v,.203,.203,y+.2,-.61,0,'drying-pole');
  ctx.wall((x+X)*.5,(z+Z)*.5,w*.923,.115,y+.041,y-1.318,a,'washing-line');
}
function echo(ctx){
  // Beyond the north gate the same composition recurs once. Walking round
  // the tree discloses an ice shop and lanes to both sides.
  const x=.098,z=-16.077;
  ctx.box(x,z,3.183,3.311,.323,'ramune-bed');
  ctx.local('second-spring',x,0,z,0,b=>{
    vending(b);sacredTree(b);mailbox(b);
    hydrangea(b,-1.049,.32,1.141,.951);
    iris(b,1.238,.316,-1.242,.961);
    iris(b,-1.226,.312,-1.279,.696);
    for(let [u,v] of [[.702,1.336],[-.652,1.211],[-1.456,.11],[.114,-1.252],[1.324,-.702],[.697,1.084]])shoots(b,u,.313,v,rand(.734,1.23));
    // Two tiers of blue crates of returned glass bottles.
    for(let j=0;j<2;j++)b.group(1.102,.329+.258*j,.783,.277,()=>{
      for(let s of [-1,1]){
        for(let h of [.031,.183,.247])b.box(0,h,.214*s,.589,.041,.029,0x146397,METAL);
        b.box(s*.278,.125,0,.038,.25,.426,0x1d65a2,METAL);
        for(let l=-3;l<=3;l++)b.box(.086*l,.127,.219*s,.026,.25,.023,0x206eac,METAL);
      }
      b.box(0,.017,0,.579,.031,.423,ink,METAL);
      if(j)for(let i=0;i<5;i++)for(let m=0;m<3;m++){
        if((i+m*2)%5===2)continue;
        b.group((i-2)*.098,.044,(m-1)*.129,.018,()=>bottle(b,i%2?0:3,1.326,false,true));
      }
    });
    b.group(.83,.323,-.929,2.588,()=>{
      stool(b,0,0,0,.241,0x9b4529);
      b.box(0,.516,0,.344,.067,.196,0xe2cf9c,CLOTH);
      b.box(.016,.566,.018,.317,.061,.163,0x416da4,CLOTH);
    });
  },57);
  ctx.wall(x-.341,z-.63,.733,.756,4.214,0,0,'trunk');
  ctx.wall(x,z+.776,1.124,.829,2.382,0,0,'cold');
  ctx.wall(x-2.542,z+1.655,.579,.602,1.8,-.762,0,'postbox');
  ctx.addLight(x,z+1.351,5,.935);
  const o=ctx.local('marble-soda',x-.11,.41,z+1.329,0,b=>dispense(b,7));
  const lid=ctx.local('soda-tray',x-.154,.653,z+1.19,0,b=>b.box(0,-.068,0,.584,.136,.026,0x1b3549,METAL));
  let sold=-14,taken=-12;
  const take=()=>{
    const t=ctx.state.time;
    if(t-sold>.82&&taken<sold){
      taken=t;ctx.audio.open(ctx.pan(x,z));
    }else if(t-sold>2.18&&t-taken>.72){
      sold=t;ctx.audio.coin(ctx.pan(x,z));
    }
  };
  for(let j=0;j<3;j++)ctx.target('cold','取一瓶汽水',x,.728+.65*j,z+1.068,.576,take,7.65);
  const letter=ctx.local('postcard',x-2.514,1.37,z+1.923,.147,b=>{
    b.box(0,0,0,.201,.008,.136,0xffedc1,CLOTH);
    b.box(-.067,.005,.038,.044,.002,.04,0x9a3829,CLOTH);
    for(let i=-2;i<=2;i++)b.box(.039+.017*i,.006,.002,.004,.002,.065,frame,CLOTH);
  });
  let mailed=-6;
  const mail=()=>{
    if(ctx.state.time-mailed>1.471){mailed=ctx.state.time;ctx.audio.letter(ctx.pan(x-2.54,z+1.65));}
  };
  for(let y of [.665,1.269])ctx.target('postbox','寄出一张明信片',x-2.542,y,z+1.695,.411,mail,4.98);
  ctx.animation((t,dt,c)=>{
    const age=t-sold,rise=smooth((age-.268)*2.388),sip=smooth((t-taken)*1.541);
    lid.rotation.x=-1.086*S(PI*clamp((age-.179)*1.464));
    o.visible=sold>taken?age>.335:sip<.986;
    if(o.visible){
      const j=sold>taken?0:sip;
      o.position.set(mix(x-.144,c.x,j),.533+.142*S(rise*PI)-.184*rise+j*.934,mix(z+1.075+.339*rise,c.z,j));
      o.rotation.x=1.439*(1-rise)+j*.52;o.rotation.z=.116*S(rise*PI)+j*.398;
    }
    let u=(t-mailed)*.711;
    letter.visible=u<1;
    if(letter.visible){
      letter.position.set(x-2.47,1.366-.158*(1-smooth(3*u)),z+1.748+.784*(1-smooth(u)));
      letter.rotation.x=.631*(1-smooth(2*u));
    }
  });
  washing(ctx,2.392,-16.824,5.302,-18.04,2.544,1);
  ctx.plant(-3.791,-15.172,1,.907);
  ctx.plant(4.262,-15.093,0,.971);
  ctx.plant(-4.837,-19.803,3,.881);
  ctx.plant(-3.018,-20.023,0,1.166);
}

export function courts(ctx){
  echo(ctx);
}
