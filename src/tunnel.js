/* a real snowy avenue, rolled into a tunnel */
import { view, img } from './lib.js'
const VS = 'attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}'
const FS = `precision highp float;uniform sampler2D tex;uniform vec2 res;uniform vec2 c;uniform float t,sw,red,op;
void main(){
  vec2 p=(gl_FragCoord.xy-c*res)/min(res.x,res.y);float r=length(p);float a=atan(p.y,p.x);float l=0.;
  for(int i=0;i<12;i++){float f=float(i)/11.-.5;float rr=r*(1.+f*.42);float aa=a+sw*.8/(rr+.2)+f*(.1+.42*sw)*smoothstep(0.,.35,r);
    l+=texture2D(tex,vec2(aa/6.2831853*4.,.42/(rr+.07)+t)).r;}
  l/=12.;float glow=smoothstep(.62,.03,r);float edge=smoothstep(.35,1.05,r);
  float v=clamp(l*1.08-.16-edge*.36+glow*.62,0.,1.);
  vec3 col=mix(vec3(.035,.10,.135),vec3(.40,.57,.64),smoothstep(0.,.55,v));col=mix(col,vec3(.96,1.,1.),smoothstep(.45,.98,v));
  float k=smoothstep(red*1.5+.02,red*1.5-.35,r)*step(.001,red);col=mix(col,vec3(.86,.07,.09)*(.82+.25*v),k);
  gl_FragColor=vec4(col,1.);}`
export function tunnel (parent, before) {
  const c = document.createElement('canvas'); c.className = 'layer'; c.setAttribute('aria-hidden', 'true'); parent.insertBefore(c, before)
  const gl = c.getContext('webgl', { antialias: false, alpha: false, powerPreference: 'high-performance' }); const pic = img('avenue.webp')
  if (!gl) { c.remove(); return { draw () {}, fallback: true } }
  const sh = (ty, s) => { const o = gl.createShader(ty); gl.shaderSource(o, s); gl.compileShader(o); return o }
  const pr = gl.createProgram(); gl.attachShader(pr, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(pr)
  if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) { c.remove(); return { draw () {}, fallback: true } }
  gl.useProgram(pr); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW)
  const loc = gl.getAttribLocation(pr, 'p'); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0)
  const U = n => gl.getUniformLocation(pr, n); const u = { res: U('res'), c: U('c'), t: U('t'), sw: U('sw'), red: U('red') }
  gl.bindTexture(gl.TEXTURE_2D, gl.createTexture()); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, 1, 1, 0, gl.RGB, gl.UNSIGNED_BYTE, new Uint8Array([200, 210, 215]))
  pic.load().then(i => { if (!i.ok) return; gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, i); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.MIRRORED_REPEAT); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.MIRRORED_REPEAT) })
  return {
    size () { const k = Math.min(1, 1100 / Math.max(view.w, view.h)); c.width = Math.round(view.w * k); c.height = Math.round(view.h * k); gl.viewport(0, 0, c.width, c.height) },
    draw (o) { c.style.visibility = ''; gl.uniform2f(u.res, c.width, c.height); gl.uniform2f(u.c, o.x, 1 - o.y); gl.uniform1f(u.t, o.t); gl.uniform1f(u.sw, o.swirl); gl.uniform1f(u.red, o.red); gl.drawArrays(gl.TRIANGLES, 0, 3) },
    hide () { c.style.visibility = 'hidden' }
  }
}
