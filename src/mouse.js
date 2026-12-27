const rate=.00216;

// Use positions inside the canvas. The OS cursor remains visible and can
// cross the window boundary, including while the right button is down.
export function mouseLook(canvas,nav,{enter,leave,activate}){
  const win=canvas.ownerDocument.defaultView;
  let active=false,held=null,walking=false,travel=0;
  let edgeX=0,edgeY=0,point=null;
  function cancelPress(){
    clearTimeout(held);held=null;
  }
  function stop(){
    active=false;
    cancelPress();
    if(walking)nav.walk(false);
    walking=false;point=null;edgeX=edgeY=0;
  }
  function start(event){
    if(active||!enter())return;
    active=true;point=event;
  }
  canvas.addEventListener('mousedown',e=>{
    if(e.sourceCapabilities?.firesTouchEvents||e.button!==0&&e.button!==2)return;
    const entering=!active;
    if(entering)start(e);
    if(!active)return;
    if(e.button===2){
      walking=true;nav.walk(true);
    }else if(!entering){
      // The entry click must not accidentally use an object.
      cancelPress();travel=0;
      held=setTimeout(()=>{held=null;activate(e.clientX,e.clientY,true);},516);
    }
  });
  win.addEventListener('mouseup',e=>{
    if(e.button===2&&walking){walking=false;nav.walk(false);}
    if(e.button===0&&held!==null){
      cancelPress();activate(e.clientX,e.clientY,false);
    }
  });
  // A narrow strip allows a full turn without having to recenter the cursor.
  const edge=(p,size)=>Math.max(0,1-(size-1-p)/16)-Math.max(0,1-p/16);
  canvas.addEventListener('mousemove',e=>{
    if(!active||e.sourceCapabilities?.firesTouchEvents)return;
    const box=canvas.getBoundingClientRect();
    const x=e.clientX-box.left,y=e.clientY-box.top;
    if(x<0||y<0||x>=box.width||y>=box.height){leave();return;}
    const dx=point?e.clientX-point.clientX:e.movementX||0;
    const dy=point?e.clientY-point.clientY:e.movementY||0;
    point=e;
    edgeX=edge(x,box.width);edgeY=edge(y,box.height);
    if(held!==null&&(travel+=Math.hypot(dx,dy))>10)cancelPress();
    if(dx||dy)nav.look(dx*rate,-dy*rate);
  });
  canvas.addEventListener('mouseleave',()=>{if(active)leave();});
  function update(dt){
    if(active&&(edgeX||edgeY)&&held===null)nav.look(edgeX*dt*1.8,-edgeY*dt*1.2);
  }
  return {start,stop,update,get active(){return active;},get point(){return point;}};
}
