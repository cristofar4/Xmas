/* A photograph of a plain white mug, with a picture wrapped round it. Turn it and the handle goes round the back. */
import { img } from './lib.js'
const VS = 'attribute vec2 p;varying vec2 v;void main(){v=vec2(p.x*.5+.5,.5-p.y*.5);gl_Position=vec4(p,0.,1.);}'
const FS = `precision highp float;varying vec2 v;uniform sampler2D pic,art;uniform float turn;
const float CX=244.;const vec2 S=vec2(637.,452.);
float R(float y){float t=y/S.y;return (((-472.95*t+730.84)*t-534.78)*t+236.77)*t+196.01;}
void main(){
  float y=v.y*S.y;float x=(v.x-.5)*800.;float r=R(clamp(y,30.,400.));vec4 c=vec4(0.);
  float side=cos(turn);float sx=x/(abs(side)<.04?.04:side);
  if(sx>r*.96&&sx<S.x-CX-1.){vec4 h=texture2D(pic,vec2((CX+sx)/S.x,v.y));h.rgb*=mix(.8,1.,abs(side));c=vec4(h.rgb*h.a,h.a)*smoothstep(r*.96,r*.96+2.,sx);}
  if(abs(x)<=r+3.){
    vec4 b=texture2D(pic,vec2((CX+x)/S.x,v.y));float a=b.a*smoothstep(r+1.4,r-.6,abs(x));
    float q=asin(clamp(x/r,-.9999,.9999));float yy=(y-34.+7.*(1.-cos(q)))/352.;
    if(yy>0.&&yy<1.){vec2 uv=vec2(.25+(q-turn)/6.2831853,yy);vec4 t=texture2D(art,uv);float e=smoothstep(0.,.006,yy)*smoothstep(1.,.994,yy);b.rgb*=mix(vec3(1.),t.rgb,e*.97);}
    b.rgb*=.93+.07*cos(q*1.1);
    c=vec4(b.rgb*a,a)+c*(1.-a);
  }
  gl_FragColor=c;}`
export function makeMug (c) {
  const gl = c.getContext('webgl', { alpha: true, premultipliedAlpha: true, antialias: false }); if (!gl) return null
  const sh = (ty, s) => { const o = gl.createShader(ty); gl.shaderSource(o, s); gl.compileShader(o); return o }
  const pr = gl.createProgram(); gl.attachShader(pr, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(pr); if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) { console.warn(gl.getProgramInfoLog(pr)); return null }
  gl.useProgram(pr); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); const loc = gl.getAttribLocation(pr, 'p'); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0)
  const turn = gl.getUniformLocation(pr, 'turn'); gl.uniform1i(gl.getUniformLocation(pr, 'pic'), 0); gl.uniform1i(gl.getUniformLocation(pr, 'art'), 1); let ready = 0
  const tex = (n, src) => { gl.activeTexture(gl.TEXTURE0 + n); gl.bindTexture(gl.TEXTURE_2D, gl.createTexture()); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, src); const pot = !(src.width & (src.width - 1)) && !(src.height & (src.height - 1)) && n; if (pot) gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, pot ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, pot ? gl.REPEAT : gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE); ready |= 1 << n }
  const pic = img('mug.webp'); pic.load().then(i => i.ok && tex(0, i))
  return { art: cv => tex(1, cv), size (w, h) { if (c.width !== w || c.height !== h) { c.width = w; c.height = h; gl.viewport(0, 0, w, h) } }, draw (a) { if (ready !== 3) return; gl.uniform1f(turn, a); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); gl.drawArrays(gl.TRIANGLES, 0, 3) } }
}
