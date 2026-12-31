import { useRef } from "react";
import { motion, useScroll, useTransform } from "framer-motion";

import { styles } from "../styles";
import { experiences } from "../constants";
import { SectionWrapper } from "../hoc";
import { fadeIn } from "../utils/motion";
import { ScrambleText, RevealLines } from "./ui";

const Role = ({ exp }) => {
  const ref = useRef(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 75%", "end 60%"] });
  const fill = useTransform(scrollYProgress, [0, 1], ["0%", "100%"]);

  return (
    <div ref={ref} className="relative grid md:grid-cols-[minmax(240px,0.8fr)_1.4fr] gap-10 md:gap-16 mt-16">
      {/* pinned role details */}
      <div className="md:sticky md:top-32 self-start">
        <p className="font-heromono text-[11px] uppercase tracking-[0.22em] text-emerald-300/80 flex items-center gap-2">
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" /> {exp.date}
        </p>
        <h3 className="mt-4 font-display font-semibold text-[30px] sm:text-[38px] leading-[1.08] tracking-[-0.025em] text-[#F4F3F0]">
          {exp.title}
        </h3>
        <p className="mt-3 font-heromono text-[13px] text-white/55">@ {exp.company_name}</p>
      </div>

      {/* achievements along a line that fills as you scroll */}
      <div className="relative pl-8 sm:pl-12">
        <div className="absolute left-0 top-1 bottom-1 w-px bg-white/10" />
        <motion.div style={{ height: fill }} className="absolute left-0 top-1 w-px bg-gradient-to-b from-white via-white/80 to-white/20 shadow-[0_0_12px_rgba(255,255,255,0.6)]" />

        <ul className="space-y-8">
          {exp.points.map((p, i) => (
            <motion.li key={i} variants={fadeIn("up", "tween", 0.06 * i, 0.6)} className="relative">
              <span className="absolute -left-8 sm:-left-12 top-[9px] -translate-x-1/2 w-2 h-2 rounded-full bg-[#050505] border border-white/60" />
              <span className="font-heromono text-[11px] text-white/35 mr-3">{String(i + 1).padStart(2, "0")}</span>
              <span className="text-white/75 text-[16px] leading-[28px]">{p}</span>
            </motion.li>
          ))}
        </ul>

        {exp.keyProjects?.length > 0 && (
          <div className="mt-12 grid sm:grid-cols-2 gap-4">
            {exp.keyProjects.map((kp, i) => (
              <motion.div
                key={kp.name}
                variants={fadeIn("up", "spring", 0.15 * i, 0.8)}
                className={`spot-card relative overflow-hidden rounded-2xl border border-white/[0.08] bg-white/[0.03] p-6 ${
                  i === 0 && exp.keyProjects.length % 2 === 1 ? "sm:col-span-2" : ""
                }`}
                onMouseMove={(e) => {
                  const r = e.currentTarget.getBoundingClientRect();
                  e.currentTarget.style.setProperty("--mx", `${e.clientX - r.left}px`);
                  e.currentTarget.style.setProperty("--my", `${e.clientY - r.top}px`);
                }}
              >
                <p className="font-heromono text-[10px] uppercase tracking-[0.25em] text-white/40">Key project</p>
                <h4 className="mt-3 font-display font-semibold text-[20px] text-white">{kp.name}</h4>
                <p className="mt-2 text-white/55 text-[14px] leading-[24px]">{kp.description}</p>
              </motion.div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

const Experience = () => (
  <>
    <ScrambleText text="02 / Experience" className={styles.sectionSubText} />
    <RevealLines lines={["Where I've been", <span key="b" className="text-white/40">shipping lately.</span>]} lineClass={styles.sectionHeadText} />
    {experiences.map((exp) => (
      <Role key={exp.title} exp={exp} />
    ))}
  </>
);

export default SectionWrapper(Experience, "work");
