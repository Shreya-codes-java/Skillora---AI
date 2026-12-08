import type { ProjectCategory, ShowcaseProject } from "../types/skillora";
import { postJson } from "./api";

const STORAGE_KEY = "skillora_submitted_projects_v1";
const MIGRATED_FLAG = "skillora_showcase_migrated_v1";

interface ShowcaseApiProject {
  id: string;
  title: string;
  author: string;
  institution: string;
  category: string;
  description: string;
  technologies: string[];
  imageUrl: string;
  submittedAt: string;
  isSample: boolean;
}

function loadLocalProjects(): ShowcaseProject[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as ShowcaseProject[]) : [];
  } catch {
    return [];
  }
}

async function migrateLocalProjectsOnce(): Promise<void> {
  if (localStorage.getItem(MIGRATED_FLAG)) return;

  const local = loadLocalProjects();
  if (local.length > 0) {
    for (const project of local) {
      try {
        await addShowcaseProject(project);
      } catch {
        // Keep going; one failure shouldn't block the rest
      }
    }
  }
  localStorage.setItem(MIGRATED_FLAG, "1");
  localStorage.removeItem(STORAGE_KEY);
}

async function fetchShowcaseProjects(): Promise<ShowcaseProject[] | null> {
  try {
    const data = await postJson<{ projects: ShowcaseApiProject[] }>(
      "/api/showcase",
      {},
      "Could not load showcase projects."
    );
    return Array.isArray(data?.projects)
      ? data.projects.map((p) => ({
          ...p,
          category: p.category as ProjectCategory,
        }))
      : [];
  } catch {
    return null;
  }
}

async function addShowcaseProject(
  project: ShowcaseProject
): Promise<ShowcaseProject | null> {
  try {
    await postJson(
      "/api/showcase",
      {
        title: project.title,
        author: project.author,
        institution: project.institution,
        category: project.category,
        description: project.description,
        technologies: project.technologies,
        imageUrl: project.imageUrl,
      },
      "Could not save your project."
    );
    return project;
  } catch {
    return null;
  }
}

async function deleteShowcaseProject(id: string): Promise<boolean> {
  try {
    const controller = new AbortController();
    const timeoutId = window.setTimeout(() => controller.abort(), 20000);
    try {
      const res = await fetch(`/api/showcase/${encodeURIComponent(id)}`, {
        method: "DELETE",
        signal: controller.signal,
      });
      return res.ok;
    } finally {
      window.clearTimeout(timeoutId);
    }
  } catch {
    return false;
  }
}

export {
  migrateLocalProjectsOnce,
  fetchShowcaseProjects,
  addShowcaseProject,
  deleteShowcaseProject,
};
