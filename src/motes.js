import {T,clamp,pick,rand,col,mod,max} from './core.js';

// Screen-aligned cores with a soft falloff. Positions and launch velocities
// are in world units. The same sprites are seen by the reflection camera.
const vertex=`
uniform float clock,mirror,reducedFX;
uniform vec2 viewport,tint;
attribute vec4 motion,traits;
attribute vec3 dye;
varying vec4 light;
void main(){
  vec3 p=position;
  float age=clock+motion.w;
  float mode=traits.x, r=traits.y, opacity=traits.z;
  vec3 rgb=dye;
  if(mode<.5){
    // Spray in a ballistic arc. Vanish just below the disturbed surface.
    float time=mod(age,traits.w);
    p+=motion.xyz*time;
    p.y-=4.905*time*time;
    opacity*=smoothstep(-.046,.145,p.y);
  }else if(mode<1.5){
    p+=motion.xyz*vec3(sin(age*.86+position.x),sin(age*.83+position.z),cos(age*.69+position.x));
    opacity*=(.35+.65*pow(.5+.5*sin(age*2.3),2.))*(tint.y+.137*tint.x);
  }else if(mode<2.5){
    // Slowly rising steam.
    float u=fract(age/traits.w);
    p+=motion.xyz*u+vec3(.085*sin(age*1.24),0.,.106*cos(age));
    r*=.72+u;opacity*=sin(u*3.141593);
  }else{
    p+=motion.xyz*vec3(sin(age*.68),sin(age*.573),cos(age*.73));
    opacity*=.31+.55*pow(.5+.5*sin(age*2.3),2.);
  }
  vec4 mv=modelViewMatrix*vec4(p,1.);
  float factor=projectionMatrix[1][1]*viewport.y*(1.-.51*mirror)/max(.09,-mv.z);
  gl_PointSize=clamp(r*factor,1.,92.);
  float mask=opacity*smoothstep(.03,1.04,-mv.z)*(1.-smoothstep(56.,97.,-mv.z));
  light=vec4(rgb,mask);
  gl_Position=projectionMatrix*mv;
  if(mask<.001)gl_Position=vec4(3.,3.,3.,1.);
}`;
const fragment=`
varying vec4 light;
void main(){
  vec2 uv=gl_PointCoord-.5;
  float r2=dot(uv,uv)*4.;
  if(r2>1.)discard;
  gl_FragColor=vec4(light.rgb,light.a*(.638*exp(-3.8*r2)+.48*exp(-23.*r2)));
}`;
export function motes(ctx,name,fill,bounds){
  const coords=[],traits=[],tints=[],vel=[];
  const add=(p,v,dye,t0,mode,size,strength,life)=>{
    coords.push(...p);vel.push(...v,t0);tints.push(...col(dye));traits.push(mode,size,strength,life);
  };
  fill(add);
  const geo=new T.BufferGeometry();
  for(const [key,d,k] of [['position',coords,3],['motion',vel,4],['dye',tints,3],['traits',traits,4]])geo.setAttribute(key,new T.Float32BufferAttribute(d,k));
  geo.computeBoundingSphere();geo.boundingSphere.radius+=bounds||4;
  const steam=name==='thermal-bath'||name==='chimney';
  const mat=new T.ShaderMaterial({uniforms:ctx.app.uniforms,vertexShader:vertex,fragmentShader:fragment,transparent:true,blending:steam?T.NormalBlending:T.AdditiveBlending,depthWrite:false});
  const o=new T.Points(geo,mat);
  o.name=name;o.renderOrder=11;o.layers.set(2);ctx.world.add(o);
  return o;
}
export function fireflies(ctx){
  for(let [x,z,count,w,d] of [[-37,-11,98,8,8],[-31,-32,86,8,7],[-32,6,125,7,6],[1,-41,68,7,5],[-36,32,83,10,8],[34,16,112,8,7],[4,18,39,7,6],[38,-31,78,5,9],[18,-6,82,9,7],[2,-2,32,6,6]]){
    motes(ctx,'fireflies',add=>{
      for(let i=0;i<count;i++){
        let X=x+rand(-w,w),Z=z+rand(-d,d);
        add([X,rand(.293,2.481),Z],[rand(.37,1.24),rand(.23,.74),rand(.35,1.08)],
          pick([0xa7ff40,0xe2fe87,0xffed6e,0xd9ff72]),rand(0,30),1,rand(.018,.077),rand(1.18,2.885),0);
      }
    });
  }
}
