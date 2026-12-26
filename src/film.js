// This runs only on the resolved scene. The map and the interface remain
// outside the lens, and both a photo and a preview use the same optics.
export const emulsion=`
uniform vec2 film;
vec3 develop(vec3 c, vec3 halo, vec2 uv) {
  if(film.x<.5||film.y<=0.)return c;
  vec2 edge=uv*2.-1.;
  float r2=dot(edge,edge);
  float falloff=smoothstep(.115,2.14,r2);
  vec2 px=vec2(max(1./viewport.x,.00123),0.);
  float frame=mod(floor(clock*13.),197.)*(1.-reducedFX);
  vec2 grainCell=floor(gl_FragCoord.xy/max(1.,floor(min(viewport.x,viewport.y)/948.)));
  float noiseA=hash(grainCell+vec2(5.,11.)*frame);
  float noiseB=hash(grainCell.yx+vec2(17.,3.)*frame+69.);
  float grain=(noiseA+noiseB-1.)*(1.-.63*reducedFX);
  float y=unit(lum(c));
  float shadow=1.-smoothstep(.0,.58,y),sky=smoothstep(.52,1.,y);
  vec3 col=max(vec3(0.),c);
  vec3 bloom=min(halo,vec3(.73));
  vec3 warm=vec3(1.,.854,.69);
  if(film.x<1.5){
    // Daylight negative. A slight red fringe and a slower blue channel
    // soften the boundary of plaster, timber and the bright sky.
    vec2 shift=px*(1.04+.67*falloff);
    vec3 l=texture2D(inputMap,uv-shift).rgb;
    vec3 r=texture2D(inputMap,uv+shift).rgb;
    l=min(l,vec3(1.07));r=min(r,vec3(1.07));
    col+=vec3(.139*(l.r-r.r),.023*(l.g-r.g),.127*(r.b-l.b));
    float cyan=smoothstep(.063,.329,col.g-col.r)*smoothstep(.05,.32,col.b-col.r);
    col=mix(vec3(lum(col)),col,.938+.13*cyan);
    col+=.22*col*(1.-col)*(col-.441);
    col*=vec3(1.032,1.009,1.012);
    col+=vec3(.047,.058,.077)*shadow;
    col+=vec3(.028,.007,-.019)*sky*(1.-cyan);
    col+=warm*vec3(.409,.164,.113)*bloom.r*(1.-.76*y)*(1.-.52*reducedFX);
    col+=vec3(.023,.038,.031)*cyan*sky;
    col=min(col,vec3(.914))+.109*(1.-exp(-max(col-.914,vec3(0.))*9.8));
    col*=1.-.113*falloff;
    float halftone=dot(mod(grainCell,vec2(2.)),vec2(1.));
    float tooth=1.-2.*mod(halftone,2.);
    col+=tooth*.0058+grain*(.013+.019*(1.-abs(2.*y-1.)));
  }else if(film.x<2.5){
    // A consumer tape recorder preserves more horizontal luminance detail
    // than chroma. Recombine them after different delays and bandwidths.
    vec3 l=texture2D(inputMap,uv-1.12*px).rgb;
    vec3 r=texture2D(inputMap,uv+1.12*px).rgb;
    vec3 a=texture2D(inputMap,uv-3.73*px).rgb;
    vec3 b=texture2D(inputMap,uv+2.49*px).rgb;
    vec3 low=clamp(.22*col+.34*l+.11*r+.21*a+.12*b+bloom*.66,.0,1.);
    float signal=mix(y,unit(lum(.45*l+.55*r+bloom)),.28);
    col=vec3(signal)+(low-lum(low))*1.119;
    col.r+=.168*(l.r-r.r);
    col.b+=.16*(r.b-l.b);
    col=col*vec3(.924,.935,.973)+vec3(.065,.083,.113);
    col+=vec3(.047,-.014,-.088)*sky;
    float line=gl_FragCoord.y*min(2.27,TAU*396./viewport.y);
    float band=hash(vec2(floor(gl_FragCoord.y*.62),frame));
    col*=.962+.045*sin(line)+.029*(band-.5);
    col+=grain*.068+(band-.5)*.016;
    col*=1.-.184*falloff;
  }else{
    // Blue hour reversal stock. Protect skin and lantern oranges while
    // shifting skylight and water toward violet and deep indigo.
    float orange=smoothstep(.0,.48,col.r-col.b);
    vec3 cold=col*vec3(.829,.899,1.096)+vec3(.036,.021,.117);
    cold=mix(cold,vec3(.987,.734,.746),.26*sky);
    cold+=vec3(.033,-.039,.086)*(1.-abs(2.*y-1.));
    col=mix(cold,col*vec3(1.062,.885,.93)+vec3(.022,.017,.064),orange);
    col+=vec3(.382,.178,.4)*bloom*(1.-reducedFX*.63);
    col+=vec3(.024,.034,.028)*shadow;
    col*=1.-.19*falloff;
    col+=grain*(.045-.017*sky);
  }
  return mix(c,clamp(col,0.,1.),film.y);
}
`;
