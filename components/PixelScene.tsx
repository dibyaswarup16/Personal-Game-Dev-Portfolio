"use client";

import { motion, useScroll, useTransform } from "framer-motion";

export function PixelScene() {
  const { scrollYProgress } = useScroll();
  const y = useTransform(scrollYProgress, [0, 1], [0, -90]);
  const boxY = useTransform(scrollYProgress, [0, 1], [0, -140]);
  const towerY = useTransform(scrollYProgress, [0, 1], [0, -110]);

  return (
    <div className="pointer-events-none absolute inset-x-0 bottom-0 h-56 overflow-hidden">
      <motion.div style={{ y }} className="absolute inset-x-0 bottom-0 h-44 pixel-ground opacity-80" />
      <motion.div
        style={{ y: boxY }}
        className="absolute bottom-16 left-[8%] h-12 w-20 border border-cyan/40 bg-cyan/10 shadow-glow"
      />
      <motion.div
        style={{ y: towerY }}
        className="absolute bottom-20 right-[16%] h-20 w-14 border border-ember/40 bg-ember/10"
      />
      <div className="absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-ink to-transparent" />
    </div>
  );
}
