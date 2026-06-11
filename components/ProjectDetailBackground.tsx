"use client";

import { useEffect, useRef } from "react";

export function ProjectDetailBackground() {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const node = ref.current;
    if (!node) {
      return;
    }

    function handlePointer(event: PointerEvent) {
      const x = event.clientX / window.innerWidth - 0.5;
      const y = event.clientY / window.innerHeight - 0.5;
      node.style.setProperty("--px", String(x));
      node.style.setProperty("--py", String(y));
    }

    window.addEventListener("pointermove", handlePointer);
    return () => window.removeEventListener("pointermove", handlePointer);
  }, []);

  return (
    <div ref={ref} className="project-detail-bg" aria-hidden="true">
      <div className="project-bg-grid" />
      <div className="project-bg-skyline skyline-project-back" />
      <div className="project-bg-skyline skyline-project-front" />
      <div className="project-bg-ring ring-a" />
      <div className="project-bg-ring ring-b" />
      <div className="project-bg-panel panel-a" />
      <div className="project-bg-panel panel-b" />
      <div className="project-bg-chip chip-a" />
      <div className="project-bg-chip chip-b" />
      <div className="project-bg-chip chip-c" />
      <div className="project-bg-lane" />
    </div>
  );
}
