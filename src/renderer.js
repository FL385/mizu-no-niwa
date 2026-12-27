import {makeBillows} from './sky.js';
import {lighting,fieldOfView} from './lighting.js';
import {T,vec,clamp,max,min} from './core.js';
import {createAtlas,makeNoise} from './art.js';
import {compactView} from './compact.js';
import {worldVS,worldFS,depthFS,cloudFS,skyFS,planeVS,causticVS,causticFS,wavesFS,poolFS,blurFS,meterFS,finishFS} from './optics.js';

const U=value=>({value});
const mat=()=>new T.Matrix4();
const vp=camera=>new T.Matrix4().multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse);

export function setup(canvas,{adaptive=true}={}) {
  const renderer=new T.WebGLRenderer({canvas,alpha:false,antialias:false,powerPreference:'high-performance',stencil:false,preserveDrawingBuffer:false});
  const gl=renderer.getContext();
  gl.getExtension('OES_texture_float_linear');
  const hdr=!!(gl.getExtension('EXT_color_buffer_float')||gl.getExtension('EXT_color_buffer_half_float'));
  const debugInfo=gl.getExtension('WEBGL_debug_renderer_info');
  const device=debugInfo?gl.getParameter(debugInfo.UNMASKED_RENDERER_WEBGL):'';
  const software=/SwiftShader|llvmpipe|softpipe|Basic Render Driver|Software Rasterizer/i.test(device);
  const mobile=matchMedia('(pointer:coarse)').matches || gl.getParameter(gl.MAX_TEXTURE_SIZE)<8192;
  const fieldSize=software?144:mobile?320:512,netSize=software?62:mobile?168:256;
  const defines={FIELD_SIZE:fieldSize};
  if(!hdr)defines.NORMALIZED_TARGET=1;
  if(software)defines.SOFTWARE=1;
  renderer.info.autoReset=false;
  const nativeShadow=software?1024:mobile?1792:3072;
  let msize=nativeShadow;
  let low=mobile||software,scale=1,quality=0;
  const atlas=createAtlas();atlas.compact=software;
  const world=new T.Scene(),camera=new T.PerspectiveCamera(79,1,.034,software?112:234),other=new T.PerspectiveCamera();
  const daylight=lighting(software);
  const {sun,tint,lamps}=daylight;
  const span=software?24:20;
  const lightCam=new T.OrthographicCamera(-span,span,span,-span,.4,110.);
  const canopyCam=new T.OrthographicCamera(-62,62,62,-62,.4,158);
  const farCam=new T.OrthographicCamera(-105,105,105,-105,1,332);
  const focus=vec(),wasSun=vec(),oldFocus=vec(1e3,1e3,1e3);
  // Snap the light space origin so stationary edges stay still between frames.
  function follow(cam,matrix,size,aim,offset){
    cam.position.copy(aim).addScaledVector(sun,offset);
    cam.lookAt(aim);cam.updateMatrixWorld();cam.updateProjectionMatrix();
    const origin=vec().project(cam).multiplyScalar(size/2);
    cam.projectionMatrix.elements[12]=2*(Math.round(origin.x)-origin.x)/size;
    cam.projectionMatrix.elements[13]=2*(Math.round(origin.y)-origin.y)/size;
    cam.projectionMatrixInverse.copy(cam.projectionMatrix).invert();
    matrix.value.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse);
  }
  function target(s,depth=false,wrap=false,cheap=false){
    const t=new T.WebGLRenderTarget(s,s,{depthBuffer:depth,type:hdr&&!cheap?T.HalfFloatType:T.UnsignedByteType,generateMipmaps:false,magFilter:T.LinearFilter,minFilter:T.LinearFilter});
    if(depth)t.depthTexture=new T.DepthTexture(s,s,T.UnsignedIntType);
    if(wrap)t.texture.wrapS=t.texture.wrapT=T.RepeatWrapping;
    return t;
  }
  const lightDepth=target(msize,true,false,true),waveBuffer=target(fieldSize,false,true),lightPool=target(fieldSize,false,true);
  lightPool.texture.generateMipmaps=true;lightPool.texture.minFilter=T.LinearMipmapLinearFilter;
  const canopyDepth=target(software?640:mobile?1152:1792,true,false,true);
  const distantDepth=target(software?8:mobile?896:1536,true,false,true);
  const opaque=target(1,true),reflection=target(1,true),composite=target(1),glare=Array.from({length:5},()=>target(1));
  const meters=[target(1),target(1)];
  let meterIndex=0,cold=true,resetShot=true;
  const meteredAt=vec(),meteredDir=vec();
  const api={daylight,noShadow:[],software,mobile,dynamicLight:!software,fov:1};
  reflection.texture.generateMipmaps=true;
  reflection.texture.minFilter=T.LinearMipmapLinearFilter;
  const skySize=Math.min(gl.getParameter(gl.MAX_TEXTURE_SIZE),software?896:mobile?2048:4096);
  const bank=target(1,false,false,true);
  bank.setSize(skySize,Math.round(skySize*1.12/(Math.PI*2)));
  bank.texture.wrapS=T.RepeatWrapping;
  bank.texture.generateMipmaps=true;
  bank.texture.minFilter=T.LinearMipmapLinearFilter;
  const unis={
    billows:U(makeBillows()),cloudMap:U(bank.texture),
    shutter:U(new T.Vector2()),deltaTime:U(0),resetLight:U(1),previousLight:U(null),lightMeter:U(null),
    film:U(new T.Vector2(0,0)),tint:U(tint),lamps:U(lamps),
    canopyMatrix:U(mat()),canopyMap:U(canopyDepth.depthTexture),
    horizonMatrix:U(mat()),horizonMap:U(distantDepth.depthTexture),
    eye:U(vec()),sun:U(sun),clock:U(0),puff:U(0),randomMap:U(makeNoise()),viewRay:U(mat()),viewport:U(new T.Vector2(1,1)),
    shadowMatrix:U(vp(lightCam)),shadowPixel:U(1/msize),shadowMap:U(lightDepth.depthTexture),atlas:U(atlas.texture),nearClip:U(camera.near),farClip:U(camera.far),
    sceneMap:U(opaque.texture),depthMap:U(opaque.depthTexture),reflectionMap:U(reflection.texture),reflectProject:U(mat()),mirror:U(0),
    hullSize:U(Array.from({length:4},()=>new T.Vector2(.143,.113))),
    hulls:U(Array.from({length:4},()=>new T.Vector4(-20,-20,0,1))),
    fishAt:U(Array.from({length:9},()=>new T.Vector4(-20,-20,0,1))),waves:U(waveBuffer.texture),caustics:U(lightPool.texture),ripples:U(Array.from({length:14},()=>new T.Vector4(0,0,-10,0))),
    lowCost:U(+low),first:U(0),pixel:U(new T.Vector2()),inputMap:U(null),bloomA:U(glare[0].texture),bloomB:U(glare[1].texture),
    bloomC:U(glare[software?2:3].texture),bloomD:U(glare[software?2:4].texture),flare:U(0),sunUV:U(vec()),reducedFX:U(+matchMedia('(prefers-reduced-motion:reduce)').matches)
  };
  const screen=(fragmentShader,ops={})=>new T.ShaderMaterial({defines,uniforms:unis,vertexShader:planeVS,fragmentShader,depthWrite:false,depthTest:false,...ops});
  const worldMat=new T.ShaderMaterial({defines,uniforms:unis,vertexShader:worldVS,fragmentShader:worldFS,side:T.DoubleSide});
  const shadowMat=new T.ShaderMaterial({defines,uniforms:unis,vertexShader:worldVS,fragmentShader:depthFS,colorWrite:false,side:T.DoubleSide});
  const quad=new T.Mesh(new T.PlaneGeometry(2,2),screen(skyFS,{depthTest:true}));
  quad.frustumCulled=false;
  const flatCam=new T.OrthographicCamera(-1,1,1,-1,0,1);
  const clouds=screen(cloudFS),sky=quad.material,surf=screen(wavesFS),pool=screen(poolFS),blur=screen(blurFS),meter=screen(meterFS),finish=screen(finishFS);
  const lightNet=new T.Mesh(new T.PlaneGeometry(2,2,netSize,netSize),
    screen(causticFS,{vertexShader:causticVS,side:T.DoubleSide,transparent:true,forceSinglePass:true,blending:T.AdditiveBlending}));
  lightNet.frustumCulled=false;
  let index=0,dirty=true,lastShadow=-1;
  function ripple(x,z,strength,at=unis.clock.value){
    unis.ripples.value[(index++)%14].set(x,z,at,strength);
  }
  renderer.autoClear=false;
  renderer.setClearColor(0,0);
  function pass(shader,dest){
    renderer.setRenderTarget(dest);
    quad.material=shader;
    renderer.render(quad,flatCam);
  }
  function lens(){
    const W=canvas.clientWidth||innerWidth,h=canvas.clientHeight||innerHeight;
    camera.aspect=W/h;camera.fov=fieldOfView(camera.aspect,api.fov);
    camera.updateProjectionMatrix();
    return {W,h};
  }
  function resize(photo=false){
    const {W,h}=lens();
    const maxPixels=software?182000:mobile?1200000:2640000;
    let dpr=min(devicePixelRatio||1,mobile?2:1.65,Math.sqrt(maxPixels/(W*h)))*scale;
    if(photo){
      const cap=software?1540000:mobile?2380000:5710000;
      const side=max(W,h);
      dpr=max(dpr,min(4,max(1.55,2280/side),Math.sqrt(cap/(W*h)),
           gl.getParameter(gl.MAX_RENDERBUFFER_SIZE)/side,gl.getParameter(gl.MAX_TEXTURE_SIZE)/side));
    }
    let w=max(2,Math.floor(W*dpr)),v=max(2,Math.floor(h*dpr));
    renderer.setSize(w,v,false);
    unis.viewport.value.set(w,v);
    opaque.setSize(w,v);composite.setSize(w,v);
    const q=low?.342:.506;
    reflection.setSize(Math.ceil(w*q),Math.ceil(v*q));
    for(let i=0;i<glare.length;i++){
      let p=Math.pow(2,i+1);glare[i].setSize(Math.ceil(w/p),Math.ceil(v/p));
    }
    unis.depthMap.value=opaque.depthTexture;lastMirror=-20;
  }
  let refresh=true,prevW=0,prevH=0;
  window.addEventListener('resize',()=>refresh=true);
  let culling=null;
  function visible(view,mode){
    api.limit?.(view,mode);
    culling??=compactView(world,software,mobile,api.houses);
    culling.limit(view,camera,mode,low);
  }
  function renderScene(view,target,mirrored){
    unis.mirror.value=mirrored?1:0;
    unis.eye.value.copy(view.position);
    let basis=unis.viewRay.value;
    basis.copy(view.matrixWorld);
    const a=view.projectionMatrix.elements;
    basis.scale(vec(1/a[0],1/a[5],-1));
    renderer.setRenderTarget(target);renderer.clear(false,true,false);
    visible(view,mirrored?2:1);
    renderer.render(world,view);
    culling?.restore();
    // Draw the background at the far plane and let early Z reject roofs,
    // walls and floor before evaluating the clouds.
    pass(sky,target);
    // Thin wires and additive sprites blend over the resolved background.
    view.layers.set(2);renderer.render(world,view);view.layers.set(0);
  }
  function setQuality(lev){
    quality=lev;
    scale=lev===1?.846:lev===2?.699:lev===3?.584:1;
    low=software||mobile||lev>=1;
    const side=software?1024:Math.round(nativeShadow*[1,.833,.667,.5][quality]/128)*128;
    if(side!==msize){
      lightDepth.setSize(side,side);msize=side;
      unis.shadowPixel.value=1/msize;unis.shadowMap.value=lightDepth.depthTexture;
      dirty=true;
    }
    unis.lowCost.value=+low;refresh=true;
  }
  let frames=0,slow=0,fast=0,last=0,dtSample=0,lastMirror=-20;
  const mirrorPos=vec(),mirrorDir=vec();
  function draw(t,dt){
    if(refresh||prevW!==innerWidth||prevH!==innerHeight){
      prevW=innerWidth;prevH=innerHeight;resize();refresh=false;
    }
    renderer.info.reset();
    unis.clock.value=t;
    camera.updateMatrixWorld(true);
    const moving=daylight.update(dt);
    const interval=software?.56:quality>1?1/9:mobile?1/15:quality?1/16:1/24;
    const displaced=oldFocus.distanceToSquared(camera.position);
    const sunChange=wasSun.distanceToSquared(sun);
    if(dirty||displaced>9||t<lastShadow||t-lastShadow>=interval-.0001&&
       (api.dynamicLight||displaced>1||sunChange>.0001)){
      if(!api.dynamicLight)for(let g of api.noShadow)g.visible=false;
      function cast(cam,buffer){
        cam.layers.set(api.dynamicLight?1:0);
        renderer.setRenderTarget(buffer);renderer.clear(false,true,false);
        world.overrideMaterial=shadowMat;renderer.render(world,cam);world.overrideMaterial=null;
        culling?.restore();
      }
      if(cold){
        pass(clouds,bank);
        // A fixed view of the upper sky is shared across the whole town.
        // Keep it separate from the narrower moving sun shadow.
        canopyCam.position.set(-5.2,75,-68.1);
        canopyCam.lookAt(0,0,0);canopyCam.updateMatrixWorld();
        unis.canopyMatrix.value.copy(vp(canopyCam));
        visible(canopyCam,4);
        cast(canopyCam,canopyDepth);
      }
      oldFocus.copy(camera.position);
      if(!software&&(dirty||sunChange>(moving?.006:.000001))){
        wasSun.copy(sun);
        follow(farCam,unis.horizonMatrix,distantDepth.width,vec(0,3,0),162);
        visible(farCam,4);
        cast(farCam,distantDepth);
      }
      focus.copy(camera.position);
      follow(lightCam,unis.shadowMatrix,msize,focus,59);
      visible(lightCam,3);
      cast(lightCam,lightDepth);
      if(!api.dynamicLight)for(let g of api.noShadow)g.visible=true;
      if(software)wasSun.copy(sun);
      lastShadow=t;dirty=false;
    }
    pass(surf,waveBuffer);
    renderer.setRenderTarget(lightPool);renderer.clear(true,false,false);renderer.render(lightNet,flatCam);
    const fwd=camera.getWorldDirection(vec()),up=vec(0,1,0).applyQuaternion(camera.quaternion);
    // Reproject the last reflection through its original lens while the
    // camera stays nearby. A quick turn or a new shot refreshes it at once.
    const mirrorStep=quality>1?.094:low?.071:.046;
    if(!software&&(dt===0||t<lastMirror||t-lastMirror>=mirrorStep||mirrorDir.dot(fwd)<.993||
         mirrorPos.distanceToSquared(camera.position)>(low?.033:.011))){
      lastMirror=t;mirrorDir.copy(fwd);mirrorPos.copy(camera.position);
      other.position.copy(camera.position);other.position.y*=-1;
      fwd.y*=-1;up.y*=-1;other.up.copy(up).negate();
      other.fov=min(camera.fov*1.25,126);other.aspect=camera.aspect;other.near=.025;other.far=camera.far;
      other.lookAt(other.position.clone().add(fwd));other.updateProjectionMatrix();other.updateMatrixWorld(true);
      unis.reflectProject.value.multiplyMatrices(other.projectionMatrix,other.matrixWorldInverse);
      renderScene(other,reflection,true);
    }
    renderScene(camera,opaque,false);
    api.restore?.();
    pass(pool,composite);
    let previous=composite;
    for(let i=0;i<(software?3:glare.length);i++){
      unis.first.value=i===0?1:0;
      unis.inputMap.value=previous.texture;
      unis.pixel.value.set(1/previous.width,1/previous.height);
      pass(blur,glare[i]);previous=glare[i];
    }
    const dir=camera.getWorldDirection(vec());
    const sunP=sun.clone().add(camera.position).project(camera);
    const s=unis.sunUV.value;
    s.set(sunP.x*.5+.5,sunP.y*.5+.5,dir.dot(sun));
    const margin=.5-max(Math.abs(s.x-.5),Math.abs(s.y-.5));
    const u=clamp((margin+.077)/.107);
    const fringe=clamp((margin+.422)/.311);
    // Veiling glare reaches the lens before the disc enters the frame.
    const source=.718*u*u*(3-2*u)+.282*fringe*fringe*(3-2*fringe);
    unis.flare.value=s.z<.24?0:source*(1-.79*tint.y-.29*tint.x);
    // Discontinuous jumps must not carry afterimages into a different street.
    const cut=cold||resetShot||meteredAt.distanceToSquared(camera.position)>2.25||meteredDir.dot(dir)<.57;
    // Angular velocity in camera space, independent of the refresh rate.
    // A dolly or a resize on its own cannot produce a whip-pan smear.
    const shutter=unis.shutter.value;
    if(cut||dt<=0||unis.reducedFX.value)shutter.set(0,0);
    else{
      const u=meteredDir.clone().applyQuaternion(camera.quaternion.clone().invert());
      const speed=Math.hypot(u.x,u.y)/dt;
      const amount=clamp((speed-.924)/2.35);
      const exposure=amount*min(.041,.127/max(.001,speed));
      shutter.set(u.x*exposure/dt,u.y*exposure/dt);
    }
    unis.deltaTime.value=min(.15,max(0,dt));
    unis.resetLight.value=+cut;
    if(cold){renderer.setRenderTarget(meters[meterIndex]);renderer.clear(true,false,false);}
    unis.previousLight.value=meters[meterIndex].texture;
    meterIndex=1-meterIndex;
    unis.inputMap.value=composite.texture;
    pass(meter,meters[meterIndex]);
    unis.lightMeter.value=meters[meterIndex].texture;
    meteredAt.copy(camera.position);meteredDir.copy(dir);cold=resetShot=false;
    pass(finish,null);
    frames++;
    const now=performance.now();
    if(adaptive&&last&&frames>(software?3:14)&&dt>0&&now-last<1700) {
      dtSample=dtSample?dtSample*.926+.074*(min(now-last,97)):min(now-last,97);
      if(dtSample>34){slow++;fast=0;}else if(dtSample<18.5){fast++;slow=max(0,slow-2);}else{slow=max(0,slow-1);fast=0;}
      if(slow>(dtSample>65?9:32)&&quality<(software?2:3)){setQuality(quality+1);slow=0;}
      if(fast>446&&quality>0){setQuality(quality-1);fast=0;}
    }
    last=now;
  }
  function swatches(canvases){
    // Feed the current scene to four small viewports, preserving the capture
    // aspect. Only the finishing pass is repeated, never the 3D simulation.
    const film=unis.film.value,old=film.clone();
    const k=min(1,max(164/canvas.width,106/canvas.height));
    const w=Math.ceil(canvas.width*k),h=Math.ceil(canvas.height*k);
    renderer.setRenderTarget(null);
    renderer.setViewport(0,0,w,h);
    try{
      for(let [i,tile] of canvases.entries()){
        film.set(i,1);pass(finish,null);
        const cw=tile.width,ch=tile.height;
        const x=min(w,h*cw/ch),y=min(h,w*ch/cw);
        tile.getContext('2d',{alpha:false}).drawImage(canvas,(w-x)*.5,canvas.height-(h+y)*.5,x,y,0,0,cw,ch);
      }
    }finally{
      film.copy(old);
      renderer.setViewport(0,0,canvas.width,canvas.height);pass(finish,null);
    }
  }
  function photograph(t,receive){
    // Encode the render buffer directly. CSS controls never enter the image.
    // Even the low-resolution software preview gets one full still. Limit
    // the temporary buffers, then put the live viewport back on the next tick.
    try{
      refresh=false;
      resize(true);draw(t,0);
      canvas.toBlob(receive,'image/png');
    }finally{refresh=true;}
  }
  // Explicit cuts also cover a jump to another angle at the same spot.
  // Do not rebuild the whole canopy or carry the previous street's film.
  function cut(){
    resetShot=true;
    lastMirror=lastShadow=-20;
    dirty=true;
  }
  canvas.addEventListener('webglcontextrestored',()=>{cold=dirty=refresh=true;});
  resize();
  return Object.assign(api,{world,atlas,worldMat,camera,draw,cut,renderer,photograph,swatches,ripple,uniforms:unis,refresh:()=>{lens();dirty=true;refresh=true;},stats:()=>({ms:dtSample,quality,frames,hdr,low,software,tri:renderer.info.render.triangles,calls:renderer.info.render.calls,textures:renderer.info.memory.textures})});
}
