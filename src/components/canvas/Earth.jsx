import React, { useRef, useMemo } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { OrbitControls, Stars, Preload } from "@react-three/drei";
import * as THREE from "three";
import { Suspense } from "react";

/* ══════════════════════════════════════════════
   PROCEDURAL PLANET — no GLTF needed
══════════════════════════════════════════════ */
const ProceduralPlanet = () => {
  const planetRef = useRef();
  const atmosphereRef = useRef();
  const cloudRef = useRef();

  // Procedural noise for planet surface via vertex displacement
  const planetGeo = useMemo(() => {
    const geo = new THREE.SphereGeometry(2.2, 128, 128);
    const pos = geo.attributes.position;
    const noise = (x, y, z) => {
      // Simple fbm-style layered noise
      let v = 0;
      let amp = 1; let freq = 1;
      for (let oct = 0; oct < 5; oct++) {
        v += Math.sin(x * 2.3 * freq + 1.7) * Math.cos(y * 1.9 * freq + 0.8) *
             Math.sin(z * 2.1 * freq + 0.4) * amp;
        amp *= 0.45; freq *= 2.1;
      }
      return v;
    };
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i), y = pos.getY(i), z = pos.getZ(i);
      const n = noise(x, y, z);
      const displacement = n * 0.12;
      const l = Math.sqrt(x * x + y * y + z * z);
      pos.setXYZ(i, x + (x / l) * displacement, y + (y / l) * displacement, z + (z / l) * displacement);
    }
    geo.computeVertexNormals();
    return geo;
  }, []);

  useFrame((s) => {
    const t = s.clock.elapsedTime;
    if (planetRef.current)    planetRef.current.rotation.y = t * 0.05;
    if (cloudRef.current)     cloudRef.current.rotation.y  = t * 0.07;
    if (atmosphereRef.current) atmosphereRef.current.rotation.y = t * 0.02;
  });

  return (
    <group>
      {/* Ocean base */}
      <mesh>
        <sphereGeometry args={[2.15, 64, 64]} />
        <meshStandardMaterial
          color="#0a1628"
          emissive="#001a3a"
          emissiveIntensity={0.3}
          roughness={0.1}
          metalness={0.4}
        />
      </mesh>

      {/* Procedural terrain surface */}
      <mesh ref={planetRef} geometry={planetGeo}>
        <meshStandardMaterial
          color="#0d3b2e"
          emissive="#00ff41"
          emissiveIntensity={0.08}
          roughness={0.8}
          metalness={0.1}
          wireframe={false}
        />
      </mesh>

      {/* Wireframe continents overlay */}
      <mesh ref={cloudRef} geometry={planetGeo}>
        <meshStandardMaterial
          color="#00f5ff"
          emissive="#00f5ff"
          emissiveIntensity={0.5}
          wireframe
          transparent
          opacity={0.08}
        />
      </mesh>

      {/* Atmospheric glow (inner) */}
      <mesh>
        <sphereGeometry args={[2.35, 64, 64]} />
        <meshStandardMaterial
          color="#00f5ff"
          emissive="#00f5ff"
          emissiveIntensity={0.15}
          transparent
          opacity={0.12}
          side={THREE.FrontSide}
          depthWrite={false}
        />
      </mesh>

      {/* Atmosphere halo (outer glow) */}
      <mesh ref={atmosphereRef}>
        <sphereGeometry args={[2.7, 32, 32]} />
        <meshStandardMaterial
          color="#00f5ff"
          emissive="#00f5ff"
          emissiveIntensity={0.4}
          transparent
          opacity={0.05}
          side={THREE.BackSide}
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </mesh>

      {/* Orbiting ring */}
      <OrbittingRing radius={3.5} color="#9333ea" speed={0.2} tilt={[0.4, 0, 0.2]} />
      <OrbittingRing radius={4.5} color="#00f5ff" speed={-0.13} tilt={[1.2, 0.3, 0]} />

      {/* Orbiting satellites */}
      <OrbitingSatellite radius={3.8} color="#f72585" speed={0.35} offset={0}   tilt={[0.6, 0, 0]} />
      <OrbitingSatellite radius={5}   color="#00ff41" speed={-0.22} offset={Math.PI} tilt={[1, 0.5, 0.2]} />
      <OrbitingSatellite radius={6.2} color="#9333ea" speed={0.18} offset={Math.PI / 2} tilt={[0.2, 0, 0.8]} />
    </group>
  );
};

const OrbittingRing = ({ radius, color, speed, tilt }) => {
  const ref = useRef();
  useFrame((s) => {
    if (ref.current) ref.current.rotation.y = s.clock.elapsedTime * speed;
  });
  return (
    <group ref={ref} rotation={tilt}>
      <mesh>
        <torusGeometry args={[radius, 0.018, 8, 200]} />
        <meshStandardMaterial color={color} emissive={color} emissiveIntensity={1} transparent opacity={0.4} />
      </mesh>
    </group>
  );
};

const OrbitingSatellite = ({ radius, color, speed, offset, tilt }) => {
  const ref = useRef();
  useFrame((s) => {
    const t = s.clock.elapsedTime * speed + offset;
    if (ref.current) {
      ref.current.position.x = Math.cos(t) * radius;
      ref.current.position.z = Math.sin(t) * radius;
      ref.current.position.y = Math.sin(t * 0.5) * 0.5;
      ref.current.rotation.x += 0.02;
      ref.current.rotation.y += 0.03;
    }
  });
  return (
    <group ref={ref} rotation={tilt}>
      {/* Main body */}
      <mesh>
        <boxGeometry args={[0.15, 0.06, 0.06]} />
        <meshStandardMaterial color={color} emissive={color} emissiveIntensity={1} metalness={0.9} roughness={0.1} />
      </mesh>
      {/* Solar panels */}
      <mesh position={[0, 0, 0.14]}>
        <boxGeometry args={[0.3, 0.01, 0.1]} />
        <meshStandardMaterial color="#1a1a3a" emissive={color} emissiveIntensity={0.3} transparent opacity={0.8} />
      </mesh>
      <mesh position={[0, 0, -0.14]}>
        <boxGeometry args={[0.3, 0.01, 0.1]} />
        <meshStandardMaterial color="#1a1a3a" emissive={color} emissiveIntensity={0.3} transparent opacity={0.8} />
      </mesh>
    </group>
  );
};

/* ══════════════════════════════════════════════
   SPACE ENVIRONMENT
══════════════════════════════════════════════ */
const SpaceEnv = () => {
  const nebulaRef = useRef();
  const nebulaPositions = useMemo(() => {
    const arr = new Float32Array(3000 * 3);
    for (let i = 0; i < 3000; i++) {
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);
      const r = 15 + Math.random() * 20;
      arr[i * 3]     = r * Math.sin(phi) * Math.cos(theta);
      arr[i * 3 + 1] = r * Math.sin(phi) * Math.sin(theta);
      arr[i * 3 + 2] = r * Math.cos(phi);
    }
    return arr;
  }, []);

  const nebulaColors = useMemo(() => {
    const cols = new Float32Array(3000 * 3);
    const palette = [new THREE.Color("#00f5ff"), new THREE.Color("#9333ea"), new THREE.Color("#f72585")];
    for (let i = 0; i < 3000; i++) {
      const c = palette[i % palette.length];
      cols[i * 3] = c.r; cols[i * 3 + 1] = c.g; cols[i * 3 + 2] = c.b;
    }
    return cols;
  }, []);

  useFrame((s) => {
    if (nebulaRef.current) nebulaRef.current.rotation.y = s.clock.elapsedTime * 0.008;
  });

  return (
    <>
      <Stars radius={60} depth={50} count={6000} factor={4} saturation={1} fade speed={0.3} />
      <points ref={nebulaRef}>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" count={3000} array={nebulaPositions} itemSize={3} />
          <bufferAttribute attach="attributes-color"    count={3000} array={nebulaColors}    itemSize={3} />
        </bufferGeometry>
        <pointsMaterial size={0.1} vertexColors transparent opacity={0.35} sizeAttenuation depthWrite={false} blending={THREE.AdditiveBlending} />
      </points>
    </>
  );
};

const EarthCanvas = () => (
  <Canvas
    camera={{ position: [0, 1.5, 10], fov: 45 }}
    gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
    dpr={[1, 1.5]}
    style={{ background: "transparent" }}
  >
    <Suspense fallback={null}>
      <ambientLight intensity={0.08} />
      <pointLight position={[10, 10, 10]}  color="#00f5ff" intensity={4}   distance={40} decay={2} />
      <pointLight position={[-8, -5, 5]}   color="#9333ea" intensity={2.5} distance={30} decay={2} />
      <pointLight position={[0, 0, -10]}   color="#f72585" intensity={1.5} distance={25} decay={2} />

      <SpaceEnv />
      <ProceduralPlanet />

      <OrbitControls
        enableZoom={false}
        enablePan={false}
        autoRotate
        autoRotateSpeed={0.4}
        maxPolarAngle={Math.PI / 1.5}
        minPolarAngle={Math.PI / 3.5}
      />
      <Preload all />
    </Suspense>
  </Canvas>
);

export default EarthCanvas;