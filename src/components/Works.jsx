import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { motion, useScroll, useTransform, useSpring, useVelocity, useMotionValueEvent } from "framer-motion";

import { styles } from "../styles";
import { SectionWrapper } from "../hoc";
import { projects, socialLinks } from "../constants";
import { fadeIn, textVariant } from "../utils/motion";
import { ScrambleText, Magnetic } from "./ui";
import DistortImage from "./canvas/DistortImage";

/* A framed card that opens up to full width as it scrolls into view */
const ExpandingReel = ({ image }) => {
  const ref = useRef(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "center center"] });
  const p = useSpring(scrollYProgress, { stiffness: 120, damping: 30 });
  const inset = useTransform(p, [0, 1], [14, 0]);
  const radius = useTransform(p, [0, 1], [28, 0]);
  const clipPath = useTransform([inset, radius], ([i, r]) => `inset(${i}% ${i * 1.4}% ${i}% ${i * 1.4}% round ${r}px)`);
  const imgScale = useTransform(p, [0, 1], [1.25, 1]);
  const leftX = useTransform(p, [0, 1], ["-12%", "0%"]);
  const rightX = useTransform(p, [0, 1], ["12%", "0%"]);

  return (
    <div ref={ref} className="relative w-screen left-1/2 -translate-x-1/2 h-[90vh] my-16">
      <motion.div style={{ clipPath }} className="absolute inset-0 overflow-hidden bg-[#0b0b0c]">
        <motion.img style={{ scale: imgScale }} src={image} alt="" className="w-full h-full object-cover opacity-60 grayscale-[40%]" />
        <div className="absolute inset-0 bg-gradient-to-b from-black/30 via-transparent to-black/70" />
      </motion.div>
      <div className="absolute inset-0 flex items-center justify-center gap-4 sm:gap-8 pointer-events-none">
        <motion.span style={{ x: leftX }} className="font-display font-semibold tracking-[-0.04em] text-white text-[52px] sm:text-[110px] lg:text-[150px]">
          SEE
        </motion.span>
        <Magnetic className="pointer-events-auto" strength={0.5}>
          <a
            href="#projects-gallery"
            className="flex items-center justify-center w-[86px] h-[52px] sm:w-[140px] sm:h-[86px] rounded-full bg-white text-black hover:scale-110 transition-transform duration-500"
            aria-label="Jump to projects"
          >
            <svg viewBox="0 0 24 24" className="w-6 h-6 sm:w-8 sm:h-8" fill="currentColor"><path d="M12 4v13.2l-5.6-5.6L5 13l7 7 7-7-1.4-1.4-5.6 5.6V4z" /></svg>
          </a>
        </Magnetic>
        <motion.span style={{ x: rightX }} className="font-display font-semibold tracking-[-0.04em] text-white text-[52px] sm:text-[110px] lg:text-[150px]">
          WORK
        </motion.span>
      </div>
    </div>
  );
};

const Arrow = ({ className = "" }) => (
  <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="1.6"><path d="M7 17L17 7M9 7h8v8" /></svg>
);

/* One project panel: WebGL image that melts under the cursor, meta and links */
const ProjectPanel = ({ project, index, total, shiftRef, skew, onHover }) => (
  <motion.article
    style={{ skewX: skew }}
    className="work-card shrink-0 w-[86vw] md:w-[62vw] lg:w-[54vw] h-full flex flex-col justify-center"
  >
    <a
      href={project.source_code_link}
      target="_blank"
      rel="noreferrer"
      onMouseEnter={() => { onHover(true); document.body.classList.add("cursor-bubble"); }}
      onMouseLeave={() => { onHover(false); document.body.classList.remove("cursor-bubble"); }}
      className="block relative rounded-[26px] overflow-hidden border border-white/[0.08] bg-[#0b0b0c] aspect-[16/10]"
    >
      <DistortImage src={project.image} alt={project.name} shiftRef={shiftRef} className="absolute inset-0" />
      <div className="absolute inset-0 pointer-events-none bg-gradient-to-t from-black/75 via-transparent to-black/70" />
      <div className="absolute top-5 left-6 right-6 flex justify-between pointer-events-none font-heromono text-[11px] uppercase tracking-[0.25em] text-white/80">
        <span>{String(index + 1).padStart(2, "0")} / {String(total).padStart(2, "0")}</span>
        <span className="flex items-center gap-2"><span className="w-1.5 h-1.5 rounded-full bg-white" /> Case study</span>
      </div>
      <h3 className="absolute left-6 right-6 bottom-5 pointer-events-none font-display font-semibold tracking-[-0.03em] text-white text-[30px] sm:text-[46px] lg:text-[56px] leading-[1]">
        {project.name}
      </h3>
    </a>

    <div className="mt-6 grid md:grid-cols-[1fr_auto] gap-6 items-start">
      <div>
        <p className="font-heromono text-[11px] uppercase tracking-[0.18em] text-white/50">{project.tags.map((t) => t.name).join(" • ")}</p>
        <p className="mt-3 text-white/55 text-[14px] leading-[24px] max-w-[560px]">{project.description}</p>
      </div>
      <Magnetic strength={0.3}>
        <a
          href={project.source_code_link}
          target="_blank"
          rel="noreferrer"
          className="flex items-center gap-3 h-12 pl-6 pr-2 rounded-full border border-white/15 text-white text-[13px] font-heromono uppercase tracking-[0.15em] hover:bg-white hover:text-black transition-colors duration-300 group"
        >
          Source
          <span className="w-8 h-8 rounded-full bg-white text-black flex items-center justify-center group-hover:bg-black group-hover:text-white transition-colors duration-300">
            <Arrow className="w-4 h-4" />
          </span>
        </a>
      </Magnetic>
    </div>
  </motion.article>
);

/* Vertical scroll drives a horizontal track of projects, pinned to the screen */
const Gallery = ({ onHover }) => {
  const section = useRef(null);
  const track = useRef(null);
  const [dist, setDist] = useState(0);
  const shiftRefs = useRef(projects.map(() => ({ current: 0 })));

  useLayoutEffect(() => {
    const measure = () => setDist(Math.max(0, track.current.scrollWidth - window.innerWidth));
    measure();
    window.addEventListener("resize", measure);
    return () => window.removeEventListener("resize", measure);
  }, []);

  const { scrollYProgress } = useScroll({ target: section, offset: ["start start", "end end"] });
  const smooth = useSpring(scrollYProgress, { stiffness: 90, damping: 24, mass: 0.4 });
  const x = useTransform(smooth, (v) => -v * dist);
  const vel = useVelocity(scrollYProgress);
  const skew = useSpring(useTransform(vel, [-2, 0, 2], [7, 0, -7], { clamp: true }), { stiffness: 200, damping: 30 });
  const bar = useTransform(smooth, [0, 1], ["0%", "100%"]);
  const [count, setCount] = useState(1);

  /* images glide inside their frames as they travel across the screen */
  useMotionValueEvent(x, "change", (v) => {
    const panels = track.current?.querySelectorAll("article");
    panels?.forEach((el, i) => {
      const r = el.getBoundingClientRect();
      const c = (r.left + r.width / 2) / window.innerWidth - 0.5;
      if (shiftRefs.current[i]) shiftRefs.current[i].current = c * 0.12;
    });
    setCount(Math.min(projects.length, Math.max(1, Math.round((-v / Math.max(dist, 1)) * projects.length + 0.5))));
  });

  return (
    <section id="projects-gallery" ref={section} className="relative w-screen left-1/2 -translate-x-1/2" style={{ height: `${100 + projects.length * 85}vh` }}>
      <div className="sticky top-0 h-screen overflow-hidden flex flex-col">
        <motion.div ref={track} style={{ x }} className="flex-1 flex items-center gap-[6vw] pl-[7vw] pr-[7vw] will-change-transform">
          {/* intro panel */}
          <div className="shrink-0 w-[70vw] md:w-[34vw] h-full flex flex-col justify-center">
            <p className="font-heromono text-[11px] uppercase tracking-[0.28em] text-white/45 flex items-center gap-3"><span className="w-8 h-px bg-white/30" /> Case studies</p>
            <h3 className="mt-6 font-display font-semibold tracking-[-0.04em] leading-[0.95] text-[#F4F3F0] text-[56px] sm:text-[84px]">
              Built,<br />shipped,<br /><span className="text-white/35">used.</span>
            </h3>
            <p className="mt-6 font-heromono text-[11px] uppercase tracking-[0.2em] text-white/45 flex items-center gap-3">
              Keep scrolling <span className="inline-block animate-[pulse_2s_ease-in-out_infinite]">→</span>
            </p>
          </div>

          {projects.map((p, i) => (
            <ProjectPanel key={p.name} project={p} index={i} total={projects.length} shiftRef={shiftRefs.current[i]} skew={skew} onHover={onHover} />
          ))}

          {/* outro panel */}
          <div className="shrink-0 w-[70vw] md:w-[38vw] h-full flex flex-col justify-center items-start">
            <p className="font-heromono text-[11px] uppercase tracking-[0.28em] text-white/45">More in the lab</p>
            <h3 className="mt-6 font-display font-semibold tracking-[-0.04em] leading-[0.95] text-[#F4F3F0] text-[48px] sm:text-[72px]">
              Everything else<br /><span className="text-white/35">lives on GitHub.</span>
            </h3>
            <Magnetic strength={0.4} className="mt-10">
              <a href={socialLinks.github} target="_blank" rel="noreferrer"
                className="flex items-center justify-center w-36 h-36 rounded-full bg-white text-black font-heromono text-[12px] uppercase tracking-[0.2em] hover:scale-105 transition-transform duration-500">
                GitHub ↗
              </a>
            </Magnetic>
          </div>
        </motion.div>

        {/* progress */}
        <div className="px-[7vw] pb-8 flex items-center gap-6 font-heromono text-[11px] uppercase tracking-[0.2em] text-white/50">
          <span className="tabular-nums text-white">{String(count).padStart(2, "0")}</span>
          <div className="relative flex-1 h-px bg-white/15 overflow-hidden">
            <motion.div style={{ width: bar }} className="absolute inset-y-0 left-0 bg-white" />
          </div>
          <span className="tabular-nums">{String(projects.length).padStart(2, "0")}</span>
        </div>
      </div>
    </section>
  );
};

/* phones: no pinning, just a clean vertical list with the same image effect */
const MobileList = () => (
  <div id="projects-gallery" className="mt-4 space-y-16">
    {projects.map((p, i) => (
      <motion.a key={p.name} variants={fadeIn("up", "tween", 0.1 * i, 0.7)} href={p.source_code_link} target="_blank" rel="noreferrer" className="block">
        <DistortImage src={p.image} alt={p.name} className="rounded-[20px] border border-white/[0.08] aspect-[4/3]" />
        <p className="mt-4 font-heromono text-[10px] uppercase tracking-[0.18em] text-white/50">{p.tags.map((t) => t.name).join(" • ")}</p>
        <h3 className="mt-2 font-display font-semibold text-[28px] tracking-[-0.02em] text-white leading-tight">{p.name}</h3>
        <p className="mt-2 text-white/55 text-[14px] leading-[24px]">{p.description}</p>
      </motion.a>
    ))}
  </div>
);

const useIsWide = () => {
  const [wide, setWide] = useState(() => typeof window === "undefined" || window.innerWidth >= 768);
  useEffect(() => {
    const on = () => setWide(window.innerWidth >= 768);
    window.addEventListener("resize", on);
    return () => window.removeEventListener("resize", on);
  }, []);
  return wide;
};

const Works = () => {
  const wide = useIsWide();
  const [hovering, setHovering] = useState(false);
  const bubble = useRef(null);
  const onMove = (e) => {
    if (bubble.current) bubble.current.style.transform = `translate(${e.clientX - 48}px, ${e.clientY - 48}px) scale(${hovering ? 1 : 0})`;
  };

  return (
    <div onMouseMove={onMove}>
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
        <motion.div variants={textVariant()}>
          <ScrambleText text="05 / Selected work" className={styles.sectionSubText} />
          <h2 className={styles.sectionHeadText}>Featured Work</h2>
        </motion.div>
        <motion.p variants={fadeIn("", "", 0.1, 1)} className="font-heromono text-[11px] uppercase tracking-[0.18em] leading-[20px] text-white/50 max-w-[300px] md:text-right">
          A selection of real builds across the full stack, from API to interface.
        </motion.p>
      </div>

      <ExpandingReel image={projects[0]?.image} />

      {wide ? <Gallery onHover={setHovering} /> : <MobileList />}

      {/* "VIEW" bubble that follows the cursor over a project */}
      <div
        ref={bubble}
        className="pointer-events-none fixed left-0 top-0 z-[10001] w-24 h-24 rounded-full bg-white text-black flex items-center justify-center font-heromono text-[11px] uppercase tracking-[0.2em] transition-transform duration-300 ease-out"
        style={{ transform: "scale(0)" }}
      >
        View
      </div>
    </div>
  );
};

export default SectionWrapper(Works, "projects");
