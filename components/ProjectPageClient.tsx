"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ArrowLeft, Download, FileArchive, Github, Youtube } from "lucide-react";
import { ProjectDetails } from "@/components/ProjectDetails";
import { defaultCmsContent, splitLines, type CmsProject } from "@/lib/cms";
import { ScreenshotGrid } from "@/components/ScreenshotGrid";
import { ProjectDetailBackground } from "@/components/ProjectDetailBackground";
import { fetchProjectBySlug } from "@/lib/supabase";

export function ProjectPageClient({ slug }: { slug: string }) {
  const [project, setProject] = useState<CmsProject | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    setIsLoading(true);
    setError("");
    fetchProjectBySlug(slug)
      .then((nextProject) => {
        if (active) {
          setProject(nextProject || findRecoveryProject(slug));
        }
      })
      .catch((cause) => {
        console.error(`Supabase project fetch failed for slug "${slug}":`, cause);
        if (active) {
          const recoveryProject = findRecoveryProject(slug);
          if (recoveryProject) {
            setProject(recoveryProject);
            setError("");
          } else {
            setError(cause instanceof Error ? cause.message : "The project could not be loaded.");
          }
        }
      })
      .finally(() => {
        if (active) {
          setIsLoading(false);
        }
      });

    return () => {
      active = false;
    };
  }, [slug]);

  if (isLoading) {
    return <ProjectStatus title="Loading project..." message="Fetching the latest project details." />;
  }

  if (error) {
    return <ProjectStatus title="Unable to load project" message={error} />;
  }

  if (!project) {
    return (
      <ProjectStatus
        title="Project not found"
        message="This project does not exist or may have been removed."
      />
    );
  }

  const screenshots = project.screenshots.length ? project.screenshots : ["Road sprint", "Obstacle pass", "Mobile controls"];
  const gameplayEmbedUrl = getYouTubeEmbedUrl(project.videoUrl);
  const devlogEmbedUrl = getYouTubeEmbedUrl(project.devlogUrl);
  const uploadedGameplayUrl = project.gameplayVideoFile.startsWith("idb:") ? "" : project.gameplayVideoFile;
  const projectDetailThumbnail = project.detailThumbnail || project.thumbnail;
  const projectDetailDescription = project.detailDescription || project.description;

  return (
    <main className="relative min-h-screen overflow-hidden bg-ink px-5 py-8 text-white sm:px-8 lg:px-10">
      <ProjectDetailBackground />
      <div className="fixed inset-0 z-0 pixel-grid opacity-20" />
      <div className="relative z-10 mx-auto max-w-6xl">
        <Link href="/#projects" className="btn border border-white/10 bg-white/[0.04] text-white">
          <ArrowLeft size={18} /> Back to Portfolio
        </Link>

        <section className="mt-10">
          <p className="font-display text-sm font-bold uppercase tracking-[0.28em] text-jade">{project.type}</p>
          <h1 className="mt-4 font-display text-5xl font-black">{project.title}</h1>
        </section>

        <section className="mt-8">
          <div className="glass mx-auto grid min-h-56 w-full max-w-3xl place-items-center rounded-lg border border-cyan/45 bg-[linear-gradient(rgba(16,20,29,.86),rgba(16,20,29,.86))_padding-box,linear-gradient(135deg,rgba(92,225,230,.9),rgba(255,184,107,.62),rgba(124,255,178,.72))_border-box] p-3 shadow-[0_22px_70px_rgba(0,0,0,.32),0_0_34px_rgba(92,225,230,.18),inset_0_0_0_1px_rgba(255,255,255,.08)] transition duration-300 hover:-translate-y-1 sm:min-h-64">
            {projectDetailThumbnail ? (
              <img src={projectDetailThumbnail} alt={`${project.title} inside project thumbnail`} className="h-auto max-h-[400px] w-full rounded-md bg-black/20 object-contain" />
            ) : (
              <div className="flex min-h-52 w-full items-center justify-center rounded-md border border-dashed border-white/18 bg-white/[0.04] font-display text-xl font-black text-white/45 sm:min-h-60 sm:text-2xl">
                Project Thumbnail
              </div>
            )}
          </div>
        </section>

        <section className="mt-12">
          <h2 className="font-display text-2xl font-black">{project.descriptionHeading}</h2>
          <p className="mt-4 max-w-4xl text-lg leading-8 text-white/72">{projectDetailDescription}</p>
        </section>

        <section className="mt-12">
          <h2 className="font-display text-2xl font-black">{project.gameplayHeading}</h2>
          <div className="mx-auto mt-5 flex aspect-video w-full max-w-xl items-center justify-center rounded-md border border-dashed border-white/20 bg-cyan/10 sm:w-[calc(100%-48px)]">
            {uploadedGameplayUrl ? (
              <video src={uploadedGameplayUrl} className="h-full w-full rounded-md bg-black object-contain" controls />
            ) : gameplayEmbedUrl ? (
              <iframe
                src={gameplayEmbedUrl}
                title={`${project.title} gameplay video`}
                className="h-full w-full rounded-md"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
              />
            ) : isDirectVideoUrl(project.videoUrl) ? (
              <video src={project.videoUrl} className="h-full w-full rounded-md bg-black object-contain" controls />
            ) : (
              <p className="px-4 text-center font-display text-xl font-black text-white/65">
                {project.videoUrl && project.videoUrl !== "#" ? project.videoUrl : "Gameplay Video Placeholder"}
              </p>
            )}
          </div>
        </section>

        <section className="mt-12">
          <h2 className="font-display text-2xl font-black">{project.screenshotsHeading}</h2>
          <div className="mt-5">
            <ScreenshotGrid title={project.title} screenshots={screenshots} />
          </div>
        </section>

        <section className="mt-12">
          <h2 className="font-display text-2xl font-black">{project.devlogHeading}</h2>
          <p className="mt-3 max-w-3xl leading-7 text-white/64">{project.devlogDescription}</p>
          <div className="mx-auto mt-5 flex aspect-video w-full max-w-xl items-center justify-center rounded-md border border-dashed border-white/20 bg-ember/10 sm:w-[calc(100%-48px)]">
            {devlogEmbedUrl ? (
                <iframe
                  src={devlogEmbedUrl}
                  title={`${project.title} devlog video`}
                  className="h-full w-full rounded-md"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                />
              ) : (
                <p className="px-4 text-center font-display text-xl font-black text-white/65">
                  {project.devlogUrl && project.devlogUrl !== "#" ? project.devlogUrl : "YouTube Devlog Placeholder"}
                </p>
              )}
          </div>
        </section>

        <section className="mt-12 grid gap-8 lg:grid-cols-[0.8fr_1fr]">
          <div>
            <h2 className="font-display text-2xl font-black">Tools Used</h2>
            <div className="mt-5 flex flex-wrap gap-2">
              {splitLines(project.tools).map((tool) => (
                <span key={tool} className="rounded-md border border-white/10 bg-white/[0.05] px-3 py-2 text-sm font-bold">
                  {tool}
                </span>
              ))}
            </div>
          </div>
          <ProjectDetails project={project} />
        </section>

        <section className="mt-12">
          <h2 className="font-display text-2xl font-black">{project.downloadsHeading}</h2>
          <div className="mt-5 flex flex-wrap gap-3">
            <a href={project.apkUrl} className="btn bg-cyan text-ink">
              <Download size={18} /> Game Download
            </a>
            <a href={project.projectFileUrl} className="btn border border-ember/40 bg-ember/10 text-ember">
              <FileArchive size={18} /> Project File Download
            </a>
            <a href={project.githubUrl} className="btn border border-white/12 bg-white/[0.04] text-white">
              <Github size={18} /> GitHub
            </a>
            <a href={project.devlogUrl} className="btn border border-white/12 bg-white/[0.04] text-white">
              <Youtube size={18} /> YouTube Link
            </a>
          </div>
        </section>
      </div>
    </main>
  );
}

function findRecoveryProject(slug: string) {
  return (
    defaultCmsContent.projects.find((project) => project.slug === slug || project.id === slug) || null
  );
}

function ProjectStatus({ title, message }: { title: string; message: string }) {
  return (
    <main className="relative grid min-h-screen place-items-center overflow-hidden bg-ink px-5 text-white">
      <ProjectDetailBackground />
      <div className="fixed inset-0 z-0 pixel-grid opacity-20" />
      <section className="glass relative z-10 w-full max-w-xl rounded-lg p-8 text-center">
        <h1 className="font-display text-4xl font-black">{title}</h1>
        <p className="mt-4 leading-7 text-white/65">{message}</p>
        <Link href="/#projects" className="btn mt-7 bg-cyan text-ink">
          <ArrowLeft size={18} /> Back to Portfolio
        </Link>
      </section>
    </main>
  );
}

function getYouTubeEmbedUrl(value: string) {
  if (!value || value === "#") {
    return "";
  }

  if (value.includes("youtube.com/embed/")) {
    return value;
  }

  const patterns = [
    /youtube\.com\/watch\?v=([^&]+)/i,
    /youtu\.be\/([^?&]+)/i,
    /youtube\.com\/shorts\/([^?&]+)/i
  ];
  const match = patterns.map((pattern) => value.match(pattern)?.[1]).find(Boolean);

  return match ? `https://www.youtube.com/embed/${match}` : "";
}

function isDirectVideoUrl(value: string) {
  return /\.(mp4|webm|ogg)(\?.*)?$/i.test(value || "");
}
