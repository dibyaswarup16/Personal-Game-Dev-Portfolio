import portfolioContent from "@/data/portfolio-content.json";

export type CmsProject = {
  id: string;
  slug: string;
  title: string;
  type: string;
  engine: string;
  status: string;
  customTags: string[];
  description: string;
  detailDescription: string;
  tools: string;
  thumbnail: string;
  detailThumbnail: string;
  screenshots: string[];
  descriptionHeading: string;
  gameplayHeading: string;
  screenshotsHeading: string;
  devlogHeading: string;
  devlogDescription: string;
  learningHeading: string;
  difficultiesHeading: string;
  solutionsHeading: string;
  downloadsHeading: string;
  videoUrl: string;
  gameplayVideoFile: string;
  devlogUrl: string;
  apkUrl: string;
  projectFileUrl: string;
  githubUrl: string;
  learned: string;
  difficulties: string;
  solutions: string;
  future: string;
};

export type CmsArtwork = {
  id: string;
  title: string;
  category: string;
  image: string;
};

export type CmsDevlog = {
  id: string;
  title: string;
  description: string;
  youtubeUrl: string;
};

export type CmsCertificate = {
  id: string;
  title: string;
  description: string;
  image: string;
  linkEnabled: boolean;
  linkUrl: string;
};

export type CmsAboutCard = {
  id: string;
  title: string;
  description: string;
};

export type CmsContent = {
  profile: {
    name: string;
    title: string;
    about: string;
    photo: string;
    skills: string;
    email: string;
    socials: {
      linktree: string;
      github: string;
      linkedin: string;
      youtube: string;
      instagram: string;
    };
  };
  settings: {
    heroText: string;
    profileStatTitle: string;
    profileStatText: string;
    aboutCards: CmsAboutCard[];
    contactTitle: string;
    contactText: string;
    viewProjectsLabel: string;
    watchDevlogsLabel: string;
    contactButtonLabel: string;
    emailButtonLabel: string;
    certificatesEnabled: boolean;
    animationsEnabled: boolean;
  };
  projects: CmsProject[];
  artworks: CmsArtwork[];
  devlogs: CmsDevlog[];
  certificates: CmsCertificate[];
};

export const defaultCmsContent = portfolioContent as CmsContent;

export function splitLines(value: string) {
  return value
    .split("\n")
    .map((item) => item.trim())
    .filter(Boolean);
}

export function normalizeCmsContent(content: Partial<CmsContent>): CmsContent {
  const rawSettings = content.settings as Partial<CmsContent["settings"]> & Record<string, unknown> | undefined;
  const legacyAboutCards =
    rawSettings?.aboutCards && Array.isArray(rawSettings.aboutCards)
      ? (rawSettings.aboutCards as CmsAboutCard[])
      : [
          {
            id: "unity-first",
            title: String(rawSettings?.aboutCard1Title || defaultCmsContent.settings.aboutCards[0].title),
            description: String(rawSettings?.aboutCard1Text || defaultCmsContent.settings.aboutCards[0].description)
          },
          {
            id: "ai-assisted",
            title: String(rawSettings?.aboutCard2Title || defaultCmsContent.settings.aboutCards[1].title),
            description: String(rawSettings?.aboutCard2Text || defaultCmsContent.settings.aboutCards[1].description)
          },
          {
            id: "android-focused",
            title: String(rawSettings?.aboutCard3Title || defaultCmsContent.settings.aboutCards[2].title),
            description: String(rawSettings?.aboutCard3Text || defaultCmsContent.settings.aboutCards[2].description)
          }
        ];
  const merged = {
    ...defaultCmsContent,
    ...content,
    profile: {
      ...defaultCmsContent.profile,
      ...content.profile,
      socials: {
        ...defaultCmsContent.profile.socials,
        ...content.profile?.socials
      }
    },
    settings: { ...defaultCmsContent.settings, ...content.settings, aboutCards: legacyAboutCards },
    artworks: content.artworks ?? defaultCmsContent.artworks,
    devlogs: content.devlogs ?? defaultCmsContent.devlogs,
    certificates: content.certificates ?? defaultCmsContent.certificates
  } as CmsContent;

  merged.settings.aboutCards = (merged.settings.aboutCards.length ? merged.settings.aboutCards : defaultCmsContent.settings.aboutCards).map(
    (card, index) => ({
      id: card.id || `about-card-${index + 1}`,
      title: card.title || `Card ${index + 1}`,
      description: card.description || ""
    })
  );

  Object.keys(defaultCmsContent.profile.socials).forEach((key) => {
    const socialKey = key as keyof CmsContent["profile"]["socials"];
    if (!merged.profile.socials[socialKey] || merged.profile.socials[socialKey] === "#") {
      merged.profile.socials[socialKey] = defaultCmsContent.profile.socials[socialKey];
    }
  });

  if (merged.profile.socials.instagram === "https://instagram.com/__.xyber.__") {
    merged.profile.socials.instagram = defaultCmsContent.profile.socials.instagram;
  }

  const projects = Array.isArray(content.projects) ? content.projects : defaultCmsContent.projects;
  merged.projects = projects.map((project, index) => ({
    ...defaultCmsContent.projects[Math.min(index, defaultCmsContent.projects.length - 1)],
    ...project,
    id: project.id || `project-${index + 1}`,
    slug: project.slug || makeSlug(project.title || `project-${index + 1}`),
    detailDescription: project.detailDescription || "",
    thumbnail: project.thumbnail || "",
    detailThumbnail: project.detailThumbnail || "",
    screenshots: project.screenshots || [],
    customTags: Array.isArray(project.customTags) ? project.customTags : [],
    projectFileUrl: project.projectFileUrl || "#",
    descriptionHeading: project.descriptionHeading || "Description",
    gameplayHeading: project.gameplayHeading || "Gameplay",
    screenshotsHeading: project.screenshotsHeading || "Screenshots",
    devlogHeading: project.devlogHeading || "YouTube Devlog",
    devlogDescription: project.devlogDescription || "Add a short devlog description from the admin dashboard.",
    learningHeading: project.learningHeading || "What I Learned",
    difficultiesHeading: project.difficultiesHeading || "What I Faced",
    solutionsHeading: project.solutionsHeading || "How I Solved It",
    downloadsHeading: project.downloadsHeading || "Downloads",
    gameplayVideoFile: project.gameplayVideoFile || "",
    devlogUrl: project.devlogUrl || "#"
  }));

  merged.certificates = (merged.certificates.length ? merged.certificates : defaultCmsContent.certificates).map((certificate, index) => ({
    ...defaultCmsContent.certificates[Math.min(index, defaultCmsContent.certificates.length - 1)],
    ...certificate,
    id: certificate.id || `certificate-${index + 1}`,
    title: certificate.title || `Certificate ${index + 1}`,
    description: certificate.description || "",
    image: certificate.image || "",
    linkEnabled: Boolean(certificate.linkEnabled),
    linkUrl: certificate.linkUrl || "#"
  }));

  return merged;
}

export function makeSlug(value: string) {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}
