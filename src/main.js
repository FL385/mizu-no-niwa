import {mouseLook} from './mouse.js';
import {palette} from './palette.js';
import {makeTown} from './town.js';
import {travelMap} from './map.js';
import {hours} from './lighting.js';
import {places,skyView} from './land.js';
import {T,clamp} from './core.js';
import {setup} from './renderer.js';
import {makePond} from './pond.js';
import {navigator3D} from './path.js';
import {audioEngine} from './sound.js';

const $=id=>document.getElementById(id);
const canvas=$('pond'),world=$('world'),help=$('help'),map=$('map');
const boat=$('boat'),toolbar=$('toolbar');
const reduce=matchMedia('(prefers-reduced-motion:reduce)').matches;
const prefsKey='mizu.garden.v2';
const params=new URLSearchParams(location.search);
function boot(){
  let engine,pond,scene,nav;
  const audio=audioEngine();
  try{
    engine=setup(canvas);
    pond=makePond(engine,audio);
    scene=makeTown(engine,audio,pond);
    nav=navigator3D(engine,scene,audio);
  }catch(error){
    console.error(error);
    $('problem').hidden=false;
    $('problem').textContent='无法启动三维画面。请在支持 WebGL 2 的浏览器中开启图形加速。';
    return;
  }
  let first=0,last=0,ready=false,unavailable=false,tabHidden=document.hidden,snap=false;
  let timer,fade,aimTimer,hoverAt=0,pinch=0;
  const hands=new Map(),center=new T.Vector2(0,0);
  const modal=()=>help.open||map.open;
  const hasMouse=matchMedia('(any-pointer:fine)');
  let hinted=false;
  const hideTip=()=>canvas.classList.remove('hot');
  const nudge=(msg,ms=1330)=>{
    clearTimeout(timer);$('notice').textContent=msg;$('notice').classList.add('show');
    timer=setTimeout(()=>$('notice').classList.remove('show'),ms);
  };
  function controls(ms=2180){
    clearTimeout(fade);world.classList.add('awake');world.classList.remove('idle');
    fade=setTimeout(()=>{world.classList.remove('awake');world.classList.add('idle');},ms);
  }
  function menu(show){
    toolbar.hidden=!show;
    boat.setAttribute('aria-expanded',show);
    boat.setAttribute('aria-label',show?'收起操作面板':'打开操作面板');
    if(!show)colors.hide();
    controls();
  }
  function hud(){
    $('sound').setAttribute('aria-pressed',!audio.muted&&audio.started);
    $('sound').lastElementChild.textContent=audio.muted?'开声音':'声音';
    $('score').checked=audio.music;
    $('hour').dataset.i=engine.daylight.hour;
    $('hour').lastElementChild.textContent=hours[engine.daylight.hour];
    $('full').setAttribute('aria-pressed',!!document.fullscreenElement);
    $('play').setAttribute('aria-pressed',nav.guidedMode);
    $('play').title=nav.outing?'沿水漫步 T':'开场漫步 T';
    $('play').lastElementChild.textContent=nav.guidedMode?'暂停':nav.paused?'继续':'漫步';
  }
  scene.state.routeEnd=()=>{hud();controls(3500);};
  function interact(){if(!audio.muted)audio.unlock();hud();}
  function takeControl(){if(nav.guidedMode||nav.paused){nav.takeover();hud();}}
  function aim(){
    world.classList.add('pointing');clearTimeout(aimTimer);
    aimTimer=setTimeout(()=>world.classList.remove('pointing'),1900);
  }
  function release(){
    mouse.stop();
    world.classList.remove('looking','hint');
    for(const h of hands.values())clearTimeout(h.timer);
    hands.clear();nav.resetInput();pinch=0;
    canvas.classList.remove('drag','hot');
    $('movement').style.display='none';
    world.classList.remove('pointing');
  }
  const colors=palette(engine,{release,controls,nudge,look:params.get('look')});
  function save(){
    const data={sound:!audio.muted,music:audio.music,
      speed:+$('speed').value,fov:+$('fov').value,auto:$('auto').checked};
    try{localStorage.setItem(prefsKey,JSON.stringify(data));}catch{}
  }
  function apply(){
    nav.sensitivity(+$('speed').value*.01);
    engine.fov=+$('fov').value*.01;
    engine.refresh();hud();
    if(ready&&modal()&&!unavailable)engine.draw(nav.time,0);
  }
  $('auto').checked=!reduce;
  try{
    const p=JSON.parse(localStorage.getItem(prefsKey));
    if(p){
      for(const id of ['speed','fov'])if(Number.isFinite(p[id]))$(id).value=p[id];
      if(typeof p.auto==='boolean')$('auto').checked=p.auto;
      if(p.music===false)audio.setMusic(false);
      if(p.sound===false)audio.mute();
    }
  }catch{}
  apply();
  // A shared view is local to this visit. A map destination is looked up
  // by id so a link cannot put the visitor inside a wall or out of bounds.
  const here=places.find(p=>p.id===params.get('place'))??(params.get('view')==='sky'?skyView:null);
  const there=places.find(p=>p.id===params.get('walk'));
  const time=['day','dusk','night'].indexOf(params.get('time'));
  if(time>=0)engine.daylight.change(time,true);
  if(here)nav.jump(here);else nav.reset();
  if($('auto').checked){
    if(there&&there!==here)nav.depart(nav.plan(there));
    else if(!here)nav.guided();
  }
  hud();
  for(const id of ['speed','fov','auto'])$(id).addEventListener('input',()=>{
    apply();save();
  });
  $('score').addEventListener('change',()=>{
    audio.setMusic($('score').checked);
    if(audio.music)audio.mute(false);
    hud();save();
  });
  const showMap=travelMap($('sketch'),scene,nav,go=>{
    release();map.close();menu(false);go();interact();last=0;
  });
  function openPanel(panel){
    if(panel.open){panel.close();return;}
    release();menu(false);
    if(panel===map)showMap();
    panel.showModal();panel.querySelector('.close').focus({preventScroll:true});
  }
  for(let dialog of [help,map]){
    dialog.addEventListener('click',e=>{
      if(e.target!==dialog)return;
      let r=dialog.getBoundingClientRect();
      if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dialog.close();
    });
    dialog.addEventListener('close',()=>{last=0;canvas.focus({preventScroll:true});controls();});
  }
  function home(){
    if(modal()){map.close();help.close();}
    menu(false);release();nav.reset();hud();
  }
  function play(){
    menu(false);release();nav.guided(!nav.guidedMode);hud();last=0;
  }
  function activate(point=center,feeding=false){
    interact();takeControl();hideTip();
    const hit=scene.targetAt(point,true,feeding);
    if(hit?.id==='radio'){hud();save();}
  }
  function feed(){
    interact();takeControl();aim();
    for(let y of [0,-.26,-.52,-.76,-.91]){
      if(scene.targetAt(new T.Vector2(0,y),true,true,true))return;
    }
  }
  function horizon(){nav.level();if(help.open)help.close();hud();}
  function leaveLook(){
    release();world.classList.remove('clean');menu(false);
  }
  const mouse=mouseLook(canvas,nav,{
    activate:(x,y,feeding)=>activate(uv(x,y),feeding),
    leave:release,
    enter(){
      if(modal()||tabHidden||unavailable)return false;
      if(hands.size)release();
      if(!toolbar.hidden)menu(false);
      interact();takeControl();hideTip();
      hinted=true;world.classList.remove('hint');world.classList.add('looking');
      return true;
    }
  });
  function sound(){
    if(!audio.started)audio.mute(false);else audio.mute(!audio.muted);
    hud();save();
  }
  function hour(){
    const i=(engine.daylight.hour+1)%hours.length;
    engine.daylight.change(i,reduce);hud();
  }
  async function fullscreen(){
    try{
      if(document.fullscreenElement)await document.exitFullscreen();
      else if(document.fullscreenEnabled)await document.documentElement.requestFullscreen();
      else nudge('当前窗口不支持全屏');
    }catch{nudge('当前窗口无法进入全屏');}
  }
  function photo(){snap=true;menu(false);}
  function exportFrame(){
    snap=false;
    engine.photograph(nav.time,blob=>{
      if(!blob){nudge('当前浏览器不能保存照片');return;}
      const a=document.createElement('a');
      let url=URL.createObjectURL(blob);
      a.href=url;a.download='水の庭_'+new Date().toISOString().replace(/\D/g,'').slice(0,17)+'.png';
      document.body.append(a);a.click();a.remove();
      setTimeout(()=>URL.revokeObjectURL(url),45000);
    });
  }
  for(let [id,fn] of Object.entries({
    boat:()=>{release();menu(toolbar.hidden);},atlas:()=>openPanel(map),info:()=>openPanel(help),
    full:fullscreen,photo,hour,play,sound,closeMap:()=>map.close(),close:()=>help.close(),
    level:horizon,home,back:home
  }))$(id).addEventListener('click',e=>{
    if(id!=='sound')interact();
    if(e.detail>0)$(id).blur();
    fn();
  });
  document.addEventListener('fullscreenchange',hud);
  const movementKeys=new Set(['KeyW','KeyS','KeyA','KeyD','ArrowUp','ArrowLeft','ArrowDown','ArrowRight','ShiftLeft','ShiftRight','KeyC']);
  window.addEventListener('keydown',e=>{
    if(e.altKey||e.ctrlKey||e.metaKey||e.isComposing)return;
    if(modal()){
      if(e.code==='KeyM'&&map.open||e.code==='KeyH'&&help.open){e.preventDefault();help.close();map.close();}
      return;
    }
    if(colors.open){
      if(e.target===$('mix')&&(e.code.startsWith('Arrow')||['Home','End','PageUp','PageDown'].includes(e.code)))return;
      if(e.code==='Escape'){e.preventDefault();colors.hide();$('lofi').focus();return;}
      if(!['Tab','Space','Enter','KeyK','KeyN','KeyX','KeyB'].includes(e.code))menu(false);
    }
    if(e.target.tagName==='BUTTON'&&(e.code==='Space'||e.code==='Enter'))return;
    if(e.code==='Tab'&&mouse.active){leaveLook();return;}
    if(movementKeys.has(e.code)){
      e.preventDefault();
      if(e.repeat&&!nav.keys.has(e.code))return;
      if(!e.repeat){
        if(!mouse.active&&hasMouse.matches&&/^Key[WASD]$/.test(e.code))mouse.start();
        else {interact();hideTip();menu(false);}
      }
      if(!e.code.startsWith('Shift'))takeControl();
      if(e.code.startsWith('Arrow'))aim();
      nav.keys.add(e.code);return;
    }
    if(e.repeat)return;
    switch(e.code){
      case 'KeyM':openPanel(map);break;
      case 'KeyB':sound();break;
      case 'KeyQ':horizon();break;
      case 'KeyK':colors.cycle();break;
      case 'KeyN':hour();break;
      case 'KeyP':menu(false);world.classList.toggle('clean');break;
      case 'KeyL':if(mouse.active)leaveLook();else mouse.start();break;
      case 'KeyF':fullscreen();break;
      case 'KeyT':play();break;
      case 'KeyH':case 'Slash':openPanel(help);break;
      case 'KeyX':photo();break;
      case 'KeyR':home();break;
      case 'Space':case 'KeyE':aim();activate();break;
      case 'KeyG':feed();break;
      case 'Escape':leaveLook();break;
      default:return;
    }
    if(e.code!=='KeyB')interact();
    e.preventDefault();
  });
  window.addEventListener('keyup',e=>nav.keys.delete(e.code));
  window.addEventListener('blur',release);
  function uv(x,y){
    const box=canvas.getBoundingClientRect();
    return new T.Vector2((x-box.left)*2/box.width-1,1-(y-box.top)*2/box.height);
  }
  function press(e){
    if(e.pointerType==='mouse'||modal()||e.button===1)return;
    if(mouse.active)release();
    if(!toolbar.hidden){e.preventDefault();menu(false);canvas.focus({preventScroll:true});return;}
    e.preventDefault();canvas.focus({preventScroll:true});interact();controls(2230);
    const u=e.clientX,v=e.clientY,touch=e.pointerType==='touch',box=canvas.getBoundingClientRect();
    canvas.setPointerCapture(e.pointerId);
    let move=touch&&u-box.left<box.width*.5;
    const hand={u,v,lastU:u,lastV:v,touch,move,drag:false,forward:e.button===2,pid:e.pointerId,blocked:false};
    hands.set(e.pointerId,hand);
    takeControl();
    hideTip();
    if(hand.forward){nav.walk(true);return;}
    if(touch&&hands.size>1){
      const [a,b]=[...hands.values()];
      clearTimeout(a.timer);
      if(a.move===b.move){
        pinch=Math.max(15,Math.hypot(a.lastU-b.lastU,a.lastV-b.lastV));
        a.blocked=b.blocked=true;
        nav.stick.set(0,0,0);$('movement').style.display='none';
      }
      return;
    }
    hand.timer=setTimeout(()=>{
      if(hand.drag||hand.blocked||!hands.has(e.pointerId))return;
      hand.blocked=true;
      activate(uv(u,v),true);
    },516);
  }
  function drag(e){
    if(mouse.active){controls();return;}
    const hand=hands.get(e.pointerId);
    if(!hand){
      if(e.pointerType!=='touch'){
        controls();
        if(!hinted&&toolbar.hidden&&e.pointerType==='mouse'){
          hinted=true;world.classList.add('hint');
          setTimeout(()=>world.classList.remove('hint'),3600);
        }
      }
      return;
    }
    const x=e.clientX,y=e.clientY;
    if(pinch>0&&hands.size===2){
      hand.lastU=x;hand.lastV=y;
      let [a,b]=[...hands.values()];
      let d=Math.max(15,Math.hypot(a.lastU-b.lastU,a.lastV-b.lastV));
      takeControl();nav.scale(d/pinch);pinch=d;return;
    }
    if(hand.blocked)return;
    const dx=x-hand.u,dy=y-hand.v;
    if(!hand.drag&&Math.hypot(dx,dy)>(hand.touch?7:4)){
      hand.drag=true;clearTimeout(hand.timer);takeControl();
      canvas.classList.add('drag');
      world.classList.remove('awake');
      if(hand.move){
        let pad=$('movement');
        pad.style.display='block';pad.style.left=hand.u+'px';pad.style.top=hand.v+'px';
      }
    }
    if(hand.drag){
      if(hand.move){
        const norm=Math.max(46,Math.hypot(dx,dy));
        nav.stick.set(dx/norm,dy/norm,0);nav.setSprint(Math.hypot(dx,dy)>89);
        $('movement').firstElementChild.style.transform='translate('+dx/norm*36+'px,'+dy/norm*36+'px)';
      }else{
        const rate=hand.touch?clamp(2.045/Math.min(canvas.clientWidth,canvas.clientHeight),.0026,.0059)
          :clamp(1.971/canvas.clientHeight,.00156,.00428);
        nav.look((x-hand.lastU)*rate,(hand.lastV-y)*rate);
      }
    }
    hand.lastU=x;hand.lastV=y;
  }
  function lift(e){
    let hand=hands.get(e.pointerId);
    if(!hand)return;
    clearTimeout(hand.timer);
    if(hand.forward)nav.walk(false);
    if(hand.move){nav.setSprint(false);nav.stick.set(0,0,0);$('movement').style.display='none';}
    if(!hand.blocked&&!hand.drag&&!hand.forward&&e.type==='pointerup'){
      takeControl();
      activate(uv(e.clientX,e.clientY));
    }
    hands.delete(e.pointerId);pinch=0;
    if(!hands.size){
      canvas.classList.remove('drag');
      if(!hand.drag)controls(1970);
    }
  }
  canvas.addEventListener('pointerleave',hideTip);
  canvas.addEventListener('pointerdown',press);
  canvas.addEventListener('pointermove',drag);
  for(let ev of ['pointerup','pointercancel','lostpointercapture'])canvas.addEventListener(ev,lift);
  canvas.addEventListener('contextmenu',e=>e.preventDefault());
  canvas.addEventListener('wheel',e=>{
    e.preventDefault();hideTip();interact();takeControl();nav.scale(Math.exp(-e.deltaY*(e.deltaMode===1?.037:.00128)));
  },{passive:false});
  $('corner').addEventListener('pointerleave',()=>controls(1630));
  world.addEventListener('pointerdown',e=>{if(e.target===world)menu(false)});
  document.addEventListener('visibilitychange',()=>{
    tabHidden=document.hidden;last=0;audio.pause(tabHidden);if(tabHidden)release();
  });
  canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();release();unavailable=true;audio.pause(true);});
  canvas.addEventListener('webglcontextrestored',()=>{
    engine.refresh();unavailable=false;last=0;audio.pause(document.hidden);
  });
  function frame(now){
    if(!tabHidden&&!unavailable){
      let dt=last?clamp((now-last)/1000,.0001,.135):0;
      last=now;
      if(!ready||nav.guidedMode&&now-first<560)dt=0;
      if(!modal()||snap||!ready){
        if(!modal()){
          mouse.update(dt);
          const n=Math.max(1,Math.ceil(dt/.038));
          for(let i=0;i<n;i++)nav.update(dt/n);
          if(mouse.point&&now-hoverAt>83){
            const {clientX,clientY}=mouse.point;
            canvas.classList.toggle('hot',!!scene.targetAt(uv(clientX,clientY)));hoverAt=now;
          }
        }
        engine.draw(nav.time,dt);
        if(snap){exportFrame();last=0;}
      }
      if(!ready){
        ready=true;first=performance.now();hud();
        if(!nav.guidedMode)controls(3650);
        $('start').classList.add('done');
      }
    }
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
}
boot();
