import { useCallback, useEffect, useState } from "react";
import {
  ModuleId,
  ProjectBuilderPrefill,
  ShowcaseDraftPrefill,
  ShowcaseProject,
  WorkspaceView,
} from "./types/skillora";
import {
  fetchShowcaseProjects,
  addShowcaseProject,
  deleteShowcaseProject,
  migrateLocalProjectsOnce,
} from "./utils/showcase";
import { LandingPage } from "./components/LandingPage";
import { DashboardShell } from "./components/DashboardShell";
import { CourseFinder } from "./components/modules/CourseFinder";
import { CareerRoadmap } from "./components/modules/CareerRoadmap";
import { ProjectBuilder } from "./components/modules/ProjectBuilder";
import { ProjectShowcase } from "./components/modules/ProjectShowcase";
import { OpportunityHub } from "./components/modules/OpportunityHub";



export default function App() {
  const [view, setView] = useState<WorkspaceView>("landing");
  const [submittedProjects, setSubmittedProjects] = useState<ShowcaseProject[]>(
    []
  );
  const [builderPrefill, setBuilderPrefill] =
    useState<ProjectBuilderPrefill | null>(null);
  const [showcaseDraft, setShowcaseDraft] =
    useState<ShowcaseDraftPrefill | null>(null);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      await migrateLocalProjectsOnce();
      const loaded = await fetchShowcaseProjects();
      if (!cancelled && loaded) {
        setSubmittedProjects(loaded);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  const handleOpenModule = useCallback((module: ModuleId) => {
    setView(module);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, []);

  const handleSendToBuilder = useCallback((prefill: ProjectBuilderPrefill) => {
    setBuilderPrefill(prefill);
    setView("builder");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, []);

  const handleSendToShowcase = useCallback((draft: ShowcaseDraftPrefill) => {
    setShowcaseDraft(draft);
    setView("showcase");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, []);

  const handleAddProject = useCallback(
    async (project: ShowcaseProject) => {
      const saved = await addShowcaseProject(project);
      if (saved) {
        setSubmittedProjects((prev) => [saved, ...prev]);
      }
    },
    []
  );

  const handleDeleteProject = useCallback(async (id: string) => {
    const ok = await deleteShowcaseProject(id);
    if (ok) {
      setSubmittedProjects((prev) => prev.filter((p) => p.id !== id));
    }
  }, []);

  if (view === "landing") {
    return <LandingPage onOpenModule={handleOpenModule} />;
  }

  return (
    <DashboardShell
      activeModule={view}
      onSelectModule={handleOpenModule}
      onGoLanding={() => {
        setView("landing");
        window.scrollTo({ top: 0, behavior: "smooth" });
      }}
      submittedProjectCount={submittedProjects.length}
    >
      {view === "courses" && <CourseFinder />}
      {view === "roadmap" && (
        <CareerRoadmap onSendToBuilder={handleSendToBuilder} />
      )}
      {view === "builder" && (
        <ProjectBuilder
          prefill={builderPrefill}
          onClearPrefill={() => setBuilderPrefill(null)}
          onSendToShowcase={handleSendToShowcase}
        />
      )}
      {view === "showcase" && (
        <ProjectShowcase
          submittedProjects={submittedProjects}
          onAddProject={handleAddProject}
          onDeleteProject={handleDeleteProject}
          draftPrefill={showcaseDraft}
          onClearDraftPrefill={() => setShowcaseDraft(null)}
        />
      )}
      {view === "opportunities" && <OpportunityHub />}
    </DashboardShell>
  );
}
