'use client';

import { useState } from 'react';
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion';

export function LoadingScreen() {
  const [done, setDone] = useState(false);
  const reducedMotion = useReducedMotion();

  return (
    <AnimatePresence>
      {!done && (
        <motion.div
          className="fixed inset-0 z-[10001] flex items-center justify-center bg-[#050505]"
          exit={{ opacity: 0 }}
          transition={{ duration: reducedMotion ? 0 : 0.2, ease: 'easeOut' }}
          aria-hidden="true"
        >
          <div className="grid-bg absolute inset-0 opacity-20" />
          <div className="relative flex flex-col items-center gap-8">
            <motion.div
              className="relative h-24 w-24"
              animate={{ rotate: reducedMotion ? 0 : 360 }}
              transition={{ duration: 2.4, repeat: Infinity, ease: 'linear' }}
            >
              <div className="absolute inset-0 rounded-full border border-white/10" />
              <div className="absolute inset-0 rounded-full border-t-2 border-[#4F8BFF]" />
              <div
                className="absolute inset-2 animate-[spin_3s_linear_infinite_reverse] rounded-full border-b-2 border-[#8A5CFF] motion-reduce:animate-none"
              />
              <div className="absolute inset-0 flex items-center justify-center">
                <span className="font-display text-2xl font-bold text-gradient">
                  AD
                </span>
              </div>
            </motion.div>

            <div className="flex flex-col items-center gap-3">
              <div className="h-[3px] w-56 overflow-hidden rounded-full bg-white/10">
                <motion.div
                  className="h-full origin-left rounded-full"
                  initial={{ scaleX: 0 }}
                  animate={{ scaleX: 1 }}
                  transition={{ duration: reducedMotion ? 0 : 0.65, ease: 'easeOut' }}
                  onAnimationComplete={() => setDone(true)}
                  style={{
                    background:
                      'linear-gradient(90deg, #4F8BFF, #8A5CFF, #7FE7FF)',
                  }}
                />
              </div>
              <span className="font-mono text-xs tracking-widest text-white/40">
                INITIALIZING
              </span>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
