// Hand-painted shop signs, notebook pages and fabric patterns, drawn into the
// same mipmapped atlas as the garden's painted shopfronts.
export function townSigns(art,{rect,line,outline,dot,poly,text,vtext,wave,brush,sans}){
  const paper='#fff0c6',red='#c43924',blue='#223e58',dark='#3f2a21',jade='#1e6466';
  const words=[
    ['shrine','千 鳥 神 社','#672619','#f9d16c'], ['mill','白糸 水車小屋',dark,paper],
    ['lotus','睡 蓮 池',jade,paper],['spa','あ さ ひ 湯',blue,paper],
    ['cafe','海 風 喫 茶',jade,paper],['tea','茶 房　月 見',dark,paper],
    ['pot','う つ わ','#a14128',paper],['inn','旅 館　み な と',blue,paper],
    ['flowers','夏 の 花 屋','#508070',paper],['camera','写 真 館','#334349',paper],
    ['fish','鮮 魚　魚 春','#154868',paper],['tools','釣 具 し お み',jade,paper],
    ['bread','こ む ぎ 堂','#a44924',paper],['book','潮 風 書 店','#574035',paper],
    ['iceBar','か き 氷','#3266a0',paper],['goldfish','金魚 すくい',red,paper],
    ['candyBar','りんご飴','#de5e41',paper],
    ['toy','風 車 と お 面',blue,paper],
    ['sound','風 鈴 の 家','#368699',paper],
    ['tea2','抹 茶　水 羊 羹',jade,paper],
  ];
  for(let [key,label,bg,fg] of words){
    art('town-'+key,310,74,(c,w,h)=>{
      rect(c,0,0,w,h,bg);outline(c,4,4,w-8,h-8,fg,2);
      text(c,label,w/2,h*.535,49,fg,brush,'bold',w-22);
    });
  }
  for(let [key,label,bg,fg] of [['hot','ゆ','#303c68',paper],['fest','祭',red,paper],['circle','氷',paper,red],
    ['wish','福',paper,red],['fish','魚',blue,paper],['sake','酒',paper,dark],['cha','茶',jade,paper],['book','本',blue,paper],['pot','器',red,paper],['wind','鈴',jade,paper],['sweet','飴',red,paper],['pic','写',paper,blue],['toy','遊',blue,paper],['inn','宿',red,paper],['flower','花',jade,paper],['bread','麦',paper,dark]]){
    art('seal-'+key,110,112,(c,w,h)=>{
      rect(c,0,0,w,h,bg);c.beginPath();c.arc(55,56,47,0,7);c.strokeStyle=fg;c.lineWidth=3;c.stroke();
      text(c,label,55,58,70,fg);
    });
  }
  for(let [key,label] of [['festival','潮見夏祭'],['tag','奉 納'],['donate','千鳥神社'],['arrow','白糸の滝'],['sun','向日葵'],['sauna','あさひ湯']]){
    art('flag-'+key,82,286,(c,w,h)=>{
      const warm=['festival','sauna','tag'].includes(key);
      rect(c,0,0,w,h,warm?red:blue);
      line(c,[[5,0],[5,h]],paper,2);line(c,[[w-5,0],[w-5,h]],paper,2);
      vtext(c,label,41,10,243,59,paper);
      wave(c,w,h,h-19,2.3,paper);
    });
  }
  art('poem',250,300,(c,w,h)=>{
    rect(c,0,0,w,h,'#f0ddac');outline(c,14,14,w-28,h-28,'#bf925f',2);
    vtext(c,'水の庭',189,34,116,31,blue);
    vtext(c,'木の葉の影を',131,49,173,25,dark);
    vtext(c,'鯉がゆく',83,103,131,25,dark);
    rect(c,34,214,25,40,'#b33e2c');text(c,'夏',46,236,19,paper);
  });
  art('menu',194,270,(c,w,h)=>{
    rect(c,0,0,w,h,'#24413c');outline(c,7,6,w-14,h-12,paper,2);
    text(c,'MENU',97,32,26,paper,sans);
    for(let [i,t] of ['珈琲','クリームソーダ','ミルク','プリン'].entries()){
      text(c,t,78,76+29*i,17,paper,brush,'bold',112);
      text(c,['400','550','350','320'][i],150,76+29*i,16,paper,sans);
    }
    line(c,[[40,206],[64,236],[119,236],[138,206]],paper,4);
    line(c,[[32,241],[154,241]],paper,4);
    line(c,[[45,206],[135,206]],paper,3);
    for(let j=0;j<3;j++)line(c,[[74+j*16,200],[70+j*16,190],[74+j*16,185]],paper,2);
  });
  art('volcano',592,230,(c,w,h)=>{
    rect(c,0,0,w,h,'#86c8d8');
    dot(c,419,66,43,'#ed7354');
    for(let i=0;i<8;i++)rect(c,12+((i*117)%530),20+(i*83)%78,85,6,'#ffefcd');
    poly(c,[[25,171],[125,119],[229,29],[277,29],[362,111],[531,164]],'#35648c');
    poly(c,[[134,115],[229,29],[277,29],[353,104],[302,83],[309,113],[246,59],[218,88],[218,65],[173,112],[185,88]],'#f6f5d9');
    poly(c,[[0,112],[81,122],[190,167],[306,134],[363,155],[552,82],[592,107],[592,230],[0,230]],'#2b746c');
    poly(c,[[0,144],[78,131],[186,186],[436,161],[574,133],[592,137],[592,230],[0,230]],'#215141');
    for(let i=0;i<4;i++)wave(c,w,h,165+i*18,6,['#5dbcca','#216e98','#3c98b5','#294c7f'][i]);
    for(let i=0;i<16;i++)rect(c,(i*136)%536,175+(i*51)%49,35+(i%4)*8,2,'#b1e1dc');
    for(let x=0;x<w;x+=23)line(c,[[x,0],[x,h]],'#f8f3ce55',1);
    for(let y=0;y<h;y+=23)line(c,[[0,y],[w,y]],'#f8f3ce55',1);
  });
  for(let i=0;i<3;i++)art('summerPost'+i,180,254,(c,w,h)=>{
    rect(c,0,0,w,h,['#164477','#5cb4da','#d46246'][i]);
    dot(c,124,65,39,i?'#ffe391':'#febd4a');
    if(i===0){
      for(let k=0;k<23;k++){
        let a=k/23*6.28;
        line(c,[[78+22*Math.cos(a),109+22*Math.sin(a)],[78+58*Math.cos(a),109+58*Math.sin(a)]],k%3?'#ffba76':paper,3);
      }
    }else{
      poly(c,[[0,152],[52,73],[92,117],[115,99],[180,159]],'#2a7878');
      poly(c,[[33,102],[52,73],[79,104],[57,95],[45,99]],'#fffefa');
    }
    for(let j=0;j<3;j++)wave(c,w,h,157+j*14,3,['#77ccdf','#37748f',blue][j]);
    rect(c,0,191,w,63,paper);
    text(c,['潮見花火大会','海へ行こう','夏の散歩'][i],90,214,26,blue,brush,'bold',163);
    text(c,'S H I O M I     8 . 1 5',90,239,11,red,sans);
    outline(c,4,4,172,246,paper,3);
  });
}
