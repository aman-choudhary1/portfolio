import { useRef } from "react";
import { motion, useScroll, useTransform } from "framer-motion";

/*
 * Finale before Contact: words fly toward you out of the dark as you scroll,
 * inside a soft prism ring. Pure CSS 3D (perspective + translateZ), driven by scroll.
 */
const WORDS = [
  { t: "FROM", x: -30, y: -18 }, { t: "IDEA", x: 22, y: -22 },
  { t: "TO", x: -8, y: 4 }, { t: "PRODUCTION", x: 0, y: 20 },
  { t: "SHIP", x: -34, y: 14 }, { t: "FAST", x: 30, y: 8 },
  { t: "BUILD", x: -20, y: -6 }, { t: "WHAT", x: 18, y: -10 },
  { t: "MATTERS", x: 0, y: 2 },
];

const FlyWord = ({ w, i, progress }) => {
  const start = (i / WORDS.length) * 0.75;
  const end = start + 0.32;
  const z = useTransform(progress, [start, end], [-1800, 900]);
  const opacity = useTransform(progress, [start, start + 0.06, end - 0.08, end], [0, 1, 1, 0]);
  const blur = useTransform(progress, [end - 0.1, end], ["blur(0px)", "blur(8px)"]);
  return (
    <motion.span
      style={{ x: "-50%", y: "-50%", z, opacity, filter: blur, left: `${50 + w.x}%`, top: `${50 + w.y}%` }}
      className="absolute font-display font-semibold tracking-[-0.03em] text-[#F4F3F0] whitespace-nowrap text-[56px] sm:text-[110px] lg:text-[140px]"
    >
      {w.t}
    </motion.span>
  );
};

const WordTunnel = () => {
  const ref = useRef(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end end"] });
  const ringScale = useTransform(scrollYProgress, [0, 1], [0.6, 1.6]);
  const ringRotate = useTransform(scrollYProgress, [0, 1], [0, 140]);
  const ringOpacity = useTransform(scrollYProgress, [0, 0.1, 0.85, 1], [0, 1, 1, 0]);
  const hint = useTransform(scrollYProgress, [0, 0.05, 0.12], [0, 1, 0]);

  return (
    <section ref={ref} className="relative h-[340vh] bg-black">
      <div className="sticky top-0 h-screen overflow-hidden" style={{ perspective: "900px" }}>
        {/* prism ring */}
        <motion.div
          style={{ x: "-50%", y: "-50%", scale: ringScale, rotate: ringRotate, opacity: ringOpacity }}
          className="absolute left-1/2 top-1/2 w-[110vmin] h-[110vmin] rounded-full prism-ring"
        />
        <div className="absolute inset-0" style={{ transformStyle: "preserve-3d" }}>
          {WORDS.map((w, i) => (
            <FlyWord key={w.t} w={w} i={i} progress={scrollYProgress} />
          ))}
        </div>
        <motion.p
          style={{ opacity: hint }}
          className="absolute bottom-10 left-1/2 -translate-x-1/2 font-heromono text-[10px] uppercase tracking-[0.3em] text-white/45"
        >
          Scroll into it
        </motion.p>
      </div>
    </section>
  );
};

export default WordTunnel;
