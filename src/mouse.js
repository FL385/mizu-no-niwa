const rate=.00216;

export function mouseLook(canvas,nav,{enter,leave,activate,feed,fallback}){
  const doc=canvas.ownerDocument,win=doc.defaultView;
  const ownsLock=()=>doc.pointerLockElement===canvas;
  let mode='idle',requestId=0,held=null,walking=false,travel=0;
  let edgeX=0,edgeY=0,previous=null;

  function cancelPress(){
    clearTimeout(held);held=null;
  }
  function stop(){
    mode='idle';
    cancelPress();
    if(walking)nav.walk(false);
    walking=false;previous=null;edgeX=edgeY=0;
    if(ownsLock())doc.exitPointerLock();
  }
  function useFallback(){
    if(mode!=='requesting'||ownsLock())return;
    mode='free';
    fallback?.();
  }
  function start(event){
    if(mode!=='idle'||!enter())return;
    mode='requesting';previous=event;
    const id=++requestId;
    // Request synchronously in the user's gesture. Legacy browsers report
    // failure via pointerlockerror, newer browsers also return a promise.
    if(!canvas.requestPointerLock){useFallback();return;}
    try{
      canvas.requestPointerLock()?.catch(()=>{if(id===requestId)useFallback();});
    }catch{useFallback();}
  }
  doc.addEventListener('pointerlockerror',useFallback);
  doc.addEventListener('pointerlockchange',()=>{
    if(ownsLock()){
      // A panel, blur or Escape may have cancelled an in-flight request.
      if(mode==='idle'){doc.exitPointerLock();return;}
      mode='locked';previous=null;edgeX=edgeY=0;
    }else if(mode==='locked'){
      // Browsers may handle Escape themselves without sending a key event.
      leave();
    }
  });

  canvas.addEventListener('mousedown',e=>{
    if(e.sourceCapabilities?.firesTouchEvents||e.button!==0&&e.button!==2)return;
    e.preventDefault();
    const entering=mode==='idle';
    if(entering)start(e);
    if(mode==='idle')return;
    if(e.button===2){
      walking=true;nav.walk(true);
    }else if(!entering){
      // Never activate the object under the reticle on the entry click.
      cancelPress();travel=0;
      held=setTimeout(()=>{held=null;feed();},516);
    }
  });
  win.addEventListener('mouseup',e=>{
    if(e.button===2&&walking){walking=false;nav.walk(false);}
    if(e.button===0&&held!==null){
      cancelPress();activate();
    }
  });

  // Only a browser without pointer lock needs continuous edge turning.
  const edge=(p,size)=>Math.max(0,1-(size-1-p)/16)-Math.max(0,1-p/16);
  canvas.addEventListener('mousemove',e=>{
    if(mode==='idle'||e.sourceCapabilities?.firesTouchEvents)return;
    let dx=e.movementX||0,dy=e.movementY||0;
    if(!ownsLock()){
      if(mode!=='free')return;
      const box=canvas.getBoundingClientRect();
      const x=e.clientX-box.left,y=e.clientY-box.top;
      if(x<0||y<0||x>=box.width||y>=box.height){leave();return;}
      if(previous){dx=e.clientX-previous.clientX;dy=e.clientY-previous.clientY;}
      previous=e;
      edgeX=edge(x,box.width);edgeY=edge(y,box.height);
    }
    if(held!==null&&(travel+=Math.hypot(dx,dy))>10)cancelPress();
    if(dx||dy)nav.look(dx*rate,-dy*rate);
  });
  canvas.addEventListener('mouseleave',()=>{if(mode==='free')leave();});
  function update(dt){
    if(mode==='free'&&(edgeX||edgeY)&&held===null)nav.look(edgeX*dt*1.8,-edgeY*dt*1.2);
  }
  return {start,stop,update,get active(){return mode!=='idle';}};
}
