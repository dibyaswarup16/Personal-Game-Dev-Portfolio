"use client";

import { useState } from "react";
import { ChevronDown } from "lucide-react";
import { splitLines, type CmsProject } from "@/lib/cms";

export function ProjectDetails({ project }: { project: CmsProject }) {
  const groups = [
    [project.learningHeading, splitLines(project.learned)],
    [project.difficultiesHeading, splitLines(project.difficulties)],
    [project.solutionsHeading, splitLines(project.solutions)],
    ["Future Improvements", splitLines(project.future)]
  ] as const;
  const [open, setOpen] = useState(groups[0][0]);

  return (
    <div className="grid gap-4">
      {groups.map(([title, items]) => {
        const isOpen = open === title;

        return (
          <div key={title} className="rounded-lg border border-white/10 bg-white/[0.045]">
            <button
              onClick={() => setOpen(isOpen ? "" : title)}
              className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left font-display text-xl font-black"
              type="button"
            >
              {title}
              <ChevronDown className={`shrink-0 text-cyan transition-transform ${isOpen ? "rotate-180" : ""}`} size={22} />
            </button>
            {isOpen ? (
              <ul className="space-y-3 border-t border-white/10 px-5 py-5 text-white/70">
                {items.map((item) => (
                  <li key={item} className="leading-7">
                    {item}
                  </li>
                ))}
              </ul>
            ) : null}
          </div>
        );
      })}
    </div>
  );
}
