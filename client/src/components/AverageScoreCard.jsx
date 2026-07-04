import React, { useState, useEffect } from "react";
import { motion, useMotionValue, useSpring } from "framer-motion";
import ScoreRing from "./ScoreRing.jsx";

const formatNumber = (v) => Math.round(v);

const AverageScoreCard = ({ score, count }) => {
  const value = score ?? 0;
  const mv = useMotionValue(0);
  const spring = useSpring(mv, { stiffness: 120, damping: 22 });
  const [display, setDisplay] = useState(formatNumber(value));

  useEffect(() => {
    mv.set(value);
  }, [value]);

  useEffect(() => {
    const unsubscribe = spring.onChange((v) => setDisplay(formatNumber(v)));
    return () => unsubscribe();
  }, [spring]);

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.45, ease: "easeOut" }}
      className="p-6 glass-card flex items-center gap-5"
    >
      <div className="flex-shrink-0">
        <ScoreRing score={display} max={100} size={92} />
      </div>

      <div className="flex-1">
        <motion.div
          className="text-xs font-mono text-muted"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.15 }}
        >
          AVERAGE SCORE
        </motion.div>

        <motion.div
          className="mt-1 flex items-baseline gap-3"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.2 }}
        >
          <motion.span className="font-display text-3xl font-semibold text-slate-100 tabular-nums">
            {display}
          </motion.span>
          <span className="text-muted text-xs">/100</span>
        </motion.div>

        <motion.div
          className="text-sm text-slate-300 mt-2"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.3 }}
        >
          {count
            ? `Across ${count} interview${count > 1 ? "s" : ""}`
            : "No completed interviews yet"}
        </motion.div>
      </div>
    </motion.div>
  );
};

export default AverageScoreCard;
