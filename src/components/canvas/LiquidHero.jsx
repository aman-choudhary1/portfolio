import { useEffect, useRef } from "react";
import { createLiquidSim } from "./liquidSim";
import { createLiquidFloor } from "./liquidFloor";

/*
 * Liquid-chrome hero (raw WebGL, no deps).
 *  - liquidSim: CPU heightfield. The pointer pushes fluid down and aside; it flows back when you leave.
 *  - liquidFloor: what lies under the fluid (a terminal of code; a skull under the face while it speaks).
 *  - this shader: chrome fluid where it is thick, the floor where it has been parted,
 *    a bright meniscus at the edge, and a face relief that only shows where fluid drapes over it.
 */

const VERT = `
attribute vec2 p;
void main(){ gl_Position = vec4(p, 0.0, 1.0); }
`;

const FRAG = `
precision highp float;
uniform vec2  uRes;
uniform float uTime;
uniform sampler2D uSim;    // r = thickness/2, g = agitation
uniform sampler2D uFloor;
uniform vec2  uSimTexel;
uniform float uSimScale;  // 2.0 for byte textures (stored /2), 1.0 for float
uniform float uRise;       // face presence 0..1
uniform float uAmp;        // voice 0..1
uniform float uBlink;
uniform vec2  uFace;       // face centre, uv
uniform float uFaceR;      // face radius, screen-height units

float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float noise(vec2 p){
  vec2 i = floor(p), f = fract(p);
  vec2 u = f*f*(3.0-2.0*f);
  return mix(mix(hash(i), hash(i+vec2(1,0)), u.x), mix(hash(i+vec2(0,1)), hash(i+vec2(1,1)), u.x), u.y);
}
float fbm(vec2 p){
  float v = 0.0, a = 0.5;
  for (int i = 0; i < 3; i++){ v += a*noise(p); p = p*2.03 + 1.7; a *= 0.5; }
  return v;
}
float g(vec2 p, vec2 c, vec2 r){ vec2 d = (p-c)/r; return exp(-dot(d,d)); }

// a soft relief, as if a head were pressing up under a sheet of the fluid
float face(vec2 q){
  float h = 0.0;
  h += 0.95 * g(q, vec2(0.0, 0.02), vec2(0.62, 0.84));
  h += 0.07 * g(q, vec2(-0.2, 0.32), vec2(0.16, 0.06)) + 0.07 * g(q, vec2(0.2, 0.32), vec2(0.16, 0.06));
  float lid = mix(0.28, 0.0, uBlink);
  h -= lid * g(q, vec2(-0.22, 0.20), vec2(0.10, 0.075));
  h -= lid * g(q, vec2( 0.22, 0.20), vec2(0.10, 0.075));
  h += 0.12 * (1.0-uBlink) * g(q, vec2(-0.22, 0.19), vec2(0.06, 0.045));
  h += 0.12 * (1.0-uBlink) * g(q, vec2( 0.22, 0.19), vec2(0.06, 0.045));
  h += 0.30 * g(q, vec2(0.0, 0.08), vec2(0.06, 0.20));
  h += 0.28 * g(q, vec2(0.0,-0.08), vec2(0.10, 0.08));
  h -= 0.08 * g(q, vec2(-0.05,-0.12), vec2(0.03, 0.02));
  h -= 0.08 * g(q, vec2( 0.05,-0.12), vec2(0.03, 0.02));
  h += 0.10 * g(q, vec2(-0.34, 0.02), vec2(0.13, 0.12));
  h += 0.10 * g(q, vec2( 0.34, 0.02), vec2(0.13, 0.12));
  float open = clamp(uAmp, 0.0, 1.0);
  float jaw = open * 0.07;
  h += 0.14 * g(q, vec2(0.0,-0.27), vec2(0.17, 0.035));
  h += 0.14 * g(q, vec2(0.0,-0.35 - jaw), vec2(0.15, 0.04));
  h -= (0.08 + 0.55*open) * g(q, vec2(0.0,-0.31 - jaw*0.5), vec2(0.12 + 0.02*open, 0.015 + 0.05*open));
  h += 0.16 * g(q, vec2(0.0,-0.52 - jaw), vec2(0.18, 0.10));
  h *= smoothstep(1.15, 0.55, length(q * vec2(1.25, 0.95)));
  return h;
}

// smooth thickness from the coarse sim grid (5-tap blur over bilinear taps)
float thick(vec2 uv){
  vec2 t = uSimTexel * 1.5;
  float c = texture2D(uSim, uv).r * 0.4;
  c += texture2D(uSim, uv + vec2(t.x, 0.0)).r * 0.15;
  c += texture2D(uSim, uv - vec2(t.x, 0.0)).r * 0.15;
  c += texture2D(uSim, uv + vec2(0.0, t.y)).r * 0.15;
  c += texture2D(uSim, uv - vec2(0.0, t.y)).r * 0.15;
  return c * uSimScale;
}

float aspect(){ return uRes.x / uRes.y; }

// world height of the surface at uv (.x) and fluid thickness (.y)
vec2 surface(vec2 uv){
  float th = thick(uv);
  vec2 p = (uv - 0.5) * vec2(aspect(), 1.0) * 2.0;
  float t = uTime * 0.12;
  vec2 w = vec2(fbm(p*0.6 + vec2(t, -t)), fbm(p*0.6 + vec2(-t*0.7, t*1.3) + 5.2));
  float folds = fbm(p*0.5 + 1.2*w) * 0.14;
  float wave = sin(p.x*1.7 + uTime*0.35) * 0.18 + sin(p.x*3.1 - uTime*0.5)*0.06;
  float band = exp(-pow((p.y + 0.35 - wave) / 0.11, 2.0)) * 0.5;

  float cover = smoothstep(0.08, 0.6, th);
  float h = th * 0.32 + (folds + band) * cover;

  // the face only shows where there is fluid to drape over it
  if (uRise > 0.001){
    vec2 q = (uv - uFace) * vec2(aspect(), 1.0) / uFaceR;
    h += face(q) * uRise * 1.15 * cover;
  }
  return vec2(h, th);
}

vec3 env(vec3 r){
  float y = r.y;
  vec3 c = vec3(0.0);
  c += vec3(1.0) * smoothstep(0.55, 0.95, y) * 0.9;
  c += vec3(0.85,0.9,1.0) * exp(-pow((y-0.15)/0.05, 2.0)) * 0.55;
  c += vec3(0.6,0.75,1.0) * smoothstep(0.6, 1.0, r.x) * 0.35;
  c += vec3(0.04);
  return c;
}

void main(){
  vec2 uv = gl_FragCoord.xy / uRes;
  vec2 e = vec2(2.5) / uRes;
  vec2 s  = surface(uv);
  float hx = surface(uv + vec2(e.x, 0.0)).x;
  float hy = surface(uv + vec2(0.0, e.y)).x;
  float h = s.x, th = s.y;
  vec3 n = normalize(vec3(0.45 * (h - hx) / (e.x*aspect()*2.0), 0.45 * (h - hy) / (e.y*2.0), 1.6));

  vec3 v = vec3(0.0, 0.0, 1.0);
  vec3 r = reflect(-v, n);
  float slope = length(n.xy);

  // a dark studio: the pool is a soft, matte black body lit by one dim, wide key light
  vec3 L = normalize(vec3(-0.35, 0.55, 0.75));
  vec3 col = vec3(0.010) + vec3(0.05) * pow(max(dot(n, L), 0.0), 2.0);
  // raised fluid (the band, the rim of a parting, the face) glows softly grey
  col += vec3(0.55, 0.57, 0.6) * smoothstep(0.42, 1.3, h) * 0.26;
  // chrome contour: only the steep folds catch the studio, as thin bright lines
  float edge = smoothstep(0.3, 0.8, slope);
  col += env(r) * edge * 0.45;
  // thin-film iridescence on the steepest edges (light split like a prism)
  vec3 film = 0.5 + 0.5 * cos(6.2832 * (vec3(0.0, 0.33, 0.67) + slope * 2.6 + h * 1.7));
  col += film * smoothstep(0.55, 0.95, slope) * 0.07;

  // floor seen through the parted fluid, bent slightly by the slope at the edge
  vec3 floorCol = texture2D(uFloor, uv + n.xy * 0.015).rgb;
  float cover = smoothstep(0.18, 0.55, th);
  // meniscus: a thin bright lip where fluid meets bare glass
  float lip = smoothstep(0.1, 0.26, th) * (1.0 - smoothstep(0.26, 0.6, th));
  vec3 fluid = col + vec3(0.85, 0.9, 1.0) * lip * 0.5;
  col = mix(floorCol * 0.9, fluid, cover);
  col += vec3(0.8,0.85,1.0) * lip * 0.2 * (1.0 - cover);

  // soft out-of-focus light blobs drifting over the pool, brighter while the face is awake
  vec2 ap = uv * vec2(aspect(), 1.0);
  float bok = 0.0;
  for (int i = 0; i < 6; i++){
    float fi = float(i);
    vec2 c = vec2(0.5 + 0.45*sin(uTime*0.05*(1.0+fi*0.3) + fi*2.1), 0.55 + 0.35*cos(uTime*0.04*(1.0+fi*0.2) + fi*1.3));
    c.x = mix(c.x * aspect(), uFace.x * aspect() + (c.x - 0.5) * uFaceR * 3.2, uRise);
    c.y = mix(c.y, uFace.y + (c.y - 0.55) * uFaceR * 3.0, uRise);
    float rr = 0.05 + 0.03 * fract(fi * 0.37);
    bok += exp(-dot(ap - c, ap - c) / (rr * rr));
  }
  col += vec3(0.62, 0.64, 0.7) * bok * (0.05 + 0.2 * uRise) * cover;

  // star dust on the fluid
  vec2 sp = gl_FragCoord.xy / 1.2 + vec2(uTime*2.0, 0.0);
  float star = step(0.9985, hash(floor(sp)));
  col += star * (0.12 + 0.12*sin(uTime*3.0 + hash(floor(sp))*20.0)) * cover;

  col *= smoothstep(1.6, 0.3, length((uv-0.5)*vec2(1.3,1.0)));
  col += (hash(uv*uRes + uTime) - 0.5) * 0.03;
  gl_FragColor = vec4(col, 1.0);
}
`;

const compile = (gl, type, src) => {
  const s = gl.createShader(type);
  gl.shaderSource(s, src);
  gl.compileShader(s);
  if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) console.error(gl.getShaderInfoLog(s));
  return s;
};

const makeTex = (gl) => {
  const t = gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D, t);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  return t;
};

/* standInRef: when true, something else is doing the talking, so the liquid keeps its own face down */
const LiquidHero = ({ riseRef, ampRef, standInRef, className = "" }) => {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const gl = canvas.getContext("webgl", { antialias: false, premultipliedAlpha: false });
    if (!gl) return;

    const prog = gl.createProgram();
    gl.attachShader(prog, compile(gl, gl.VERTEX_SHADER, VERT));
    gl.attachShader(prog, compile(gl, gl.FRAGMENT_SHADER, FRAG));
    gl.linkProgram(prog);
    gl.useProgram(prog);

    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const loc = gl.getAttribLocation(prog, "p");
    gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);

    const U = (n) => gl.getUniformLocation(prog, n);
    const u = {
      res: U("uRes"), time: U("uTime"), sim: U("uSim"), floor: U("uFloor"), texel: U("uSimTexel"), simScale: U("uSimScale"),
      rise: U("uRise"), amp: U("uAmp"), blink: U("uBlink"), face: U("uFace"), faceR: U("uFaceR"),
    };

    const sim = createLiquidSim(192);
    const floor = createLiquidFloor();
    if (import.meta.env.DEV) window.__liquid = { sim, floor, get useFloat() { return useFloat; } };
    /* float textures give the liquid smooth slopes; fall back to bytes where unsupported */
    const useFloat = !!(gl.getExtension("OES_texture_float") && gl.getExtension("OES_texture_float_linear"));
    const simTex = makeTex(gl);
    const floorTex = makeTex(gl);
    gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1);
    gl.uniform1i(u.sim, 0);
    gl.uniform1i(u.floor, 1);

    let aspect = 16 / 9;
    const resize = () => {
      const scale = Math.min(window.devicePixelRatio || 1, 1.5) * 0.6;
      canvas.width = Math.max(1, Math.floor(canvas.clientWidth * scale));
      canvas.height = Math.max(1, Math.floor(canvas.clientHeight * scale));
      gl.viewport(0, 0, canvas.width, canvas.height);
      aspect = canvas.width / canvas.height;
      sim.resize(aspect);
      floor.resize(aspect);
    };
    resize();
    window.addEventListener("resize", resize);

    /* pointer in uv, y up. Only pushes while it is over the pool. */
    const ptr = { x: 0.5, y: 0.5, px: 0.5, py: 0.5, inside: false, speed: 0 };
    const onMove = (e) => {
      const r = canvas.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width, y = 1 - (e.clientY - r.top) / r.height;
      ptr.inside = x >= 0 && x <= 1 && y >= 0 && y <= 1;
      ptr.x = x; ptr.y = y;
    };
    const onLeave = () => { ptr.inside = false; };
    window.addEventListener("pointermove", onMove);
    document.addEventListener("pointerleave", onLeave);
    window.addEventListener("blur", onLeave);

    const st = { rise: 0, amp: 0, blink: 0, nextBlink: 2, skull: 0, lastFloor: -1 };
    let raf, visible = true, last = performance.now();
    const io = new IntersectionObserver(([en]) => { visible = en.isIntersecting; });
    io.observe(canvas);

    const start = performance.now();
    const loop = () => {
      raf = requestAnimationFrame(loop);
      const now = performance.now();
      const dt = Math.min((now - last) / 1000, 1 / 15);
      last = now;
      if (!visible) return;
      const t = (now - start) / 1000;

      /* pointer speed in screen-heights per second */
      const dx = (ptr.x - ptr.px) * aspect, dy = ptr.y - ptr.py;
      ptr.speed += (Math.hypot(dx, dy) / Math.max(dt, 1e-3) - ptr.speed) * 0.3;
      ptr.px = ptr.x; ptr.py = ptr.y;

      const wide = aspect > 1.1;
      const faceX = wide ? 0.71 : 0.5, faceY = wide ? 0.56 : 0.62, faceR = wide ? 0.33 : 0.26;

      /* over the speaking face, the finger parts a much wider opening down to the skull */
      let boost = 1;
      if (st.rise > 0.4) {
        const d = Math.hypot((ptr.x - faceX) * aspect, ptr.y - faceY) / faceR;
        boost = 1 + 0.9 * st.rise * Math.max(0, 1 - d);
      }
      /* fixed 60Hz physics, so the liquid feels the same on every screen and frame rate */
      st.acc = Math.min((st.acc || 0) + dt, 4 / 60);
      while (st.acc >= 1 / 60) {
        if (ptr.inside) sim.push(ptr.x, ptr.y, ptr.speed, aspect, 1 / 60, boost);
        sim.step(1 / 60);
        st.acc -= 1 / 60;
      }

      /* dev-only: window.__liquidForce = true holds the face up (for testing without audio) */
      const forced = import.meta.env.DEV && window.__liquidForce;
      const riseT = forced ? 1 : standInRef?.current ? 0 : riseRef?.current ?? 0;
      const ampT = forced ? 0.5 + 0.5 * Math.sin(t * 9) : ampRef?.current ?? 0;
      st.rise += (riseT - st.rise) * 0.03;
      st.amp += (ampT - st.amp) * 0.35;
      st.skull += (riseT - st.skull) * 0.05;
      if (t > st.nextBlink) {
        const k = (t - st.nextBlink) / 0.18;
        st.blink = k < 1 ? Math.sin(k * Math.PI) : 0;
        if (k >= 1) st.nextBlink = t + 2 + Math.random() * 3;
      }


      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, simTex);
      if (useFloat) gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, sim.width, sim.height, 0, gl.RGBA, gl.FLOAT, sim.packFloat());
      else gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, sim.width, sim.height, 0, gl.RGBA, gl.UNSIGNED_BYTE, sim.pack());

      /* the floor only needs ~15fps */
      if (t - st.lastFloor > 1 / 15) {
        st.lastFloor = t;
        const fc = floor.paint(t, { x: faceX, y: faceY + faceR * 0.08, r: faceR, skull: st.skull, jaw: st.amp });
        gl.activeTexture(gl.TEXTURE1);
        gl.bindTexture(gl.TEXTURE_2D, floorTex);
        gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, fc);
        gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
      }

      gl.uniform2f(u.res, canvas.width, canvas.height);
      gl.uniform1f(u.time, t);
      gl.uniform2f(u.texel, 1 / sim.width, 1 / sim.height);
      gl.uniform1f(u.simScale, useFloat ? 1 : 2);
      gl.uniform1f(u.rise, st.rise);
      gl.uniform1f(u.amp, st.amp);
      gl.uniform1f(u.blink, st.blink);
      gl.uniform2f(u.face, faceX, faceY);
      gl.uniform1f(u.faceR, faceR);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    };
    loop();

    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
      window.removeEventListener("resize", resize);
      window.removeEventListener("pointermove", onMove);
      document.removeEventListener("pointerleave", onLeave);
      window.removeEventListener("blur", onLeave);
    };
  }, [riseRef, ampRef, standInRef]);

  return <canvas ref={canvasRef} className={`block w-full h-full ${className}`} />;
};

export default LiquidHero;
