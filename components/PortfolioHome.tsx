"use client";

import Link from "next/link";
import { useRef, useState } from "react";
import { motion } from "framer-motion";
import {
  ArrowRight,
  Award,
  Bot,
  Bug,
  ChevronLeft,
  ChevronRight,
  Clapperboard,
  Code2,
  Cpu,
  Cuboid,
  Download,
  ExternalLink,
  Gamepad2,
  Github,
  Linkedin,
  Mail,
  Map,
  Play,
  ShieldCheck,
  Smartphone,
  WandSparkles,
  Youtube
} from "lucide-react";
import { Section } from "@/components/Section";
import { PixelScene } from "@/components/PixelScene";
import { GameBackground3D } from "@/components/GameBackground3D";
import { defaultCmsContent, splitLines } from "@/lib/cms";
import { useCmsContentState } from "@/hooks/useCmsContent";
import { PixelLogo } from "@/components/PixelLogo";
import { HeroRetroStage } from "@/components/HeroRetroStage";
import { ScrollPixelParticles } from "@/components/ScrollPixelParticles";
import { ContactPixelCanvas } from "@/components/ContactPixelCanvas";
import { ScreenshotGrid } from "@/components/ScreenshotGrid";

const fade = {
  initial: { opacity: 0, y: 24 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, amount: 0.25 },
  transition: { duration: 0.55, ease: "easeOut" }
};

export function PortfolioHome() {
  const { content, isLoading, error } = useCmsContentState();
  const certificateScroller = useRef<HTMLDivElement | null>(null);
  const [openCertificate, setOpenCertificate] = useState<{ image: string; title: string } | null>(null);
  const [openArtwork, setOpenArtwork] = useState<{ image: string; title: string } | null>(null);
  const projects = content.projects.length ? content.projects : defaultCmsContent.projects;
  const skills = splitLines(content.profile.skills);
  const mailtoHref = `mailto:${content.profile.email}?subject=${encodeURIComponent("Portfolio Contact - Game Development")}&body=${encodeURIComponent(
    "Hi Dibya,\n\nI saw your game developer portfolio and wanted to connect."
  )}`;
  const gmailHref = `https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(content.profile.email)}&su=${encodeURIComponent(
    "Portfolio Contact - Game Development"
  )}&body=${encodeURIComponent("Hi Dibya,\n\nI saw your game developer portfolio and wanted to connect.")}`;
  const skillIcons = [Gamepad2, Code2, Smartphone, Bot, Bug, Cuboid, Cpu, WandSparkles, Map, Clapperboard];
  const skillEmojis = ["🎮", "💻", "📱", "🤖", "🐞", "🧊", "🛠️", "🎲", "🗺️", "🎥"];
  const aboutEmojis = ["🎮", "🤖", "📱", "🧠", "🚀", "🛠️"];
  const socialLinks = [
    { label: "Linktree", href: content.profile.socials.linktree, Icon: ExternalLink, emoji: "🔗" },
    { label: "GitHub", href: content.profile.socials.github, Icon: Github, emoji: "💻" },
    { label: "LinkedIn", href: content.profile.socials.linkedin, Icon: Linkedin, emoji: "💼" },
    { label: "YouTube", href: content.profile.socials.youtube, Icon: Youtube, emoji: "▶️" },
    { label: "Instagram", href: content.profile.socials.instagram, Icon: ExternalLink, emoji: "📸" }
  ];

  return (
    <main className="relative min-h-screen overflow-hidden">
      {isLoading ? (
        <div className="fixed inset-x-0 top-0 z-50 bg-cyan px-4 py-2 text-center text-sm font-bold text-ink">
          Loading latest portfolio content...
        </div>
      ) : null}
      {error ? (
        <div className="fixed inset-x-0 top-0 z-50 bg-rose px-4 py-2 text-center text-sm font-bold text-white">
          Live content could not be loaded. Showing the built-in fallback.
        </div>
      ) : null}
      {content.settings.animationsEnabled ? <GameBackground3D /> : null}
      {content.settings.animationsEnabled ? <ScrollPixelParticles /> : null}
      <div className="fixed inset-0 -z-10 pixel-grid opacity-35" />
      <div className="fixed inset-0 -z-10 scanline opacity-25" />

      <header className="sticky top-0 z-40 border-b border-white/10 bg-ink/78 backdrop-blur-xl">
        <nav className="mx-auto flex max-w-7xl items-center justify-between px-5 py-4 sm:px-8 lg:px-10">
          <a href="#home" className="font-display text-sm font-black uppercase tracking-[0.24em] text-white">
            DSM
          </a>
          <div className="hidden items-center gap-6 text-sm font-semibold text-white/70 md:flex">
            {["About", "Skills", "Projects", "Devlogs", "Artworks", ...(content.settings.certificatesEnabled ? ["Certificates"] : []), "Contact"].map((item) => (
              <a key={item} href={`#${item.toLowerCase()}`} className="hover:text-cyan">
                {item}
              </a>
            ))}
            <Link href="/admin/login" className="text-ember hover:text-white">
              Admin
            </Link>
          </div>
        </nav>
      </header>

      <section id="home" className="relative z-10 min-h-[92vh] overflow-hidden px-5 pb-32 pt-20 sm:px-8 lg:px-10">
        {content.settings.animationsEnabled ? <HeroRetroStage /> : null}
        <div className="mx-auto grid max-w-7xl items-center gap-12 lg:grid-cols-[1.12fr_0.88fr]">
          <motion.div {...fade}>
            <p className="font-display text-sm font-bold uppercase tracking-[0.32em] text-jade">
              🎮 AI Game Programmer
            </p>
            <h1 className="mt-5 max-w-4xl font-display text-5xl font-black leading-[1.02] text-white sm:text-7xl">
              <PixelLogo name={content.profile.name} />
            </h1>
            <p className="mt-4 font-display text-2xl font-bold text-cyan sm:text-3xl">{content.profile.title}</p>
            <p className="mt-6 max-w-2xl text-lg leading-8 text-white/72">{content.settings.heroText}</p>
            <div className="mt-9 flex flex-wrap gap-3">
              <a href="#projects" className="btn bg-cyan text-ink">
                🚀 {content.settings.viewProjectsLabel} <ArrowRight size={18} />
              </a>
              <a href="#devlogs" className="btn border border-white/14 bg-white/6 text-white">
                🎥 {content.settings.watchDevlogsLabel} <Play size={18} />
              </a>
              <a href="#contact" className="btn border border-ember/40 bg-ember/12 text-ember">
                📩 {content.settings.contactButtonLabel} <Mail size={18} />
              </a>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, rotateX: 16, rotateY: -14, y: 26 }}
            animate={{ opacity: 1, rotateX: 0, rotateY: 0, y: 0 }}
            transition={{ duration: 0.75, ease: "easeOut" }}
            className="relative"
          >
            <div className="glass relative mx-auto aspect-[4/5] w-full max-w-sm overflow-hidden rounded-lg p-5">
              <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_20%,rgba(92,225,230,0.24),transparent_32%),linear-gradient(135deg,rgba(255,255,255,0.08),transparent)]" />
              <div className="relative flex h-full flex-col justify-between border border-white/10 p-5">
                {content.profile.photo ? (
                  <img src={content.profile.photo} alt={content.profile.name} className="h-52 w-full bg-black/20 object-contain" />
                ) : (
                  <div className="h-52 border border-dashed border-white/22 bg-white/[0.04] text-center">
                    <div className="flex h-full items-center justify-center px-6 text-sm font-semibold uppercase tracking-[0.2em] text-white/45">
                      Profile Photo Placeholder
                    </div>
                  </div>
                )}
                <div>
                  <p className="font-display text-3xl font-black">{content.settings.profileStatTitle}</p>
                  <p className="mt-1 text-sm text-white/60">{content.settings.profileStatText}</p>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
        <a href="#about" className="scroll-down-indicator" aria-label="Scroll down">
          <span>Scroll Down</span>
          <i />
        </a>
        <PixelScene />
      </section>

      <Section id="about" eyebrow="About Me" title="A student developer building toward production-quality games.">
        <motion.div {...fade} className="grid gap-6 lg:grid-cols-[1fr_0.7fr]">
          <div className="glass rounded-lg p-5 text-base leading-7 text-white/74">
            <p>{content.profile.about}</p>
            <a href="/resume-placeholder.pdf" className="btn mt-5 border border-cyan/40 bg-cyan/10 text-cyan" download>
              <Download size={18} /> Download Resume
            </a>
          </div>
          <div className="grid gap-4 sm:grid-cols-3 lg:grid-cols-1">
            {content.settings.aboutCards.map((card, index) => (
              <div key={card.id} className="rounded-lg border border-white/10 bg-white/[0.04] p-5">
                <ShieldCheck className="text-jade" size={22} />
                <p className="mt-4 font-display text-xl font-bold">
                  <span className="mr-2">{aboutEmojis[index % aboutEmojis.length]}</span>
                  {card.title}
                </p>
                <p className="mt-2 text-sm leading-6 text-white/62">{card.description}</p>
              </div>
            ))}
          </div>
        </motion.div>
      </Section>

      <Section id="skills" eyebrow="Skills" title="Tools and abilities I am actively developing.">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
          {skills.map((name, index) => {
            const Icon = skillIcons[index % skillIcons.length];

            return (
            <motion.div
              key={name}
              {...fade}
              transition={{ duration: 0.45, delay: index * 0.03 }}
              className="rounded-lg border border-white/10 bg-white/[0.045] p-5 hover:border-cyan/45"
            >
              <Icon className="text-cyan" size={26} />
              <p className="mt-5 min-h-12 font-display text-lg font-bold text-white">
                <span className="mr-2">{skillEmojis[index % skillEmojis.length]}</span>
                {name}
              </p>
            </motion.div>
            );
          })}
        </div>
      </Section>

      <Section id="projects" eyebrow="Featured Projects" title="Completed work and playable prototypes.">
        <div className="space-y-7">
          {projects.map((project) => {
            const screenshots = project.screenshots.length
              ? project.screenshots.slice(0, 4)
              : ["Menu screen", "Road sprint", "Obstacle pass", "Gameplay UI"];

            return (
              <motion.div key={project.id} {...fade} className="glass grid gap-7 rounded-lg p-5 lg:grid-cols-[1.1fr_0.9fr] lg:p-7">
                <div className="grid gap-3 lg:grid-cols-[1fr_0.95fr]">
                  <div className="tilt-frame-right aspect-video min-h-0 overflow-hidden rounded-md border border-white/10 bg-gradient-to-br from-cyan/20 to-white/[0.04] p-2 sm:min-h-72 sm:p-3">
                    {project.thumbnail ? (
                      <img src={project.thumbnail} alt={`${project.title} thumbnail`} className="h-full w-full rounded bg-black/20 object-contain sm:min-h-64" />
                    ) : (
                      <div className="flex h-full min-h-0 items-center justify-center rounded border border-dashed border-white/18 text-center font-display text-xl font-black text-white/55 sm:min-h-64">
                        Project Thumbnail
                      </div>
                    )}
                  </div>
                  <ScreenshotGrid title={project.title} screenshots={screenshots} />
                </div>
                <div>
                  <div className="flex flex-wrap gap-2">
                    {[project.type, project.engine, project.status, ...project.customTags].map((tag, index) => (
                      <span key={tag} className="rounded-md border border-white/10 bg-white/[0.05] px-3 py-2 text-sm font-bold text-white/72">
                        {index === 0 ? "🎮 " : index === 1 ? "🛠️ " : index === 2 ? "✅ " : "🏷️ "}
                        {tag}
                      </span>
                    ))}
                  </div>
                  <h3 className="mt-6 font-display text-3xl font-black">🚀 {project.title}</h3>
                  <p className="mt-4 leading-8 text-white/72">{project.description}</p>
                  <div className="mt-7 flex flex-wrap gap-3">
                    <Link href={`/projects/${project.slug}`} className="btn bg-white text-ink">
                      🎮 View Project <ArrowRight size={18} />
                    </Link>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </Section>

      <Section id="devlogs" eyebrow="YouTube" title="Development logs and progress videos.">
        <div className="grid gap-5 md:grid-cols-2">
          {content.devlogs.map((devlog) => (
            <motion.div key={devlog.title} {...fade} className="rounded-lg border border-white/10 bg-white/[0.045] p-5">
              <div className="flex aspect-video items-center justify-center overflow-hidden rounded-md border border-white/20 bg-black/35">
                {getYouTubeEmbedUrl(devlog.youtubeUrl) ? (
                  <iframe
                    src={getYouTubeEmbedUrl(devlog.youtubeUrl)}
                    title={devlog.title}
                    className="h-full w-full border-0"
                    loading="lazy"
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                    allowFullScreen
                  />
                ) : (
                  <Play className="text-rose" size={38} />
                )}
              </div>
              <h3 className="mt-5 font-display text-2xl font-bold">🎥 {devlog.title}</h3>
              <p className="mt-2 text-white/64">{devlog.description}</p>
            </motion.div>
          ))}
        </div>
      </Section>

      <Section id="artworks" eyebrow="Gallery" title="Game art, 3D experiments, and concepts.">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {content.artworks.map((art, index) => (
            <motion.div key={art.title} {...fade} className="group overflow-hidden rounded-lg border border-white/10 bg-white/[0.04]">
              {art.image ? (
                <button
                  onClick={() => setOpenArtwork({ image: art.image, title: art.title })}
                  className={`tilt-frame-right block aspect-[4/3] w-full bg-gradient-to-br ${index % 2 ? "from-ember/24" : "from-cyan/24"} to-white/[0.03] p-5`}
                  type="button"
                  aria-label={`Open ${art.title}`}
                >
                  <img src={art.image} alt={art.title} className="h-full w-full rounded bg-black/20 object-contain" />
                </button>
              ) : (
                <div className={`tilt-frame-right grid aspect-[4/3] place-items-center bg-gradient-to-br ${index % 2 ? "from-ember/24" : "from-cyan/24"} to-white/[0.03] p-5`}>
                  <div className="grid h-full w-full place-items-center border border-dashed border-white/18 text-sm text-white/42">Artwork image</div>
                </div>
              )}
              <div className="p-5">
                <p className="font-display text-xl font-bold">🎨 {art.title}</p>
                <p className="mt-1 text-sm text-white/55">{art.category}</p>
              </div>
            </motion.div>
          ))}
        </div>
      </Section>

      {content.settings.certificatesEnabled ? (
      <Section id="certificates" eyebrow="Certificates" title="Learning proof and achievements.">
        <div>
          <p className="max-w-xl text-sm leading-6 text-white/58">
            Compact certificates with optional verification links. Add images and links from the admin dashboard.
          </p>
        </div>
        <div className="relative mt-6">
          <div className="pointer-events-none absolute inset-y-0 -left-4 -right-4 z-20 flex items-center justify-between">
            <button
              onClick={() => certificateScroller.current?.scrollBy({ left: -320, behavior: "smooth" })}
              className="pointer-events-auto grid h-11 w-11 place-items-center rounded-full border border-cyan/40 bg-ink/85 text-cyan shadow-glow transition hover:scale-105 hover:border-cyan/75 hover:bg-cyan/14"
              type="button"
              aria-label="Scroll certificates left"
            >
              <ChevronLeft size={18} />
            </button>
            <button
              onClick={() => certificateScroller.current?.scrollBy({ left: 320, behavior: "smooth" })}
              className="pointer-events-auto grid h-11 w-11 place-items-center rounded-full border border-cyan/40 bg-ink/85 text-cyan shadow-glow transition hover:scale-105 hover:border-cyan/75 hover:bg-cyan/14"
              type="button"
              aria-label="Scroll certificates right"
            >
              <ChevronRight size={18} />
            </button>
          </div>
        <div ref={certificateScroller} className="flex snap-x gap-4 overflow-hidden px-10 pb-3 pt-2">
          {content.certificates.map((certificate, index) => {
            const card = (
              <motion.div
                key={certificate.id}
                {...fade}
                transition={{ duration: 0.45, delay: index * 0.03 }}
                className="group w-56 shrink-0 snap-start overflow-hidden rounded-lg border border-white/10 bg-white/[0.045] text-left transition duration-300 hover:-translate-y-1 hover:border-cyan/45 hover:shadow-glow"
              >
                <div className="tilt-frame-right aspect-[4/3] bg-gradient-to-br from-jade/18 via-white/[0.04] to-ember/14 p-3">
                  {certificate.image ? (
                    <img src={certificate.image} alt={certificate.title} className="h-full w-full rounded bg-black/20 object-contain transition duration-300 group-hover:scale-[1.03]" />
                  ) : (
                    <div className="grid h-full place-items-center rounded border border-dashed border-white/18 text-center text-xs font-black uppercase tracking-[0.16em] text-white/40">
                      Certificate Image
                    </div>
                  )}
                </div>
                <div className="p-4">
                  <p className="font-display text-lg font-black">
                    <Award className="mr-2 inline text-jade" size={18} />
                    {certificate.title}
                  </p>
                  <p className="mt-2 line-clamp-3 text-sm leading-5 text-white/58">{certificate.description}</p>
                  {certificate.linkEnabled && certificate.linkUrl && certificate.linkUrl !== "#" ? (
                    <p className="mt-3 text-xs font-bold uppercase tracking-[0.16em] text-cyan">Open certificate</p>
                  ) : null}
                </div>
              </motion.div>
            );

            return certificate.linkEnabled && certificate.linkUrl && certificate.linkUrl !== "#" ? (
              <a key={certificate.id} href={withProtocol(certificate.linkUrl)} target="_blank" rel="noreferrer" className="block">
                {card}
              </a>
            ) : certificate.image ? (
              <button key={certificate.id} onClick={() => setOpenCertificate({ image: certificate.image, title: certificate.title })} className="block" type="button">
                {card}
              </button>
            ) : (
              card
            );
          })}
        </div>
        </div>
      </Section>
      ) : null}

      <Section id="contact" eyebrow="Contact" title={content.settings.contactTitle}>
        <div className="contact-game-panel glass relative overflow-hidden rounded-lg p-6">
          {content.settings.animationsEnabled ? <ContactPixelCanvas /> : null}
          <div className="relative z-10">
            <p className="max-w-2xl text-lg leading-8 text-white/72">
              {content.settings.contactText}
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <a href={gmailHref} target="_blank" rel="noreferrer" className="btn bg-cyan text-ink">
                <Mail size={18} /> 📩 {content.settings.emailButtonLabel}
              </a>
              <a href={mailtoHref} className="btn border border-white/10 bg-white/[0.04] text-white">
                {content.profile.email}
              </a>
            </div>
            <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              {socialLinks.map(({ label, href, Icon, emoji }) => (
                <a key={label} href={href} className="btn justify-start border border-white/10 bg-white/[0.04] text-white">
                  <Icon size={18} /> {emoji} {label}
                </a>
              ))}
            </div>
          </div>
        </div>
      </Section>
      {openCertificate ? (
        <button
          onClick={() => setOpenCertificate(null)}
          className="fixed inset-0 z-50 grid place-items-center bg-black/84 p-5 backdrop-blur-md"
          type="button"
          aria-label="Close certificate preview"
        >
          <img
            src={openCertificate.image}
            alt={openCertificate.title}
            className="max-h-[86vh] max-w-[92vw] rounded-lg border border-white/16 bg-black object-contain"
          />
        </button>
      ) : null}
      {openArtwork ? (
        <button
          onClick={() => setOpenArtwork(null)}
          className="fixed inset-0 z-50 grid place-items-center bg-black/84 p-5 backdrop-blur-md"
          type="button"
          aria-label="Close artwork preview"
        >
          <img
            src={openArtwork.image}
            alt={openArtwork.title}
            className="max-h-[86vh] max-w-[92vw] rounded-lg border border-cyan/40 bg-black object-contain shadow-[0_0_40px_rgba(92,225,230,0.18)]"
          />
        </button>
      ) : null}
    </main>
  );
}

function getYouTubeEmbedUrl(value: string) {
  const link = String(value || "").trim();
  if (!link || link === "#") {
    return "";
  }

  if (/^[a-zA-Z0-9_-]{11}$/.test(link)) {
    return `https://www.youtube-nocookie.com/embed/${link}`;
  }

  if (/youtube(?:-nocookie)?\.com\/embed\//i.test(link)) {
    return link.replace("youtube.com/embed/", "youtube-nocookie.com/embed/");
  }

  const patterns = [
    /youtube\.com\/watch\?(?:[^#]*&)?v=([^&#]+)/i,
    /youtu\.be\/([^?&#/]+)/i,
    /youtube\.com\/shorts\/([^?&#/]+)/i,
    /youtube\.com\/live\/([^?&#/]+)/i,
    /youtube\.com\/v\/([^?&#/]+)/i
  ];
  const id = patterns.map((pattern) => link.match(pattern)?.[1]).find(Boolean);

  return id ? `https://www.youtube-nocookie.com/embed/${encodeURIComponent(id)}` : "";
}

function withProtocol(value: string) {
  if (!value || value === "#") {
    return "#";
  }

  return /^https?:\/\//i.test(value) ? value : `https://${value}`;
}
