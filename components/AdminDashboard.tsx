"use client";

import { ChangeEvent, useEffect, useRef, useState } from "react";
import { Download, ImagePlus, LogOut, Plus, Redo2, Save, Trash2, Undo2, Upload } from "lucide-react";
import {
  defaultCmsContent,
  makeSlug,
  type CmsArtwork,
  type CmsCertificate,
  type CmsContent,
  type CmsDevlog,
  type CmsProject
} from "@/lib/cms";
import { readCmsContent, saveCmsContent } from "@/hooks/useCmsContent";
import { clearAdminSession } from "@/lib/adminAuth";
import { isSupabaseConfigured, uploadCmsFile } from "@/lib/supabase";

type Manager = "projects" | "insideProject" | "artworks" | "devlogs" | "certificates" | "profile" | "settings" | "backup";
type CommitOptions = {
  deletedProjectIds?: string[];
  skipHistory?: boolean;
  allowRecovery?: boolean;
};

const managers: Array<{ id: Manager; label: string }> = [
  { id: "projects", label: "Projects Manager" },
  { id: "insideProject", label: "Inside Project" },
  { id: "artworks", label: "Artworks Manager" },
  { id: "devlogs", label: "Devlogs Manager" },
  { id: "certificates", label: "Certificates Manager" },
  { id: "profile", label: "Profile Manager" },
  { id: "settings", label: "Website Settings" },
  { id: "backup", label: "Backup Manager" }
];

export function AdminDashboard() {
  const [active, setActive] = useState<Manager>("projects");
  const [content, setContent] = useState<CmsContent>(defaultCmsContent);
  const [message, setMessage] = useState("Save changes to update the public website.");
  const [toast, setToast] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [loadError, setLoadError] = useState("");
  const saveTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const saveVersion = useRef(0);
  const undoStack = useRef<CmsContent[]>([]);
  const redoStack = useRef<CmsContent[]>([]);

  useEffect(() => {
    if (!isSupabaseConfigured()) {
      const nextError =
        "Supabase is not configured. Add NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY before editing.";
      setLoadError(nextError);
      setMessage(`${nextError} Saving is disabled until Supabase is configured or a recovery backup is imported.`);
      setIsLoading(false);
      return () => {
        if (saveTimer.current) {
          clearTimeout(saveTimer.current);
        }
      };
    }

    readCmsContent()
      .then((nextContent) => {
        setContent(nextContent);
        setLoadError("");
      })
      .catch((cause) => {
        const nextError = cause instanceof Error ? cause.message : "Could not load CMS content.";
        setLoadError(nextError);
        setMessage(`${nextError} Saving is disabled until live data loads or a recovery backup is imported.`);
      })
      .finally(() => setIsLoading(false));

    return () => {
      if (saveTimer.current) {
        clearTimeout(saveTimer.current);
      }
    };
  }, []);

  function commit(
    nextContent: CmsContent,
    nextMessage = "Saved. The public website now reads this updated content.",
    options: CommitOptions = {}
  ) {
    if (loadError && !options.allowRecovery) {
      setMessage("Live Supabase data did not load. Use Backup Manager to restore a JSON recovery snapshot.");
      setToast("Save blocked to protect existing production data.");
      window.setTimeout(() => setToast(""), 2600);
      return;
    }
    if (!options.skipHistory) {
      undoStack.current.push(structuredClone(content));
      redoStack.current = [];
    }
    setContent(nextContent);
    setIsSaving(true);
    setMessage("Saving changes to Supabase...");
    const version = ++saveVersion.current;
    if (saveTimer.current) {
      clearTimeout(saveTimer.current);
    }
    saveTimer.current = setTimeout(async () => {
      try {
        const savedContent = await saveCmsContent(nextContent, {
          deletedProjectIds: options.deletedProjectIds
        });
        if (version === saveVersion.current) {
          setContent(savedContent);
          setLoadError("");
          setMessage(nextMessage);
          setToast(nextMessage);
        }
      } catch (cause) {
        console.error("Supabase CMS save failed:", cause);
        if (version === saveVersion.current) {
          const errorMessage = cause instanceof Error ? cause.message : "Changes could not be saved to Supabase.";
          setMessage(errorMessage);
          setToast(errorMessage);
        }
      } finally {
        if (version === saveVersion.current) {
          setIsSaving(false);
          window.setTimeout(() => setToast(""), 2600);
        }
      }
    }, 450);
  }

  function undo() {
    const previous = undoStack.current.pop();
    if (!previous) return;
    redoStack.current.push(structuredClone(content));
    commit(previous, "Last admin change undone.", { skipHistory: true, allowRecovery: true });
  }

  function redo() {
    const next = redoStack.current.pop();
    if (!next) return;
    undoStack.current.push(structuredClone(content));
    commit(next, "Admin change restored.", { skipHistory: true, allowRecovery: true });
  }

  return (
    <main className="min-h-screen bg-ink px-5 py-8 text-white sm:px-8 lg:px-10">
      <div className="mx-auto max-w-7xl">
        <header className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="font-display text-sm font-bold uppercase tracking-[0.28em] text-cyan">Admin CMS</p>
            <h1 className="mt-2 font-display text-4xl font-black">Portfolio Dashboard</h1>
            <p className="mt-2 text-white/60">{message}</p>
          </div>
          <div className="flex flex-wrap gap-2">
            <button onClick={undo} className="btn border border-white/10 bg-white/[0.04] text-white" type="button">
              <Undo2 size={18} /> Undo
            </button>
            <button onClick={redo} className="btn border border-white/10 bg-white/[0.04] text-white" type="button">
              <Redo2 size={18} /> Redo
            </button>
            <button
              onClick={() => {
                clearAdminSession();
                window.location.href = "/admin/login";
              }}
              className="btn border border-white/10 bg-white/[0.04] text-white"
              type="button"
            >
              <LogOut size={18} /> Logout
            </button>
          </div>
        </header>
        {toast ? (
          <div className="fixed right-5 top-5 z-50 rounded-lg border border-jade/40 bg-jade/15 px-5 py-3 text-sm font-bold text-jade shadow-glow">
            {toast}
          </div>
        ) : null}

        <div className="mt-8 flex flex-wrap gap-3">
          {managers.map((manager) => (
            <button
              key={manager.id}
              onClick={() => setActive(manager.id)}
              className={`btn ${active === manager.id ? "bg-cyan text-ink" : "border border-white/10 bg-white/[0.04] text-white"}`}
              type="button"
            >
              {manager.label}
            </button>
          ))}
        </div>

        {isLoading ? (
          <div className="mt-8 rounded-lg border border-white/10 bg-white/[0.04] p-6 text-white/70">
            Loading live content from Supabase...
          </div>
        ) : (
        <section className={`mt-8 ${isSaving ? "opacity-80" : ""}`}>
          {active === "projects" ? <ProjectsManager content={content} commit={commit} /> : null}
          {active === "insideProject" ? <InsideProjectManager content={content} commit={commit} /> : null}
          {active === "artworks" ? <ArtworksManager content={content} commit={commit} /> : null}
          {active === "devlogs" ? <DevlogsManager content={content} commit={commit} /> : null}
          {active === "certificates" ? <CertificatesManager content={content} commit={commit} /> : null}
          {active === "profile" ? <ProfileManager content={content} commit={commit} /> : null}
          {active === "settings" ? <SettingsManager content={content} commit={commit} /> : null}
          {active === "backup" ? <BackupManager content={content} commit={commit} /> : null}
        </section>
        )}
      </div>
    </main>
  );
}

function BackupManager({ content, commit }: ManagerProps) {
  const [backup, setBackup] = useState("");

  function backupText() {
    return JSON.stringify(content, null, 2);
  }

  function prepareBackup() {
    setBackup(backupText());
  }

  function downloadBackup() {
    const blob = new Blob([backupText()], { type: "application/json" });
    const link = document.createElement("a");
    link.href = URL.createObjectURL(blob);
    link.download = `dibya-portfolio-backup-${new Date().toISOString().slice(0, 10)}.json`;
    link.click();
    URL.revokeObjectURL(link.href);
  }

  function importBackupText(text: string) {
    try {
      const imported = JSON.parse(text) as CmsContent;
      commit(imported, "Backup imported. Public website updated.", { allowRecovery: true });
      setBackup(JSON.stringify(imported, null, 2));
    } catch {
      setBackup(text);
      window.alert("Backup import failed. Please choose a valid JSON backup.");
    }
  }

  function importBackupFile(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) {
      return;
    }

    const reader = new FileReader();
    reader.onload = () => importBackupText(String(reader.result || ""));
    reader.readAsText(file);
    event.target.value = "";
  }

  return (
    <div className="glass rounded-lg p-5">
      <h2 className="font-display text-3xl font-black">Backup Manager</h2>
      <p className="mt-2 max-w-3xl text-white/60">
        Content is stored in Supabase. Export a backup before large changes or imports.
      </p>
      <div className="mt-5 flex flex-wrap gap-3">
        <button onClick={prepareBackup} className="btn bg-cyan text-ink" type="button">
          <Save size={18} /> Prepare backup text
        </button>
        <button onClick={downloadBackup} className="btn border border-white/10 bg-white/[0.04] text-white" type="button">
          <Download size={18} /> Download JSON
        </button>
        <label className="btn cursor-pointer border border-white/10 bg-white/[0.04] text-white">
          <Upload size={18} /> Import JSON
          <input onChange={importBackupFile} className="sr-only" type="file" accept="application/json,.json" />
        </label>
        <button
          onClick={() =>
            commit(structuredClone(defaultCmsContent), "Built-in recovery snapshot restored to Supabase.", {
              allowRecovery: true
            })
          }
          className="btn border border-ember/40 bg-ember/10 text-ember"
          type="button"
        >
          Restore recovery snapshot
        </button>
      </div>
      <label className="mt-5 block">
        <span className="text-sm font-bold text-white/68">Backup text</span>
        <textarea
          value={backup}
          onChange={(event) => setBackup(event.target.value)}
          placeholder="Click Prepare backup text, or paste a JSON backup here."
          className="mt-2 min-h-80 w-full resize-y rounded-md border border-white/10 bg-white/[0.06] px-4 py-3 font-mono text-sm text-white outline-none focus:border-cyan"
        />
      </label>
      <button onClick={() => importBackupText(backup)} className="btn mt-4 border border-white/10 bg-white/[0.04] text-white" type="button">
        Import pasted backup text
      </button>
    </div>
  );
}

function ProjectsManager({ content, commit }: ManagerProps) {
  function saveProject(project: CmsProject) {
    const normalizedProject = {
      ...project,
      slug: makeUniqueProjectSlug(project.slug || project.title, project.id, content.projects)
    };
    commit({ ...content, projects: content.projects.map((item) => (item.id === project.id ? normalizedProject : item)) });
  }

  function addProject() {
    const id = `project-${Date.now()}`;
    const project: CmsProject = {
      ...defaultCmsContent.projects[0],
      id,
      slug: makeUniqueProjectSlug("new-project", id, content.projects),
      title: "New Project",
      description: "Write a project description.",
      detailDescription: "",
      thumbnail: "",
      detailThumbnail: "",
      screenshots: [],
      gameplayVideoFile: "",
      customTags: []
    };
    commit({ ...content, projects: [...content.projects, project] }, "New project added.");
  }

  return (
    <div className="space-y-5">
      <ManagerHeader title="Projects Manager" action="Add new project" onAdd={addProject} />
      {content.projects.map((project) => (
        <article key={project.id} className="glass rounded-lg p-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="font-display text-2xl font-black">{project.title}</h2>
            <button
              onClick={() =>
                commit(
                  { ...content, projects: content.projects.filter((item) => item.id !== project.id) },
                  "Project deleted.",
                  { deletedProjectIds: [project.id] }
                )
              }
              className="btn border border-rose/40 bg-rose/10 text-rose"
              type="button"
            >
              <Trash2 size={18} /> Delete project
            </button>
          </div>
          <div className="mt-5 grid gap-4 md:grid-cols-2">
            <Field label="Project title" value={project.title} onChange={(value) => saveProject({ ...project, title: value })} />
            <Field label="Project slug" value={project.slug} onChange={(value) => saveProject({ ...project, slug: makeSlug(value) || makeSlug(project.title) })} />
            <Field label="Type" value={project.type} onChange={(value) => saveProject({ ...project, type: value })} />
            <Field label="Engine" value={project.engine} onChange={(value) => saveProject({ ...project, engine: value })} />
            <Field label="Status" value={project.status} onChange={(value) => saveProject({ ...project, status: value })} />
            <CustomTagsEditor project={project} saveProject={saveProject} />
            <Field label="Gameplay video link - YouTube or direct video URL" value={project.videoUrl} onChange={(value) => saveProject({ ...project, videoUrl: value })} />
            <VideoField label="Upload gameplay video file" onChange={(video) => saveProject({ ...project, gameplayVideoFile: video })} />
            <Field label="YouTube devlog link" value={project.devlogUrl} onChange={(value) => saveProject({ ...project, devlogUrl: value })} />
            <Field label="APK / download link" value={project.apkUrl} onChange={(value) => saveProject({ ...project, apkUrl: value })} />
            <Field label="Project file download link" value={project.projectFileUrl} onChange={(value) => saveProject({ ...project, projectFileUrl: value })} />
            <Field label="GitHub link" value={project.githubUrl} onChange={(value) => saveProject({ ...project, githubUrl: value })} />
            <ImageField label="Upload project section thumbnail" onChange={(image) => saveProject({ ...project, thumbnail: image })} />
            <MultiImageField
              label="Upload screenshots - multiple allowed"
              onChange={(images) => saveProject({ ...project, screenshots: [...project.screenshots, ...images] })}
            />
          </div>
          {project.thumbnail ? (
            <div className="mt-5 rounded-md border border-white/10 bg-white/[0.04] p-3">
              <p className="mb-3 text-sm font-bold text-white/68">Current project section thumbnail</p>
              <img src={project.thumbnail} alt={`${project.title} thumbnail`} className="tilt-frame-right h-44 w-full rounded bg-black/20 object-contain" />
              <button
                onClick={() => saveProject({ ...project, thumbnail: "" })}
                className="btn mt-3 border border-rose/40 bg-rose/10 text-rose"
                type="button"
              >
                <Trash2 size={16} /> Remove project section thumbnail
              </button>
            </div>
          ) : null}
          {project.gameplayVideoFile ? (
            <div className="mt-5 rounded-md border border-white/10 bg-white/[0.04] p-3">
              <p className="mb-3 text-sm font-bold text-white/68">Current uploaded gameplay video</p>
              <video src={project.gameplayVideoFile} className="h-44 w-full rounded bg-black/20 object-contain" controls />
              <button
                onClick={() => saveProject({ ...project, gameplayVideoFile: "" })}
                className="btn mt-3 border border-rose/40 bg-rose/10 text-rose"
                type="button"
              >
                <Trash2 size={16} /> Remove gameplay video
              </button>
            </div>
          ) : null}
          {project.screenshots.length ? (
            <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              {project.screenshots.map((image, index) => (
                <div key={`${image}-${index}`} className="rounded-md border border-white/10 bg-white/[0.04] p-3">
                  <img src={image} alt={`${project.title} screenshot ${index + 1}`} className="tilt-frame-right h-28 w-full rounded bg-black/20 object-contain" />
                  <p className="mt-2 text-xs font-bold uppercase tracking-[0.14em] text-white/50">Position {index + 1}</p>
                  <div className="mt-3 grid grid-cols-2 gap-2">
                    <button
                      onClick={() => saveProject({ ...project, screenshots: moveArrayItem(project.screenshots, index, index - 1) })}
                      className="btn border border-white/10 bg-white/[0.04] text-white"
                      disabled={index === 0}
                      type="button"
                    >
                      Move Up
                    </button>
                    <button
                      onClick={() => saveProject({ ...project, screenshots: moveArrayItem(project.screenshots, index, index + 1) })}
                      className="btn border border-white/10 bg-white/[0.04] text-white"
                      disabled={index === project.screenshots.length - 1}
                      type="button"
                    >
                      Move Down
                    </button>
                  </div>
                  <button
                    onClick={() =>
                      saveProject({ ...project, screenshots: project.screenshots.filter((_, screenshotIndex) => screenshotIndex !== index) })
                    }
                    className="btn mt-3 w-full border border-rose/40 bg-rose/10 text-rose"
                    type="button"
                  >
                    <Trash2 size={16} /> Remove
                  </button>
                </div>
              ))}
            </div>
          ) : null}
          <div className="mt-4 grid gap-4 md:grid-cols-2">
            <Area label="Project section description" value={project.description} onChange={(value) => saveProject({ ...project, description: value })} />
            <Area label="Tools used, one per line" value={project.tools} onChange={(value) => saveProject({ ...project, tools: value })} />
            <Area label="What I Learned" value={project.learned} onChange={(value) => saveProject({ ...project, learned: value })} />
            <Area label="Difficulties I Faced" value={project.difficulties} onChange={(value) => saveProject({ ...project, difficulties: value })} />
            <Area label="How I Solved Them" value={project.solutions} onChange={(value) => saveProject({ ...project, solutions: value })} />
            <Area label="Future Improvements" value={project.future} onChange={(value) => saveProject({ ...project, future: value })} />
          </div>
          <button onClick={() => saveProject(project)} className="btn mt-5 bg-white text-ink" type="button">
            <Save size={18} /> Save project
          </button>
        </article>
      ))}
    </div>
  );
}

function InsideProjectManager({ content, commit }: ManagerProps) {
  const [selectedId, setSelectedId] = useState(content.projects[0]?.id ?? "");
  const project = content.projects.find((item) => item.id === selectedId) ?? content.projects[0];

  if (!project) {
    return <p className="text-white/70">Add a project first.</p>;
  }

  function saveProject(nextProject: CmsProject) {
    const normalizedProject = {
      ...nextProject,
      slug: makeUniqueProjectSlug(nextProject.slug || nextProject.title, nextProject.id, content.projects)
    };
    commit(
      { ...content, projects: content.projects.map((item) => (item.id === nextProject.id ? normalizedProject : item)) },
      "Inside project page saved."
    );
  }

  return (
    <div className="glass rounded-lg p-5">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-3xl font-black">Inside Project</h2>
          <p className="mt-2 text-white/60">Edit the full project detail page: title, description, screenshots, video, learning notes, and downloads.</p>
        </div>
        <label className="block min-w-64">
          <span className="text-sm font-bold text-white/68">Choose project</span>
          <select
            value={project.id}
            onChange={(event) => setSelectedId(event.target.value)}
            className="mt-2 w-full rounded-md border border-white/10 bg-white/[0.06] px-4 py-3 text-white outline-none focus:border-cyan"
          >
            {content.projects.map((item) => (
              <option key={item.id} value={item.id} className="bg-ink">
                {item.title}
              </option>
            ))}
          </select>
        </label>
      </div>

      <div className="mt-5 grid gap-4 md:grid-cols-2">
        <Field label="Project page title" value={project.title} onChange={(value) => saveProject({ ...project, title: value })} />
        <Field label="Project slug" value={project.slug} onChange={(value) => saveProject({ ...project, slug: makeSlug(value) || makeSlug(project.title) })} />
        <Field label="Type tag" value={project.type} onChange={(value) => saveProject({ ...project, type: value })} />
        <Field label="Engine tag" value={project.engine} onChange={(value) => saveProject({ ...project, engine: value })} />
        <Field label="Status tag" value={project.status} onChange={(value) => saveProject({ ...project, status: value })} />
        <CustomTagsEditor project={project} saveProject={saveProject} />
        <Field label="Description section heading" value={project.descriptionHeading} onChange={(value) => saveProject({ ...project, descriptionHeading: value })} />
        <Field label="Gameplay section heading" value={project.gameplayHeading} onChange={(value) => saveProject({ ...project, gameplayHeading: value })} />
        <Field label="Screenshots section heading" value={project.screenshotsHeading} onChange={(value) => saveProject({ ...project, screenshotsHeading: value })} />
        <Field label="Devlog section heading" value={project.devlogHeading} onChange={(value) => saveProject({ ...project, devlogHeading: value })} />
        <Field label="Gameplay video link - YouTube or direct video URL" value={project.videoUrl} onChange={(value) => saveProject({ ...project, videoUrl: value })} />
        <VideoField label="Upload gameplay video file" onChange={(video) => saveProject({ ...project, gameplayVideoFile: video })} />
        <Field label="YouTube devlog link" value={project.devlogUrl} onChange={(value) => saveProject({ ...project, devlogUrl: value })} />
        <Field label="Game download link" value={project.apkUrl} onChange={(value) => saveProject({ ...project, apkUrl: value })} />
        <Field label="Project file download link" value={project.projectFileUrl} onChange={(value) => saveProject({ ...project, projectFileUrl: value })} />
        <ImageField label="Upload inside project thumbnail" onChange={(image) => saveProject({ ...project, detailThumbnail: image })} />
        <MultiImageField
          label="Add screenshots to detail page - multiple allowed"
          onChange={(images) => saveProject({ ...project, screenshots: [...project.screenshots, ...images] })}
        />
        <Area
          label="Inside project description"
          value={project.detailDescription || project.description}
          onChange={(value) => saveProject({ ...project, detailDescription: value })}
        />
        <Area label="Devlog short description" value={project.devlogDescription} onChange={(value) => saveProject({ ...project, devlogDescription: value })} />
        <Field label="Learning notes heading" value={project.learningHeading} onChange={(value) => saveProject({ ...project, learningHeading: value })} />
        <Area label="Learning notes content" value={project.learned} onChange={(value) => saveProject({ ...project, learned: value })} />
        <Field label="Problems faced heading" value={project.difficultiesHeading} onChange={(value) => saveProject({ ...project, difficultiesHeading: value })} />
        <Area label="Problems faced content" value={project.difficulties} onChange={(value) => saveProject({ ...project, difficulties: value })} />
        <Field label="Solutions heading" value={project.solutionsHeading} onChange={(value) => saveProject({ ...project, solutionsHeading: value })} />
        <Area label="Solutions content" value={project.solutions} onChange={(value) => saveProject({ ...project, solutions: value })} />
        <Field label="Downloads heading" value={project.downloadsHeading} onChange={(value) => saveProject({ ...project, downloadsHeading: value })} />
        <Area label="Future Improvements" value={project.future} onChange={(value) => saveProject({ ...project, future: value })} />
      </div>

      {project.screenshots.length ? (
        <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {project.screenshots.map((image, index) => (
            <div key={`${image}-${index}`} className="rounded-md border border-white/10 bg-white/[0.04] p-3">
              <img src={image} alt={`${project.title} screenshot ${index + 1}`} className="tilt-frame-right h-28 w-full rounded bg-black/20 object-contain" />
              <p className="mt-2 text-xs font-bold uppercase tracking-[0.14em] text-white/50">Position {index + 1}</p>
              <div className="mt-3 grid grid-cols-2 gap-2">
                <button
                  onClick={() => saveProject({ ...project, screenshots: moveArrayItem(project.screenshots, index, index - 1) })}
                  className="btn border border-white/10 bg-white/[0.04] text-white"
                  disabled={index === 0}
                  type="button"
                >
                  Move Up
                </button>
                <button
                  onClick={() => saveProject({ ...project, screenshots: moveArrayItem(project.screenshots, index, index + 1) })}
                  className="btn border border-white/10 bg-white/[0.04] text-white"
                  disabled={index === project.screenshots.length - 1}
                  type="button"
                >
                  Move Down
                </button>
              </div>
              <button
                onClick={() => saveProject({ ...project, screenshots: project.screenshots.filter((_, screenshotIndex) => screenshotIndex !== index) })}
                className="btn mt-3 w-full border border-rose/40 bg-rose/10 text-rose"
                type="button"
              >
                <Trash2 size={16} /> Remove
              </button>
            </div>
          ))}
        </div>
      ) : null}
      {project.detailThumbnail ? (
        <div className="mt-5 rounded-md border border-white/10 bg-white/[0.04] p-3">
          <p className="mb-3 text-sm font-bold text-white/68">Current inside project thumbnail</p>
          <img src={project.detailThumbnail} alt={`${project.title} inside project thumbnail`} className="h-44 w-full rounded bg-black/20 object-contain" />
          <button
            onClick={() => saveProject({ ...project, detailThumbnail: "" })}
            className="btn mt-3 border border-rose/40 bg-rose/10 text-rose"
            type="button"
          >
            <Trash2 size={16} /> Remove inside project thumbnail
          </button>
        </div>
      ) : null}
      {project.gameplayVideoFile ? (
        <div className="mt-5 rounded-md border border-white/10 bg-white/[0.04] p-3">
          <p className="mb-3 text-sm font-bold text-white/68">Current uploaded gameplay video</p>
          <video src={project.gameplayVideoFile} className="h-44 w-full rounded bg-black/20 object-contain" controls />
          <button
            onClick={() => saveProject({ ...project, gameplayVideoFile: "" })}
            className="btn mt-3 border border-rose/40 bg-rose/10 text-rose"
            type="button"
          >
            <Trash2 size={16} /> Remove gameplay video
          </button>
        </div>
      ) : null}
    </div>
  );
}

function ArtworksManager({ content, commit }: ManagerProps) {
  function saveArtwork(artwork: CmsArtwork) {
    commit({ ...content, artworks: content.artworks.map((item) => (item.id === artwork.id ? artwork : item)) });
  }

  function addArtwork() {
    commit(
      {
        ...content,
        artworks: [...content.artworks, { id: `art-${Date.now()}`, title: "New Artwork", category: "Game art", image: "" }]
      },
      "Artwork added."
    );
  }

  return (
    <div className="space-y-5">
      <ManagerHeader title="Artworks Manager" action="Add artwork" onAdd={addArtwork} />
      <div className="grid gap-5 lg:grid-cols-2">
        {content.artworks.map((artwork) => (
          <article key={artwork.id} className="glass rounded-lg p-5">
            <div className="flex items-center justify-between gap-3">
              <h2 className="font-display text-2xl font-black">{artwork.title}</h2>
              <button
                onClick={() => commit({ ...content, artworks: content.artworks.filter((item) => item.id !== artwork.id) }, "Artwork deleted.")}
                className="btn border border-rose/40 bg-rose/10 text-rose"
                type="button"
              >
                <Trash2 size={18} /> Delete
              </button>
            </div>
            <div className="mt-5 grid gap-4">
              <Field label="Artwork title" value={artwork.title} onChange={(value) => saveArtwork({ ...artwork, title: value })} />
              <Field label="Artwork category" value={artwork.category} onChange={(value) => saveArtwork({ ...artwork, category: value })} />
              <ImageField label="Upload / replace artwork image" onChange={(image) => saveArtwork({ ...artwork, image })} />
              {artwork.image ? (
                <div>
                  <p className="mb-2 text-sm font-bold text-white/68">Current artwork image</p>
                  <img src={artwork.image} alt={artwork.title || "Artwork"} className="max-h-64 w-full rounded-md border border-white/10 bg-black/30 object-contain" />
                  <button
                    onClick={() => commit({ ...content, artworks: content.artworks.map((item) => (item.id === artwork.id ? { ...item, image: "" } : item)) }, "Artwork image removed.")}
                    className="btn mt-3 border border-rose/40 bg-rose/10 text-rose"
                    type="button"
                  >
                    <Trash2 size={18} /> Remove image
                  </button>
                </div>
              ) : (
                <p className="text-sm text-white/50">No image uploaded yet.</p>
              )}
              <button onClick={() => commit(content, "Artwork saved. The public website has been updated.")} className="btn bg-cyan text-ink" type="button">
                <Save size={18} /> Save artwork
              </button>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}

function DevlogsManager({ content, commit }: ManagerProps) {
  function saveDevlog(devlog: CmsDevlog) {
    commit({ ...content, devlogs: content.devlogs.map((item) => (item.id === devlog.id ? devlog : item)) });
  }

  function addDevlog() {
    commit(
      {
        ...content,
        devlogs: [...content.devlogs, { id: `devlog-${Date.now()}`, title: "New Devlog", description: "Short description.", youtubeUrl: "#" }]
      },
      "Devlog added."
    );
  }

  return (
    <div className="space-y-5">
      <ManagerHeader title="Devlogs Manager" action="Add devlog" onAdd={addDevlog} />
      {content.devlogs.map((devlog) => {
        const embedUrl = getAdminYouTubeEmbedUrl(devlog.youtubeUrl);
        return (
          <article key={devlog.id} className="glass rounded-lg p-5">
          <div className="flex items-center justify-between gap-3">
            <h2 className="font-display text-2xl font-black">{devlog.title}</h2>
            <button
              onClick={() => commit({ ...content, devlogs: content.devlogs.filter((item) => item.id !== devlog.id) }, "Devlog deleted.")}
              className="btn border border-rose/40 bg-rose/10 text-rose"
              type="button"
            >
              <Trash2 size={18} /> Delete
            </button>
          </div>
          <div className="mt-5 grid gap-4 md:grid-cols-2">
            <Field label="Devlog title" value={devlog.title} onChange={(value) => saveDevlog({ ...devlog, title: value })} />
            <Field label="YouTube video link" value={devlog.youtubeUrl} onChange={(value) => saveDevlog({ ...devlog, youtubeUrl: value })} />
            <Area label="Short description" value={devlog.description} onChange={(value) => saveDevlog({ ...devlog, description: value })} />
          </div>
          {embedUrl ? (
            <iframe
              src={embedUrl}
              title={`${devlog.title} preview`}
              className="mt-5 aspect-video w-full max-w-2xl rounded-md border border-white/10 bg-black"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
              allowFullScreen
            />
          ) : devlog.youtubeUrl && devlog.youtubeUrl !== "#" ? (
            <p className="mt-4 text-sm font-semibold text-ember">
              This link is not recognized. Paste a YouTube Watch, Shorts, Live, youtu.be, or Embed URL.
            </p>
          ) : null}
          </article>
        );
      })}
    </div>
  );
}

function getAdminYouTubeEmbedUrl(value: string) {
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

function CertificatesManager({ content, commit }: ManagerProps) {
  function saveCertificate(certificate: CmsCertificate) {
    commit({
      ...content,
      certificates: content.certificates.map((item) => (item.id === certificate.id ? certificate : item))
    });
  }

  function addCertificate() {
    commit(
      {
        ...content,
        certificates: [
          ...content.certificates,
          {
            id: `certificate-${Date.now()}`,
            title: "New Certificate",
            description: "Write a short certificate description.",
            image: "",
            linkEnabled: false,
            linkUrl: "#"
          }
        ]
      },
      "Certificate added."
    );
  }

  return (
    <div className="space-y-5">
      <label className="flex items-center gap-3 rounded-lg border border-white/10 bg-white/[0.04] p-4 text-sm font-bold text-white/80">
        <input
          checked={content.settings.certificatesEnabled}
          onChange={(event) =>
            commit(
              { ...content, settings: { ...content.settings, certificatesEnabled: event.target.checked } },
              event.target.checked ? "Certificates section enabled." : "Certificates section hidden."
            )
          }
          type="checkbox"
        />
        Show Certificates section on public website
      </label>
      <ManagerHeader title="Certificates Manager" action="Add certificate" onAdd={addCertificate} />
      <div className="grid gap-5 lg:grid-cols-2">
        {content.certificates.map((certificate) => (
          <article key={certificate.id} className="glass rounded-lg p-5">
            <div className="flex items-center justify-between gap-3">
              <h2 className="font-display text-2xl font-black">{certificate.title}</h2>
              <button
                onClick={() =>
                  commit({ ...content, certificates: content.certificates.filter((item) => item.id !== certificate.id) }, "Certificate deleted.")
                }
                className="btn border border-rose/40 bg-rose/10 text-rose"
                type="button"
              >
                <Trash2 size={18} /> Delete
              </button>
            </div>
            <div className="mt-5 grid gap-4 md:grid-cols-2">
              <Field label="Certificate title" value={certificate.title} onChange={(value) => saveCertificate({ ...certificate, title: value })} />
              <ImageField label="Upload certificate image" onChange={(image) => saveCertificate({ ...certificate, image })} />
              <Area label="Certificate description" value={certificate.description} onChange={(value) => saveCertificate({ ...certificate, description: value })} />
              <div className="space-y-4">
                <label className="flex items-center gap-3 rounded-md border border-white/10 bg-white/[0.04] p-4 text-sm font-bold text-white/80">
                  <input
                    checked={certificate.linkEnabled}
                    onChange={(event) => saveCertificate({ ...certificate, linkEnabled: event.target.checked })}
                    type="checkbox"
                  />
                  Enable optional certificate link
                </label>
                <Field label="Optional certificate link" value={certificate.linkUrl} onChange={(value) => saveCertificate({ ...certificate, linkUrl: value })} />
              </div>
            </div>
            {certificate.image ? (
              <div className="mt-5 rounded-md border border-white/10 bg-white/[0.04] p-3">
                <p className="mb-3 text-sm font-bold text-white/68">Current certificate image</p>
                <img src={certificate.image} alt={certificate.title} className="tilt-frame-right h-36 w-full rounded bg-black/20 object-contain" />
                <button
                  onClick={() => saveCertificate({ ...certificate, image: "" })}
                  className="btn mt-3 border border-rose/40 bg-rose/10 text-rose"
                  type="button"
                >
                  <Trash2 size={16} /> Remove image
                </button>
              </div>
            ) : null}
          </article>
        ))}
      </div>
    </div>
  );
}

function ProfileManager({ content, commit }: ManagerProps) {
  const profile = content.profile;
  const saveProfile = (nextProfile: CmsContent["profile"]) => commit({ ...content, profile: nextProfile });
  const saveAboutCards = (aboutCards: CmsContent["settings"]["aboutCards"]) =>
    commit({ ...content, settings: { ...content.settings, aboutCards } }, "About cards saved.");

  return (
    <div className="glass rounded-lg p-5">
      <h2 className="font-display text-2xl font-black">Profile Manager</h2>
      <div className="mt-5 grid gap-4 md:grid-cols-2">
        <Field label="Name" value={profile.name} onChange={(value) => saveProfile({ ...profile, name: value })} />
        <Field label="Title" value={profile.title} onChange={(value) => saveProfile({ ...profile, title: value })} />
        <Area
          label="Hero introduction text"
          value={content.settings.heroText}
          onChange={(heroText) => commit({ ...content, settings: { ...content.settings, heroText } }, "Hero introduction saved.")}
        />
        <Field
          label="Profile card heading"
          value={content.settings.profileStatTitle}
          onChange={(profileStatTitle) =>
            commit({ ...content, settings: { ...content.settings, profileStatTitle } }, "Profile card heading saved.")
          }
        />
        <Area
          label="Profile card description"
          value={content.settings.profileStatText}
          onChange={(profileStatText) =>
            commit({ ...content, settings: { ...content.settings, profileStatText } }, "Profile card description saved.")
          }
        />
        <div className="rounded-md border border-white/10 bg-white/[0.04] p-4 md:col-span-2">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h3 className="font-display text-xl font-black">About Cards</h3>
            <button
              onClick={() =>
                saveAboutCards([
                  ...content.settings.aboutCards,
                  { id: `about-card-${Date.now()}`, title: "New card", description: "Write a short description." }
                ])
              }
              className="btn bg-cyan text-ink"
              type="button"
            >
              <Plus size={18} /> Add card
            </button>
          </div>
          <div className="mt-4 grid gap-4">
            {content.settings.aboutCards.map((card, index) => (
              <div key={card.id} className="rounded-md border border-white/10 bg-black/20 p-4">
                <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
                  <p className="font-display text-lg font-black">Card {index + 1}</p>
                  <button
                    onClick={() => saveAboutCards(content.settings.aboutCards.filter((item) => item.id !== card.id))}
                    className="btn border border-rose/40 bg-rose/10 text-rose"
                    type="button"
                  >
                    <Trash2 size={16} /> Delete
                  </button>
                </div>
                <div className="grid gap-4 md:grid-cols-2">
                  <Field
                    label="Title"
                    value={card.title}
                    onChange={(title) =>
                      saveAboutCards(content.settings.aboutCards.map((item) => (item.id === card.id ? { ...item, title } : item)))
                    }
                  />
                  <Area
                    label="Description"
                    value={card.description}
                    onChange={(description) =>
                      saveAboutCards(content.settings.aboutCards.map((item) => (item.id === card.id ? { ...item, description } : item)))
                    }
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
        <Field label="Email" value={profile.email} onChange={(value) => saveProfile({ ...profile, email: value })} />
        <ImageField label="Upload / change profile photo" onChange={(photo) => saveProfile({ ...profile, photo })} />
        {profile.photo ? (
          <div className="rounded-md border border-white/10 bg-white/[0.04] p-3">
            <p className="mb-3 text-sm font-bold text-white/68">Current profile photo</p>
            <img src={profile.photo} alt={profile.name} className="tilt-frame-right h-44 w-full rounded bg-black/20 object-contain" />
            <button
              onClick={() => saveProfile({ ...profile, photo: "" })}
              className="btn mt-3 border border-rose/40 bg-rose/10 text-rose"
              type="button"
            >
              <Trash2 size={16} /> Remove photo
            </button>
          </div>
        ) : null}
        <Area label="About me text" value={profile.about} onChange={(value) => saveProfile({ ...profile, about: value })} />
        <Area label="Skills, one per line" value={profile.skills} onChange={(value) => saveProfile({ ...profile, skills: value })} />
        <Field label="Linktree" value={profile.socials.linktree} onChange={(value) => saveProfile({ ...profile, socials: { ...profile.socials, linktree: value } })} />
        <Field label="GitHub" value={profile.socials.github} onChange={(value) => saveProfile({ ...profile, socials: { ...profile.socials, github: value } })} />
        <Field label="LinkedIn" value={profile.socials.linkedin} onChange={(value) => saveProfile({ ...profile, socials: { ...profile.socials, linkedin: value } })} />
        <Field label="YouTube" value={profile.socials.youtube} onChange={(value) => saveProfile({ ...profile, socials: { ...profile.socials, youtube: value } })} />
        <Field label="Instagram" value={profile.socials.instagram} onChange={(value) => saveProfile({ ...profile, socials: { ...profile.socials, instagram: value } })} />
      </div>
    </div>
  );
}

function SettingsManager({ content, commit }: ManagerProps) {
  const settings = content.settings;
  const saveSettings = (nextSettings: CmsContent["settings"]) => commit({ ...content, settings: nextSettings });

  return (
    <div className="glass rounded-lg p-5">
      <h2 className="font-display text-2xl font-black">Website Settings</h2>
      <div className="mt-5 grid gap-4 md:grid-cols-2">
        <Area label="Hero section text" value={settings.heroText} onChange={(value) => saveSettings({ ...settings, heroText: value })} />
        <Area label="Contact section text" value={settings.contactText} onChange={(value) => saveSettings({ ...settings, contactText: value })} />
        <Field label="Contact section title" value={settings.contactTitle} onChange={(value) => saveSettings({ ...settings, contactTitle: value })} />
        <Field label="View Projects button label" value={settings.viewProjectsLabel} onChange={(value) => saveSettings({ ...settings, viewProjectsLabel: value })} />
        <Field label="Watch Devlogs button label" value={settings.watchDevlogsLabel} onChange={(value) => saveSettings({ ...settings, watchDevlogsLabel: value })} />
        <Field label="Contact button label" value={settings.contactButtonLabel} onChange={(value) => saveSettings({ ...settings, contactButtonLabel: value })} />
        <Field label="Email button label" value={settings.emailButtonLabel} onChange={(value) => saveSettings({ ...settings, emailButtonLabel: value })} />
        <label className="flex items-center gap-3 rounded-md border border-white/10 bg-white/[0.04] p-4 text-sm font-bold text-white/80">
          <input
            checked={settings.certificatesEnabled}
            onChange={(event) => saveSettings({ ...settings, certificatesEnabled: event.target.checked })}
            type="checkbox"
          />
          Certificates section on
        </label>
        <label className="flex items-center gap-3 rounded-md border border-white/10 bg-white/[0.04] p-4 text-sm font-bold text-white/80">
          <input
            checked={settings.animationsEnabled}
            onChange={(event) => saveSettings({ ...settings, animationsEnabled: event.target.checked })}
            type="checkbox"
          />
          Background animations on
        </label>
      </div>
    </div>
  );
}

function CustomTagsEditor({ project, saveProject }: { project: CmsProject; saveProject: (project: CmsProject) => void }) {
  return (
    <div className="rounded-md border border-white/10 bg-white/[0.04] p-4 md:col-span-2">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h3 className="font-display text-lg font-black">Custom Project Tags</h3>
        <button
          onClick={() => saveProject({ ...project, customTags: [...project.customTags, "New Tag"] })}
          className="btn bg-cyan text-ink"
          type="button"
        >
          <Plus size={16} /> Add Tag
        </button>
      </div>
      <div className="mt-4 grid gap-3 md:grid-cols-2">
        {project.customTags.map((tag, index) => (
          <div key={`${tag}-${index}`} className="flex gap-2">
            <input
              value={tag}
              onChange={(event) =>
                saveProject({
                  ...project,
                  customTags: project.customTags.map((item, tagIndex) => (tagIndex === index ? event.target.value : item))
                })
              }
              className="min-w-0 flex-1 rounded-md border border-white/10 bg-white/[0.06] px-4 py-3 text-white outline-none focus:border-cyan"
            />
            <button
              onClick={() => saveProject({ ...project, customTags: project.customTags.filter((_, tagIndex) => tagIndex !== index) })}
              className="btn border border-rose/40 bg-rose/10 text-rose"
              type="button"
            >
              <Trash2 size={16} />
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}

type ManagerProps = {
  content: CmsContent;
  commit: (content: CmsContent, message?: string, options?: CommitOptions) => void;
};

function ManagerHeader({ title, action, onAdd }: { title: string; action: string; onAdd: () => void }) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-3">
      <h2 className="font-display text-3xl font-black">{title}</h2>
      <button onClick={onAdd} className="btn bg-cyan text-ink" type="button">
        <Plus size={18} /> {action}
      </button>
    </div>
  );
}

function Field({ label, value, onChange }: { label: string; value: string; onChange: (value: string) => void }) {
  return (
    <label className="block">
      <span className="text-sm font-bold text-white/68">{label}</span>
      <input
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className="mt-2 w-full rounded-md border border-white/10 bg-white/[0.06] px-4 py-3 text-white outline-none focus:border-cyan"
      />
    </label>
  );
}

function Area({ label, value, onChange }: { label: string; value: string; onChange: (value: string) => void }) {
  return (
    <label className="block">
      <span className="text-sm font-bold text-white/68">{label}</span>
      <textarea
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className="mt-2 min-h-36 w-full resize-y rounded-md border border-white/10 bg-white/[0.06] px-4 py-3 text-white outline-none focus:border-cyan"
      />
    </label>
  );
}

function ImageField({ label, onChange }: { label: string; onChange: (image: string) => void }) {
  async function handleFile(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) {
      return;
    }

    try {
      const image = await uploadCmsFile(file, "images");
      onChange(image);
    } catch (cause) {
      window.alert(cause instanceof Error ? cause.message : "Image upload failed.");
    } finally {
      event.target.value = "";
    }
  }

  return (
    <label className="block">
      <span className="text-sm font-bold text-white/68">{label}</span>
      <span className="mt-2 flex min-h-12 cursor-pointer items-center gap-3 rounded-md border border-dashed border-white/18 bg-white/[0.04] px-4 py-3 text-sm font-semibold text-white/68">
        <ImagePlus size={18} /> Choose image
      </span>
      <input onChange={handleFile} className="sr-only" type="file" accept="image/*" />
    </label>
  );
}

function VideoField({ label, onChange }: { label: string; onChange: (video: string) => void }) {
  async function handleFile(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) {
      return;
    }

    try {
      if (file.size > 500 * 1024 * 1024) {
        throw new Error("Video is too large. Please choose a video under 500 MB.");
      }
      const video = await uploadCmsFile(file, "videos");
      onChange(video);
    } catch (cause) {
      window.alert(cause instanceof Error ? cause.message : "Video upload failed.");
    } finally {
      event.target.value = "";
    }
  }

  return (
    <label className="block">
      <span className="text-sm font-bold text-white/68">{label}</span>
      <span className="mt-2 flex min-h-12 cursor-pointer items-center gap-3 rounded-md border border-dashed border-white/18 bg-white/[0.04] px-4 py-3 text-sm font-semibold text-white/68">
        <ImagePlus size={18} /> Choose video
      </span>
      <input onChange={handleFile} className="sr-only" type="file" accept="video/mp4,video/webm,video/ogg,video/*" />
    </label>
  );
}

function MultiImageField({ label, onChange }: { label: string; onChange: (images: string[]) => void }) {
  async function handleFiles(event: ChangeEvent<HTMLInputElement>) {
    const files = Array.from(event.target.files || []);
    if (!files.length) {
      return;
    }

    try {
      const images = await Promise.all(files.map((file) => uploadCmsFile(file, "images")));
      onChange(images);
    } catch (cause) {
      window.alert(cause instanceof Error ? cause.message : "Image upload failed.");
    } finally {
      event.target.value = "";
    }
  }

  return (
    <label className="block">
      <span className="text-sm font-bold text-white/68">{label}</span>
      <span className="mt-2 flex min-h-12 cursor-pointer items-center gap-3 rounded-md border border-dashed border-white/18 bg-white/[0.04] px-4 py-3 text-sm font-semibold text-white/68">
        <ImagePlus size={18} /> Choose images
      </span>
      <input onChange={handleFiles} className="sr-only" type="file" accept="image/*" multiple />
    </label>
  );
}

function moveArrayItem<T>(items: T[], fromIndex: number, toIndex: number) {
  if (toIndex < 0 || toIndex >= items.length) {
    return items;
  }

  const next = [...items];
  const [item] = next.splice(fromIndex, 1);
  next.splice(toIndex, 0, item);
  return next;
}

function makeUniqueProjectSlug(value: string, projectId: string, projects: CmsProject[]) {
  const base = makeSlug(value) || `project-${Date.now()}`;
  const usedSlugs = new Set(projects.filter((project) => project.id !== projectId).map((project) => project.slug));
  if (!usedSlugs.has(base)) {
    return base;
  }

  let suffix = 2;
  while (usedSlugs.has(`${base}-${suffix}`)) {
    suffix += 1;
  }
  return `${base}-${suffix}`;
}
