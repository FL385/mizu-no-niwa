import {places} from './land.js';

const names={
  niwa:'水の庭',soda:'汽水机',cat:'三花猫',ice:'北门',mill:'水车',garden:'石庭',bath:'汤屋',
  books:'书店',forest:'竹林',lotus:'睡莲',lily:'缘廊',tea:'茶房',rain:'雨棚',
  fish:'金鱼铺',light:'水巷',sun:'向日葵',market:'灯市',shade:'凉亭',
  stream:'夏云',west:'西岸',east:'朝颜',south:'月见'
};
// Type is offset onto roofs to leave the canals, walking line and pins clear.
const labels={
  niwa:[-6.37,14.13],soda:[7.58,4.27],cat:[-4.93,-1.62],ice:[-5.5,-9.6],
  mill:[-32.6,-34.39],garden:[1,-41.17],bath:[26.37,-41.1],
  books:[-20.4,2.65],forest:[-37,-14.5],lotus:[-30.2,6.36],
  lily:[-43.69,10.2],tea:[-31,37.69],rain:[-17.46,10.7],
  fish:[34.82,-9.8],light:[16.76,1.3],sun:[31.12,20.4],
  market:[2.2,34.2],shade:[7.1,15.33],stream:[39.74,40.1],
  west:[-43.2,-44.6],east:[39.3,-32.9],south:[-.1,46.4]
};

export function travelMap(canvas,scene,nav,visit){
  const $=id=>document.getElementById(id);
  const selector=$('destination');
  let plan=null;
  for(const {id} of places)selector.add(new Option(names[id],id));
  function show(id){
    selector.value=id;
    plan=nav.plan(id);
    sketch(canvas,scene,nav.position,plan);
    $('arrive').disabled=!id;$('stroll').disabled=!plan;
    $('mapNote').textContent=plan?'约 '+Math.max(1,Math.round(plan.duration))+' 秒　点画面接手':
      id?'此处无法起步，可直接到达':'点选地名或圆点';
  }
  canvas.addEventListener('click',e=>{
    const box=canvas.getBoundingClientRect();
    const x=(e.clientX-box.left)/box.width*106-53,z=(e.clientY-box.top)/box.height*106-53;
    let best=Infinity,closest='';
    for(const p of places){
      const [u,v]=labels[p.id];
      const dx=Math.max(0,Math.abs(u-x)-1.64*names[p.id].length);
      const cost=Math.min(Math.hypot(x-p.x,z-p.z),Math.hypot(dx,v-z)+.46);
      if(cost<best){best=cost;closest=p.id;}
    }
    if(best<7.5)show(closest);
  });
  selector.onchange=()=>show(selector.value);
  $('stroll').onclick=()=>{if(plan)visit(()=>nav.depart(plan));};
  $('arrive').onclick=()=>{if(selector.value)visit(()=>nav.jump(selector.value));};
  return ()=>show(nav.outing?.goal.id||'');
}

// The plan is drawn from the same walls as the world. Open galleries have
// dashed outlines so a covered lane is easy to distinguish from a roof.
function sketch(canvas,scene,pose,plan){
  const g=canvas.getContext('2d'),size=canvas.width,scale=size/106;
  g.setTransform(scale,0,0,scale,size/2,size/2);
  g.clearRect(-53,-53,106,106);
  let seed=757;
  const roll=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  function line(ps,width,stroke,fill){
    g.beginPath();
    for(const [x,z] of ps)g.lineTo(x,z);
    if(fill){g.closePath();g.fillStyle=fill;g.fill();}
    if(stroke){g.lineWidth=width;g.strokeStyle=stroke;g.stroke();}
  }
  function dot(x,z,r,color){
    g.beginPath();g.arc(x,z,r,0,6.284);g.fillStyle=color;g.fill();
  }
  g.lineJoin='round';g.lineCap='round';
  g.fillStyle='#9ed6cf';g.fillRect(-51,-51,102,102);
  for(let i=0;i<2547;i++){
    const x=roll()*100-50,z=roll()*101-50.5;
    line([[x,z],[x-.15-roll()*1.55,z+.04]],.12,i%5?'#fff9d973':'#407d7642');
  }
  function house({name,x,z,w,d,yaw=0}){
    const tree=name==='tree-bed'||name==='bamboo-bed',over=name==='over';
    g.save();g.translate(x,z);g.rotate(-yaw);
    if(tree){
      dot(.28,.44,w*.76,'#446e5666');
      for(let j=0;j<6;j++)dot(Math.sin(j)*w*.411,Math.cos(j)*w*.41,w*(.38+.08*roll()),j%2?'#729859':'#8aaa5c');
      dot(-.178,-.276,w*.44,'#acc569');
    }else{
      const h=w*.5,v=d*.5,big=w>3&&d>3;
      const shape=[[-h,-v],[h,-v+.031],[h,v],[-h+.012,v]];
      if(over)g.setLineDash([.48,.34]);
      if(!over)line(shape.map(([u,v])=>[u+.31,v+.445]),0,null,'#475e524d');
      line(shape,.185,over?'#637967':'#4b5650',over?'#fff1d04d':big?'#596879':'#e3ce97');
      if(big){
        line([[-h,-v],[h,-v],[h-1,.057],[-h+1,0]],.09,'#425968','#829498');
        line([[-h+1,0],[h-1,.057]],.173,'#f8e8ca');
        line([[-h,v],[-h+1,0]],.103,'#384552');line([[h,v],[h-1,0]],.103,'#384552');
      }
    }
    g.restore();
  }
  for(const p of scene.outlines)house(p);
  for(const s of [-1,1]){
    house({name:'shop',x:s*6.906,z:0,w:12.866,d:4.237,yaw:1.571});
    for(let j of [-1,1])house({name:'wall',x:j*3.366,z:s*6.423,w:3.432,d:.587});
  }
  house({name:'court',x:0,z:0,w:3.108,d:3.24});
  dot(-.32,-.565,1.274,'#8aaf56');
  for(let i=0;i<5;i++)dot(-32+Math.sin(i*2.38)*3,6+Math.cos(i*2.38)*2,.75,'#75964c');
  const ink='#173f47';
  function label(text,x,z,selected=false){
    // Rasterize glyphs at the full resolution of the drawing, including
    // on phones where a world unit maps to only two or three CSS pixels.
    g.save();g.resetTransform();
    const u=(x+53)*scale,v=(z+53)*scale;
    const fontSize=Math.round(scale*(text==='北'?3.16:selected?3.86:3.58));
    g.font='550 '+fontSize+'px "Songti SC","Microsoft YaHei","Noto Sans CJK SC",sans-serif';
    g.textAlign='center';g.textBaseline='middle';g.lineWidth=scale*.735;
    g.strokeStyle='#fff6d7';g.fillStyle=selected?'#a93522':text==='水の庭'?'#71352a':ink;
    g.strokeText(text,u,v);g.fillText(text,u,v);g.restore();
  }
  if(plan){
    line(plan.line,1.106,'#fcf1d6');
    g.setLineDash([1.02,.771]);line(plan.line,.63,'#b7452c');g.setLineDash([]);
  }
  for(const p of places){
    const [x,z]=labels[p.id];
    const active=p.id===plan?.goal.id;
    const u=p.x-x,v=p.z-z;
    const t=Math.max(0,Math.min(1,1.95*names[p.id].length/Math.max(.01,Math.abs(u)),2.17/Math.max(.01,Math.abs(v))));
    if(t<.83)line([[x+u*t,z+v*t],[p.x,p.z]],.209,active?'#953822':'#1559599e');
  }
  for(const p of places){
    const current=p.id===plan?.goal.id;
    if(current)dot(p.x,p.z,2.13,'#b74328');
    dot(p.x,p.z,1.228,'#fff9dd');
    dot(p.x,p.z,.828,current?'#c4492a':'#17645c');
    label(names[p.id],...labels[p.id],current);
  }
  label('北',44,-44);line([[44,-50],[42.965,-46],[44,-46.73],[45.03,-46]],.1,ink,ink);
  for(let i=0;i<21000;i++)dot(104*roll()-52,104*roll()-52,.093*roll(),i%4?'#5d655428':'#fbf3d438');
  g.save();g.translate(pose.x,pose.z);g.rotate(pose.yaw);g.scale(1.18,1.18);
  line([[0,-3.137],[-1.72,1.627],[0,.99],[1.72,1.627]],.5,'#fffaeb','#be3f26');
  g.restore();
}
