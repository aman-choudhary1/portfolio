import { useEffect, useRef } from "react";
import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { MeshoptDecoder } from "three/examples/jsm/libs/meshopt_decoder.module.js";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";

/*
 * The skeleton that speaks the intro. It materialises out of the liquid from the chest up,
 * its jaw follows the voice, and its head follows the pointer.
 *   riseRef  0 | 1   asleep / awake
 *   ampRef   0..1    loudness of the voice
 *   readyRef boolean set once the model can be drawn, so the liquid face can step aside
 */
const MODEL_URL = "/skeleton/skeleton.glb";
const JAW_OPEN = 0.3; // radians at full volume
const FLOOR_Y = 1.1, TOP_Y = 1.73; // model heights (metres) the reveal sweeps between

const glowTexture = () => {
  const c = document.createElement("canvas");
  c.width = c.height = 64;
  const g = c.getContext("2d");
  const grad = g.createRadialGradient(32, 32, 0, 32, 32, 32);
  grad.addColorStop(0, "rgba(255,255,255,1)");
  grad.addColorStop(0.25, "rgba(190,220,255,0.55)");
  grad.addColorStop(1, "rgba(120,170,255,0)");
  g.fillStyle = grad;
  g.fillRect(0, 0, 64, 64);
  return new THREE.CanvasTexture(c);
};

/* polished ivory that dissolves in along a noisy, glowing edge */
const boneMaterial = (reveal) => {
  const m = new THREE.MeshPhysicalMaterial({
    color: "#ddd8cd", vertexColors: true, roughness: 0.46, metalness: 0,
    clearcoat: 0.35, clearcoatRoughness: 0.35, envMapIntensity: 0.14,
  });
  m.onBeforeCompile = (s) => {
    s.uniforms.uReveal = reveal;
    s.vertexShader = s.vertexShader
      .replace("#include <common>", "#include <common>\nvarying vec3 vWp;")
      .replace("#include <project_vertex>", "#include <project_vertex>\nvWp = (modelMatrix * vec4(transformed, 1.0)).xyz;");
    s.fragmentShader = s.fragmentShader
      .replace("#include <common>", `#include <common>
        varying vec3 vWp;
        uniform float uReveal;
        float h3(vec3 p){ return fract(sin(dot(p, vec3(127.1, 311.7, 74.7))) * 43758.5453); }
        float n3(vec3 p){
          vec3 i = floor(p), f = fract(p); f = f*f*(3.0-2.0*f);
          return mix(mix(mix(h3(i), h3(i+vec3(1,0,0)), f.x), mix(h3(i+vec3(0,1,0)), h3(i+vec3(1,1,0)), f.x), f.y),
                     mix(mix(h3(i+vec3(0,0,1)), h3(i+vec3(1,0,1)), f.x), mix(h3(i+vec3(0,1,1)), h3(i+vec3(1,1,1)), f.x), f.y), f.z);
        }`)
      .replace("#include <clipping_planes_fragment>", `#include <clipping_planes_fragment>
        float front = uReveal - vWp.y + (n3(vWp * 45.0) - 0.5) * 0.12;
        if (front < 0.0) discard;`)
      .replace("#include <dithering_fragment>", `#include <dithering_fragment>
        gl_FragColor.rgb += vec3(0.65, 0.82, 1.0) * (1.0 - smoothstep(0.0, 0.012, front)) * 1.4;`);
  };
  return m;
};

const SkeletonIntro = ({ riseRef, ampRef, readyRef }) => {
  const hostRef = useRef(null);

  useEffect(() => {
    const host = hostRef.current;
    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true, powerPreference: "high-performance" });
    } catch {
      return undefined; // no WebGL: the page keeps working without it
    }
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75));
    renderer.domElement.style.cssText = "display:block;width:100%;height:100%";
    host.appendChild(renderer.domElement);

    const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const scene = new THREE.Scene();
    const pmrem = new THREE.PMREMGenerator(renderer);
    const room = new RoomEnvironment();
    const env = pmrem.fromScene(room, 0.04);
    scene.environment = env.texture;

    /* dark studio: one soft key from the side, two cold rims. Shadows keep the sockets and ribcage dark. */
    const light = (color, power, x, y, z) => {
      const l = new THREE.DirectionalLight(color, power);
      l.position.set(x, y, z);
      l.target.position.set(0, 1.5, 0);
      l.castShadow = true;
      l.shadow.mapSize.set(1024, 1024);
      l.shadow.bias = -0.0004;
      l.shadow.normalBias = 0.002;
      l.shadow.radius = 3;
      const c = l.shadow.camera;
      c.left = c.bottom = -0.42;
      c.right = c.top = 0.42;
      c.near = 0.5;
      c.far = 5;
      scene.add(l, l.target);
    };
    light("#fff1de", 1.15, -1.7, 2.5, 1.5);
    light("#8fbcff", 2.6, 1.7, 2.0, -1.0);
    light("#dfeaff", 1.0, -1.7, 1.8, -1.3);

    const camera = new THREE.PerspectiveCamera(24, 1, 0.1, 10);
    const body = new THREE.Group();
    scene.add(body);

    const reveal = { value: FLOOR_Y - 0.1 };
    const bone = boneMaterial(reveal);
    const glowTex = glowTexture();
    const eyes = [];
    const neck = [];
    let skull, jaw, torso, disposed = false;

    new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).load(MODEL_URL, (gltf) => {
      if (disposed) return;
      const parts = {};
      gltf.scene.updateMatrixWorld(true);
      [...gltf.scene.children].forEach((node) => {
        const pivot = new THREE.Group();
        pivot.position.fromArray(node.userData.pivot);
        pivot.updateMatrixWorld(true);
        pivot.attach(node);
        node.traverse((o) => { if (o.isMesh) { o.material = bone; o.castShadow = o.receiveShadow = true; } });
        parts[node.name] = pivot;
      });
      ({ skull, jaw, torso } = parts);

      /* chain them so each part carries what sits on it: torso > C7 … C1 > skull > jaw, eyes */
      body.add(torso);
      let parent = torso;
      for (let i = 7; i >= 1; i--) {
        body.add(parts[`neck_${i}`]);
        neck.push(parts[`neck_${i}`]);
        body.updateMatrixWorld(true);
        parent.attach(parts[`neck_${i}`]);
        parent = parts[`neck_${i}`];
      }
      body.add(skull, jaw);
      body.updateMatrixWorld(true);
      parent.attach(skull);
      skull.attach(jaw);
      ["eye_left", "eye_right"].forEach((k) => {
        const s = new THREE.Sprite(new THREE.SpriteMaterial({
          map: glowTex, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, opacity: 0,
        }));
        s.position.copy(parts[k].position);
        s.position.z -= 0.012; // deep in the socket
        body.add(s);
        body.updateMatrixWorld(true);
        skull.attach(s);
        eyes.push(s);
      });
      renderer.compile(scene, camera);
      readyRef.current = true;
    }, undefined, () => { /* model missing: the liquid face stays in charge */ });

    const resize = () => {
      const w = host.clientWidth || 1, h = host.clientHeight || 1;
      renderer.setSize(w, h, false);
      const wide = w / h > 1.1;
      camera.aspect = w / h;
      /* sit to the right on wide screens, centred and higher up on phones */
      camera.position.set(0, 1.5, wide ? 1.75 : 2.25);
      camera.lookAt(0, wide ? 1.46 : 1.4, 0);
      camera.setViewOffset(w, h, wide ? -w * 0.225 : 0, 0, w, h);
    };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(host);

    const ptr = { x: 0, y: 0 };
    const onMove = (e) => {
      ptr.x = (e.clientX / window.innerWidth) * 2 - 1;
      ptr.y = (e.clientY / window.innerHeight) * 2 - 1;
    };
    window.addEventListener("pointermove", onMove, { passive: true });

    let visible = true;
    const io = new IntersectionObserver(([en]) => { visible = en.isIntersecting; });
    io.observe(host);

    const st = { rise: 0, jaw: 0, slow: 0, yaw: 0, pitch: 0, cleared: true };
    let raf, last = performance.now();
    const loop = (now) => {
      raf = requestAnimationFrame(loop);
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;
      if (!skull || !visible) return;

      const target = riseRef.current ? 1 : 0;
      if (calm) st.rise = target;
      else st.rise += Math.sign(target - st.rise) * Math.min(Math.abs(target - st.rise), dt / (target ? 1.5 : 0.9));
      if (st.rise <= 0) {
        if (!st.cleared) { renderer.clear(); st.cleared = true; }
        return;
      }
      st.cleared = false;

      const t = now / 1000;
      const ease = (rate) => 1 - Math.exp(-dt * rate);
      const amp = ampRef.current || 0;
      /* the jaw snaps open and closes a little slower, like speech */
      const open = Math.max(0, amp - 0.08) / 0.92;
      st.jaw += (open - st.jaw) * ease(open > st.jaw ? 32 : 18);
      st.slow += (amp - st.slow) * ease(4);

      const idle = calm ? 0 : 1;
      const yaw = (calm ? 0 : ptr.x - 0.3) * 0.5 + idle * Math.sin(t * 0.7) * 0.05;
      const pitch = (calm ? 0 : ptr.y) * 0.16 + idle * (Math.sin(t * 1.9) * 0.02 - st.slow * 0.07);
      st.yaw += (THREE.MathUtils.clamp(yaw, -0.6, 0.45) - st.yaw) * ease(4);
      st.pitch += (pitch - st.pitch) * ease(5);

      /* the turn is shared down the neck, so it bends instead of swivelling */
      neck.forEach((n) => n.rotation.set(st.pitch * 0.06, st.yaw * 0.08, 0));
      skull.rotation.set(st.pitch * 0.58, st.yaw * 0.44, idle * Math.sin(t * 1.1) * 0.025 * (0.4 + st.slow));
      jaw.rotation.x = st.jaw * JAW_OPEN;
      torso.rotation.y = st.yaw * 0.15;
      body.position.y = idle * Math.sin(t * 1.3) * 0.004;

      const k = st.rise * st.rise * (3 - 2 * st.rise);
      reveal.value = THREE.MathUtils.lerp(FLOOR_Y - 0.1, TOP_Y + 0.12, k);
      const awake = THREE.MathUtils.smoothstep(st.rise, 0.85, 1);
      eyes.forEach((s) => {
        s.material.opacity = awake * (0.45 + st.slow * 0.55);
        s.scale.setScalar(0.022 + st.slow * 0.016);
      });
      renderer.render(scene, camera);
    };
    raf = requestAnimationFrame(loop);

    return () => {
      disposed = true;
      readyRef.current = false;
      cancelAnimationFrame(raf);
      io.disconnect();
      ro.disconnect();
      window.removeEventListener("pointermove", onMove);
      body.traverse((o) => { if (o.isMesh) o.geometry.dispose(); if (o.isSprite) o.material.dispose(); });
      bone.dispose();
      glowTex.dispose();
      env.dispose();
      room.dispose?.();
      pmrem.dispose();
      renderer.dispose();
      renderer.domElement.remove();
    };
  }, [riseRef, ampRef, readyRef]);

  /* the chest fades away into the liquid */
  const fade = "linear-gradient(to bottom, #000 44%, transparent 74%)";
  return (
    <div
      ref={hostRef}
      aria-hidden="true"
      className="absolute inset-0 pointer-events-none"
      style={{ maskImage: fade, WebkitMaskImage: fade }}
    />
  );
};

export default SkeletonIntro;
