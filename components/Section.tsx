import { ReactNode } from "react";

export function Section({
  id,
  eyebrow,
  title,
  children
}: {
  id: string;
  eyebrow: string;
  title: string;
  children: ReactNode;
}) {
  return (
    <section id={id} className="relative z-10 mx-auto w-full max-w-7xl px-5 py-20 sm:px-8 lg:px-10">
      <div className="mb-10 max-w-3xl">
        <p className="font-display text-sm font-bold uppercase tracking-[0.28em] text-cyan">{eyebrow}</p>
        <h2 className="mt-3 font-display text-3xl font-black text-white sm:text-4xl">{title}</h2>
      </div>
      {children}
    </section>
  );
}
