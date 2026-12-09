import { useEffect, useRef, useState } from "react";
import {
  motion, useInView, useScroll, useVelocity, useSpring, useTransform,
  useMotionValue, useAnimationFrame,
} from "framer-motion";

const GLYPHS = "!<>-_\\/[]{}=+*^?#01ABCDEFGHIJKLMNOPQRSTUVWXYZ";

/* Text that decodes from random glyphs into the real words when it scrolls into view */
export const ScrambleText = ({ text, className = "", as: Tag = "p", speed = 28 }) => {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: "-10% 0px" });
  const [out, setOut] = useState(text.replace(/\S/g, " "));

  useEffect(() => {
    if (!inView) return;
    let frame = 0, raf;
    const total = text.length;
    const tick = () => {
      frame++;
      const done = Math.floor(frame / 2);
      setOut(
        text.split("").map((ch, i) => {
          if (ch === " ") return " ";
          if (i < done) return ch;
          return i < done + 6 ? GLYPHS[(Math.random() * GLYPHS.length) | 0] : " ";
        }).join("")
      );
      if (done < total) raf = setTimeout(tick, speed);
    };
    tick();
    return () => clearTimeout(raf);
  }, [inView, text, speed]);

  return <Tag ref={ref} className={className} aria-label={text}>{out}</Tag>;
};

/* Lines that slide up out of a mask, one after another */
export const RevealLines = ({ lines, className = "", lineClass = "", delay = 0 }) => {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: "-12% 0px" });
  return (
    <div ref={ref} className={className}>
      {lines.map((l, i) => (
        <span key={i} className="block overflow-hidden">
          <motion.span
            className={`block ${lineClass}`}
            initial={{ y: "110%" }}
            animate={inView ? { y: "0%" } : {}}
            transition={{ duration: 1, delay: delay + i * 0.09, ease: [0.22, 1, 0.36, 1] }}
          >
            {l}
          </motion.span>
        </span>
      ))}
    </div>
  );
};

/* Pulls its child toward the cursor, then springs back */
export const Magnetic = ({ children, strength = 0.35, className = "" }) => {
  const ref = useRef(null);
  const x = useSpring(0, { stiffness: 200, damping: 15 });
  const y = useSpring(0, { stiffness: 200, damping: 15 });
  const onMove = (e) => {
    const r = ref.current.getBoundingClientRect();
    x.set((e.clientX - (r.left + r.width / 2)) * strength);
    y.set((e.clientY - (r.top + r.height / 2)) * strength);
  };
  const reset = () => { x.set(0); y.set(0); };
  return (
    <motion.div ref={ref} style={{ x, y }} onMouseMove={onMove} onMouseLeave={reset} className={`inline-block ${className}`}>
      {children}
    </motion.div>
  );
};

/* A row that drifts sideways forever, and speeds up / reverses with your scroll velocity */
export const VelocityMarquee = ({ children, baseVelocity = -2, className = "" }) => {
  const baseX = useMotionValue(0);
  const { scrollY } = useScroll();
  const vel = useSpring(useVelocity(scrollY), { damping: 50, stiffness: 400 });
  const factor = useTransform(vel, [-1000, 0, 1000], [-5, 0, 5], { clamp: false });
  const dir = useRef(1);
  const x = useTransform(baseX, (v) => `${((((v % 50) + 50) % 50) - 50).toFixed(3)}%`);

  useAnimationFrame((_, delta) => {
    let move = dir.current * baseVelocity * (delta / 1000);
    const f = factor.get();
    if (f < 0) dir.current = -1;
    else if (f > 0) dir.current = 1;
    move += dir.current * move * f;
    baseX.set(baseX.get() + move);
  });

  return (
    <div className={`overflow-hidden whitespace-nowrap flex ${className}`}>
      <motion.div className="flex whitespace-nowrap" style={{ x }}>
        {children}
        {children}
      </motion.div>
    </div>
  );
};

/* Card that tilts in 3D toward the cursor with a moving holographic sheen */
export const HoloCard = ({ children, className = "" }) => {
  const ref = useRef(null);
  const rx = useSpring(0, { stiffness: 150, damping: 18 });
  const ry = useSpring(0, { stiffness: 150, damping: 18 });
  const onMove = (e) => {
    const r = ref.current.getBoundingClientRect();
    const px = (e.clientX - r.left) / r.width, py = (e.clientY - r.top) / r.height;
    ry.set((px - 0.5) * 16);
    rx.set(-(py - 0.5) * 16);
    ref.current.style.setProperty("--hx", `${px * 100}%`);
    ref.current.style.setProperty("--hy", `${py * 100}%`);
  };
  const reset = () => { rx.set(0); ry.set(0); };
  return (
    <div style={{ perspective: 1000 }}>
      <motion.div
        ref={ref}
        onMouseMove={onMove}
        onMouseLeave={reset}
        style={{ rotateX: rx, rotateY: ry, transformStyle: "preserve-3d" }}
        className={`holo-card relative ${className}`}
      >
        {children}
      </motion.div>
    </div>
  );
};
