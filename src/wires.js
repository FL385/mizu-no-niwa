import {T,PI,C,S} from './core.js';

// A tube thinner than a pixel breaks into dots as its edges cross the
// raster. Sweep a narrow ribbon along each span and integrate its actual
// coverage in screen pixels. The water camera uses its own pixel density.
const vertex=`
uniform vec2 viewport;
uniform float mirror;
attribute vec3 slope;
attribute float edge;
varying vec2 strip;
varying float range;
void main(){
  vec4 mv=modelViewMatrix*vec4(position,1.);
  vec4 clip=projectionMatrix*mv;
  vec4 delta=projectionMatrix*modelViewMatrix*vec4(slope,0.);
  vec2 pixels=viewport*mix(1.,.45,mirror);
  vec2 axis=(delta.xy*clip.w-clip.xy*delta.w)*pixels;
  vec2 normal=vec2(-axis.y,axis.x)/max(.0001,length(axis));
  float focal=.5*pixels.y*projectionMatrix[1][1];
  float halfWidth=min(18.,.0118*focal/max(.1,clip.w));
  float offset=edge*(halfWidth+1.);
  clip.xy+=normal*offset*(2./pixels)*clip.w;
  gl_Position=clip;
  strip=vec2(offset,halfWidth);
  range=length(mv.xyz);
}
`;
const fragment=`
uniform vec2 tint;
varying vec2 strip;
varying float range;
void main(){
  float x=abs(strip.x),w=strip.y;
  float coverage=max(0.,min(w,x+.5)-max(-w,x-.5));
  float haze=1.-smoothstep(9.,50.,range);
  vec3 cable=mix(vec3(.169,.168,.212),vec3(.243,.142,.184),tint.x);
  cable=mix(cable,vec3(.041,.042,.089),tint.y);
  gl_FragColor=vec4(cable,coverage*haze*.937);
}
`;
export function overheadLines(ctx,runs){
  const points=[],slopes=[],side=[],indices=[];
  const samples=20;
  for(const run of runs){
    for(let i=1;i<run.length;i++){
      const [x,z,yaw=0]=run[i-1],[endX,endZ,endYaw=0]=run[i];
      for(let j=0;j<5;j++){
        const d=(j%3-1)*.632,h=7.709-Math.floor(j/3)*.954;
        const u=x+d*C(yaw),v=z-d*S(yaw);
        const dx=endX+d*C(endYaw)-u,dz=endZ-d*S(endYaw)-v;
        const sag=.399+.051*j;
        for(let k=0;k<=samples;k++){
          const t=k/samples,idx=side.length;
          for(const s of [-1,1]){
            points.push(u+dx*t,h-sag*S(t*PI),v+dz*t);
            slopes.push(dx,-PI*sag*C(t*PI),dz);
            side.push(s);
          }
          if(k)indices.push(idx-2,idx,idx-1,idx-1,idx,idx+1);
        }
      }
    }
  }
  const geometry=new T.BufferGeometry();
  geometry.setAttribute('position',new T.Float32BufferAttribute(points,3));
  geometry.setAttribute('slope',new T.Float32BufferAttribute(slopes,3));
  geometry.setAttribute('edge',new T.Float32BufferAttribute(side,1));
  geometry.setIndex(indices);
  const material=new T.ShaderMaterial({
    uniforms:ctx.app.uniforms,vertexShader:vertex,fragmentShader:fragment,transparent:true,
    side:T.DoubleSide,depthWrite:false,forceSinglePass:true
  });
  const mesh=new T.Mesh(geometry,material);
  mesh.name='overhead-lines';
  mesh.layers.set(2);
  ctx.world.add(mesh);
}
