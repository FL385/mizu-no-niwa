import {T} from './core.js';

// One periodic volume, shared by all scales of the cloud field. The first
// channel measures distance to the nearest core. The second varies the size
// and strength of each core. Keep this seed independent of the town layout.
export function makeBillows(){
  let seed=137711;
  const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  const n=96,cell=n/8;
  const values=new Uint8Array(n*n*n*2);
  for(let k=0;k<8;k++)for(let j=0;j<8;j++)for(let i=0;i<8;i++){
    const x=(i+random())*cell,y=(j+random())*cell,z=(k+random())*cell;
    const peak=.61+.39*random(),drop=.73+.36*random();
    for(let c=Math.floor(z)-cell;c<=z+cell;c++){
      const dz=(c-z)/cell,layer=((c+n)%n)*n;
      for(let b=Math.floor(y)-cell;b<=y+cell;b++){
        const dy=(b-y)/cell,d2=dy*dy+dz*dz;
        if(d2>=1)continue;
        const offset=(layer+(b+n)%n)*n;
        for(let a=Math.floor(x)-cell;a<=x+cell;a++){
          const dx=(a-x)/cell,d=d2+dx*dx;
          if(d>=1)continue;
          const p=(offset+(a+n)%n)*2;
          values[p]=Math.max(values[p],(1-Math.sqrt(d))*255);
          values[p+1]=Math.max(values[p+1],(peak-d*drop)*255);
        }
      }
    }
  }
  const texture=new T.Data3DTexture(values,n,n,n);
  texture.format=T.RGFormat;
  texture.wrapS=texture.wrapT=texture.wrapR=T.RepeatWrapping;
  texture.magFilter=texture.minFilter=T.LinearFilter;
  texture.needsUpdate=true;
  return texture;
}

// Integrate a bank of cumulus once, including the direction of each light.
// Store premultiplied lighting, so the same bank works at all hours, in the
// water, when the lens changes and on devices with no floating point target.
export const cloudBake=`
varying vec2 vUv;
uniform highp sampler3D billows;
vec2 puffAt(vec3 p){
  return textureLod(billows,p*(1./8.),0.).rg;
}
float mass(vec3 p){
  float radius=length(p.xz);
  vec2 normal=p.xz/radius;
  float distant=smoothstep(7.4,10.6,radius);
  float field=noise(p.xz*.502+vec2(4.74,13.22));
  float field2=noise(p.xz*1.107+5.36);
  float tower=.8*exp(-19.*sq(normal.x+.47))+.79*exp(-17.*sq(normal.x-.66));
  tower*=smoothstep(.18,.73,-normal.y);
  float floorY=1.32+.172*field2;
  float ceiling=1.934+field*1.99+field2*.628+.907*tower-distant*1.234;
  float breeze=smoothstep(.87,1.,-normal.y)*exp(-sq((normal.x-.015)*3.1));
  ceiling-=breeze*.847;
  // Lower banks to the east leave an opening above the tiled roofs.
  float coast=exp(-22.*sq(normal.x-.418))*smoothstep(.48,.85,-normal.y);
  float inlet=exp(-46.*sq(normal.x-.674))*smoothstep(.34,.66,normal.y);
  ceiling-=coast*1.624+inlet*1.069;
  float bottom=(p.y-floorY)*1.02;
  float top=(ceiling-p.y)*.266;
  float margin=min((radius-4.64)*.246,(11.28-radius)*.61);
  float anvil=min(margin,min(bottom,top));
  vec2 billow=puffAt(p*.687+vec3(2.64,3.9,.15));
  float bulk=.69*billow.g+.23*field+.08*field2;
  return min(.166,anvil)+bulk-.704-.26*inlet-.086*coast;
}
float form(vec3 p){
  float a=mass(p);
  if(a<-.219)return a;
  vec2 lobe=puffAt(p.zxy*1.9+1.6),wisp=puffAt(p.yzx*5.31-2.7);
  a+=.306*(lobe.r-.448)+.11*(wisp.r-.454);
  #ifndef SOFTWARE
  a+=.043*(puffAt(p*14.32).r-.54)+.021*(puffAt(p.zxy*29.68).g-.51);
  #endif
  return a;
}
void main(){
  float angle=(vUv.x-.5)*TAU;
  vec2 horizontal=vec2(sin(angle),-cos(angle));
  float slope=tan(vUv.y*1.12);
  const vec3 noon=vec3(-.121,.742,-.659);
  const vec3 evening=vec3(.66,.302,.688);
  vec3 ray=vec3(horizontal.x,slope,horizontal.y);
  vec3 radiance=vec3(0.);
  float opacity=0.;
  #ifdef SOFTWARE
  const int steps=40;
  #else
  const int steps=84;
  #endif
  float stride=7.5/float(steps);
  float jitter=(hash(gl_FragCoord.xy)-.5)*.66;
  for(int i=0;i<steps;i++){
    vec3 p=ray*(4.04+(float(i)+.5+jitter)*stride);
    if(p.y>6.96||opacity>.996)break;
    if(p.y<1.12)continue;
    float d=form(p);
    if(d<-.046)continue;
    float alpha=1.-exp(-stride*25.*smoothstep(-.046,.095,d));
    float weight=alpha*(1.-opacity);
    float light=unit(.66+3.4*(d-form(p+noon*.268)));
    float rim=unit(.67+3.5*(d-form(p+evening*.266)));
    float sky=unit(.58-2.36*mass(p+vec3(0.,.68,0.)));
    float sunlit=light*(.18+.82*unit(.52-2.97*mass(p+noon*.806)));
    float sunset=rim*(.12+.88*unit(.48-3.22*mass(p+evening*.961)));
    radiance+=weight*vec3(sunlit,sunset,.58*sky+.42*smoothstep(1.45,4.86,p.y));
    opacity+=weight;
  }
  gl_FragColor=vec4(radiance,opacity);
}
`;

export const atmosphere=`
uniform sampler2D cloudMap;
vec4 cumulus(vec3 ray,float h){
  vec2 base=ray.xz;
  float angle=atan(base.x,abs(base.y)+abs(base.x)<.00001?1.:-base.y);
  // Continuous coordinates for filtering on both sides of the south meridian.
  vec2 uv=vec2(.5+angle/TAU,asin(h)/1.12);
  uv.x+=.0094*sin(clock*.0126)+.0034*sin(clock*.0371);
  vec2 u=vec2(dot(base,vec2(.77,-.64)),h)*7.;
  vec2 wind=vec2(.017,.003)*clock;
  uv+=vec2(.00094,.0038)*(noise(u+wind)-.5);
  uv.y+=.0027*(noise(u*2.7-wind)-.5);
  vec2 dx=dFdx(uv),dy=dFdy(uv);
  dx.x-=floor(dx.x+.5);dy.x-=floor(dy.x+.5);
  vec4 layer=textureGrad(cloudMap,uv,dx,dy);
  return layer*(1.-smoothstep(.833,.894,h))*smoothstep(.026,.123,h);
}
float streamers(vec3 r){
  // High ice clouds in a second, faster air current. The stereographic map
  // has no pole at the zenith.
  vec2 v=r.xz/(1.+max(.0,r.y));
  vec2 p=mat2(.87,.5,-.5,.87)*v;
  p+=clock*vec2(.000475,-.00021);
  float f=noise(p*4.5+2.61);
  p.y+=.053*f+.127*p.x*p.x;
  float a=noise(p*vec2(6.,19.)+28.);
  float b=noise(p*vec2(12.,49.)+15.);
  float c=noise(p*vec2(35.,137.));
  float ice=smoothstep(.5,.89,.49*a+.34*b+.17*c)*smoothstep(.22,.81,f);
  return ice*smoothstep(.18,.66,r.y);
}
void main(){
  vec3 r=normalize(direction(vUv));
  float h=unit(r.y);
  float towards=unit(dot(r,sun));
  float l=1.-towards;
  vec4 cl=cumulus(r,h);
  vec3 shade=cl.rgb/max(.004,cl.a);
  float silk=streamers(r);
  float clear=1.-cl.a;
  float skyLight=clear*(1.-.19*silk);
  vec3 day=mix(vec3(.753,.848,.946),vec3(.321,.484,.718),smoothstep(-.053,.454,h));
  day=mix(day,vec3(.188,.369,.669),smoothstep(.34,1.,h));
  day+=vec3(.078,.081,.063)*exp(-l*6.35);
  day=mix(day,vec3(.947,.979,.995),silk*.239);
  float light=.76*shade.r+.3*shade.b;
  vec3 shadeBlue=mix(vec3(.618,.709,.817),vec3(.761,.823,.902),smoothstep(.0,.52,light));
  vec3 ivory=mix(vec3(.843,.877,.925),vec3(.965,.961,.943),smoothstep(.47,.97,light));
  vec3 puff=mix(shadeBlue,ivory,smoothstep(.234,.716,light));
  puff+=.037*exp(-l*9.4)*(.45+.55*shade.b);
  puff=mix(vec3(.827,.901,.98),puff,smoothstep(.025,.31,h)*.86+.14);
  day=mix(day,puff,cl.a);
  float edge=1.-smoothstep(.000082,.000132,l);
  day+=vec3(1.,.922,.803)*(.058*exp(-l*37.)+.064*exp(-l*217.)+skyLight*(.762*exp(-l*1860.)+2.39*edge));
  vec3 sky=day;
  if(tint.x>.001){
    vec3 rose=mix(vec3(.947,.545,.321),vec3(.512,.393,.577),smoothstep(.04,.44,h));
    rose=mix(rose,vec3(.201,.219,.455),smoothstep(.28,.88,h));
    rose+=vec3(.226,.16,.103)*exp(-l*8.16);
    rose+=vec3(.42,.24,.16)*silk;
    vec3 ash=mix(vec3(.332,.295,.497),vec3(.786,.464,.51),shade.b);
    vec3 copper=mix(ash,vec3(.988,.699,.494),smoothstep(.16,.94,shade.g+.19*shade.b));
    copper+=vec3(.184,.105,.043)*exp(-l*9.17)*(.17+.83*shade.g);
    rose=mix(rose,copper,cl.a*.945);
    rose+=vec3(1.,.594,.291)*(.099*exp(-l*28.)+.179*skyLight*exp(-l*194.));
    rose+=vec3(1.42,1.06,.636)*skyLight*(1.-smoothstep(.00044,.000524,l));
    sky=mix(sky,rose,tint.x);
  }
  if(tint.y>.001){
    vec3 night=mix(vec3(.124,.187,.338),vec3(.017,.035,.114),smoothstep(-.01,.69,h));
    vec2 space=r.xz/(1.+h)*166.;
    vec2 st=floor(space);
    float mag=hash(st);
    vec2 pos=.28+.44*pixelNoise(st);
    float star=smoothstep(.963,.9999,mag)*(1.-smoothstep(.022,.18,length(fract(space)-pos)));
    float galaxy=exp(-sq((r.z-r.x*.31+.043)*3.6))*noise(space*.032);
    night+=vec3(.061,.065,.155)*galaxy+star*(.67+.168*cos(clock*1.7+mag*651.))*smoothstep(.1,.33,h);
    night+=silk*vec3(.063,.084,.124);
    vec3 cloud=vec3(.048,.077,.171)+vec3(.068,.098,.143)*light;
    night=mix(night,cloud+vec3(.114,.158,.236)*light*exp(-l*19.),.93*cl.a);
    night+=vec3(.497,.682,.973)*(.15*exp(-l*32.)+.304*exp(-l*725.)*(.3+.7*skyLight));
    // Let the lunar limb disappear behind the lit rims of the same bank.
    vec3 m=(r-sun)*32.;
    vec2 disc=vec2(dot(m,normalize(cross(sun,vec3(0.,1.,0.)))),m.y);
    float maria=.66*noise(disc*3.8+5.72)+.34*noise(disc*11.73);
    vec3 pearl=vec3(.912,.858,.723)-.217*smoothstep(.445,.786,maria);
    pearl*=.82+.18*sqrt(unit(1.-l*1960.));
    night=mix(night,pearl,skyLight*(1.-smoothstep(.000449,.000516,l)));
    sky=mix(sky,night,tint.y);
  }
  sky=mix(horizon(),sky,smoothstep(-.06,.139,h));
  gl_FragColor=vec4(sky,1.);
}
`;
