"use client";

import { useState } from "react";

export function ScreenshotGrid({ title, screenshots }: { title: string; screenshots: string[] }) {
  const [selected, setSelected] = useState<string | null>(null);
  const items = screenshots.slice(0, 4);
  const paddedItems = [...items, ...Array.from({ length: Math.max(0, 4 - items.length) }, (_, index) => `Screenshot ${items.length + index + 1}`)];

  return (
    <>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {paddedItems.map((image, index) => (
          <button
            key={`${image}-${index}`}
            onClick={() => setSelected(image)}
            className="tilt-frame-right aspect-[16/10] min-h-0 min-w-0 overflow-hidden rounded-md border border-white/10 bg-gradient-to-br from-cyan/18 to-white/[0.04] p-2 text-left transition hover:border-cyan/50"
            type="button"
          >
            {image.startsWith("data:") ? (
              <img src={image} alt={`${title} screenshot ${index + 1}`} className="h-full w-full rounded bg-black/20 object-contain" />
            ) : (
              <>
                <p className="font-display text-xs font-bold uppercase tracking-[0.16em] text-white/50">Screenshot</p>
                <p className="mt-3 font-display text-sm font-black text-white sm:mt-5">{image}</p>
              </>
            )}
          </button>
        ))}
      </div>

      {selected ? (
        <button
          onClick={() => setSelected(null)}
          className="fixed inset-0 z-50 grid place-items-center bg-black/82 p-5 backdrop-blur-sm"
          type="button"
        >
          <span className="sr-only">Close screenshot preview</span>
          {selected.startsWith("data:") ? (
            <img src={selected} alt={`${title} expanded screenshot`} className="max-h-[86vh] max-w-[92vw] rounded-lg border border-white/15 object-contain" />
          ) : (
            <span className="glass max-w-2xl rounded-lg p-10 font-display text-4xl font-black">{selected}</span>
          )}
        </button>
      ) : null}
    </>
  );
}
