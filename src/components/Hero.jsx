import { Suspense, lazy, useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";

import { socialLinks } from "../constants";
import { INTRO_WORDS } from "../constants/introWords";
import LiquidHero from "./canvas/LiquidHero";

/* three.js and the skeleton load after the hero is up; if they fail, the liquid face speaks instead */
const SkeletonIntro = lazy(() => import("./canvas/SkeletonIntro").catch(() => ({ default: () => null })));
const SKELETON_AFTER_MS = 2500;

const AUDIO_SRC = "/audio/intro.mp3";

/* ── Audio + analyser: drives the face's mouth and the synced subtitles ── */
const useIntroAudio = (ampRef) => {
  const [playing, setPlaying] = useState(false);
  const [time, setTime] = useState(0);
  const audio = useRef(null);
  const ctx = useRef(null);
  const analyser = useRef(null);
  const raf = useRef(0);

  const tick = useCallback(() => {
    const a = audio.current;
    if (analyser.current) {
      const buf = new Uint8Array(analyser.current.fftSize);
      analyser.current.getByteTimeDomainData(buf);
      let sum = 0;
      for (let i = 0; i < buf.length; i++) { const v = (buf[i] - 128) / 128; sum += v * v; }
      ampRef.current = Math.min(1, Math.sqrt(sum / buf.length) * 5);
    }
    if (a) setTime(a.currentTime);
    raf.current = requestAnimationFrame(tick);
  }, [ampRef]);

  const stop = useCallback(() => {
    cancelAnimationFrame(raf.current);
    audio.current?.pause();
    ampRef.current = 0;
    setPlaying(false);
  }, [ampRef]);

  const play = useCallback(async () => {
    if (!audio.current) {
      const a = new Audio(AUDIO_SRC);
      a.crossOrigin = "anonymous";
      a.addEventListener("ended", () => stop());
      audio.current = a;
      try {
        ctx.current = new (window.AudioContext || window.webkitAudioContext)();
        const src = ctx.current.createMediaElementSource(a);
        analyser.current = ctx.current.createAnalyser();
        analyser.current.fftSize = 1024;
        src.connect(analyser.current);
        analyser.current.connect(ctx.current.destination);
      } catch {
        /* no Web Audio: still plays, mouth just won't move */
      }
    }
    await ctx.current?.resume();
    audio.current.currentTime = 0;
    await audio.current.play();
    setPlaying(true);
    cancelAnimationFrame(raf.current);
    raf.current = requestAnimationFrame(tick);
  }, [stop, tick]);

  useEffect(() => () => { cancelAnimationFrame(raf.current); audio.current?.pause(); ctx.current?.close(); }, []);

  return { playing, time, play, stop };
};

/* ── Subtitles: a sliding window of words, the current one lit ── */
const Subtitles = ({ time }) => {
  let idx = INTRO_WORDS.findIndex(([, s, e]) => time >= s && time < e + 0.08);
  if (idx === -1) idx = INTRO_WORDS.findIndex(([, s]) => s > time) - 1;
  if (idx < 0) idx = 0;
  /* show the sentence the current word belongs to */
  let start = idx;
  while (start > 0 && !/[.]$/.test(INTRO_WORDS[start - 1][0])) start--;
  let end = idx;
  while (end < INTRO_WORDS.length - 1 && !/[.]$/.test(INTRO_WORDS[end][0])) end++;

  return (
    <p className="font-heromono text-[18px] sm:text-[26px] leading-[1.35] text-white/30">
      {INTRO_WORDS.slice(start, end + 1).map(([w, s], i) => {
        const k = start + i;
        return (
          <span key={k} className={`transition-colors duration-150 ${k < idx || time >= s ? "text-[#F4F3F0]" : ""}`}>
            {w}{" "}
          </span>
        );
      })}
    </p>
  );
};

/* ── The coin: a tiny chrome face you tap to wake the clone ── */
const FaceCoin = ({ onClick, playing }) => (
  <button
    onClick={onClick}
    aria-label={playing ? "Stop intro" : "Start intro"}
    className="relative w-[84px] h-[84px] sm:w-[104px] sm:h-[104px] rounded-full shrink-0 group"
  >
    <span className="absolute -inset-3 rounded-full border border-dashed border-white/15 animate-[spin_30s_linear_infinite]" />
    {playing && <span className="absolute -inset-1 rounded-full border border-white/40 animate-ping" />}
    <span
      className="absolute inset-0 rounded-full overflow-hidden border border-white/25 transition-transform duration-500 group-hover:scale-105"
      style={{
        background:
          "radial-gradient(circle at 35% 28%, #ffffff 0%, #b9bcc4 14%, #3a3d45 42%, #0b0c0f 70%), radial-gradient(circle at 70% 80%, rgba(255,255,255,.35), transparent 40%)",
        boxShadow: "inset 0 -10px 24px rgba(0,0,0,.8), inset 0 6px 14px rgba(255,255,255,.25), 0 0 40px rgba(255,255,255,.08)",
      }}
    >
      {/* minimal embossed face */}
      <svg viewBox="0 0 100 100" className="absolute inset-0 w-full h-full opacity-70 mix-blend-screen">
        <ellipse cx="50" cy="52" rx="22" ry="29" fill="none" stroke="rgba(255,255,255,.35)" strokeWidth="1.2" />
        <ellipse cx="41" cy="46" rx="4" ry={playing ? 2.5 : 2} fill="rgba(255,255,255,.75)" />
        <ellipse cx="59" cy="46" rx="4" ry={playing ? 2.5 : 2} fill="rgba(255,255,255,.75)" />
        <path d="M50 48 L48 58 L52 58" fill="none" stroke="rgba(255,255,255,.4)" strokeWidth="1" />
        <ellipse cx="50" cy="66" rx="7" ry={playing ? 3.5 : 1.2} fill="rgba(255,255,255,.55)">
          {playing && <animate attributeName="ry" values="1;4;2;3.5;1" dur="0.5s" repeatCount="indefinite" />}
        </ellipse>
      </svg>
    </span>
  </button>
);

const Hero = () => {
  const riseRef = useRef(0);
  const ampRef = useRef(0);
  const skeletonReady = useRef(false);
  const sectionRef = useRef(null);
  const [loadSkeleton, setLoadSkeleton] = useState(false);
  const { playing, time, play, stop } = useIntroAudio(ampRef);

  const toggle = useCallback(() => {
    if (playing) stop();
    else play().catch(() => {});
  }, [playing, play, stop]);

  useEffect(() => {
    const id = setTimeout(() => setLoadSkeleton(true), SKELETON_AFTER_MS);
    return () => clearTimeout(id);
  }, []);

  /* the skeleton rises while speaking and sinks back afterwards */
  useEffect(() => {
    riseRef.current = playing ? 1 : 0;
    if (playing) setLoadSkeleton(true);
  }, [playing]);

  /* [ SPACE ] wakes the face while the hero is on screen */
  useEffect(() => {
    const onKey = (e) => {
      if (e.code !== "Space" || e.target.closest("input, textarea, button, [contenteditable]")) return;
      const r = sectionRef.current?.getBoundingClientRect();
      if (!r || r.bottom < window.innerHeight * 0.5) return;
      e.preventDefault();
      toggle();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [toggle]);

  const ease = [0.22, 1, 0.36, 1];

  return (
    <section ref={sectionRef} className="relative w-full h-[100svh] min-h-[620px] overflow-hidden bg-black">
      {/* liquid pool */}
      <div className="absolute inset-0">
        <LiquidHero riseRef={riseRef} ampRef={ampRef} standInRef={skeletonReady} />
        {loadSkeleton && (
          <Suspense fallback={null}>
            <SkeletonIntro riseRef={riseRef} ampRef={ampRef} readyRef={skeletonReady} />
          </Suspense>
        )}
      </div>

      {/* top-left status */}
      <div className="absolute top-[92px] left-0 right-0 z-10 px-6 sm:px-12 flex items-center justify-between font-heromono text-[11px] uppercase tracking-[0.18em] text-white/60">
        <button onClick={toggle} className="hover:text-white transition-colors">
          [ {playing ? "Sound on · playing" : "Sound on"} ]
        </button>
        <span className="hidden sm:flex items-center gap-2">
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" /> Available for work
        </span>
      </div>

      {/* bottom panel */}
      <div className="absolute bottom-0 left-0 right-0 z-10 px-6 sm:px-12 pb-8 sm:pb-12">
        <div className="h-px w-full bg-white/15 mb-5" />
        <div className="flex flex-col md:flex-row md:items-end gap-8 justify-between">
          <div className="max-w-[760px] min-h-[120px]">
            <p className="font-heromono text-[10px] uppercase tracking-[0.25em] text-white/45 mb-3">
              {playing ? "Speaking" : "Statement"}
            </p>
            <AnimatePresence mode="wait">
              {playing ? (
                <motion.div key="subs" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.4, ease }}>
                  <Subtitles time={time} />
                </motion.div>
              ) : (
                <motion.h1
                  key="statement"
                  initial={{ opacity: 0, y: 14 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.8, delay: 0.2, ease }}
                  className="font-heromono text-[#F4F3F0] text-[20px] sm:text-[28px] lg:text-[32px] leading-[1.3]"
                >
                  I&apos;m Aman. I build full stack products people rely on: the API, the database, and the interface.{" "}
                  <span className="text-white/45">Built with code, sharpened with AI.</span>
                </motion.h1>
              )}
            </AnimatePresence>
            <div className="mt-5 flex gap-5 font-heromono text-[11px] uppercase tracking-[0.18em]">
              <a href={socialLinks.github} target="_blank" rel="noreferrer" className="text-white/55 hover:text-white underline underline-offset-4">GitHub</a>
              <a href={socialLinks.linkedin} target="_blank" rel="noreferrer" className="text-white/55 hover:text-white underline underline-offset-4">LinkedIn</a>
              <a href="#contact" className="text-white/55 hover:text-white underline underline-offset-4">Contact</a>
            </div>
          </div>

          <div className="flex items-center gap-5 self-end">
            <div className="text-right">
              <p className="font-heromono text-[13px] sm:text-[14px] font-semibold uppercase tracking-[0.18em] text-white">
                {playing ? "Listening…" : "Start intro"}
              </p>
              <p className="font-heromono text-[11px] text-white/50 mt-1">A liquid me. It talks, out loud.</p>
              <p className="hidden sm:block font-heromono text-[10px] uppercase tracking-[0.18em] text-white/30 mt-1">
                [ Space ] or tap the face
              </p>
            </div>
            <FaceCoin onClick={toggle} playing={playing} />
          </div>
        </div>
      </div>
    </section>
  );
};

export default Hero;
