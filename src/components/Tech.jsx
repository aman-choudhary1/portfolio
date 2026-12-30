import { useRef } from "react";
import { motion, useInView } from "framer-motion";

import { SectionWrapper } from "../hoc";
import { technologies } from "../constants";
import { styles } from "../styles";
import { fadeIn } from "../utils/motion";
import { ScrambleText, RevealLines, VelocityMarquee } from "./ui";

const skillCategories = [
  { title: "Languages", skills: [["JavaScript", 90], ["Python", 85], ["SQL", 85], ["Java", 70], ["C++", 65]] },
  { title: "Frontend", skills: [["React.js", 92], ["Next.js", 80], ["Tailwind CSS", 88], ["Three.js", 70], ["Framer Motion", 75]] },
  { title: "Backend", skills: [["Node.js", 90], ["Express.js", 88], ["REST APIs", 92], ["WebSockets", 72]] },
  { title: "Database", skills: [["PostgreSQL", 88], ["MongoDB", 82], ["MySQL", 78], ["Redis", 60]] },
  { title: "AI / ML", skills: [["TensorFlow", 65], ["PyTorch", 60], ["NLP", 55], ["Transformers", 50]] },
  { title: "DevOps & Tools", skills: [["Git & GitHub", 90], ["Docker", 72], ["Linux", 75], ["Postman", 85]] },
];

/* a 12-segment signal meter that lights up segment by segment */
const Meter = ({ level, inView, delay }) => {
  const lit = Math.round((level / 100) * 12);
  return (
    <div className="flex gap-[3px]">
      {Array.from({ length: 12 }).map((_, i) => (
        <motion.span
          key={i}
          initial={{ opacity: 0.12 }}
          animate={inView ? { opacity: i < lit ? 1 : 0.12 } : {}}
          transition={{ delay: delay + i * 0.035, duration: 0.2 }}
          className={`h-[10px] w-[6px] rounded-[1px] ${i < lit ? "bg-white shadow-[0_0_6px_rgba(255,255,255,0.6)]" : "bg-white"}`}
        />
      ))}
    </div>
  );
};

const Category = ({ cat, index }) => {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: "-10% 0px" });
  return (
    <motion.div
      ref={ref}
      variants={fadeIn("up", "tween", 0.08 * index, 0.6)}
      onMouseMove={(e) => {
        const r = e.currentTarget.getBoundingClientRect();
        e.currentTarget.style.setProperty("--mx", `${e.clientX - r.left}px`);
        e.currentTarget.style.setProperty("--my", `${e.clientY - r.top}px`);
      }}
      className="spot-card relative overflow-hidden rounded-2xl border border-white/[0.08] bg-white/[0.025] p-6"
    >
      <div className="flex items-center justify-between">
        <h3 className="font-display font-semibold text-[20px] text-white">{cat.title}</h3>
        <span className="font-heromono text-[10px] text-white/35">{String(index + 1).padStart(2, "0")}</span>
      </div>
      <ul className="mt-6 space-y-4">
        {cat.skills.map(([name, lvl], i) => (
          <li key={name} className="flex items-center justify-between gap-4">
            <span className="text-white/75 text-[14px]">{name}</span>
            <span className="flex items-center gap-3">
              <Meter level={lvl} inView={inView} delay={0.1 + i * 0.08} />
              <span className="font-heromono text-[10px] text-white/40 w-7 text-right tabular-nums">{lvl}</span>
            </span>
          </li>
        ))}
      </ul>
    </motion.div>
  );
};

const Tech = () => (
  <>
    <ScrambleText text="04 / Skills" className={styles.sectionSubText} />
    <RevealLines lines={["The stack I reach", <span key="b" className="text-white/40">for, every day.</span>]} lineClass={styles.sectionHeadText} />

    {/* full-bleed marquees that react to scroll speed */}
    <div className="relative w-screen left-1/2 -translate-x-1/2 mt-16 space-y-2 select-none">
      <VelocityMarquee baseVelocity={-1.6}>
        {technologies.map((t) => (
          <span key={t.name} className="flex items-center gap-6 px-8 font-display font-semibold tracking-[-0.03em] text-[64px] sm:text-[110px] text-[#F4F3F0]">
            <img src={t.icon} alt="" className="w-12 h-12 sm:w-16 sm:h-16 object-contain grayscale opacity-80" />
            {t.name}
            <span className="text-white/20">✦</span>
          </span>
        ))}
      </VelocityMarquee>
      <VelocityMarquee baseVelocity={1.6}>
        {skillCategories.flatMap((c) => c.skills.map(([n]) => n)).slice(0, 14).map((n) => (
          <span key={n} className="px-8 font-display font-semibold tracking-[-0.03em] text-[64px] sm:text-[110px] outline-text" style={{ WebkitTextStroke: "1px rgba(255,255,255,0.35)" }}>
            {n} <span className="text-white/15" style={{ WebkitTextStroke: 0 }}>/</span>
          </span>
        ))}
      </VelocityMarquee>
    </div>

    <div className="mt-20 grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
      {skillCategories.map((cat, i) => (
        <Category key={cat.title} cat={cat} index={i} />
      ))}
    </div>
  </>
);

export default SectionWrapper(Tech, "skills");
