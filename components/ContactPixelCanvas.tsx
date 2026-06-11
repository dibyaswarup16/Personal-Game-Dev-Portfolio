"use client";

import { useEffect, useRef } from "react";

export function ContactPixelCanvas() {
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

    let width = 0;
    let height = 0;
    let frame = 0;
    let animationFrame = 0;

    const enemies = Array.from({ length: 5 }, (_, index) => ({ x: 420 + index * 170, y: 72 + (index % 2) * 34 }));
    const bullets = Array.from({ length: 7 }, (_, index) => ({ x: 120 + index * 92, y: 92 + (index % 2) * 22 }));

    function resize() {
      const rect = canvas.getBoundingClientRect();
      width = rect.width;
      height = rect.height;
      canvas.width = Math.max(1, Math.floor(width * window.devicePixelRatio));
      canvas.height = Math.max(1, Math.floor(height * window.devicePixelRatio));
      context.setTransform(window.devicePixelRatio, 0, 0, window.devicePixelRatio, 0, 0);
    }

    function rect(x: number, y: number, w: number, h: number, color: string) {
      context.fillStyle = color;
      context.fillRect(Math.round(x / 4) * 4, Math.round(y / 4) * 4, w, h);
    }

    function draw() {
      frame += 1;
      context.clearRect(0, 0, width, height);
      const ground = height - 34;

      for (let x = -40; x < width + 40; x += 24) {
        rect((x - frame * 0.7) % (width + 64), ground, 16, 4, "rgba(92,225,230,0.35)");
      }

      const runnerX = 72;
      const runnerY = ground - 38 + Math.sin(frame * 0.18) * 2;
      rect(runnerX, runnerY, 20, 24, "rgba(124,255,178,0.82)");
      rect(runnerX + 20, runnerY + 8, 14, 8, "rgba(92,225,230,0.72)");
      rect(runnerX + 4, runnerY - 8, 12, 8, "rgba(255,184,107,0.76)");
      rect(runnerX + 2, runnerY + 24, 8, 12, "rgba(124,255,178,0.68)");
      rect(runnerX + 16, runnerY + 24, 8, 12, "rgba(124,255,178,0.68)");

      bullets.forEach((bullet, index) => {
        bullet.x += 4.2 + index * 0.1;
        if (bullet.x > width + 30) {
          bullet.x = 112;
          bullet.y = runnerY + 12 + (index % 3) * 5;
        }
        rect(bullet.x, bullet.y, 12, 4, "rgba(255,184,107,0.8)");
      });

      enemies.forEach((enemy, index) => {
        enemy.x -= 1.2 + index * 0.07;
        if (enemy.x < -40) {
          enemy.x = width + 120 + index * 80;
        }
        const y = ground - enemy.y + Math.sin(frame * 0.08 + index) * 8;
        rect(enemy.x, y, 24, 24, "rgba(255,106,138,0.62)");
        rect(enemy.x + 8, y - 8, 8, 8, "rgba(255,106,138,0.45)");

        if (Math.abs(enemy.x - (runnerX + 160)) < 14) {
          for (let particle = 0; particle < 8; particle += 1) {
            rect(enemy.x + Math.cos(particle) * 18, y + Math.sin(particle) * 18, 4, 4, "rgba(255,184,107,0.72)");
          }
        }
      });

      animationFrame = requestAnimationFrame(draw);
    }

    resize();
    draw();
    window.addEventListener("resize", resize);

    return () => {
      cancelAnimationFrame(animationFrame);
      window.removeEventListener("resize", resize);
    };
  }, []);

  return <canvas ref={canvasRef} className="absolute inset-0 h-full w-full opacity-[0.14] pixelated" aria-hidden="true" />;
}
