"use client";

import { useEffect, useRef } from "react";

export function HeroRetroStage() {
  const stageRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const stage = stageRef.current;
    if (!stage) {
      return;
    }

    function handlePointer(event: PointerEvent) {
      const rect = stage.getBoundingClientRect();
      const x = (event.clientX - rect.left) / rect.width - 0.5;
      const y = (event.clientY - rect.top) / rect.height - 0.5;
      stage.style.setProperty("--mx", String(x));
      stage.style.setProperty("--my", String(y));
    }

    window.addEventListener("pointermove", handlePointer);
    return () => window.removeEventListener("pointermove", handlePointer);
  }, []);

  return (
    <div ref={stageRef} className="hero-retro-stage" aria-hidden="true">
      <div className="hero-parallax hero-skyline skyline-back" />
      <div className="hero-parallax hero-skyline skyline-front" />
      <div className="hero-orbit hero-coin coin-a" />
      <div className="hero-orbit hero-coin coin-b" />
      <div className="hero-orbit hero-cube cube-a" />
      <div className="hero-orbit hero-cube cube-b" />
      <div className="hero-crt-frame" />
    </div>
  );
}
