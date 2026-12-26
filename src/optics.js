import {emulsion} from './film.js';
// All colour buffers use the same display-referred working space. Values over
// one are retained until glare and the final highlight roll-off.
export const planeVS=`
varying vec2 vUv;
void main(){vUv=uv;gl_Position=vec4(position.xy,1.,1.);}
`;

const base=`
uniform float clock;
uniform vec3 sun;
uniform vec2 tint;
uniform sampler2D randomMap;
vec3 horizon(){
  vec3 air=mix(vec3(.696,.814,.902),vec3(.987,.623,.478),tint.x);
  return mix(air,vec3(.093,.154,.256),tint.y);
}
const float PI=3.14159265359;
const float TAU=6.28318530718;
const float span=12.8;
float unit(float x){return clamp(x,0.,1.);}
float sq(float x){return x*x;}
float lum(vec3 c){return dot(c,vec3(.24,.68,.08));}
float hash(vec2 p){vec3 q=fract(p.xyx*vec3(.1031,.1030,.0973));q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
float noise(vec2 p){
  vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
  return textureLod(randomMap,(i+.5+f)/256.,0.).x;
}
vec2 pixelNoise(vec2 p){
  return textureLod(randomMap,(floor(p)+.5)/256.,0.).xy;
}
`;

const viewer=`
varying vec2 vUv;
uniform mat4 viewRay;
uniform vec3 eye;
uniform vec2 viewport;
uniform float nearClip,farClip;
vec3 direction(vec2 uv){return mat3(viewRay)*vec3(uv*2.-1.,1.);}
float viewDepth(float d){return nearClip*farClip/(farClip+d*(nearClip-farClip));}
`;

export const skyFS=base+viewer+`
float bank(vec2 u) {
  float d=noise(u)*.572+noise(u*2.13-.35)*.248+noise(u*4.07+.26)*.12+noise(u*9.64)*.06;
  return d;
}
void main(){
  vec3 r=normalize(direction(vUv));
  float h=max(.0,r.y);
  float towards=unit(dot(r,sun));
  vec3 sky=mix(vec3(.738,.866,.995),vec3(.291,.454,.712),smoothstep(-.128,.553,h));
  sky=mix(sky,vec3(.249,.391,.654),smoothstep(.64,1.,h)*.64);
  // Distant cumulus. Indexing in angular cells keeps the edges stair-stepped.
  #ifdef SOFTWARE
  float stepSize=.022;
  #else
  float stepSize=.0172;
  #endif
  vec3 f=normalize(floor(r/stepSize+.5)*stepSize);
  vec2 uv=f.xz/max(.115,f.y)*1.15+vec2(13.64+clock*.003,9.7);
  float cl=bank(uv)+.12*(.6-f.y)+.059*cos(f.x*9.);
  float cloud=smoothstep(.576,.596,cl)*smoothstep(.005,.14,h);
  float layer=.51+.078*sin(3.1*f.x+1.)+.122*noise(uv*2.1);
  float band=1.-smoothstep(layer-.011,layer+.013,h);
  cloud*=band;
  cloud=max(cloud,(1.-smoothstep(.31,.35,h+.072*(noise(uv)-.5)))*.93);
  #ifndef SOFTWARE
  vec2 wall=f.xy/max(.05,-f.z);
  // Backlit cloud towers sit on the humid layer above the roof line.
  float a=atan(f.x,-f.z)+.00195*clock;
  float az=atan(sin(a),cos(a));
  float top=.273+.017*noise(wall*21.);
  for(int j=0;j<21;j++){
    float i=float(j);
    float x=i*.151-1.608;
    float side=.16+.023*sin(i*5.49);
    float shoulder=sqrt(max(.0,1.-sq((az-x)/side)));
    float up=.115+.053*sin(i*3.91+.82);
    up+=.169*exp(max(-12.,-38.*sq(x+.504)))+.102*exp(max(-12.,-26.*sq(x-.779)));
    top=max(top,.288+shoulder*up);
  }
  top+=.015*noise(vec2(az*29.,4.8));
  float silhouette=1.-smoothstep(top-.005,top+.01,f.y);
  cloud=mix(cloud,silhouette,smoothstep(.16,.48,-f.z));
  #endif
  cloud*=smoothstep(.006,.055,1.-towards);
  vec3 shade=mix(vec3(.811,.883,.969),vec3(1.076,1.057,1.049),smoothstep(.564,.8,cl+.066*h));
  float edge=bank(uv+sun.xz*.19);
  shade+=vec3(.104,.105,.108)*smoothstep(.0,.13,cl-edge);
  shade=mix(shade,vec3(1.078,1.066,1.066),.51);
  // A faint angular screen in the blue, visible between cloud edges.
  // Anchor it to the sky dome, so it follows the view through the water.
  vec2 screenUV=vec2(atan(r.x,-r.z),asin(clamp(r.y,-1.,1.)))*vec2(206.,198.);
  sky+=vec3(.017,.021,.023)*sin(screenUV.x)*sin(screenUV.y)*(1.-smoothstep(.71,.95,h));
  sky=mix(sky,shade,cloud);
  float l=max(.0,1.-towards);
  sky+=vec3(.62,.487,.469)*exp(-l*10.)*.093;
  sky+=vec3(1.05,.934,.882)*(.18*exp(-l*75.)+.55*exp(-l*343.)+2.34*exp(-l*993.));
  sky+=vec3(3.85,3.72,3.53)*(1.-smoothstep(.00026,.00042,l));
  float wave=smoothstep(.01,.64,h);
  vec3 rose=mix(vec3(1.,.577,.296),vec3(.337,.302,.553),wave);
  rose=mix(rose,mix(vec3(1.07,.681,.531),vec3(.547,.389,.555),wave),cloud*.83);
  rose+=vec3(1.,.569,.274)*(.64*exp(-l*9.)+.83*exp(-l*255.)+2.0*(1.-smoothstep(.00067,.00082,l)));
  sky=mix(sky,rose,tint.x);
  if(tint.y>.001){
    vec3 nocturne=mix(vec3(.134,.191,.337),vec3(.012,.035,.112),smoothstep(-.01,.58,h));
    nocturne+=cloud*vec3(.047,.048,.067)+shade*.021;
    vec2 space=r.xz/(1.+max(0.,r.y))*174.;
    vec2 st=floor(space);
    float mag=hash(st);
    float star=smoothstep(.965,.9999,mag)*(1.-smoothstep(.031,.19,length(fract(space)-.5)));
    float galaxy=exp(-sq((r.z-r.x*.31+.043)*3.6))*noise(space*.032);
    nocturne+=vec3(.061,.065,.155)*galaxy+star*(.67+.168*cos(clock*2.+mag*651.))*smoothstep(.1,.33,h)*(1.-.78*cloud);
    nocturne+=vec3(.497,.682,.973)*(.196*exp(-l*32.)+.463*exp(-l*725.));
    nocturne+=vec3(1.2,1.112,.956)*(1.-smoothstep(.00058,.00069,l));
    sky=mix(sky,nocturne,tint.y);
  }
  sky=mix(horizon(),sky,smoothstep(-.06,.135,h));
  gl_FragColor=vec4(sky,1.);
}
`;

const waveform=`
#ifdef NORMALIZED_TARGET
const vec4 domain=vec4(.52,.52,.156,1.05);
vec4 readWave(sampler2D image,vec2 uv){return (texture2D(image,uv)*2.-1.)*domain;}
vec4 writeWave(vec4 f){return .5+.5*f/domain;}
const float irradianceScale=8.;
#else
vec4 readWave(sampler2D image,vec2 uv){return texture2D(image,uv);}
vec4 writeWave(vec4 f){return f;}
const float irradianceScale=1.;
#endif
`;

// A periodic wave spectrum at finite depth. All frequencies are integer wave counts
// over a courtyard so there is no jump when the camera crosses a gate.
export const wavesFS=base+waveform+`
varying vec2 vUv;
vec4 field=vec4(0.);
void wave(vec2 freq, float amp, float phase){
  vec2 k=freq*(TAU/vec2(9.6,span));
  float size=length(k);
  float omega=sqrt((9.81+.000073*size*size)*size*tanh(size*.557));
  float a=dot(vUv,freq)*TAU+clock*omega*.64+phase;
  field.xy+=k*(amp*cos(a));
  field.z+=amp*sin(a);
  field.w+=amp*sin(a)*length(k);
}
void main(){
  wave(vec2(2.,4.),.014,2.6);
  wave(vec2(-4.,1.),.010,4.);
  wave(vec2(4.,-7.),.012,5.);
  wave(vec2(6.,5.),.013,2.);
  wave(vec2(9.,-2.),.010,4.4);
  wave(vec2(-5.,-11.),.009,2.1);
  wave(vec2(-11.,6.),.008,.24);
  wave(vec2(2.,14.),.008,3.);
  wave(vec2(11.,11.),.006,2.);
  wave(vec2(11.,-14.),.0045,1.4);
  wave(vec2(-16.,2.),.0051,3.7);
  wave(vec2(7.,-19.),.0042,5.3);
  wave(vec2(-10.,-18.),.0038,7.2);
  wave(vec2(18.,10.),.0036,6.7);
  wave(vec2(0.,24.),.003,2.9);
  wave(vec2(-21.,5.),.0025,0.);
  wave(vec2(6.,29.),.0021,9.);
  wave(vec2(19.,-19.),.002,2.);
  wave(vec2(-15.,-27.),.0018,1.6);
  wave(vec2(-25.,-8.),.0016,.7);
  #ifndef SOFTWARE
  wave(vec2(29.,13.),.00107,3.81);
  wave(vec2(-24.,32.),.00086,1.347);
  wave(vec2(4.,-41.),.00076,7.95);
  wave(vec2(36.,-16.),.00058,3.46);
  #endif
  gl_FragColor=writeWave(field);
}
`;

export const causticVS=waveform+`
uniform sampler2D waves;
uniform vec3 sun;
varying vec2 startPos;
void main(){
  // Refract parallel rays onto a horizontal receiver. Folds in the mapping
  // are accumulated additively, and the Jacobian below conserves flux.
  startPos=position.xy*.55+.5;
  vec3 n=normalize(vec3(-readWave(waves,startPos).xy*1.58,1.).xzy);
  vec3 bent=refract(-sun,n,.75188);
  vec2 offset=(bent.xz/max(.43,-bent.y)+.75188*sun.xz)*.96;
  vec2 dst=startPos+offset/vec2(9.6,12.8);
  gl_Position=vec4(dst*2.-1.,.0,1.);
}
`;
export const causticFS=waveform+`
varying vec2 startPos;
void main(){
  vec2 a=dFdx(startPos)*float(FIELD_SIZE),b=dFdy(startPos)*float(FIELD_SIZE);
  float energy=abs(a.x*b.y-a.y*b.x);
  gl_FragColor=vec4(min(energy,6.0)/irradianceScale,0.,0.,1.);
}
`;

export const worldVS=`
uniform float clock,puff;
attribute vec3 pigment;
attribute vec4 data;
attribute float variant;
varying vec3 wp,normW,albedo;
varying vec2 art,texCoord;
varying vec4 prop;
varying float misc;
void main(){
  vec3 p=position;
  vec3 n=normal;
  if (data.z>0.) {
    float w=dot(p.xz,vec2(.87,.91))+.7*p.y+clock*1.56;
    float gust=sin(w)*.57+.3*sin(2.54*w+clock*1.23)+.23*cos(w*4.7-.1);
    p+=vec3(.044,.012,.024)*data.z*gust;
    float shop=puff*smoothstep(3.2,4.53,p.x);
    p+=vec3(-.128,.066,.08)*shop*data.z*(1.+.51*gust);
  }else if (data.z<0.){
    // A travelling body wave grows towards the caudal fin.
    float bend=max(0.,.19-p.z);
    float phase=clock*(-data.z)+p.z*12.+variant;
    p.x+=sin(phase)*(.006+.264*bend*bend);
    p.y+=cos(phase)*.008;
    n.z+=n.x*(.528*bend*sin(phase)-(.072+3.168*bend*bend)*cos(phase));
  }
  #ifdef USE_INSTANCING
  n=mat3(instanceMatrix)*n;
  p=(instanceMatrix*vec4(p,1.)).xyz;
  #endif
  vec4 world=modelMatrix*vec4(p,1.);
  wp=world.xyz;normW=normalize(mat3(modelMatrix)*n);
  albedo=pigment;prop=data;misc=variant;art=uv;
  vec3 an=abs(normal);
  texCoord=an.y>.65?position.xz:vec2(an.x>.65?position.z:position.x,position.y);
  gl_Position=projectionMatrix*viewMatrix*world;
}
`;
export const depthFS=`varying vec3 wp; void main(){if(wp.y<-.055)discard;gl_FragColor=vec4(1.);}`;

const shadow=`
uniform mat4 shadowMatrix;
uniform sampler2D shadowMap;
uniform float shadowPixel;
uniform mat4 horizonMatrix;
uniform sampler2D horizonMap;
float distantLight(vec3 p,vec3 n){
  #ifdef SOFTWARE
  return .94;
  #else
  vec3 q=(horizonMatrix*vec4(p+n*.084,1.)).xyz*.5+.5;
  if(max(abs(q.x-.5),abs(q.y-.5))>.498)return .92;
  return .14+.86*smoothstep(-.00032,.00006,texture2D(horizonMap,q.xy).x-q.z+.00037);
  #endif
}
float depthTest(vec2 st,float z){return smoothstep(-.000083,.00009,texture2D(shadowMap,st).x-z);}
float sunlight(vec3 p,vec3 n) {
  float nd=dot(n,sun);
  vec3 q=(shadowMatrix*vec4(p+n*(.004+.011*(1.-abs(nd))),1.)).xyz*.5+.5;
  float edge=max(abs(q.x-.5),abs(q.y-.5));
  float result=1.;
  if(edge>=.498){result=distantLight(p,n);}else{
  vec2 t=vec2(shadowPixel*1.18,0.);
  float z=q.z-.000096;
  #ifdef SOFTWARE
  result=depthTest(q.xy,z-.00035-.00052*(1.-abs(nd)));
  #else
  float v=depthTest(q.xy,z)*2.;
  v+=depthTest(q.xy+t.xy,z)+depthTest(q.xy-t.xy,z)+depthTest(q.xy+t.yx,z)+depthTest(q.xy-t.yx,z);
  v+=depthTest(q.xy+t.xx,z)+depthTest(q.xy-t.xx,z)+depthTest(q.xy+vec2(t.x,-t.x),z)+depthTest(q.xy+vec2(-t.x,t.x),z);
  result=v*.1;
  if(edge>.402)result=mix(result,distantLight(p,n),smoothstep(.402,.497,edge));
  #endif
  }
  return result;
}
`;

export const worldFS=base+shadow+waveform+`
varying vec3 wp,normW,albedo;
varying vec2 art,texCoord;
varying vec4 prop;
varying float misc;
uniform sampler2D atlas,caustics,lamps;
uniform vec4 fishAt[9];
uniform float mirror;
uniform vec3 eye;
float vis(float d){return smoothstep(0.,1.,d);}
void main(){
  #ifndef SOFTWARE
  if(mirror>0.5&&wp.y<-.003)discard;
  #endif
  vec3 n=normalize(normW);
  vec3 toEye=eye-wp;
  float dist=length(toEye);
  vec3 v=toEye/dist;
  if(!gl_FrontFacing)n=-n;
  vec3 al=albedo;
  int k=int(prop.x+.5);
  // At shallow viewing angles the apparent bottom moves towards the eye.
  // Intersect the mean liquid surface and trace the transmitted direction.
  vec3 hit=wp;
  if(k==8&&eye.y>.0){
    vec3 contact=mix(eye,wp,eye.y/(eye.y-wp.y));
    vec3 transmitted=refract(-v,vec3(0.,1.,0.),.75188);
    hit=contact+transmitted*wp.y/min(transmitted.y,-.00001);
  }
  vec2 p=texCoord;
  vec2 rough=pixelNoise(p*16.);
  #ifdef SOFTWARE
  float fine=rough.y;
  float mottle=rough.x;
  #else
  float fine=pixelNoise(p*41.).r;
  float mottle=noise(floor(p*19.)*.18);
  #endif
  float variation=(rough.r-.5)*.098+(rough.y-.5)*.040+(mottle-.5)*.136;
  float shine=0.;
  if(k==1||k==12){
    al*=1.+variation*(k==12?1.28:1.0)+(fine-.5)*.042;
    float patina=1.-smoothstep(-.05,.56,wp.y+.36*(mottle-.55));
    al=mix(al,al*vec3(.423,.581,.327),patina*.73);
    if(k==1&&wp.y<.71&&n.y<.65){
      float damp=1.-smoothstep(.013,.212,wp.y+(rough.r-.475)*.11);
      al*=1.-.149*damp;
      float moss=smoothstep(.565,.704,mottle+.207*(fine-.5));
      al=mix(al,vec3(.295,.406,.154)*(.654+.53*rough.g),patina*moss*.699);
    }
    #ifndef SOFTWARE
    if(k==12){
      float rain=noise(vec2(floor(p.x*42.)*.181,p.y*.736));
      al*=1.+.151*(rain-.5)+.127*(mottle-.5);
    }
    #endif
  } else if(k==2||k==3){
    vec2 u=(k==3?p:p.yx)*vec2(39.,3.);
    float grain=pixelNoise(u+floor(p*2.)).r-.5;
    al*=1.+variation+grain*.21;
    if(k==3){
      al*=.879+.216*rough.y;
      float join=abs(fract(p.x*5.473)-.5);
      al*=1.-.155*smoothstep(.451,.497,join)*(1.-smoothstep(5.,17.,dist));
    }
    al*=.843+.157*smoothstep(.0,.543,wp.y+.041*(rough.x-.5));
    shine=.03;
  } else if(k==4){
    #ifdef SOFTWARE
    float chlorophyll=.5;
    #else
    float chlorophyll=noise(floor((wp.xz+wp.y*.83)*13.)*.276);
    #endif
    al*=1.+variation*1.42+(chlorophyll-.5)*.253;
  } else if(k==5||k==6||k==9){
    al*=1.+variation*.5;
    shine=k==5?.24:(k==6?.17:.54);
  } else if(k==7){
    al*=1.+(fine-.5)*.063+variation*.23;
  } else if(k==8){
    // The submerged flagstones disappear into silt at their joints.
    vec2 grid=hit.xz/vec2(.83,.92);
    grid+=.022*vec2(noise(hit.xz*4.),noise(hit.zx*4.-13.));
    grid.x+=.48*mod(floor(grid.y),2.);
    vec2 dd=abs(fract(grid)-.5);
    float seam=smoothstep(.466,.499,max(dd.x,dd.y));
    float sand=noise(hit.xz*2.56);
    al*=1.+(hash(floor(grid))-.5)*.063+variation*.209-seam*(.015+.081*sand)+.038*(sand-.5);
  } else if(k==15){
    float line=noise(vec2(floor(p.x*32.)*.235,floor(p.y*26.+clock*50.)*.169));
    al*=.85+line*.42;
    al+=vec3(.21,.22,.23)*smoothstep(.64,.73,line);
    shine=.27;
  } else if(k==10||k==11){
    al*=1.+variation*.34;
    shine=k==10?.24:.026;
  }
  if(prop.w>.5){
    vec3 ink=texture2D(atlas,art).rgb;
    if(k==13)ink=mix(ink,vec3(.993,.978,.92),.27);
    al*=ink;
  }
  float direct=dot(n,sun);
  vec3 shadowPos=hit;
  if(wp.y<0.){
    vec3 bent=refract(-sun,vec3(0.,1.,0.),.75188);
    shadowPos=hit-bent*wp.y/bent.y;
  }
  float shadow=sunlight(shadowPos,n);
  float diffuse=pow(max(.0,direct),.74)*shadow;
  vec3 reflectSun=reflect(-sun,n);
  float spec=pow(max(.0,dot(v,reflectSun)),k==6?23.:42.)*shadow;
  float hemi=.5+.5*n.y;
  vec3 ambient=mix(vec3(.388,.373,.339),vec3(.657,.696,.752),hemi);
  ambient+=vec3(.03,.058,.054)*exp(-abs(wp.y)*1.6);
  // Tight occlusion below overhanging eaves.
  float house=(1.-shadow)*(1.-max(0.,n.y));
  ambient*=1.-.186*house*(1.-smoothstep(2.74,4.31,wp.y));
  ambient*=.929+.081*smoothstep(.0,3.,wp.y);
  if(k==1||k==2||k==3||k==12)ambient+=vec3(.008,.018,.026);
  if(k==4){
    float forward=pow(unit(dot(-v,sun)),2.);
    ambient+=vec3(.063,.11,.016);
    diffuse+=.69*max(-direct,0.)*shadow+.44*forward*(.51+.49*shadow);
    // Backlit leaves retain a bright thin edge against the darker crown.
    float edge=pow(1.-unit(dot(n,v)),2.);
    al*=vec3(.931,1.035,.937)*(1.+(.167*edge+.151*forward)*shadow);
    if(wp.y>2.64)al+=vec3(.014,.045,.014)*(.52+.48*hemi);
  }
  if(k==7||k==13)diffuse+=.61*max(.0,-direct)*shadow;
  if(k==11)ambient+=.06;
  float bounce=shadow*.076;
  vec3 c=al*(ambient+vec3(1.0,.916,.724)*(diffuse*.914+bounce));
  c+=shine*(vec3(1.,.92,.77)*spec*2.1+vec3(.28,.42,.6)*(.31+hemi)*pow(1.-unit(dot(n,v)),2.));
  if(k==6)c+=vec3(.034,.069,.113)*hemi*hemi;
  if(k==7)c+=vec3(.036,.031,.016)*max(.0,prop.y);
  if(k==12)c+=vec3(.037,.039,.033)*smoothstep(2.35,5.77,wp.y);
  if(k==9){
    c+=vec3(.055,.115,.137)*(.41+.59*hemi);
    #ifndef SOFTWARE
    if(prop.y==0.&&al.g<.31&&abs(n.y)<.28){
      vec3 glassRay=reflect(-v,n);
      float smudge=noise(vec2(floor(p.x*35.)*.217,p.y*1.45));
      float glassTint=.44*smudge+.56*noise(floor(glassRay.xz*15.+glassRay.y*9.)*.37);
      float opening=smoothstep(.31,.729,glassTint+.25*glassRay.y);
      c+=vec3(.064,.091,.116)*opening*hemi;
      c+=vec3(.062,.102,.095)*smoothstep(-.65,-.28,-glassRay.y)*smudge;
    }
    #endif
  }
  c=mix(c,al*(1.+.22*max(0.,prop.y-1.)),unit(prop.y));
  float lightMesh=0.;
  if(wp.y<.0){
    vec2 uv=(hit.xz+sun.xz*(-wp.y*.85))/vec2(9.6,12.8);
    // Integrate light over a finite footprint. The deepest stones see a
    // wider penumbra than the body of a koi just under the surface.
    float depth=unit(-wp.y*1.9);
    float footprint=max(length(dFdx(uv)),length(dFdy(uv)));
    float level=max(log2(max(1.,footprint*float(FIELD_SIZE))),max(0.,.26+depth*.967+log2(float(FIELD_SIZE)/512.)));
    float focused=textureLod(caustics,uv,level).r;
    float soft=textureLod(caustics,uv,level+.98).r;
    float extra=textureLod(caustics,uv*2.+vec2(.382,.1),level+.45).r;
    float l=(.587*focused+.152*soft)*irradianceScale+.297*min(extra*irradianceScale,3.);
    float caustic=smoothstep(.213,1.818,l);
    lightMesh=caustic;
    float sha=shadow*unit(.12+.94*direct);
    // Skylight in shade retains the cool bottom colour. Light focused
    // through a crest loses red first and turns white only at the fold.
    vec3 blue=vec3(.037,.147,.171)*(.86+.33*hemi)*(1.+.28*caustic);
    vec3 aqua=vec3(.349,.794,.658)+vec3(.438,.389,.409)*caustic;
    aqua+=vec3(.091,.111,.132)*min(max(.0,l-1.924),1.22);
    vec3 tint=mix(blue,aqua,sha);
    if(k==8) {
      c=tint*al;
      for(int i=0;i<9;i++){
        vec4 fish=fishAt[i];
        vec2 d=(hit.xz-fish.xy)+sun.xz*.37;
        if(dot(d,d)>.246)continue;
        vec2 q=vec2(dot(d,fish.zw)*3.72,dot(d,vec2(fish.w,-fish.z))*10.6);
        c*=1.-(.14+.254*sha)*(1.-smoothstep(.23,1.14,dot(q,q)));
      }
    }else{
      c=mix(c,c*vec3(.43,.825,.934)+tint*.185,depth)+vec3(.043,.206,.229)*caustic*sha;
      if(k==4){
        // Aquatic leaves lose their terrestrial yellow-green at depth.
        c=mix(c,albedo*vec3(.321,.687,.66)+tint*.48,smoothstep(.02,.77,depth)*.662+.288);
      }
      if(k==1){
        // Refracted pool light also reaches the vertical risers.
        float returned=.625*(1.-abs(n.y))*depth;
        c=mix(c,mix(tint,aqua,returned*shadow),depth*.89);
      }
      if(k==10){
        c=mix(c,c*vec3(.739,.863,.837)+tint*.229+vec3(.009,.045,.06),.63);
        c=min(c,vec3(.996,1.001,.972))*(.95-.067*sha);
      }
    }
  }else if(wp.y<2.14&&dist<21.){
    // A reflected ray reaches the sheltered side of an eave from below.
    // Trace it back to its patch of water. The same caster can shade
    // either the receiver or the source at the surface independently.
    float sides=1.-smoothstep(.51,.95,n.y);
    vec2 dir=sun.xz/max(.31,sun.y);
    vec2 source=wp.xz+dir*wp.y;
    float faces=smoothstep(-.18,.56,dot(n.xz,sun.xz)-n.y*sun.y);
    float lit=shadow;
    #ifndef SOFTWARE
    if(faces>.025&&sides>.001){
      vec3 patchPos=vec3(source.x,.035,source.y);
      vec3 q=(shadowMatrix*vec4(patchPos,1.)).xyz*.5+.5;
      vec2 off=vec2(shadowPixel*2.74,0.);
      if(max(abs(q.x-.5),abs(q.y-.5))<.49){
        lit=.25*(depthTest(q.xy+off,q.z)+depthTest(q.xy-off,q.z)
                +depthTest(q.xy+off.yx,q.z)+depthTest(q.xy-off.yx,q.z));
      }else lit=distantLight(patchPos,vec3(0.,1.,0.));
    }
    #endif
    vec2 line=vec2(wp.x-wp.z*.786,wp.y*1.73+dot(source,vec2(.26,.17)));
    float waterLight=textureLod(caustics,line/vec2(9.6,12.8),1.28+.142*dist).r*irradianceScale;
    float net=smoothstep(.46,2.269,waterLight);
    float fade=exp(-wp.y*1.47)*(1.-smoothstep(1.42,2.14,wp.y))*(1.-smoothstep(9.,21.,dist));
    float spill=(.091+.178*net)+faces*lit*(.061+.36*net);
    vec3 returnLight=vec3(.31,.91,1.)*spill*fade*sides;
    c+=(.134+.649*al)*returnLight*(1.-.62*tint.x-.72*tint.y);
  }
  if(misc>0.&&prop.z>=0.){
    // Haze on the lit cabinet's cover glass, stronger in raking views.
    float sheen=.102+.245*sq(1.-abs(v.z))+.341*smoothstep(2.27,8.83,dist);
    float stripe=abs(wp.z+wp.y*.21-wp.x-.98+.08*v.x);
    c=mix(c,vec3(.886,1.087,1.148),sheen+.105*(1.-smoothstep(.0,.12,stripe)));
  }
  float evening=.52*tint.x+tint.y;
  if(evening>.001||prop.y<0.){
    float glow=texture2D(lamps,wp.xz/176.+.5).r;
    float lamp=glow*exp(-.13*max(0.,wp.y-2.))*(.76+.24*n.y);
    float shine=max(0.,-prop.y);
    vec3 sunset=c*vec3(.91,.617,.593)+al*vec3(.34,.126,.031)*diffuse;
    sunset+=vec3(.059,.022,.034)+lamp*al*vec3(.35,.183,.059);
    vec3 night=c*vec3(.188,.277,.435)+vec3(.015,.022,.055)+lamp*al*vec3(1.124,.519,.173);
    night+=al*vec3(.055,.093,.187)*shadow;
    if(k==8){
      // Lanterns light the water, with the short wavelengths travelling
      // further through the pool. Keep the warm reflection on the surface.
      float flicker=.46+.73*lightMesh;
      sunset=c*vec3(.714,.865,.957)+vec3(.016,.061,.085)
        +vec3(.039,.126,.103)*lightMesh+lamp*vec3(.148,.091,.055)*flicker;
      night=c*vec3(.089,.224,.371)+vec3(.013,.047,.081)
        +vec3(.004,.059,.058)*lightMesh+lamp*vec3(.171,.173,.104)*flicker;
    }else if(wp.y<.015){
      night+=vec3(.0,.073,.106);
      sunset=mix(sunset,c*vec3(.79,.916,.984),.513);
    }
    c=mix(mix(c,sunset,tint.x),night,tint.y);
    float emission=max(shine*evening,prop.y);
    c=mix(c,al*(1.+.29*max(0.,emission-1.)+.09*evening),unit(emission));
    if(shine>0.)c+=al*.078*shine*evening;
  }
  float fog=1.-exp(-sq(max(.0,dist-.51)*.0262));
  fog*=wp.y<0.?.197:.872;
  if(wp.y>.051)fog+=(.061+.045*(1.-tint.x-tint.y))*smoothstep(6.53,12.96,dist)*(1.-fog);
  c+=vec3(.021,.023,.038)*smoothstep(.46,8.1,dist)*(1.-tint.y);
  c=mix(c,horizon(),fog*(1.-.47*unit(max(prop.y-1.,0.))));
  gl_FragColor=vec4(max(c,vec3(0.)),k==8?1.:0.);
}
`;

export const poolFS=base+viewer+shadow+waveform+`
uniform sampler2D sceneMap,depthMap,waves,reflectionMap,canopyMap;
uniform mat4 canopyMatrix;
float covered(vec3 w,vec2 ripple){
  // Project the surface towards the bright upper part of the sky. A short
  // penumbra catches the edge of eaves and lets leaves dapple the water.
  vec3 t=(canopyMatrix*vec4(w+vec3(ripple.x,.21,ripple.y),1.)).xyz*.5+.5;
  #ifdef SOFTWARE
  return smoothstep(.0028,.014,t.z-texture2D(canopyMap,t.xy).x);
  #else
  vec2 side=vec2(textureSize(canopyMap,0));
  vec2 grid=t.xy*side-.5;
  vec2 uv=(floor(grid)+.5)/side;
  vec2 e=1./side;
  vec4 z=vec4(texture2D(canopyMap,uv).x,texture2D(canopyMap,uv+vec2(e.x,0.)).x,
              texture2D(canopyMap,uv+vec2(0.,e.y)).x,texture2D(canopyMap,uv+e).x);
  vec4 mask=smoothstep(vec4(.0028),vec4(.014),t.z-z);
  vec2 rows=mix(mask.xz,mask.yw,fract(grid.x));
  return mix(rows.x,rows.y,fract(grid.y));
  #endif
}
uniform mat4 reflectProject;
uniform vec4 ripples[14],hulls[4];
uniform vec2 hullSize[4];
uniform float lowCost;

float ambientOcclusion(vec2 uv,float d,vec3 pos){
  // Hemisphere samples in reconstructed view space. Opposite pairs reject
  // slopes, keeping a long flat wall clear of edge halos.
  vec2 delta=vec2(.098,.098)*viewport.y/viewport;
  delta/=max(d,.55);
  float total=.0;
  float f=hash(floor(gl_FragCoord.xy*.7))*3.14159;
  vec2 turn=vec2(cos(f),sin(f));
  for(int i=0;i<6;i++){
    vec2 off=turn*delta*(.091+.157*float(i));
    float a=d-viewDepth(texture2D(depthMap,uv+off).x);
    float b=d-viewDepth(texture2D(depthMap,uv-off).x);
    float r=(.014+.025*float(i))+.00024*d*d;
    float cave=smoothstep(.004,r*.70+.009,a+b);
    total+=cave*(1.-smoothstep(.08,.31,max(abs(a),abs(b))));
    turn=mat2(.362,-.932,.932,.362)*turn;
  }
  return 1.-total*.062;
}
vec3 ripple(vec2 p) {
  vec3 a=vec3(.0);
  for(int i=0;i<14;i++) {
    vec4 drop=ripples[i];
    float age=clock-drop.z;
    if(age>.0&&age<3.8&&abs(drop.w)>.0001){
      vec2 dir=(p-drop.xy);
      float d=length(dir);
      float radius=age*(drop.w<0.?2.731:1.688);
      float diff=radius-d;
      float envelope=smoothstep(-.11,.019,diff)*exp(-max(0.,diff)*4.2)*exp(-1.07*age);
      float strength=envelope*abs(drop.w)/(.43+sqrt(d));
      float theta=diff*34.+diff*diff*12.;
      a.xy+=dir/(d+.0001)*strength*cos(theta);
      a.z+=strength*sin(theta)*.027;
    }
  }
  return a;
}
// Slope and contact occlusion at the four waterlines. The footprint
// rotates with each hull so the contact follows it when nudged.
vec3 waterline(vec2 p){
  vec3 outp=vec3(0.);
  #ifndef SOFTWARE
  for(int i=0;i<4;i++){
    vec4 h=hulls[i];
    vec2 d=(p-h.xy);
    if(dot(d,d)>.31)continue;
    vec2 size=hullSize[i];
    vec2 q=(vec2(dot(d,vec2(h.w,-h.z)),dot(d,h.zw)))/size;
    float rim=length(q);
    float dist=(rim-1.)*min(size.x,size.y);
    float dip=(1.-smoothstep(-.008,.071,dist))*smoothstep(-.056,-.009,dist);
    outp.xy-=d*(.165*dip/(length(d)+.0001));
    outp.z=max(outp.z,.45*(1.-smoothstep(-.013,.048,dist)));
  }
  #endif
  return outp;
}
float occlusion(vec3 pos){return sunlight(vec3(pos.x,.02,pos.z),vec3(0.,1.,0.));}
void main(){
  float depth=viewDepth(texture2D(depthMap,vUv).x);
  vec3 ray=direction(vUv);
  vec3 p=eye+depth*ray;
  vec3 c=texture2D(sceneMap,vUv).rgb;
  if(p.y>.035||ray.y>=-.0001){
    if(depth<24.&&lowCost<.5)c*=ambientOcclusion(vUv,depth,p);
    gl_FragColor=vec4(c,1.);
    return;
  }
  vec3 v=normalize(ray);
  float s=eye.y/max(.0001,-ray.y);
  vec3 w=eye+ray*s;
  vec2 uv=w.xz/vec2(9.6,span);
  vec4 field=readWave(waves,uv);
  vec3 pulse=ripple(w.xz);
  vec3 contact=waterline(w.xz);
  float h=field.z*.53+pulse.z;
  if(p.y>h+.006){
    gl_FragColor=vec4(c,1.);return;
  }
  w+=ray*h/ray.y;
  uv=w.xz/vec2(9.6,span);
  field=readWave(waves,uv);
  // Secondary cross-waves move through the swell. Their footprint sets
  // the last octave we can resolve, including for a low grazing view.
  float pixelSpan=max(length(dFdx(w.xz)),length(dFdy(w.xz)));
  float nearBand=1.-smoothstep(.012,.08,pixelSpan);
  vec2 crossSea=readWave(waves,uv*2.17+vec2(clock*.014,-clock*.0091)).xy;
  vec2 cap=readWave(waves,uv.yx*vec2(5.18,-6.19)+vec2(-clock*.036,.025*clock)).yx;
  vec2 slope=field.xy*.819+crossSea*(.14+.075*nearBand)+pulse.xy*.358+contact.xy;
  slope+=cap*.071*nearBand;
  float away=smoothstep(9.,54.,length(w-eye));
  slope*=1.-.78*away;
  vec3 n=normalize(vec3(-slope.x,1.,-slope.y));
  float facing=unit(dot(n,-v));
  vec3 rayR=reflect(v,n);
  #ifdef SOFTWARE
  float tilt=clamp(dot(vec3(0.,1.,0.),normalize(viewRay[2].xyz)),-1.,1.);
  vec2 ruv=vec2(vUv.x+.081*n.x,1.-vUv.y-tilt*.85+.069*n.z);
  vec3 reflected=mix(vec3(.255,.485,.565),texture2D(sceneMap,clamp(ruv,.012,.987)).rgb,.71);
  #else
  vec4 rc=reflectProject*vec4(rayR,.0);
  vec2 ruv=.5+rc.xy*.5/max(.03,rc.w);
  // Taper distortion at the edge of the overscanned reflection.
  ruv=clamp(ruv,.001,.999);
  float rough=clamp(log2(1.+length(fwidth(ruv))*57.),.02,3.34);
  vec3 reflected=textureLod(reflectionMap,ruv,rough).rgb;
  #endif
  float fres=.056+.68*pow(1.-facing,3.77);
  float waterDepth=clamp(h-p.y,.0,.66);
  float edge=smoothstep(.0,.115,waterDepth);
  float a=viewport.y/viewport.x;
  vec3 right=normalize(viewRay[0].xyz);
  vec3 up=normalize(viewRay[1].xyz);
  vec2 bend=vec2(dot(n-vec3(0.,1.,0.),right),dot(n-vec3(0.,1.,0.),up));
  // Screen-space refraction, with a depth guard at the edges of the steps.
  vec2 offset=vec2(a,1.)*(bend*.264+vec2(0.,-.012-.018*unit(1.+v.y)))*edge/(.41+s*.46);
  offset*=smoothstep(.0,.057,min(min(vUv.x,vUv.y),min(1.-vUv.x,1.-vUv.y)));
  vec2 st=clamp(vUv+offset,.001,.999);
  float bd=viewDepth(texture2D(depthMap,st).x);
  float by=eye.y+direction(st).y*bd;
  float valid=1.-smoothstep(-.025,.002,by);
  #ifndef SOFTWARE
  // Solve at a second distance for objects nearer than the bottom. A
  // koi only a handspan below the surface should not stretch across the
  // full displacement of the more distant flagstones behind it.
  vec2 nearUV=vUv+offset*.43;
  float middle=eye.y+direction(nearUV).y*viewDepth(texture2D(depthMap,nearUV).x);
  float contactDepth=max(.0,h-max(middle,max(p.y,by)));
  float path=.358+.642*smoothstep(.122,.522,contactDepth);
  valid*=path;
  #endif
  st=clamp(vUv+offset*valid,.0005,.9995);
  vec4 below=texture2D(sceneMap,st);
  vec3 under=below.rgb;
  // Evaluate the same sun and occluders as the submerged receiver and
  // architecture. This also works under bridges and outside the courtyard.
  float shade=occlusion(w+vec3(slope.x,0.,slope.y)*.502);
  float shelter=covered(w,slope*.459+crossSea*.135+pulse.xy*.127);
  float openSky=1.-shelter*(1.-tint.x*.67-tint.y*.86);
  vec3 scattered=vec3(.046,.204,.242)*(.831+.28*lum(reflected)+.121*lum(under));
  float mask=max((1.-shade)*.272,(1.-openSky)*.807);
  under=mix(under,scattered,mask*below.a*smoothstep(.247,.54,lum(under)));
  under*=1.-.203*(1.-below.a)*(1.-openSky);
  // A refraction caustic can cross a moving shadow edge. The reflected
  // sky is strongest on a slope facing out from a dark overhang.
  float intoLight=max(shade-openSky,.0)*.35+max(openSky-shade,.0);
  float facets=smoothstep(.036,.188,abs(field.w+.51*crossSea.y));
  float broken=intoLight*facets*smoothstep(.093,.48,lum(reflected));
  under+=vec3(.126,.249,.228)*broken*below.a*(1.-tint.x-tint.y);
  shade*=openSky;

  // Unresolved facets spread the solar image. Resolve small glints
  // separately so the bright marks break apart instead of forming rings.
  vec2 details=cap*.337+crossSea*.139;
  #ifndef SOFTWARE
  details+=readWave(waves,uv*11.31+vec2(clock*.042,-clock*.019)).xy*.165;
  #endif
  vec2 glitter=slope+details*nearBand;
  vec3 micro=normalize(vec3(-glitter.x,1.,-glitter.y));
  vec3 radiant=reflect(v,micro);
  float spec=unit(dot(radiant,sun));
  float beam=pow(spec,2971.)*1.85+pow(spec,711.)*.298+pow(spec,47.)*.04;
  float azimuth=dot(normalize(sun.xz+vec2(.0001)),normalize(radiant.xz+vec2(.0001)));
  float skyBand=pow(unit(azimuth),9.)*smoothstep(.29,.67,radiant.y);
  // Pinpoints of reflected, sunlit cloud survive in the shadow of a roof.
  float facet=abs(cap.x+.465*crossSea.y+.14*field.y);
  float points=smoothstep(.232,.348,facet)*nearBand;
  float scatter=skyBand*points*(.46+1.2*smoothstep(.59,.998,lum(reflected)));
  vec3 rim=normalize(vec3(sun.x*.689,.538,sun.z*1.345));
  float rimSun=pow(unit(dot(rim,radiant)),1955.);
  vec3 sparkle=vec3(1.07,1.105,1.128)*(shade*beam*.236+scatter*.34+
    rimSun*(1.-.966*shade)*(.61+facet)*nearBand*(1.-tint.x-tint.y)*(.13+.87*openSky));
  // An image of the bright horizon breaks up at the capillary scale.
  // A dark background makes these brief pinpoints especially visible.
  #ifndef SOFTWARE
  vec2 crests=field.xy*.509+crossSea*.162+contact.xy;
  vec3 imageRay=reflect(v,normalize(vec3(-crests.x,1.,-crests.y)));
  float speck=pow(unit(dot(rim,imageRay)),82.);
  vec3 highRay=normalize(vec3(rim.x+.073,rim.y+.176,rim.z));
  speck+=.379*pow(unit(dot(highRay,imageRay)),91.);
  float exposure=(1.-tint.x-tint.y)*nearBand*smoothstep(.06,.57,abs(v.y));
  // Small specular patches travel with the wave train. Their brightness
  // follows the reflected sky and the footprint of the passing crest.
  // Track the crest with the wave slope, including its much shorter
  // capillary ripples. Only a small fraction of each crest points back
  // at the eye, so a glint splits into uneven groups as the water moves.
  vec2 ridge=w.xz+field.xy*.074+crossSea*.135+cap*.029;
  vec2 g=ridge*vec2(14.513,18.74)+clock*vec2(.457,-.734);
  float focal=noise(g)+.389*noise(g.yx*1.762-vec2(.17,.53)*clock);
  float lobe=smoothstep(.858,1.134,focal+.263*cap.y);
  float pointsAlongWave=lobe*speck+pow(unit(dot(rim,imageRay)),1071.)*.079;
  sparkle+=vec3(5.36,5.53,5.59)*pointsAlongWave*exposure*(1.-.976*shade)*(.145+.855*openSky);
  #endif
  float light=unit(lum(under)*1.4);
  float dusk=tint.x*.57+tint.y;
  float lamps=smoothstep(.393,1.028,reflected.r)*smoothstep(.012,.326,reflected.r-reflected.b);
  float gloss=clamp(.72*fres+dusk*lamps*(.14+.36*fres),0.,.96);
  vec3 liquid=mix(under,reflected,gloss);
  #ifndef SOFTWARE
  if(dusk>.001){
    // Narrow, broken images of actual lanterns. Small ripples broaden
    // the reflected source vertically, still respecting roof occlusion.
    vec3 upright=reflect(v,vec3(0.,1.,0.));
    vec3 flame=mix(upright,rayR,.227+.208*nearBand);
    flame.y+=.156*(cap.x+crossSea.y);
    vec4 lq=reflectProject*vec4(flame,0.);
    vec2 center=lq.xy*.5/max(.02,lq.w)+.5;
    float visible=smoothstep(.001,.047,.5-max(abs(center.x-.5),abs(center.y-.5)))*step(.0,lq.w);
    vec3 hot=textureLod(reflectionMap,center,.2+.31*rough).rgb;
    vec3 blur=textureLod(reflectionMap,center,2.67).rgb;
    vec3 flameColor=mix(hot,blur,.24);
    float vivid=smoothstep(.39,.974,max(flameColor.r,flameColor.b));
    float warm=unit((hot.r-hot.b)*3.24);
    vec3 lantern=flameColor*vec3(1.17,.92,.765)+warm*vec3(.129,.039,.007);
    vec3 radiant=mix(flameColor*vec3(.746,.953,1.13),lantern,smoothstep(-.13,.119,flameColor.r-flameColor.b));
    liquid+=dusk*visible*edge*(.38+.53*smoothstep(.2,.64,1.-facing))*(
      radiant*vivid*.747+max(blur-vec3(.227,.211,.217),vec3(0.))*.346);
  }
  #endif
  liquid+=edge*vec3(.008,.042,.062)*(.5+light*.59);
  liquid+=edge*vec3(.076,.074,.077)*smoothstep(1.57,5.3,s)*light;
  float lightLevel=1.-.51*tint.x-.81*tint.y;
  liquid+=sparkle*edge*mix(vec3(1.),vec3(1.,.61,.34),tint.x)*lightLevel;
  liquid+=vec3(.085,.149,.16)*smoothstep(.23,.54,length(pulse.xy))*(.5+shade);
  liquid+=vec3(.066,.135,.149)*smoothstep(.147,.377,field.w+.417*crossSea.x)*(.26+shade*.47);
  liquid+=vec3(.025,.05,.063)*smoothstep(.025,.313,abs(field.w))*(.66+.34*shade);
  liquid*=1.-contact.z;
  liquid*=1.-.23*tint.y;
  liquid=mix(liquid,horizon(),smoothstep(38.,176.,s)*.82);
  c=mix(c,liquid,smoothstep(-.01,.038,h-p.y));
  gl_FragColor=vec4(c,1.);
}
`;
export const blurFS=`
uniform sampler2D inputMap;
uniform vec2 pixel;
uniform float first;
varying vec2 vUv;
// The unused alpha channel carries pre-bloom scene luminance through
// the same pyramid. The film pass can shape medium-scale contrast without
// sharpening individual grains or requiring another full-resolution pass.
vec4 tap(vec2 o){
  vec4 q=texture2D(inputMap,vUv+pixel*o);
  vec3 c=q.rgb;
  if(first>.5){
    q.a=min(1.,dot(c,vec3(.29,.59,.12)));
    float a=max(c.r,max(c.g,c.b));
    c*=smoothstep(.794,1.28,a)*.42+max(0.,a-.91)/max(a,.01)*.82;
  }
  return vec4(min(c,vec3(3.6)),q.a);
}
void main(){
  #ifdef SOFTWARE
  vec2 a=vec2(.78,.78);
  gl_FragColor=.5*(tap(a)+tap(-a));return;
  #endif
  vec4 s=tap(vec2(0.))*.2;
  s+=(tap(vec2(1.,1.))+tap(vec2(-1.,1.))+tap(vec2(1.,-1.))+tap(vec2(-1.,-1.)))*.13;
  s+=(tap(vec2(2.,.0))+tap(vec2(-2.,.0))+tap(vec2(.0,2.))+tap(vec2(.0,-2.)))*.07;
  gl_FragColor=s;
}
`;
// A one-pixel light meter reads actual occlusion through the camera
// and the light map. Two time constants model intraocular scatter and
// the slower adjustment of the pupil. No camera coordinates are special.
export const meterFS=base+viewer+shadow+`
uniform vec3 sunUV;
uniform sampler2D previousLight,depthMap,inputMap;
uniform float deltaTime,resetLight,flare;
void main(){
  vec4 history=texture2D(previousLight,vec2(.5));
  vec3 old=history.rgb;
  // A sparse, fixed low-discrepancy pattern across the finished pool.
  // Window frames and isolated glints contribute only their area.
  float reading=0.,foreground=0.;
  for(int j=0;j<144;j++){
    float t=float(j)+.5;
    vec2 tap=vec2(t/144.,fract(t*.61803399));
    vec3 p=texture2D(inputMap,tap).rgb;
    reading+=min(1.,dot(p,vec3(.29,.59,.12)))/144.;
    // Pale nearby stone or paper fills the lower part of the lens.
    // Protect it without metering distant white clouds as a foreground.
    float front=1.-smoothstep(1.68,3.69,viewDepth(texture2D(depthMap,tap).r));
    foreground+=front*smoothstep(.62,.966,min(p.r,p.g))*smoothstep(-.17,.04,p.r-p.b)/144.;
  }
  reading+=min(.089,foreground*1.179);
  float adapt=mix(history.a,reading,1.-exp(-deltaTime*5.18));
  vec2 scale=vec2(viewport.y/viewport.x,1.);
  float sky=0.;
  // A small disk rather than a single test avoids popping behind wires.
  for(int i=0;i<19;i++){
    float k=float(i);
    vec2 offset=vec2(cos(2.4*k),sin(2.4*k))*.0037*sqrt(k);
    vec2 uv=clamp(sunUV.xy+offset*scale,.001,.999);
    sky+=smoothstep(.999755,.99998,texture2D(depthMap,uv).x)/19.;
  }
  float margin=.5-max(abs(sunUV.x-.5),abs(sunUV.y-.5));
  float direct=sunlight(eye,vec3(0.,1.,0.));
  float disk=mix(direct,sky,smoothstep(-.024,.018,margin));
  float value=flare*mix(disk,direct,.107);
  // The low evening sun passes between many boards and tree trunks.
  // Let the eye integrate those brief gaps, preserving the longer glow.
  float factor=1.-.697*tint.x-.409*tint.y;
  float fast=1.-exp(-deltaTime*mix(9.8,26.,step(old.r,value))*factor);
  float slow=1.-exp(-deltaTime*mix(2.76,4.28,step(old.g,value)));
  vec3 now=mix(old,vec3(value),vec3(fast,slow,1.-exp(-deltaTime*6.55)));
  gl_FragColor=vec4(mix(now,vec3(value),resetLight),mix(adapt,reading,resetLight));
}
`;
export const finishFS=base+viewer+`
uniform sampler2D inputMap,bloomA,bloomB,bloomC,bloomD,depthMap,lightMeter;
uniform vec3 sunUV;
uniform float flare;
uniform float reducedFX;
uniform vec2 shutter;
${emulsion}
// The image circle is sampled in sensor space. Scale the filter with the
// short side so a phone, a 4K panel and a saved photo have the same grain.
vec3 diffusion(vec2 uv,float radius){
  vec2 stepUV=radius/viewport;
  vec2 x=vec2(stepUV.x,0.),y=vec2(0.,stepUV.y);
  #ifdef SOFTWARE
  return .25*(texture2D(inputMap,uv+.67*x).rgb+texture2D(inputMap,uv-.67*x).rgb+
              texture2D(inputMap,uv+.67*y).rgb+texture2D(inputMap,uv-.67*y).rgb);
  #else
  vec3 c=.24*texture2D(inputMap,uv).rgb;
  c+=.119*(texture2D(inputMap,uv+x).rgb+texture2D(inputMap,uv-x).rgb+
           texture2D(inputMap,uv+y).rgb+texture2D(inputMap,uv-y).rgb);
  c+=.071*(texture2D(inputMap,uv+x+y).rgb+texture2D(inputMap,uv-x-y).rgb+
           texture2D(inputMap,uv+x-y).rgb+texture2D(inputMap,uv-x+y).rgb);
  return c;
  #endif
}
vec3 softAA(vec2 uv){
  vec2 t=1./viewport;
  vec3 a=texture2D(inputMap,uv).rgb;
  vec3 b=texture2D(inputMap,uv+t*vec2(.65,.65)).rgb;
  vec3 c=texture2D(inputMap,uv+t*vec2(-.65,-.65)).rgb;
  vec3 d=texture2D(inputMap,uv+t*vec2(-.65,.65)).rgb;
  vec3 e=texture2D(inputMap,uv+t*vec2(.65,-.65)).rgb;
  vec2 grad=vec2(lum(b+d-c-e),lum(d+c-b-e));
  float contrast=length(grad);
  if(contrast<.082)return mix(a,(b+c+d+e)*.25,.084);
  vec2 unitOffset=(grad/(contrast+.002))*t;
  vec3 smoothCol=.5*(texture2D(inputMap,uv-unitOffset*.57).rgb+texture2D(inputMap,uv+unitOffset*.57).rgb);
  return mix(a,(b+c+d+e)*.086+smoothCol*.656,smoothstep(.064,.43,contrast)*.77);
}
vec3 compress(vec3 c){
  vec3 top=max(vec3(0.),c-.862);
  return min(c,vec3(.862))+.139*(1.-exp(-top*7.195));
}
void main(){
  float summer=film.x==1.?film.y:0.;
  float sampling=clamp(sqrt(min(viewport.x,viewport.y)/539.),.8,1.86);
  vec3 c;
  if(summer>.001){
    float density=1.+summer*1.563;
    vec2 cell=viewport/max(1.,density*sampling);
    vec2 filmUV=mix(vUv,(floor(vUv*cell)+.5)/cell,.459*summer);
    c=diffusion(filmUV,sampling*(.559+summer*1.166));
    if(summer<.55)c=mix(softAA(vUv),c,smoothstep(.0,.55,summer));
  }else c=softAA(vUv);
  if(film.x>.5&&film.x<2.5&&film.y>0.&&dot(shutter,shutter)>.0000001){
    vec2 tangent=vec2(length(viewRay[0].xyz),length(viewRay[1].xyz));
    vec2 q=(vUv-.5)*2.*tangent;
    vec2 sweep=.5*(shutter+q*dot(q,shutter))/tangent;
    sweep*=min(1.,.139/max(.001,length(sweep)));
    vec3 trail=vec3(0.);
    for(int i=0;i<9;i++){
      float t=(float(i)-3.6)/8.;
      trail+=texture2D(inputMap,clamp(vUv+sweep*t,.0001,.9999)).rgb;
    }
    float speed=smoothstep(.0007,.017,length(shutter));
    c=mix(c,trail/9.,min(.89,film.y*1.31)*speed);
  }
  vec4 lo=texture2D(bloomA,vUv),mid=texture2D(bloomB,vUv);
  vec4 wide=texture2D(bloomC,vUv),broad=texture2D(bloomD,vUv);
  vec3 b1=lo.rgb,b2=mid.rgb,b3=wide.rgb,b4=broad.rgb;
  float band=mix(lo.a,mid.a,.224)-mix(wide.a,broad.a,.218);
  float tone=unit(lum(c));
  float body=smoothstep(.033,.274,tone)*(1.-smoothstep(.679,.994,tone));
  float still=1.-smoothstep(.0,.06,length(shutter));
  c+=clamp(band,-.201,.199)*summer*still*(.047+.394*body)*(.792+.538*c);
  vec3 halo=.192*b1+.184*b2+.194*b3+.178*b4;
  halo+=summer*(.069*b1+.081*b2+.073*b3+.047*b4);
  c+=halo*(1.-.6*reducedFX);
  vec2 center=vUv-.5;
  vec2 aspect=vec2(viewport.x/viewport.y,1.);
  vec4 measure=texture2D(lightMeter,vec2(.5));
  vec3 meter=measure.rgb;
  float shadeLift=.092*smoothstep(.16,.341,measure.a)*(1.-smoothstep(.421,.497,measure.a));
  float stopDown=.113*smoothstep(.461,.552,measure.a);
  float correction=(shadeLift-stopDown)*(1.-.66*tint.x-.93*tint.y)*(1.-.68*reducedFX);
  c*=1.+correction;
  float surge=max(0.,meter.r-meter.g)*(1.-.661*tint.x-.77*tint.y);
  float hold=meter.b;
  float veil=mix(meter.r,hold,.338+.326*tint.x)*(1.-reducedFX*.835);
  if(sunUV.z>.02&&veil>.002){
    vec2 toSun=(sunUV.xy-vUv)*aspect;
    float radius=length(toSun);
    float glow=exp(-radius*4.41);
    float warmFront=surge*(1.-reducedFX);
    float scatter=veil*(.69+.31*glow)+warmFront*.48;
    #ifndef SOFTWARE
    float transmission=.0;
    for(int j=0;j<10;j++){
      vec2 coord=mix(vUv,sunUV.xy,(float(j)+.35+hash(gl_FragCoord.xy)*.51)*.1);
      transmission+=smoothstep(.99954,.99981,texture2D(depthMap,coord).r)*.1;
    }
    float soft=unit((hold*1.21+warmFront*.674)*(.87+.39*glow))*(1.-reducedFX);
    if(soft>.024){
      vec3 fringe=diffusion(vUv,sampling*(1.18+1.97*soft));
      c=mix(c,fringe+halo,soft*.76);
    }
    c+=vec3(.76,.743,.696)*glow*scatter*transmission*.389;
    #endif
    vec3 warm=mix(vec3(1.,.893,.833),vec3(1.,.696,.456),tint.x);
    c+=warm*(veil*(.044+.301*glow)+warmFront*(.713+1.409*glow));
    c+=vec3(.436,.52,.974)*scatter*.182*exp(-radius*3.5);
    vec2 axis=sunUV.xy-.5;
    vec2 offset=(center+.859*axis)*aspect;
    float ghost=length(offset);
    c+=vec3(.26,.245,.176)*scatter*(.33*(1.-smoothstep(.0,.112,ghost))+.21*exp(-abs(ghost-.097)*152.));
    c+=vec3(.316,.114,.051)*scatter*.16*(1.-smoothstep(.087,.096,length((center+axis*.6)*aspect)));
  }
  c=1.055*c-.014;
  c=mix(vec3(lum(c)),c,1.042);
  c*=1.-.089*pow(length(center)*1.32,2.);
  c+=vec3(.010,.007,.004)*(1.-unit(lum(c)));
  c=develop(compress(c),halo,vUv);
  c+=(hash(gl_FragCoord.xy+mod(floor(clock*25.),97.))-.5)*.008;
  gl_FragColor=vec4(c,1.);
}
`;
