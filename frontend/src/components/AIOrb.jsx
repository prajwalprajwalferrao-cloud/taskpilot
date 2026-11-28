import React from 'react';
import { motion } from 'framer-motion';

export default function AIOrb({ state = 'idle', size = 'md', onClick }) {
  // Size presets
  const sizeMap = {
    sm: { container: 'w-10 h-10', core: 'w-6 h-6', ring1: 'w-9 h-9', ring2: 'w-10 h-10' },
    md: { container: 'w-24 h-24', core: 'w-14 h-14', ring1: 'w-20 h-20', ring2: 'w-24 h-24' },
    lg: { container: 'w-40 h-40', core: 'w-24 h-24', ring1: 'w-32 h-32', ring2: 'w-38 h-38' },
  };

  const s = sizeMap[size] || sizeMap.md;

  // State color configurations
  const colorMap = {
    idle: {
      gradient: 'from-cyan-400 via-indigo-500 to-purple-600',
      glow: 'rgba(6, 182, 212, 0.45)',
      ringBorder: 'border-cyan-400/30',
      label: 'Core Synchronized',
    },
    thinking: {
      gradient: 'from-cyan-300 via-blue-500 to-violet-500',
      glow: 'rgba(6, 182, 212, 0.8)',
      ringBorder: 'border-cyan-300/60',
      label: 'Neural Processing...',
    },
    approval: {
      gradient: 'from-amber-400 via-orange-500 to-rose-500',
      glow: 'rgba(245, 158, 11, 0.7)',
      ringBorder: 'border-amber-400/50',
      label: 'Authorization Gate',
    },
    executing: {
      gradient: 'from-emerald-400 via-teal-500 to-cyan-500',
      glow: 'rgba(16, 185, 129, 0.7)',
      ringBorder: 'border-emerald-400/50',
      label: 'Autonomous Execution',
    },
  };

  const cfg = colorMap[state] || colorMap.idle;
  const isThinking = state === 'thinking';

  return (
    <div
      onClick={onClick}
      className={`relative ${s.container} flex items-center justify-center cursor-pointer group select-none`}
    >
      {/* Outer Glow Halo */}
      <motion.div
        animate={{
          scale: isThinking ? [1, 1.25, 1] : [1, 1.08, 1],
          opacity: isThinking ? [0.6, 0.9, 0.6] : [0.4, 0.65, 0.4],
        }}
        transition={{
          duration: isThinking ? 1.4 : 3.5,
          repeat: Infinity,
          ease: 'easeInOut',
        }}
        style={{ background: cfg.glow }}
        className="absolute inset-0 rounded-full blur-xl -z-10"
      />

      {/* Orbital Ring 1 - Clockwise */}
      <motion.div
        animate={{ rotate: 360 }}
        transition={{
          duration: isThinking ? 3 : 12,
          repeat: Infinity,
          ease: 'linear',
        }}
        className={`absolute ${s.ring1} rounded-full border border-dashed ${cfg.ringBorder} opacity-60`}
      />

      {/* Orbital Ring 2 - Counter-Clockwise */}
      <motion.div
        animate={{ rotate: -360 }}
        transition={{
          duration: isThinking ? 4 : 16,
          repeat: Infinity,
          ease: 'linear',
        }}
        className={`absolute ${s.ring2} rounded-full border border-dotted ${cfg.ringBorder} opacity-40`}
      />

      {/* Pulsing Energy Core */}
      <motion.div
        animate={{
          scale: isThinking ? [0.95, 1.12, 0.95] : [0.98, 1.04, 0.98],
          boxShadow: [
            `0 0 20px ${cfg.glow}`,
            `0 0 40px ${cfg.glow}`,
            `0 0 20px ${cfg.glow}`,
          ],
        }}
        transition={{
          duration: isThinking ? 1.2 : 2.8,
          repeat: Infinity,
          ease: 'easeInOut',
        }}
        className={`${s.core} rounded-full bg-gradient-to-tr ${cfg.gradient} relative flex items-center justify-center overflow-hidden border border-white/40 shadow-lg`}
      >
        {/* Core Inner Swirl Highlights */}
        <motion.div
          animate={{ rotate: 360 }}
          transition={{ duration: 6, repeat: Infinity, ease: 'linear' }}
          className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-white/60 via-transparent to-transparent opacity-50"
        />
        {/* Center Sparkle Point */}
        <div className="w-2.5 h-2.5 rounded-full bg-white shadow-[0_0_12px_#fff] z-10" />
      </motion.div>
    </div>
  );
}
