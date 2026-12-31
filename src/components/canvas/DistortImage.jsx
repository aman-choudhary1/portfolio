import { useEffect, useRef } from "react";

/*
 * An image drawn through WebGL so it can melt under the cursor:
 * a liquid ripple around the pointer plus an RGB split that grows with hover
 * and with how fast the pointer moves. Falls back to a plain <img> without WebGL.
 */
const VERT = `attribute vec2 p; varying vec2 vUv;
void main(){ vUv = p * 0.5 + 0.5; gl_Position = vec4(p, 0.0, 1.0); }`;

const FRAG = `precision highp float;
varying vec2 vUv;
uniform sampler2D uTex;
uniform vec2 uRes, uImg, uMouse;
uniform float uHover, uTime, uSpeed, uShift;

vec2 cover(vec2 uv){
  float rs = uRes.x / uRes.y, ri = uImg.x / uImg.y;
  vec2 s = rs > ri ? vec2(1.0, ri / rs) : vec2(rs / ri, 1.0);
  return (uv - 0.5) * s + 0.5;
}
void main(){
  vec2 uv = vUv;
  uv.x += uShift;                                   // parallax glide inside the frame
  vec2 asp = vec2(uRes.x / uRes.y, 1.0);
  vec2 d = (uv - uMouse) * asp;
  float dist = length(d);
  float ring = sin(dist * 38.0 - uTime * 5.0) * exp(-dist * 7.0);
  vec2 dir = dist > 0.0 ? d / dist : vec2(0.0);
  vec2 disp = dir / asp * ring * 0.018 * uHover;
  float bulge = exp(-dist * dist * 18.0) * 0.05 * uHover;   // lens bulge under the cursor
  uv += disp - (uv - uMouse) * bulge;

  float split = (0.004 + uSpeed * 0.02) * uHover;
  vec2 c = cover(uv);
  float r = texture2D(uTex, cover(uv + vec2(split, 0.0))).r;
  float g = texture2D(uTex, c).g;
  float b = texture2D(uTex, cover(uv - vec2(split, 0.0))).b;
  vec3 col = vec3(r, g, b);

  // calm state is a cool, slightly desaturated grade; hover brings the colour back
  float l = dot(col, vec3(0.299, 0.587, 0.114));
  col = mix(vec3(l) * vec3(0.92, 0.95, 1.0), col, 0.35 + 0.65 * uHover);
  col *= 0.78 + 0.22 * uHover;
  col += exp(-dist * 9.0) * 0.06 * uHover;          // soft light where the cursor is
  gl_FragColor = vec4(col, 1.0);
}`;

const sh = (gl, t, s) => {
  const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o);
  if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) console.error(gl.getShaderInfoLog(o));
  return o;
};

const DistortImage = ({ src, alt = "", className = "", shiftRef }) => {
  const wrap = useRef(null);
  const canvas = useRef(null);
  const fallback = useRef(null);

  useEffect(() => {
    const cv = canvas.current;
    const gl = cv.getContext("webgl", { premultipliedAlpha: false, antialias: false });
    if (!gl) return;
    fallback.current.style.opacity = "0";

    const prog = gl.createProgram();
    gl.attachShader(prog, sh(gl, gl.VERTEX_SHADER, VERT));
    gl.attachShader(prog, sh(gl, gl.FRAGMENT_SHADER, FRAG));
    gl.linkProgram(prog);
    gl.useProgram(prog);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const loc = gl.getAttribLocation(prog, "p");
    gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
    const U = (n) => gl.getUniformLocation(prog, n);
    const u = { res: U("uRes"), img: U("uImg"), mouse: U("uMouse"), hover: U("uHover"), time: U("uTime"), speed: U("uSpeed"), shift: U("uShift") };

    const tex = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array([10, 10, 11, 255]));
    [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T].forEach((p) => gl.texParameteri(gl.TEXTURE_2D, p, gl.CLAMP_TO_EDGE));
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    let imgW = 1, imgH = 1;
    const img = new Image();
    img.onload = () => {
      imgW = img.naturalWidth; imgH = img.naturalHeight;
      gl.bindTexture(gl.TEXTURE_2D, tex);
      gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img);
    };
    /* fetch covers only when their section is getting close */
    const near = new IntersectionObserver(([en]) => {
      if (!en.isIntersecting) return;
      img.src = src;
      near.disconnect();
    }, { rootMargin: "1000px 0px" });
    near.observe(wrap.current.closest("section") || wrap.current);

    const size = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 1.75);
      cv.width = Math.max(1, cv.clientWidth * dpr);
      cv.height = Math.max(1, cv.clientHeight * dpr);
      gl.viewport(0, 0, cv.width, cv.height);
    };
    const ro = new ResizeObserver(size);
    ro.observe(cv);

    const st = { mx: 0.5, my: 0.5, tx: 0.5, ty: 0.5, hover: 0, target: 0, speed: 0 };
    const el = wrap.current;
    const onMove = (e) => {
      const r = el.getBoundingClientRect();
      const nx = (e.clientX - r.left) / r.width, ny = 1 - (e.clientY - r.top) / r.height;
      st.speed = Math.min(1, st.speed + Math.hypot(nx - st.tx, ny - st.ty) * 4);
      st.tx = nx; st.ty = ny;
    };
    const enter = () => { st.target = 1; };
    const leave = () => { st.target = 0; };
    el.addEventListener("pointermove", onMove);
    el.addEventListener("pointerenter", enter);
    el.addEventListener("pointerleave", leave);

    let raf, visible = true;
    const io = new IntersectionObserver(([en]) => { visible = en.isIntersecting; });
    io.observe(cv);
    const t0 = performance.now();
    const loop = () => {
      raf = requestAnimationFrame(loop);
      if (!visible) return;
      st.mx += (st.tx - st.mx) * 0.12;
      st.my += (st.ty - st.my) * 0.12;
      st.hover += (st.target - st.hover) * 0.07;
      st.speed *= 0.92;
      gl.uniform2f(u.res, cv.width, cv.height);
      gl.uniform2f(u.img, imgW, imgH);
      gl.uniform2f(u.mouse, st.mx, st.my);
      gl.uniform1f(u.hover, st.hover);
      gl.uniform1f(u.speed, st.speed);
      gl.uniform1f(u.time, (performance.now() - t0) / 1000);
      gl.uniform1f(u.shift, shiftRef?.current ?? 0);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    };
    loop();
    return () => {
      cancelAnimationFrame(raf); io.disconnect(); near.disconnect(); ro.disconnect();
      el.removeEventListener("pointermove", onMove);
      el.removeEventListener("pointerenter", enter);
      el.removeEventListener("pointerleave", leave);

    };
  }, [src, shiftRef]);

  return (
    <div ref={wrap} className={`${className.split(" ").includes("absolute") ? "" : "relative"} overflow-hidden ${className}`}>
      <img ref={fallback} loading="lazy" src={src} alt={alt} className="absolute inset-0 w-full h-full object-cover transition-opacity" />
      <canvas ref={canvas} className="absolute inset-0 w-full h-full" aria-label={alt} role="img" />
    </div>
  );
};

export default DistortImage;
