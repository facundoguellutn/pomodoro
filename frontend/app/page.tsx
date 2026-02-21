"use client";

import { SplitFlapTimer } from "@/components/SplitFlapTimer";
import { Button } from "@/components/ui/button";
import { Moon, Sun, ArrowDown } from "lucide-react";
import { useTheme } from "next-themes";
import { useState, useEffect } from "react";
import { motion, AnimatePresence, useScroll, useTransform } from "framer-motion";
import { usePomodoroStore } from "@/store/usePomodoroStore";

export default function Home() {
  const { theme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);
  const { isRunning } = usePomodoroStore();
  const { scrollYProgress } = useScroll();
  const y1 = useTransform(scrollYProgress, [0, 1], [0, 200]);

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) return null;

  return (
    <div className="relative min-h-screen bg-[#f3f3f1] dark:bg-[#0a0a0a] text-zinc-900 dark:text-zinc-50 font-sans selection:bg-zinc-900 selection:text-white dark:selection:bg-white dark:selection:text-black overflow-x-hidden">

      {/* Noise Overlay */}
      <div
        className="fixed inset-0 pointer-events-none opacity-[0.4] mix-blend-overlay z-50"
        style={{ backgroundImage: "url('data:image/svg+xml,%3Csvg viewBox=%220 0 200 200%22 xmlns=%22http://www.w3.org/2000/svg%22%3E%3Cfilter id=%22noiseFilter%22%3E%3CfeTurbulence type=%22fractalNoise%22 baseFrequency=%220.85%22 numOctaves=%223%22 stitchTiles=%22stitch%22/%3E%3C/filter%3E%3Crect width=%22100%25%22 height=%22100%25%22 filter=%22url(%23noiseFilter)%22/%3E%3C/svg%3E')" }}
      />

      {/* Grid Background */}
      <div className="fixed inset-0 pointer-events-none bg-[linear-gradient(to_right,#80808012_1px,transparent_1px),linear-gradient(to_bottom,#80808012_1px,transparent_1px)] bg-[size:24px_24px] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_0%,#000_70%,transparent_100%)]" />

      {/* Header */}
      <header className="fixed top-0 w-full p-6 md:p-8 flex justify-between items-center z-50 mix-blend-difference text-white">
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 1, ease: [0.16, 1, 0.3, 1] }}
          className="flex items-center gap-4"
        >
          <div className="text-xl md:text-2xl font-bold tracking-tighter uppercase font-sans">
            POMO_DORO <span className="text-zinc-500 font-mono text-sm ml-2 font-normal">v1.0</span>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 1, delay: 0.1, ease: [0.16, 1, 0.3, 1] }}
          className="flex items-center gap-4 font-mono text-sm"
        >
          <button
            onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
            className="hover:text-zinc-400 transition-colors uppercase flex items-center gap-2"
          >
            {theme === "dark" ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            <span className="hidden md:inline">{theme === "dark" ? 'LGT_MD' : 'DRK_MD'}</span>
          </button>
        </motion.div>
      </header>

      {/* Hero Section */}
      <section className="relative min-h-[100svh] flex flex-col items-center justify-center pt-20 px-4 md:px-8">

        {/* Glow behind timer */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-emerald-500/10 dark:bg-emerald-500/5 blur-[120px] rounded-full pointer-events-none" />

        <div className={`w-full max-w-7xl mx-auto flex flex-col lg:flex-row gap-12 lg:gap-8 items-center ${isRunning ? 'justify-center' : ''}`}>

          {/* Text column — exits when timer starts */}
          {/* mode="popLayout" removes text from flex flow immediately on exit,
              so the timer layout animation starts at the same time as the text fade */}
          <AnimatePresence initial={false} mode="popLayout">
            {!isRunning && (
              <motion.div
                key="hero-text"
                initial={{ opacity: 0, x: 40 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -60, filter: "blur(8px)" }}
                transition={{ duration: 0.45, ease: [0.4, 0, 1, 1] }}
                className="flex-1 flex flex-col items-start justify-center text-left z-10 order-2 lg:order-1"
              >
                <motion.div
                  initial={{ opacity: 0, y: 40 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 1.2, ease: [0.16, 1, 0.3, 1], delay: 0.2 }}
                  className="inline-flex items-center gap-3 px-3 py-1 border border-zinc-300 dark:border-zinc-800 rounded-full mb-8"
                >
                  <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                  <span className="font-mono text-xs uppercase tracking-widest font-semibold">System Active</span>
                </motion.div>

                <motion.h1
                  initial={{ opacity: 0, y: 40 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 1.2, ease: [0.16, 1, 0.3, 1], delay: 0.3 }}
                  className="text-6xl md:text-8xl lg:text-[10rem] font-bold tracking-tighter leading-[0.85] font-sans uppercase mb-6"
                >
                  Deep <br/> <span className="text-transparent bg-clip-text bg-linear-to-r from-zinc-800 to-zinc-400 dark:from-zinc-100 dark:to-zinc-600">Focus.</span>
                </motion.h1>

                <motion.p
                  initial={{ opacity: 0, y: 40 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 1.2, ease: [0.16, 1, 0.3, 1], delay: 0.4 }}
                  className="text-lg md:text-xl text-zinc-600 dark:text-zinc-400 max-w-md font-mono mb-10 leading-relaxed"
                >
                  A brutalist, distraction-free environment engineered to maximize cognitive output and protect your attention.
                </motion.p>

                <motion.div
                  initial={{ opacity: 0, y: 40 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 1.2, ease: [0.16, 1, 0.3, 1], delay: 0.5 }}
                >
                  <Button
                    onClick={() => window.scrollTo({ top: window.innerHeight, behavior: 'smooth' })}
                    className="rounded-none bg-zinc-900 dark:bg-white text-white dark:text-zinc-900 hover:bg-zinc-800 dark:hover:bg-zinc-200 h-14 px-8 font-mono uppercase tracking-widest text-sm transition-all shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] dark:shadow-[4px_4px_0px_0px_rgba(255,255,255,0.2)] hover:translate-x-[2px] hover:translate-y-[2px] hover:shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] dark:hover:shadow-[2px_2px_0px_0px_rgba(255,255,255,0.2)]"
                  >
                    Initiate Protocol
                  </Button>
                </motion.div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Timer column — glides to center when text exits (spring feels organic) */}
          <motion.div
            layout
            initial={{ opacity: 0, scale: 0.9, filter: "blur(20px)" }}
            animate={{ opacity: 1, scale: 1, filter: "blur(0px)" }}
            transition={{
              duration: 1.5,
              ease: [0.16, 1, 0.3, 1],
              layout: { type: "spring", stiffness: 55, damping: 20, mass: 1 },
            }}
            className="relative z-20 flex justify-center order-1 lg:order-2"
          >
            <div className="relative">
              {/* Decorative corner brackets — fade out when running */}
              <AnimatePresence>
                {!isRunning && (
                  <motion.div
                    key="corners"
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.15 }}
                    className="absolute inset-0 pointer-events-none"
                  >
                    <div className="absolute -top-4 -left-4 w-8 h-8 border-t-2 border-l-2 border-zinc-900 dark:border-white opacity-20" />
                    <div className="absolute -top-4 -right-4 w-8 h-8 border-t-2 border-r-2 border-zinc-900 dark:border-white opacity-20" />
                    <div className="absolute -bottom-4 -left-4 w-8 h-8 border-b-2 border-l-2 border-zinc-900 dark:border-white opacity-20" />
                    <div className="absolute -bottom-4 -right-4 w-8 h-8 border-b-2 border-r-2 border-zinc-900 dark:border-white opacity-20" />
                  </motion.div>
                )}
              </AnimatePresence>

              <SplitFlapTimer />
            </div>
          </motion.div>

        </div>

        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: isRunning ? 0 : 1 }}
          transition={{ delay: isRunning ? 0 : 2, duration: 1 }}
          className="absolute bottom-8 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2 text-zinc-400 font-mono text-xs uppercase tracking-widest pointer-events-none"
        >
          <span>Scroll down</span>
          <ArrowDown className="w-4 h-4 animate-bounce" />
        </motion.div>
      </section>

      {/* Info Section */}
      <section className="min-h-[70svh] bg-zinc-900 dark:bg-[#050505] text-white flex items-center py-24 relative overflow-hidden">

        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 text-[15vw] font-bold tracking-tighter leading-none opacity-5 whitespace-nowrap font-sans uppercase pointer-events-none">
          FLOW STATE
        </div>

        <div className="w-full max-w-7xl mx-auto px-6 md:px-8 relative z-10">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-12 md:gap-8">

            <motion.div
              initial={{ opacity: 0, y: 50 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-100px" }}
              transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
              className="flex flex-col gap-6 group"
            >
              <div className="text-4xl font-sans font-light text-zinc-500 group-hover:text-emerald-400 transition-colors">01</div>
              <h3 className="text-2xl font-bold font-sans uppercase tracking-tight">The Method</h3>
              <p className="font-mono text-sm text-zinc-400 leading-relaxed">
                25 minutes of undivided attention followed by 5 minutes of rest. This rhythmic cycle prevents cognitive fatigue and maintains peak performance throughout the day.
              </p>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 50 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-100px" }}
              transition={{ duration: 0.8, delay: 0.1, ease: [0.16, 1, 0.3, 1] }}
              className="flex flex-col gap-6 group"
            >
              <div className="text-4xl font-sans font-light text-zinc-500 group-hover:text-blue-400 transition-colors">02</div>
              <h3 className="text-2xl font-bold font-sans uppercase tracking-tight">Tactile Feedback</h3>
              <p className="font-mono text-sm text-zinc-400 leading-relaxed">
                Mechanical split-flap displays provide physical anchoring in the digital space. The motion makes time passing tangible and deliberate.
              </p>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 50 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-100px" }}
              transition={{ duration: 0.8, delay: 0.2, ease: [0.16, 1, 0.3, 1] }}
              className="flex flex-col gap-6 group"
            >
              <div className="text-4xl font-sans font-light text-zinc-500 group-hover:text-amber-400 transition-colors">03</div>
              <h3 className="text-2xl font-bold font-sans uppercase tracking-tight">Flow State</h3>
              <p className="font-mono text-sm text-zinc-400 leading-relaxed">
                A distraction-free interface that disappears when you start working, leaving only what matters — your remaining time.
              </p>
            </motion.div>

          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-12 px-6 md:px-8 flex flex-col md:flex-row justify-between items-center gap-6 font-mono text-xs uppercase tracking-widest border-t border-zinc-200 dark:border-zinc-900">
        <div>© {new Date().getFullYear()} POMO_DORO</div>
        <div className="flex gap-8">
          <a href="#" className="hover:text-emerald-500 transition-colors">Twitter</a>
          <a href="#" className="hover:text-emerald-500 transition-colors">GitHub</a>
        </div>
        <div className="text-zinc-500">Built for deep work</div>
      </footer>

    </div>
  );
}
