import { useRef } from "react";
import { motion, useScroll, useTransform } from "framer-motion";

/*
 * A big statement that lights up word by word as you scroll,
 * while a thick silver ribbon draws itself through the text.
 */
const LINES = ["I turn rough ideas", "into fast, reliable", "products people use", "every single day."];
const WORDS = LINES.join(" | ").split(" ");

const Word = ({ word, i, total, progress }) => {
  const start = 0.12 + (i / total) * 0.6;
  const opacity = useTransform(progress, [start, start + 0.05], [0.14, 1]);
  const y = useTransform(progress, [start, start + 0.05], [14, 0]);
  if (word === "|") return <br />;
  return (
    <motion.span style={{ opacity, y }} className="inline-block mr-[0.22em]">
      {word}
    </motion.span>
  );
};

const Plus = ({ className }) => (
  <span className={`absolute font-heromono text-white/40 text-[18px] leading-none ${className}`}>+</span>
);

const Statement = () => {
  const ref = useRef(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end end"] });
  const draw = useTransform(scrollYProgress, [0.02, 0.85], [0, 1]);
  const ribbonY = useTransform(scrollYProgress, [0, 1], [60, -60]);
  const labelOpacity = useTransform(scrollYProgress, [0, 0.1], [0, 1]);

  return (
    <section ref={ref} className="relative h-[260vh] bg-[#050505]">
      <div className="sticky top-0 h-screen overflow-hidden flex items-center">
        {/* the ribbon */}
        <motion.svg
          style={{ y: ribbonY }}
          viewBox="0 0 1440 900"
          preserveAspectRatio="xMidYMid slice"
          className="absolute inset-0 w-full h-full pointer-events-none"
        >
          <defs>
            <linearGradient id="ribbon" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0" stopColor="#ffffff" />
              <stop offset="0.35" stopColor="#8d949e" />
              <stop offset="0.6" stopColor="#f4f6f9" />
              <stop offset="1" stopColor="#5c626b" />
            </linearGradient>
            <filter id="ribbonGlow" x="-20%" y="-20%" width="140%" height="140%">
              <feGaussianBlur stdDeviation="14" result="b" />
              <feMerge>
                <feMergeNode in="b" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
          </defs>
          <motion.path
            d="M1520 120 C 1180 40, 820 60, 560 150 S 160 420, 330 610 S 900 820, 1100 560 S 1180 250, 900 300 S 480 640, -80 760"
            fill="none"
            stroke="url(#ribbon)"
            strokeWidth="46"
            strokeLinecap="round"
            filter="url(#ribbonGlow)"
            style={{ pathLength: draw, opacity: 0.9 }}
          />
          <motion.path
            d="M1520 120 C 1180 40, 820 60, 560 150 S 160 420, 330 610 S 900 820, 1100 560 S 1180 250, 900 300 S 480 640, -80 760"
            fill="none"
            stroke="rgba(255,255,255,0.85)"
            strokeWidth="4"
            strokeLinecap="round"
            style={{ pathLength: draw, translateY: -12 }}
          />
        </motion.svg>

        <div className="relative w-full max-w-7xl mx-auto sm:px-16 px-6">
          <motion.p style={{ opacity: labelOpacity }} className="font-heromono text-[11px] uppercase tracking-[0.28em] text-white/45 mb-8 flex items-center gap-3">
            <span className="w-8 h-px bg-white/30" /> What I do
          </motion.p>
          <h2 className="font-display font-semibold tracking-[-0.04em] leading-[0.98] text-[#F4F3F0] text-[44px] xs:text-[56px] sm:text-[84px] lg:text-[112px] drop-shadow-[0_4px_30px_rgba(0,0,0,0.8)]">
            {WORDS.map((w, i) => (
              <Word key={i} word={w} i={i} total={WORDS.length} progress={scrollYProgress} />
            ))}
          </h2>
        </div>

        <Plus className="left-6 sm:left-16 bottom-10" />
        <Plus className="left-1/3 bottom-10 hidden sm:block" />
        <Plus className="left-2/3 bottom-10 hidden sm:block" />
        <Plus className="right-6 sm:right-16 bottom-10" />
        <motion.span
          style={{ opacity: labelOpacity }}
          className="absolute bottom-[34px] left-1/2 -translate-x-1/2 font-heromono text-[10px] uppercase tracking-[0.3em] text-white/45"
        >
          Keep scrolling
        </motion.span>
      </div>
    </section>
  );
};

export default Statement;
