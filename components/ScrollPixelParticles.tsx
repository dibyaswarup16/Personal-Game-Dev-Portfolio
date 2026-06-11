"use client";

import { useEffect, useRef } from "react";

type Particle = {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  color: string;
};

export function ScrollPixelParticles() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) {
      return;
    }

    const context = canvas.getContext("2d");
    if (!context) {
      return;
    }

    const particles: Particle[] = [];
    let animationFrame = 0;
    let width = 0;
    let height = 0;
    let lastScrollY = window.scrollY;

    function resize() {
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.floor(width * window.devicePixelRatio);
      canvas.height = Math.floor(height * window.devicePixelRatio);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      context.setTransform(window.devicePixelRatio, 0, 0, window.devicePixelRatio, 0, 0);
    }

    function spawn(count: number) {
      for (let index = 0; index < count; index += 1) {
        particles.push({
          x: Math.random() * width,
          y: Math.random() * height,
          vx: (Math.random() - 0.5) * 0.55,
          vy: -0.35 - Math.random() * 0.9,
          life: 40 + Math.random() * 34,
          color: Math.random() > 0.5 ? "#5CE1E6" : "#FFB86B"
        });
      }
    }

    function handleScroll() {
      const delta = Math.abs(window.scrollY - lastScrollY);
      lastScrollY = window.scrollY;
      if (delta > 6) {
        spawn(Math.min(8, Math.ceil(delta / 60)));
      }
    }

    function draw() {
      context.clearRect(0, 0, width, height);
      for (let index = particles.length - 1; index >= 0; index -= 1) {
        const particle = particles[index];
        particle.x += particle.vx;
        particle.y += particle.vy;
        particle.life -= 1;
        context.globalAlpha = Math.max(0, particle.life / 70) * 0.5;
        context.fillStyle = particle.color;
        context.fillRect(Math.round(particle.x / 4) * 4, Math.round(particle.y / 4) * 4, 4, 4);

        if (particle.life <= 0) {
          particles.splice(index, 1);
        }
      }
      context.globalAlpha = 1;
      animationFrame = requestAnimationFrame(draw);
    }

    resize();
    draw();
    window.addEventListener("resize", resize);
    window.addEventListener("scroll", handleScroll, { passive: true });

    return () => {
      cancelAnimationFrame(animationFrame);
      window.removeEventListener("resize", resize);
      window.removeEventListener("scroll", handleScroll);
    };
  }, []);

  return <canvas ref={canvasRef} className="pointer-events-none fixed inset-0 z-[3]" aria-hidden="true" />;
}
