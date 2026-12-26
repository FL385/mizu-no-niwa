import {townSigns} from './signs.js';
import {T,rand,pick,TAU} from './core.js';

const brush='"KaiTi","STKaiti","Kaiti SC","Yu Mincho","Noto Serif CJK JP",serif';
const sans='"Yu Gothic","Microsoft YaHei","Hiragino Kaku Gothic ProN",sans-serif';
const paper='#fff2cc',indigo='#223862',verm='#c82419',pitch='#271d19';

function rect(c,x,y,w,h,color){c.fillStyle=color;c.fillRect(x,y,w,h)}
function outline(c,x,y,w,h,color,l=2){c.lineWidth=l;c.strokeStyle=color;c.strokeRect(x,y,w,h)}
function line(c,pts,color,wd=1){
  c.strokeStyle=color;c.lineWidth=wd;c.beginPath();
  for(let [x,y] of pts)c.lineTo(x,y);
  c.stroke();
}
function poly(c,pts,col){
  c.fillStyle=col;c.beginPath();for(let p of pts)c.lineTo(...p);c.closePath();c.fill();
}
function dot(c,x,y,r,col){
  c.fillStyle=col;c.beginPath();c.arc(x,y,r,0,TAU);c.fill();
}
function text(c,t,x,y,size,col,font=brush,weight='bold',w=2000){
  c.font=weight+' '+size+'px '+font;c.fillStyle=col;c.textAlign='center';c.textBaseline='middle';
  c.fillText(t,x,y,w);
}
function vtext(c,t,x,y,h,size,col,font=brush){
  [...t].forEach((s,i)=>text(c,s,x,y+h*(i+.52)/t.length,size,col,font));
}
function wave(c,w,h,y,count,col){
  for(let i=-1;i<count;i++){
    let d=w/count,x=d*i;
    c.fillStyle=col;c.beginPath();c.moveTo(x,y);
    c.bezierCurveTo(x+d*.32,y-d*.14,x+d*.66,y+d*.3,x+d,y);
    c.lineTo(x+d,h);c.lineTo(x,h);c.lineTo(x,y);c.fill();
  }
}
function ice(c,w,h){
  rect(c,0,0,w,h,'#fff9df');
  for(let i=0;i<6;i++)poly(c,[[i*w/6,0],[(i+1)*w/6,0],[(i+.5)*w/6,h*.08]],'#366892');
  text(c,'氷',w/2,h*.43,w*.77,'#d93219');
  wave(c,w,h,h*.727,2,'#72c5da');wave(c,w,h,h*.79,2.6,'#427dad');wave(c,w,h,h*.875,2,indigo);
}
function stripes(c,w,h,cols,n){
  for(let i=0;i<n;i++)rect(c,i*w/n,0,w/n+1,h,cols[i%cols.length]);
}
function candy(c,w,h,n){
  const a=['#ff9e25','#e5fffb','#f25e35','#dbf1a6','#265eac','#fcdd2e','#e94f6b'][n%7];
  const b=['#cc2417','#007aa5','#992e15','#4c8d30','#ccf9ed','#f34424','#a5234a'][n%7];
  const t=['ラムネ','ソーダ','コーラ','メロン','サイダー','みかん','いちご'][n%7];
  rect(c,0,0,w,h,a);
  for(let j=0;j<12;j++)dot(c,rand(0,w),rand(0,h),rand(1,7),'rgba(255,255,234,0.52)');
  rect(c,0,3,w,3,b);rect(c,0,h-6,w,3,b);
  poly(c,[[0,h*.34],[w,h*.23],[w,h*.68],[0,h*.76]],b);
  c.save();c.translate(w/2,h/2);c.rotate(-.095);
  text(c,t,0,0,h*.31,n%7===4?indigo:'#fffcea',sans,'bold',w*.94);c.restore();
  text(c,'天然水',w/2,h*.86,h*.14,b,sans);
}

export function createAtlas(){
  const s=2304,canvas=document.createElement('canvas');canvas.width=canvas.height=s;
  const c=canvas.getContext('2d',{alpha:false,willReadFrequently:true});
  let rects={}, jobs=[];
  const art=(key,w,h,paint)=>jobs.push({key,w,h,paint});
  art('gate',400,136,(c,w,h)=>{
    rect(c,0,0,w,h,'#2b1815');
    for(let i=0;i<68;i++)rect(c,0,rand(0,h),w,rand(.3,4),pick(['#361f18','#311d16','#2d1917']));
    outline(c,5,5,w-10,h-10,'#be3e29',9);outline(c,13,13,w-26,h-26,'#8b4321',2);
    text(c,'水の庭',w/2,h*.535,113,'#e6b761',brush);
  });
  art('ramune',142,358,(c,w,h)=>{
    rect(c,0,0,w,h,'#2f457d');outline(c,6,6,w-12,h-12,'#fff0d5',5);
    vtext(c,'ラムネ',w/2,8,h-19,108,'#fff6e3',sans);
  });
  art('ice',192,230,ice);
  art('mail',96,233,(c,w,h)=>{
    rect(c,0,0,w,h,'#bc201a');vtext(c,'郵便',w/2,0,h*.71,82,'#fff4df',sans);
    rect(c,6,h*.73,w-12,h*.25,paper);
    text(c,'取集時刻',w/2,h*.78,15,pitch,sans);
    for(let j=0;j<4;j++)rect(c,12,h*.82+8*j,w-24,3,'#493c36');
  });
  art('shop',512,88,(c,w,h)=>{
    rect(c,0,0,w,h,'#42251a');
    for(let j=0;j<4;j++)text(c,'だがしや'[j],w*(j+.5)/4,h*.52,81,'#ffebbf');
    for(let x of [8,w-8])for(let y of [8,h-8])dot(c,x,y,2.5,'#bc9268');
  });
  art('shopV',110,492,(c,w,h)=>{
    rect(c,0,0,w,h,'#4a2b1d');vtext(c,'だがしや',w/2,9,h*.87,99,paper);
    text(c,'○',w/2,h*.93,48,paper);
  });
  art('water',130,122,(c,w,h)=>{
    rect(c,0,0,w,h,'#fff1c9');text(c,'水',w/2,h*.52,119,'#b51f12');
  });
  art('vender',448,110,(c,w,h)=>{
    const g=c.createLinearGradient(0,0,0,h);g.addColorStop(0,'#123466');g.addColorStop(1,'#4fa9bf');rect(c,0,0,w,h,g);
    dot(c,w*.09,24,11,'#d5ffff');
    for(let i=0;i<16;i++)dot(c,rand(5,w-5),rand(7,h),rand(1,5),'#c9fffa');
    wave(c,w,h,72,4,'#8deded');wave(c,w,h,84,4.5,'#efffff');
    text(c,'みず',w*.51,54,110,'#ffffff');
  });
  art('base',360,102,(c,w,h)=>{
    rect(c,0,0,w,h,'#90eced');wave(c,w,h,10,4,'#53acc2');wave(c,w,h,32,4,'#3278a5');wave(c,w,h,49,4,'#154773');
    text(c,'つ め た い',w/2,h*.76,31,'#e8fffd',sans);
  });
  art('delivery',256,64,(c,w,h)=>{
    rect(c,0,0,w,h,'#102434');text(c,'取 出 口',w/2,h*.53,32,'#dee6e8',sans);
  });
  art('pay',160,124,(c,w,h)=>{
    rect(c,0,0,w,h,'#e6ece6');rect(c,6,6,w-12,h*.46,'#2b1512');
    text(c,'¥ 120',w*.46,h*.29,39,'#ff4d24',sans);
    rect(c,5,h*.62,w*.6,h*.27,'#8b9699');rect(c,13,h*.68,w*.5,7,pitch);dot(c,w*.84,h*.76,18,'#294858');
    rect(c,w*.83,h*.68,3,21,'#030e15');
  });
  art('price',80,39,(c,w,h)=>{rect(c,0,0,w,h,'#eee6c5');text(c,'¥120',w/2,h*.52,25,pitch,sans)});
  for(let n=0;n<7;n++)art('can'+n,126,94,(c,w,h)=>candy(c,w,h,n));
  art('lottery',188,260,(c,w,h)=>{
    rect(c,0,0,w,h,'#fff2c8');rect(c,2,2,w-4,54,verm);text(c,'大 当 り',w/2,29,42,'#fffbd9');
    for(let i=0;i<3;i++)for(let j=0;j<3;j++){
      let x=34+60*i,y=91+59*j,col=pick(['#64ab77','#ce3825','#3c93be','#ffbe29']);
      dot(c,x,y,25,col);dot(c,x-9,y-9,6,'#ffeedc');text(c,String(1+i+j*3),x+3,y+5,28,paper,sans);
    }
  });
  art('soda',175,270,(c,w,h)=>{
    rect(c,0,0,w,h,'#267cac');
    for(let i=0;i<40;i++)dot(c,rand(0,w),rand(0,h),rand(2,10),'#4eadc7');
    wave(c,w,h,h*.86,3,'#f0f4de');
    poly(c,[[14,233],[15,142],[29,113],[26,69],[51,69],[47,114],[65,153],[63,235]],'#b2eee2');
    rect(c,25,61,29,15,'#177182');rect(c,17,149,46,61,verm);
    dot(c,43,181,16,paper);text(c,'水',43,180,26,indigo);
    vtext(c,'サイダー',115,8,224,55,'#fff3ce',sans);
  });
  art('sweet',126,330,(c,w,h)=>{
    rect(c,0,0,w,h,'#fff5ce');outline(c,4,4,w-8,h-8,verm,3);
    vtext(c,'あんず飴',w/2,18,h-36,91,verm);
  });
  art('fishcloth',220,358,(c,w,h)=>{
    rect(c,0,0,w,h,'#273e72');
    for(let i=0;i<130;i++)dot(c,rand(0,w),rand(0,h),rand(.5,3),'#76a6bc');
    for(let k=0;k<5;k++){
      let x=k%2?142:59,y=30+72*k;
      c.save();c.translate(x,y);c.rotate(rand(-1,1));let a=k%2?'#f25432':'#fff4dd';
      c.fillStyle=a;c.beginPath();c.ellipse(0,0,35,20,0,0,TAU);c.fill();
      poly(c,[[-20,0],[-62,-24],[-54,0],[-65,21]],a);
      dot(c,16,-6,5,indigo);dot(c,2,1,11,k%2?'#fff5d8':'#dc4631');
      c.restore();
      outline(c,k%2?28:170,y-18,14,14,'#92dbec',3);
    }
  });
  art('stripe',148,274,(c,w,h)=>{
    stripes(c,w,h,['#244267','#fffcde'],12);rect(c,0,h-21,w,6,indigo);rect(c,0,h-12,w,9,paper);
  });
  art('tenugui',168,200,(c,w,h)=>{
    rect(c,0,0,w,h,'#f2ebcd');
    for(let i=0;i<5;i++)for(let j=0;j<6;j++){
      dot(c,i*34+15,j*34+18,9,j%3===0?'#ab2e17':indigo);
      rect(c,i*34+6,j*34+13,18,4,paper);
    }
  });
  art('address',80,211,(c,w,h)=>{
    rect(c,0,0,w,h,indigo);text(c,'水',w/2,40,62,paper);rect(c,4,79,w-8,129,paper);
    vtext(c,'七丁目',w/2,81,120,39,pitch,sans);
  });
  art('caution',120,180,(c,w,h)=>{
    rect(c,0,0,w,h,'#30271f');
    for(let i=-5;i<7;i++)poly(c,[[0,i*60],[w,i*60-110],[w,i*60-80],[0,i*60+30]],'#ebad35');
  });
  art('news',212,142,(c,w,h)=>{
    rect(c,0,0,w,h,'#ede8ce');text(c,'夏 日 新 聞',w/2,23,35,'#413c34');
    for(let i=5;i<w-5;i+=7)for(let j=48;j<h-6;j+=7)if(rand()>.12)rect(c,i,j,4,5,pick(['#74705d','#5a5c51','#8c8779']));
    rect(c,57,49,70,56,'#dbd6bd');
    for(let i=0;i<10;i++)rect(c,64+6*i,53,2.2,45-i%4*3,'#777361');
    rect(c,130,45,3,89,'#656658');
  });
  art('tileEnd',80,80,(c,w,h)=>{
    rect(c,0,0,w,h,'#334263');dot(c,40,40,36,'#75839a');dot(c,40,40,31,'#34486b');
    for(let j=0;j<3;j++){
      c.save();c.translate(40,40);c.rotate(j*TAU/3);
      dot(c,0,-14,9,'#a6b1c2');poly(c,[[0,-23],[11,-17],[18,-8],[22,2],[4,-9]],'#a6b1c2');c.restore();
    }
  });
  art('chime',92,208,(c,w,h)=>{
    rect(c,0,0,w,h,'#b4f3ee');vtext(c,'涼風',w/2,5,h*.7,65,indigo);wave(c,w,h,160,2,'#3681b6');wave(c,w,h,175,2.5,indigo);
  });
  art('seal',144,144,(c,w,h)=>{
    rect(c,0,0,w,h,verm);dot(c,72,72,64,paper);dot(c,72,72,60,verm);text(c,'福',71,73,101,paper);
  });
  townSigns(art,{rect,line,outline,dot,poly,text,vtext,wave,brush,sans});
  // A small guard band preserves each drawing in the mip chain.
  let x=0,y=0,rh=0,g=6;
  const bands=[];
  for(let {key,w,h,paint} of jobs.sort((a,b)=>b.h-a.h)){
    if(x+w+2*g>s){x=0;y+=rh;rh=0;}
    if(y+h+2*g>s)throw Error('Atlas overflow '+key);
    const u=x+g,v=y+g;
    c.save();c.translate(u,v);c.beginPath();c.rect(0,0,w,h);c.clip();paint(c,w,h);c.restore();
    bands.push({u,v,w,h});
    rects[key]=[(u+.5)/s,1-(v+h-.5)/s,(w-1)/s,(h-1)/s];
    x+=w+g*2;rh=Math.max(rh,h+g*2);
  }
  // One readback avoids repeatedly copying an entire GPU canvas into
  // itself just to extrude the four edges of a small shop sign.
  const image=c.getImageData(0,0,s,s),rgba=new Uint32Array(image.data.buffer);
  for(let {u,v,w,h} of bands){
    for(let row=v;row<v+h;row++){
      let a=row*s+u,b=a+w;
      rgba.fill(rgba[a],a-g,a);
      rgba.fill(rgba[b-1],b,b+g);
    }
    const a=v*s+u-g,b=a+(h-1)*s,span=w+g*2;
    for(let i=1;i<=g;i++){
      rgba.copyWithin(a-i*s,a,a+span);
      rgba.copyWithin(b+i*s,b,b+span);
    }
  }
  c.putImageData(image,0,0);
  const texture=new T.CanvasTexture(canvas);
  texture.anisotropy=4;texture.magFilter=T.NearestFilter;
  return {texture,rects};
}
export function makeNoise(){
  const size=256,pixels=new Uint8Array(size*size*4);
  for(let i=0;i<pixels.length;i++)pixels[i]=rand(0,256);
  const t=new T.DataTexture(pixels,size,size,T.RGBAFormat);
  t.wrapS=t.wrapT=T.RepeatWrapping;t.generateMipmaps=true;
  t.minFilter=T.LinearMipMapLinearFilter;t.magFilter=T.LinearFilter;t.needsUpdate=true;return t;
}
