"use client";

import React, { useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { usePomodoroStore } from "@/store/usePomodoroStore";
import { useAudio } from "@/hooks/useAudio";
import { Play, Pause, RotateCcw, Bluetooth, Bell, Battery } from "lucide-react";

const padNumber = (num: number) => String(num).padStart(2, "0");

// Card background: dark charcoal-slate, not pure black — gives the physical "flap" look
const CARD_BG = "#1e2a3e";
const SCREEN_BG = "#0c1018";

const FlapDigit = ({ digit }: { digit: string }) => (
  <div
    className="relative overflow-hidden rounded-[5px]"
    style={{ width: 50, height: 66, perspective: "500px", backgroundColor: CARD_BG }}
  >
    {/* Background digit */}
    <div
      className="absolute inset-0 flex items-center justify-center font-mono font-bold tabular-nums text-[#4ade80]"
      style={{ fontSize: 56 }}
    >
      {digit}
    </div>

    {/* Middle seam — thick and visible like a real split-flap mechanism */}
    <div className="absolute top-1/2 inset-x-0 z-10" style={{ height: 3, backgroundColor: SCREEN_BG, marginTop: -1 }} />

    {/* Animated top flap */}
    <AnimatePresence mode="popLayout">
      <motion.div
        key={digit}
        initial={{ rotateX: -90, opacity: 0 }}
        animate={{ rotateX: 0, opacity: 1 }}
        exit={{ rotateX: 90, opacity: 0 }}
        transition={{ duration: 0.45, type: "spring", stiffness: 120, damping: 14 }}
        className="absolute inset-0 flex items-center justify-center font-mono font-bold tabular-nums text-[#4ade80] origin-bottom"
        style={{
          fontSize: 56,
          backgroundColor: CARD_BG,
          backfaceVisibility: "hidden",
          clipPath: "inset(0 0 50% 0)",
        }}
      >
        {digit}
      </motion.div>
    </AnimatePresence>

    {/* Static bottom half */}
    <div
      className="absolute inset-0 flex items-center justify-center font-mono font-bold tabular-nums text-[#4ade80]"
      style={{ fontSize: 56, clipPath: "inset(50% 0 0 0)" }}
    >
      {digit}
    </div>
  </div>
);

const RAINBOW = [
  "#2dd4bf", "#22d3ee", "#60a5fa", "#818cf8", "#a78bfa",
  "#c084fc", "#e879f9", "#f472b6", "#fb7185", "#f87171",
  "#fb923c", "#fbbf24", "#facc15", "#a3e635", "#4ade80",
  "#2dd4bf", "#22d3ee", "#60a5fa", "#818cf8", "#a78bfa",
  "#c084fc", "#e879f9", "#f472b6", "#fb7185", "#f87171",
  "#fb923c", "#fbbf24", "#facc15",
];

const MODE_COLOR: Record<string, string> = {
  work: "#f87171",
  shortBreak: "#34d399",
  longBreak: "#60a5fa",
};

const LEDRing = ({ progress, mode }: { progress: number; mode: string }) => {
  const DOTS = 28;
  const CX = 180;
  const CY = 180;
  const R = 160;
  const DR = 6;
  const activeDots = Math.round(progress * DOTS);
  const activeColor = MODE_COLOR[mode] ?? "#f87171";

  return (
    <svg
      viewBox="0 0 360 360"
      className="absolute inset-0 w-full h-full pointer-events-none"
    >
      {Array.from({ length: DOTS }, (_, i) => {
        const angle = (i / DOTS) * 2 * Math.PI - Math.PI / 2;
        const x = CX + R * Math.cos(angle);
        const y = CY + R * Math.sin(angle);
        const active = i < activeDots;
        return (
          <circle
            key={i}
            cx={x}
            cy={y}
            r={DR}
            fill={active ? activeColor : RAINBOW[i]}
            opacity={active ? 1 : 0.2}
          />
        );
      })}
    </svg>
  );
};

export const SplitFlapTimer = () => {
  const {
    timeLeft,
    isRunning,
    mode,
    workDuration,
    shortBreakDuration,
    longBreakDuration,
    setTimeLeft,
    toggleTimer,
    resetTimer,
    completeSession,
  } = usePomodoroStore();

  const { playBell } = useAudio();

  // Store the wall-clock deadline so browser tab throttling doesn't matter.
  // When the tab is backgrounded, Date.now() still advances correctly.
  const deadlineRef = useRef<number | null>(null);

  useEffect(() => {
    if (!isRunning) {
      deadlineRef.current = null;
      return;
    }

    // Anchor to real time when starting/resuming
    deadlineRef.current = Date.now() + timeLeft * 1000;

    const id = setInterval(() => {
      if (!deadlineRef.current) return;
      const remaining = Math.max(0, Math.ceil((deadlineRef.current - Date.now()) / 1000));
      if (remaining <= 0) {
        deadlineRef.current = null;
        setTimeLeft(0);
        playBell();
        completeSession();
      } else {
        setTimeLeft(remaining);
      }
    }, 300); // 300 ms — responsive when returning from another tab

    return () => clearInterval(id);
    // timeLeft is intentionally read only once (at start) to set the deadline.
    // setTimeLeft, playBell, completeSession are stable refs.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isRunning]);

  const minutes = Math.floor(timeLeft / 60);
  const seconds = timeLeft % 60;
  const minStr = padNumber(minutes);
  const secStr = padNumber(seconds);

  // Keep browser tab in sync with the countdown
  useEffect(() => {
    const modeNames: Record<string, string> = {
      work: "Focus",
      shortBreak: "Break",
      longBreak: "Rest",
    };
    document.title = `${minStr}:${secStr} — ${modeNames[mode]} | Pomodoro`;
    return () => { document.title = "Pomodoro"; };
  }, [minStr, secStr, mode]);

  const totalDuration =
    mode === "work"
      ? workDuration
      : mode === "shortBreak"
      ? shortBreakDuration
      : longBreakDuration;
  const progress = totalDuration > 0 ? timeLeft / totalDuration : 0;

  const modeLabel: Record<string, string> = {
    work: "◆ Deep Focus",
    shortBreak: "◆ Short Reset",
    longBreak: "◆ Deep Rest",
  };

  return (
    <div className="flex flex-col items-center justify-center gap-8 w-full select-none">
      {/* White device body */}
      <div className="bg-linear-to-b from-white to-zinc-100 dark:from-zinc-200 dark:to-zinc-300 rounded-[2.5rem] shadow-2xl shadow-black/20 p-8 flex flex-col items-center">
        {/* LED ring + screen container */}
        <div className="relative" style={{ width: 360, height: 360 }}>
          <LEDRing progress={progress} mode={mode} />

          {/* Dark circular screen — inset 44px, giving ~18px gap from LED dot edges */}
          <div
            className="absolute rounded-full flex flex-col items-center justify-center gap-3 overflow-hidden"
            style={{ inset: 44, backgroundColor: SCREEN_BG }}
          >
            {/* Status icons */}
            <div className="flex items-center gap-3">
              <Bluetooth className="w-3.5 h-3.5" style={{ color: "rgba(74,222,128,0.4)" }} />
              <Bell className="w-3.5 h-3.5" style={{ color: "rgba(74,222,128,0.4)" }} />
              <Battery className="w-3.5 h-3.5" style={{ color: "rgba(74,222,128,0.4)" }} />
            </div>

            {/* Flip digits — gap-[3px] keeps cards close like a real board */}
            <div className="flex items-center gap-[3px]">
              <FlapDigit digit={minStr[0]} />
              <FlapDigit digit={minStr[1]} />

              {/* Colon separator */}
              <div className="flex flex-col gap-2 mx-2">
                <motion.div
                  animate={{ opacity: isRunning ? [1, 0.15, 1] : 0.4 }}
                  transition={{ duration: 1, repeat: Infinity, ease: "easeInOut" }}
                  className="w-[7px] h-[7px] rounded-full bg-[#4ade80]"
                />
                <motion.div
                  animate={{ opacity: isRunning ? [1, 0.15, 1] : 0.4 }}
                  transition={{ duration: 1, repeat: Infinity, ease: "easeInOut", delay: 0.1 }}
                  className="w-[7px] h-[7px] rounded-full bg-[#4ade80]"
                />
              </div>

              <FlapDigit digit={secStr[0]} />
              <FlapDigit digit={secStr[1]} />
            </div>

            {/* Mode label */}
            <span
              className="text-[12px] font-semibold tracking-widest uppercase"
              style={{ color: MODE_COLOR[mode] }}
            >
              {modeLabel[mode]}
            </span>
          </div>
        </div>
      </div>

      {/* Controls */}
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2, duration: 0.6 }}
        className="flex items-center gap-4"
      >
        <button
          onClick={toggleTimer}
          className="flex items-center justify-center w-16 h-16 rounded-full bg-zinc-900 dark:bg-zinc-800 text-white shadow-lg hover:scale-105 active:scale-95 transition-all duration-200"
        >
          {isRunning ? (
            <Pause className="w-6 h-6 fill-current" />
          ) : (
            <Play className="w-6 h-6 ml-1 fill-current" />
          )}
        </button>

        <button
          onClick={resetTimer}
          className="flex items-center justify-center w-12 h-12 rounded-full bg-white dark:bg-zinc-900 text-zinc-500 dark:text-zinc-400 border border-zinc-200 dark:border-zinc-800 hover:text-zinc-900 dark:hover:text-white hover:rotate-180 transition-all duration-500 shadow-sm"
          title="Reset Timer"
        >
          <RotateCcw className="w-5 h-5" />
        </button>
      </motion.div>
    </div>
  );
};
