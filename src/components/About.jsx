import { useEffect, useState } from "react";
import { motion } from "framer-motion";

import { styles } from "../styles";
import { services, socialLinks, yearsExperience } from "../constants";
import { SectionWrapper } from "../hoc";
import { fadeIn } from "../utils/motion";
import { ScrambleText, RevealLines, HoloCard } from "./ui";

/* Live time in Bhilai, ticking on the ID card */
const useIST = () => {
  const fmt = () => new Date().toLocaleTimeString("en-IN", { timeZone: "Asia/Kolkata", hour: "2-digit", minute: "2-digit", second: "2-digit", hour12: false });
  const [t, setT] = useState(fmt);
  useEffect(() => { const id = setInterval(() => setT(fmt()), 1000); return () => clearInterval(id); }, []);
  return t;
};

const IdCard = () => {
  const time = useIST();
  return (
    <HoloCard className="w-full max-w-[400px] min-h-[560px] rounded-[26px] border border-white/[0.12] bg-gradient-to-br from-white/[0.08] via-white/[0.02] to-white/[0.05] backdrop-blur-xl p-7 flex flex-col overflow-hidden">
      <div className="flex items-center justify-between font-heromono text-[10px] uppercase tracking-[0.25em] text-white/50">
        <span>Dev · ID</span>
        <span className="flex items-center gap-2"><span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" /> Online</span>
      </div>

      {/* chip */}
      <div className="mt-7 mb-10 w-14 h-11 rounded-md bg-gradient-to-br from-[#e9e4d6] via-[#a9a397] to-[#6d685f] grid grid-cols-3 gap-[2px] p-[5px] opacity-90" style={{ transform: "translateZ(30px)" }}>
        {Array.from({ length: 6 }).map((_, i) => <span key={i} className="rounded-[2px] bg-black/25" />)}
      </div>

      <div className="mt-auto" style={{ transform: "translateZ(40px)" }}>
        <p className="font-heromono text-[10px] uppercase tracking-[0.25em] text-white/45">Name</p>
        <p className="font-display font-semibold text-[30px] leading-tight tracking-[-0.02em] text-white">Aman Choudhary</p>
        <p className="mt-1 font-heromono text-[12px] text-white/60">Full Stack Developer</p>

        <div className="mt-6 grid grid-cols-2 gap-y-3 font-heromono text-[10px] uppercase tracking-[0.18em]">
          <span className="text-white/40">Base</span><span className="text-white/80 text-right">Bhilai, IN</span>
          <span className="text-white/40">Local time</span><span className="text-white/80 text-right tabular-nums">{time}</span>
          <span className="text-white/40">Experience</span><span className="text-white/80 text-right">{yearsExperience} yrs</span>
          <span className="text-white/40">Status</span><span className="text-emerald-300/90 text-right">Open to work</span>
        </div>

        {/* barcode */}
        <div className="mt-6 flex items-end gap-[2px] h-8 opacity-70">
          {Array.from({ length: 44 }).map((_, i) => (
            <span key={i} className="bg-white" style={{ width: (i * 7) % 3 === 0 ? 3 : 1, height: `${55 + ((i * 37) % 45)}%` }} />
          ))}
        </div>
        <p className="mt-2 font-heromono text-[9px] tracking-[0.3em] text-white/35">{socialLinks.github.replace("https://", "")}</p>
      </div>
    </HoloCard>
  );
};

const About = () => (
  <>
    <div className="grid lg:grid-cols-[1.25fr_1fr] gap-14 items-center">
      <div>
        <ScrambleText text="01 / Introduction" className={styles.sectionSubText} />
        <RevealLines
          lines={["Engineer by trade,", <span key="b" className="text-white/40">builder by habit.</span>]}
          lineClass={styles.sectionHeadText}
        />
        <motion.p variants={fadeIn("", "", 0.2, 1)} className="mt-8 text-white/60 text-[16px] sm:text-[17px] max-w-[600px] leading-[30px]">
          Full stack developer with {yearsExperience} years building scalable systems in Node.js, Express, React and PostgreSQL.
          At IIT Bhilai I build government platforms used across the state: APIs, dashboards, and the
          databases underneath them. Lately I&apos;m going deep on NLP and generative AI.
        </motion.p>
      </div>
      <motion.div variants={fadeIn("left", "spring", 0.2, 1)} className="flex justify-center lg:justify-end">
        <IdCard />
      </motion.div>
    </div>

    {/* what I do: rows, not cards */}
    <div className="mt-24 border-t border-white/[0.08]">
      {services.map((s, i) => (
        <motion.div
          key={s.title}
          variants={fadeIn("up", "tween", 0.08 * i, 0.6)}
          className="svc-row group grid grid-cols-[48px_1fr_auto] sm:grid-cols-[80px_1.2fr_1fr_auto] items-center gap-4 py-7 border-b border-white/[0.08] px-2"
        >
          <span className="relative font-heromono text-[12px] text-white/40">{String(i + 1).padStart(2, "0")}</span>
          <h3 className="svc-title relative font-display font-medium text-[22px] sm:text-[34px] tracking-[-0.02em] text-[#F4F3F0]">{s.title}</h3>
          <p className="relative hidden sm:block text-white/50 text-[14px]">{s.description}</p>
          <svg viewBox="0 0 24 24" className="svc-arrow relative w-6 h-6 text-white" fill="none" stroke="currentColor" strokeWidth="1.6">
            <path d="M7 17L17 7M9 7h8v8" />
          </svg>
        </motion.div>
      ))}
    </div>
  </>
);

export default SectionWrapper(About, "about");
