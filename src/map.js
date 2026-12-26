// The plan is drawn from the same walls as the world. Open galleries have
// dashed outlines so a covered lane is easy to distinguish from a roof.
export function sketch(canvas,scene,pose){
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
  function label(text,x,z){
    // Rasterize glyphs at the full resolution of the drawing, including
    // on phones where a world unit maps to only two or three CSS pixels.
    g.save();g.resetTransform();
    const u=(x+53)*scale,v=(z+53)*scale;
    const fontSize=Math.round(scale*(text==='北'?3.27:3.79));
    g.font='600 '+fontSize+'px "Songti SC","Microsoft YaHei","Noto Sans CJK SC",sans-serif';
    g.textAlign='center';g.textBaseline='middle';g.lineWidth=scale*.91;
    g.strokeStyle='#fff6d7';g.fillStyle=text==='水の庭'?'#71352a':ink;
    g.strokeText(text,u,v);g.fillText(text,u,v);g.restore();
  }
  for(let q of [['水の庭',0,.23],['水车',-34,-34],['睡莲',-32,6],['汤屋',27,-41.75],['书店',-20,-1],['茶房',-31,38],['金鱼',36,-9],['冰室',-8,-18],['向日葵',31,20.5],['风车',-13.5,32.3],['竹林',-37,-14]])label(...q);
  label('北',44,-44);line([[44,-50],[42.965,-46],[44,-46.73],[45.03,-46]],.1,ink,ink);
  for(let i=0;i<21000;i++)dot(104*roll()-52,104*roll()-52,.093*roll(),i%4?'#5d655428':'#fbf3d438');
  g.save();g.translate(pose.x,pose.z);g.rotate(pose.yaw);g.scale(1.18,1.18);
  line([[0,-3.137],[-1.72,1.627],[0,.99],[1.72,1.627]],.5,'#fffaeb','#be3f26');
  g.restore();
}
