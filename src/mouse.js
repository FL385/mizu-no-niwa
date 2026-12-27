const rate=.00216;

// Browsers require a gesture for pointer lock. Keep the same controls while
// the request is pending or denied, including in embedded browser windows.
export function mouseLook(canvas,nav,{enter,leave,activate,feed}){
  const doc=canvas.ownerDocument,win=doc.defaultView;
  let active=false,native=false,held=null,walking=false;
  let edgeX=0,edgeY=0,travel=0,previous=null;
  const ownsLock=()=>doc.pointerLockElement===canvas;
  function resetButtons(){
    clearTimeout(held);held=null;
    if(walking)nav.walk(false);
    walking=false;previous=null;edgeX=edgeY=0;
  }
  function stop(){
    active=native=false;
    resetButtons();
    if(ownsLock())doc.exitPointerLock();
  }
  function start(event){
    if(active||!enter())return;
    active=true;previous=event;
    try{
      // Older implementations return void. Rejection leaves mousemove active.
      canvas.requestPointerLock?.()?.catch(()=>{});
    }catch{/* A sandboxed frame can reject the request synchronously. */}
  }
  doc.addEventListener('pointerlockchange',()=>{
    if(ownsLock()){
      // Escape or a panel may have cancelled the request in the meantime.
      if(!active){doc.exitPointerLock();return;}
      native=true;previous=null;edgeX=edgeY=0;
    }else if(native)leave();
  });
  canvas.addEventListener('mousedown',e=>{
    if(e.sourceCapabilities?.firesTouchEvents||e.button!==0&&e.button!==2)return;
    e.preventDefault();
    const entering=!active;
    if(entering)start(e);
    if(!active)return;
    if(e.button===2){
      walking=true;nav.walk(true);
    }else if(!entering){
      // The first click only enters the scene. A long press feeds once.
      travel=0;
      held=setTimeout(()=>{held=null;feed();},516);
    }
  });
  win.addEventListener('mouseup',e=>{
    if(e.button===2&&walking){walking=false;nav.walk(false);}
    if(e.button===0&&held!==null){
      clearTimeout(held);held=null;activate();
    }
  });
  // With no pointer lock the cursor eventually hits a screen edge. Keep
  // turning there until it moves back, with a soft 16 CSS pixel margin.
  const edge=(p,size)=>p<0||p>=size?0:Math.max(0,1-(size-1-p)/16)-Math.max(0,1-p/16);
  canvas.addEventListener('mousemove',e=>{
    if(!active||e.sourceCapabilities?.firesTouchEvents)return;
    const locked=ownsLock();
    if(native&&!locked)return;
    const dx=(!locked&&previous)?e.clientX-previous.clientX:e.movementX||0;
    const dy=(!locked&&previous)?e.clientY-previous.clientY:e.movementY||0;
    if(!locked){
      previous=e;
      const box=canvas.getBoundingClientRect();
      edgeX=edge(e.clientX-box.left,box.width);
      edgeY=edge(e.clientY-box.top,box.height);
    }
    if(held!==null&&(travel+=Math.hypot(dx,dy))>10){
      clearTimeout(held);held=null;
    }
    if(dx||dy)nav.look(dx*rate,-dy*rate);
  });
  canvas.addEventListener('mouseleave',()=>{
    if(active&&!ownsLock())resetButtons();
  });
  function update(dt){
    if(active&&(edgeX||edgeY)&&!ownsLock())nav.look(edgeX*dt*1.8,-edgeY*dt*1.2);
  }
  return {start,stop,update,get active(){return active;}};
}
