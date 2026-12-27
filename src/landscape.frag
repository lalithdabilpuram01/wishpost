precision highp float;
uniform sampler2D painting;
uniform float t;
uniform bool peaks;
uniform vec2 crop;
varying vec2 uv;

float hash(vec2 p) {
  vec3 q = fract(vec3(p.xyx)*vec3(.1031, .11369, .13787));
  q += dot(q, q.yzx+19.19);
  return fract((q.x+q.y)*q.z);
}
float noise(vec2 p) {
  vec2 cell=floor(p), f=fract(p);
  f=f*f*(3.-2.*f);
  return mix(mix(hash(cell),hash(cell+vec2(1.,0.)),f.x),
             mix(hash(cell+vec2(0.,1.)),hash(cell+vec2(1.)),f.x),f.y);
}
float ellipse(vec2 p,vec2 center,vec2 radius) {
  return 1.-smoothstep(.72,1.,length((p-center)/radius));
}

void main() {
  vec2 p=(uv-.5)*crop+.5;
  float x=p.x,y=p.y;
  vec3 base=texture2D(painting,p).rgb;
  float depth,water,canopy,sky;
  // Normalized shoreline contours in the two original paintings. Keep
  // the pavilions, trunks, bridge and rocks fixed as the lake moves.
  if (peaks) {
    float coast=.735+.064*smoothstep(.526,.62,x)+.093*(1.-smoothstep(.18,.26,x));
    depth=y-coast;
    water=smoothstep(0.,.018,depth)*smoothstep(.19,.26,x);
    water*=1.-smoothstep(.831,.87,y)*(1.-smoothstep(.33,.414,x));
    canopy=max(ellipse(p,vec2(.109,.04),vec2(.36,.208)),ellipse(p,vec2(.08,.44),vec2(.169,.254)));
    canopy=max(canopy,ellipse(p,vec2(.882,.01),vec2(.254,.237)));
    canopy=max(canopy,ellipse(p,vec2(.858,.386),vec2(.17,.12)));
    canopy=max(canopy,ellipse(p,vec2(.698,.335),vec2(.097,.132)));
    sky=ellipse(p,vec2(.544,.076),vec2(.252,.097))+
        ellipse(p,vec2(.435,.511),vec2(.202,.087));
  } else {
    float coast=.568+.099*(1.-smoothstep(.247,.307,x))+.097*smoothstep(.484,.637,x)+.155*smoothstep(.79,.898,x);
    depth=y-coast;
    water=smoothstep(.008,.027,depth);
    canopy=max(ellipse(p,vec2(.183,.039),vec2(.364,.302)),ellipse(p,vec2(.107,.267),vec2(.237,.177)));
    canopy=max(canopy,ellipse(p,vec2(.934,.008),vec2(.326,.204)));
    canopy=max(canopy,ellipse(p,vec2(.941,.411),vec2(.16,.161)));
    sky=ellipse(p,vec2(.654,.302),vec2(.245,.198));
  }
  vec2 offset=vec2(0.);
  float gust=sin(t*1.55-x*8.+y*5.)+.44*sin(t*2.6+x*13.);
  float leaves=smoothstep(-.025,.25,base.r-base.g);
  float wind=canopy*(.9+.1*leaves);
  offset.x+=wind*(.0055*gust+.0019*sin(y*77.+x*34.-t*4.));
  offset.y+=wind*(.0036*sin(x*21.+t*1.8)+.0019*sin(x*104.-t*3.));
  float cloud=sky;
  offset.x+=.008*cloud*sin(.43*t+y*9.);
  float foam=0.;
  if(water>0.) {
    float d=smoothstep(0.,.29,depth);
    vec2 q=vec2(x*22.,y*132.);
    float a=noise(q+vec2(-t*1.24,t*.86));
    float b=noise(q*vec2(1.75,2.4)+vec2(t*.92,t*1.3));
    float waves=sin(314.*y+16.*x+3.1*a+t*2.6)+.42*sin(495.*y-t*2.27+4.*b);
    offset+=water*(.36+.78*d)*vec2(.013*(a-.5)+.002*waves,.0039*waves+.007*(b-.5));
    foam=water*smoothstep(.78,.98,.56*a+.44*b+.09*waves)*(.22+.6*base.g);
    // Rings moving out from petals that touch the water
    for(int i=0;i<4;i++) {
      float n=float(i);
      float phase=fract(t*.265+n*.25);
      vec2 center=vec2(.37+.116*n,.82+.105*fract(n*.73+.15));
      vec2 delta=(p-center)*vec2(1.,2.85);
      float radial=length(delta)-.074*phase;
      float ring=sin(radial*600.)*exp(-abs(radial)*138.)*(1.-phase)*smoothstep(0.,.09,phase)*water;
      offset.y+=ring*.009;
      foam+=.36*max(0.,ring);
    }
  }
  vec3 color=texture2D(painting,clamp(p+offset,.001,.999)).rgb;
  float haze=noise(p*vec2(8.,26.)-vec2(.175*t,.014*t))*.7+noise(p*vec2(21.,58.)-vec2(.3*t,0.))*.3;
  color=mix(color,vec3(1.,.98,.945),sky*smoothstep(.32,.76,haze)*.38);
  color+=foam*vec3(1.,.97,.92)+.032*wind*gust;
  gl_FragColor=vec4(color,1.);
}
