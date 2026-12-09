import { motion } from "framer-motion";

import { styles } from "../styles";
import { education, certifications } from "../constants";
import { SectionWrapper } from "../hoc";
import { fadeIn } from "../utils/motion";
import { ScrambleText, RevealLines } from "./ui";

const Row = ({ i, left, title, sub, right }) => (
  <motion.div
    variants={fadeIn("up", "tween", 0.08 * i, 0.6)}
    className="svc-row grid grid-cols-[1fr_auto] sm:grid-cols-[200px_1fr_auto] items-center gap-4 sm:gap-8 py-8 border-b border-white/[0.08] px-2"
  >
    <span className="relative hidden sm:block font-display font-semibold text-[40px] tracking-[-0.03em] outline-text" style={{ WebkitTextStroke: "1px rgba(255,255,255,0.35)" }}>
      {left}
    </span>
    <div className="relative">
      <h3 className="svc-title font-display font-medium text-[20px] sm:text-[28px] tracking-[-0.02em] text-[#F4F3F0] leading-tight">{title}</h3>
      <p className="mt-1 font-heromono text-[12px] text-white/50">{sub}</p>
    </div>
    <span className="relative font-heromono text-[11px] uppercase tracking-[0.2em] text-white/60 text-right whitespace-nowrap">{right}</span>
  </motion.div>
);

const Education = () => (
  <>
    <ScrambleText text="03 / Education" className={styles.sectionSubText} />
    <RevealLines lines={["Learned the", <span key="b" className="text-white/40">fundamentals here.</span>]} lineClass={styles.sectionHeadText} />

    <div className="mt-14 border-t border-white/[0.08]">
      {education.map((e, i) => (
        <Row key={e.degree} i={i} left={e.period.split(" - ")[1] || e.period} title={e.degree} sub={`${e.institution} · ${e.period}`} right={e.score} />
      ))}
    </div>

    <p className="mt-16 font-heromono text-[11px] uppercase tracking-[0.28em] text-white/45 flex items-center gap-3">
      <span className="w-8 h-px bg-white/30" /> Certifications
    </p>
    <div className="mt-4 border-t border-white/[0.08]">
      {certifications.map((c, i) => (
        <Row key={c.name} i={i} left="CERT" title={c.name} sub={c.issuer} right="Verified" />
      ))}
    </div>
  </>
);

export default SectionWrapper(Education, "education");
