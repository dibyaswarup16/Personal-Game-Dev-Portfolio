"use client";

import { useEffect } from "react";

export function AestheticCursor() {
  useEffect(() => {
    if (!window.matchMedia("(pointer: fine) and (hover: hover)").matches || window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      return;
    }

    const dot = document.createElement("div");
    const ring = document.createElement("div");
    dot.className = "cursor-dot";
    ring.className = "cursor-ring";
    document.body.append(ring, dot);
    document.body.classList.add("aesthetic-cursor");

    let x = window.innerWidth / 2;
    let y = window.innerHeight / 2;
    let rx = x;
    let ry = y;
    let raf = 0;

    function move(event: MouseEvent) {
      x = event.clientX;
      y = event.clientY;
      dot.style.transform = `translate3d(${x}px, ${y}px, 0)`;
    }

    function frame() {
      rx += (x - rx) * 0.22;
      ry += (y - ry) * 0.22;
      ring.style.transform = `translate3d(${rx - ring.offsetWidth / 2}px, ${ry - ring.offsetHeight / 2}px, 0)`;
      raf = requestAnimationFrame(frame);
    }

    function setHover(event: MouseEvent) {
      ring.classList.toggle("is-hovering", Boolean((event.target as Element).closest("a, button, input, textarea, select, .shot, .certificate-card")));
    }

    function click(event: MouseEvent) {
      ring.classList.add("is-clicking");
      window.setTimeout(() => ring.classList.remove("is-clicking"), 130);
      const colors = ["#5ce1e6", "#7cffb2", "#ffb86b"];
      for (let i = 0; i < 9; i++) {
        const spark = document.createElement("span");
        const angle = (Math.PI * 2 * i) / 9;
        const distance = 18 + Math.random() * 22;
        spark.className = "cursor-spark";
        spark.style.left = `${event.clientX - 3}px`;
        spark.style.top = `${event.clientY - 3}px`;
        spark.style.color = colors[i % colors.length];
        spark.style.background = colors[i % colors.length];
        spark.style.setProperty("--tx", `${Math.cos(angle) * distance}px`);
        spark.style.setProperty("--ty", `${Math.sin(angle) * distance}px`);
        document.body.appendChild(spark);
        spark.addEventListener("animationend", () => spark.remove(), { once: true });
        window.setTimeout(() => spark.remove(), 650);
      }
    }

    window.addEventListener("mousemove", move, { passive: true });
    window.addEventListener("mouseover", setHover, { passive: true });
    window.addEventListener("mousedown", click);
    frame();

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("mousemove", move);
      window.removeEventListener("mouseover", setHover);
      window.removeEventListener("mousedown", click);
      document.body.classList.remove("aesthetic-cursor");
      dot.remove();
      ring.remove();
    };
  }, []);

  return null;
}
