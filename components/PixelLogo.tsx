"use client";

export function PixelLogo({ name }: { name: string }) {
  return (
    <span aria-label={name} className="pixel-logo group inline-flex flex-wrap gap-x-2 gap-y-1">
      {name.split(" ").map((word, wordIndex) => (
        <span key={`${word}-${wordIndex}`} className="inline-flex">
          {word.split("").map((letter, index) => (
            <span
              key={`${letter}-${index}`}
              className="pixel-logo-letter"
              style={{ transitionDelay: `${(wordIndex * 4 + index) * 18}ms` }}
            >
              {letter}
            </span>
          ))}
        </span>
      ))}
    </span>
  );
}
