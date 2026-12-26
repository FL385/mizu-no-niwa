import {T,resetSeed} from '../src/core.js';
import {makePond} from '../src/pond.js';
import {makeTown} from '../src/town.js';
import {navigator3D} from '../src/path.js';

// The same meshes and simulation as the browser build. Only textures,
// WebGL output and the sound device are replaced for headless tests.
export function fixture({pond=true,compact=false}={}){
  resetSeed();
  const array=n=>({value:Array.from({length:n},()=>new T.Vector4())});
  const app={
    world:new T.Scene(),camera:new T.PerspectiveCamera(65,1.6,.034,234),
    atlas:{compact,rects:new Proxy({}, {get:()=>[0,0,1,1]})},
    worldMat:new T.MeshBasicMaterial(),software:compact,
    uniforms:{reducedFX:{value:false},puff:{value:0},flare:{value:0},ripples:array(14),fishAt:array(9),hulls:array(4),hullSize:{value:Array.from({length:4},()=>new T.Vector2())}},
    daylight:{addLight(){},tint:new T.Vector2()},ripple(){}
  };
  const sounds=[];
  const silent=new Proxy({},{get:(_,event)=>(...args)=>{
    if(event!=='ambience')sounds.push([event,...args]);
  }});
  const pool=pond?makePond(app,silent):silent;
  const town=makeTown(app,silent,pool);
  const nav=navigator3D(app,town,silent);
  return {app,town,nav,physics:town.physics,pool,sounds};
}