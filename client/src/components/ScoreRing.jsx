import React, { useEffect, useState } from "react";
import { motion, useMotionValue, useSpring, useTransform } from "framer-motion";

// Animated radial score ring. Uses motion values so number and stroke animate together.
const ScoreRing = ({ score, max = 100, size = 120, label }) => {
  const value = Math.max(0, Math.min(max, score ?? 0));
  const radius = size / 2 - 8;
  const circumference = 2 * Math.PI * radius;

  const mv = useMotionValue(0);
  const spring = useSpring(mv, { stiffness: 120, damping: 20 });
  const dash = useTransform(spring, (v) => circumference * (1 - v / max));

  const [display, setDisplay] = useState(Math.round(value));

  useEffect(() => {
    mv.set(value);
  }, [value]);

  useEffect(() => {
    const unsub = spring.onChange((v) => setDisplay(Math.round(v)));
    return () => unsub();
  }, [spring]);

  const color =
    value >= max * 0.75
      ? "#34D399"
      : value >= max * 0.5
        ? "#F5C76C"
        : "#F87171";

  return (
    <div className="flex flex-col items-center gap-2">
      <svg width={size} height={size} className="-rotate-90">
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          stroke="#0b1220"
          strokeWidth="8"
          fill="none"
        />
        <motion.circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          stroke={color}
          strokeWidth="8"
          fill="none"
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={dash}
        />
      </svg>
      <div className="-mt-[4.2rem] flex flex-col items-center">
        <span className="font-mono text-2xl font-semibold text-slate-100 tabular-nums">
          {display}
        </span>
        <span className="font-mono text-[10px] text-muted">/ {max}</span>
      </div>
      {label && (
        <span className="mt-6 text-xs text-muted font-body">{label}</span>
      )}
    </div>
  );
};

export default ScoreRing;
