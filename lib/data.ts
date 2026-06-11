import {
  Bot,
  Boxes,
  Bug,
  Clapperboard,
  Code2,
  Cpu,
  Cuboid,
  Gamepad2,
  Layers3,
  Map,
  Smartphone,
  WandSparkles
} from "lucide-react";

export type Project = {
  slug: string;
  title: string;
  type: string;
  engine: string;
  status: string;
  description: string;
  tools: string[];
  images: string[];
  videoUrl: string;
  apkUrl: string;
  githubUrl: string;
  devlogUrl: string;
  learned: string[];
  difficulties: string[];
  solutions: string[];
  future: string[];
};

export const profile = {
  name: "Dibya Swarup Mohalik",
  title: "AI-Assisted Game Developer",
  intro: "I build games using Unity, AI-assisted coding, debugging, and creative tools.",
  email: "dibyaswarup16@gmail.com",
  links: {
    linktree: "#",
    github: "#",
    linkedin: "#",
    youtube: "#",
    instagram: "#"
  }
};

export const skills = [
  { name: "Unity", icon: Gamepad2 },
  { name: "C#", icon: Code2 },
  { name: "Android Game Development", icon: Smartphone },
  { name: "AI-Assisted Coding", icon: Bot },
  { name: "Debugging", icon: Bug },
  { name: "Blender Basics", icon: Cuboid },
  { name: "Unreal Engine Learning", icon: Cpu },
  { name: "Game Design", icon: WandSparkles },
  { name: "Level Design", icon: Map },
  { name: "YouTube Devlogs", icon: Clapperboard }
];

export const projects: Project[] = [
  {
    slug: "rush-horizon",
    title: "Rush Horizon",
    type: "Android Runner Game",
    engine: "Unity",
    status: "Completed / Playable",
    description:
      "Rush Horizon is my first complete Android runner game. It includes road running, obstacles, vehicles, player movement, animations, scoring, loading screen, mobile controls, and optimization work.",
    tools: ["Unity", "C#", "Android", "AI debugging", "Blender basics"],
    images: ["Road sprint", "Obstacle pass", "Mobile controls"],
    videoUrl: "#",
    apkUrl: "#",
    githubUrl: "#",
    devlogUrl: "#",
    learned: [
      "Built a complete game loop from menu to playable scene.",
      "Improved mobile controls, scoring, and player feedback.",
      "Learned how small performance issues feel on real Android devices."
    ],
    difficulties: [
      "Mobile lag during dense gameplay moments.",
      "Balancing obstacle spacing and player movement.",
      "Keeping the project organized while adding features."
    ],
    solutions: [
      "Reduced unnecessary objects and tuned scene complexity.",
      "Tested gameplay repeatedly and adjusted speed progression.",
      "Used AI tools to debug errors and understand Unity behavior faster."
    ],
    future: [
      "Add more environments and mission types.",
      "Improve art polish and vehicle variety.",
      "Publish a public build with a trailer and store page."
    ]
  }
];

export const devlogs = [
  {
    title: "Rush Horizon Devlog",
    description: "A placeholder card for a future YouTube devlog about building the Android runner.",
    url: "#"
  },
  {
    title: "Unity Learning Notes",
    description: "Paste a YouTube link later to turn this into an embedded development update.",
    url: "#"
  }
];

export const artworks = [
  { title: "Game Art", type: "UI / environment concept" },
  { title: "3D Model", type: "Blender experiment" },
  { title: "Runner Props", type: "Obstacle concepts" },
  { title: "Vehicle Study", type: "Low-poly asset practice" },
  { title: "Concept Art", type: "Mood exploration" },
  { title: "Level Blockout", type: "Gameplay layout" }
];

export const adminSchema = [
  { label: "Projects", icon: Boxes, items: ["Add", "Edit", "Delete", "Images", "APK", "GitHub"] },
  { label: "Devlogs", icon: Clapperboard, items: ["Add video", "YouTube URL", "Thumbnail", "Description"] },
  { label: "Artworks", icon: Layers3, items: ["Add artwork", "Image", "Category", "Caption"] }
];
