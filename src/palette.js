const $=id=>document.getElementById(id);
const names=['原色','夏日胶片','旧磁带','蓝调'];
const storage='mizu.lofi.v2';

// The palette is non-modal so waves, light and the camera continue behind it.
export function palette(engine,{release,controls,nudge,look}){
  const switcher=$('lofi'),menu=$('filterMenu'),value=engine.uniforms.film.value;
  const preview=$('looks'),power=$('mix'),amount=$('amount'),compare=$('compare');
  const styles=[],pictures=[];
  let selected=1,strength=[0,62,74,70],before=false;
  try{
    const data=JSON.parse(localStorage.getItem(storage));
    if(data&&Number.isInteger(data.selected)&&names[data.selected]){
      selected=data.selected;
      for(let i=1;i<4;i++)if(Number.isFinite(data.strength?.[i]))strength[i]=Math.max(0,Math.min(100,data.strength[i]));
    }
  }catch{}
  const requested=['clear','summer','tape','blue'].indexOf(look);
  if(requested>=0)selected=requested;
  for(let [i,name] of names.entries()){
    const button=document.createElement('button');
    button.type='button';button.dataset.look=i;
    const image=document.createElement('canvas'),label=document.createElement('span');
    image.width=164;image.height=106;image.setAttribute('aria-hidden','true');
    label.textContent=name;button.append(image,label);
    button.addEventListener('click',()=>{selected=i;set();});
    preview.append(button);styles.push(button);pictures.push(image);
  }
  function set(record=true){
    value.set(before?0:selected,strength[selected]*.01);
    for(let [i,btn] of styles.entries())btn.setAttribute('aria-pressed',String(i===selected&&!before));
    switcher.dataset.look=before?0:selected;
    switcher.setAttribute('aria-label','Lo-Fi 滤镜 · '+names[selected]+'，K 切换');
    power.disabled=compare.disabled=selected===0;
    power.value=strength[selected];amount.textContent=power.value+'%';
    compare.setAttribute('aria-pressed',String(before));
    if(record)try{localStorage.setItem(storage,JSON.stringify({selected,strength}));}catch{}
  }
  function hide(){
    menu.hidden=true;switcher.setAttribute('aria-expanded','false');
    $('world').classList.remove('filtering');before=false;set(false);
  }
  function toggle(){
    if(!menu.hidden){hide();return;}
    release();controls(2450);menu.hidden=false;
    $('world').classList.add('filtering');switcher.setAttribute('aria-expanded','true');
    engine.swatches(pictures);
  }
  function cycle(){
    before=false;selected=(selected+1)%4;set();
    nudge(selected?'Lo-Fi · '+names[selected]+'  '+strength[selected]+'%':'原色',1470);
  }
  switcher.addEventListener('click',toggle);
  $('dismissFilm').addEventListener('click',hide);
  power.addEventListener('input',()=>{strength[selected]=+power.value;set();});
  function original(yes){before=yes;set(false);}
  compare.addEventListener('pointerdown',e=>{
    e.preventDefault();compare.setPointerCapture(e.pointerId);original(true);
  });
  for(let ev of ['pointerup','pointercancel','lostpointercapture'])compare.addEventListener(ev,()=>original(false));
  for(let ev of ['keydown','keyup'])compare.addEventListener(ev,e=>{
    if(e.key===' '||e.key==='Enter'){e.preventDefault();original(ev==='keydown');}
  });
  compare.addEventListener('blur',()=>{if(before)original(false);});
  window.addEventListener('blur',hide);
  document.addEventListener('pointerdown',e=>{
    if(menu.hidden||menu.contains(e.target)||switcher.contains(e.target))return;
    hide();
  },true);
  set(false);
  return {cycle,hide,get open(){return !menu.hidden;}};
}
