import { ChangeEvent, FormEvent, useEffect, useMemo, useState } from "react";
import {
  AlertCircle,
  Plus,
  Search,
  Trash2,
  Upload,
  X,
} from "lucide-react";
import {
  ProjectCategory,
  ShowcaseDraftPrefill,
  ShowcaseProject,
} from "../../types/skillora";
import {
  SAMPLE_COVER_PRESETS,
  SAMPLE_SHOWCASE_PROJECTS,
} from "../../data/sampleData";
import { ResilientImage } from "../ResilientImage";

interface ProjectShowcaseProps {
  submittedProjects: ShowcaseProject[];
  onAddProject: (project: ShowcaseProject) => void;
  onDeleteProject: (id: string) => void;
  draftPrefill: ShowcaseDraftPrefill | null;
  onClearDraftPrefill: () => void;
}

export function ProjectShowcase({
  submittedProjects,
  onAddProject,
  onDeleteProject,
  draftPrefill,
  onClearDraftPrefill,
}: ProjectShowcaseProps) {
  const [filterCategory, setFilterCategory] = useState<string>("All");
  const [searchQuery, setSearchQuery] = useState("");
  const [showSubmitModal, setShowSubmitModal] = useState(false);
  const [selectedProject, setSelectedProject] =
    useState<ShowcaseProject | null>(null);

  // Submission Form State
  const [title, setTitle] = useState("");
  const [author, setAuthor] = useState("");
  const [category, setCategory] = useState<ProjectCategory>("Software");
  const [description, setDescription] = useState("");
  const [techInput, setTechInput] = useState("");
  const [imageUrl, setImageUrl] = useState(SAMPLE_COVER_PRESETS[2].url);
  const [formError, setFormError] = useState<string | null>(null);

  useEffect(() => {
    if (draftPrefill) {
      setTitle(draftPrefill.title);
      setCategory(draftPrefill.category);
      setDescription(draftPrefill.description);
      setTechInput(draftPrefill.technologies);
      setShowSubmitModal(true);
      onClearDraftPrefill();
    }
  }, [draftPrefill, onClearDraftPrefill]);

  const allProjects = useMemo(
    () => [...submittedProjects, ...SAMPLE_SHOWCASE_PROJECTS],
    [submittedProjects]
  );

  const filteredProjects = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return allProjects.filter((p) => {
      const matchesCat =
        filterCategory === "All" || p.category === filterCategory;
      const matchesQuery =
        !q ||
        p.title.toLowerCase().includes(q) ||
        p.description.toLowerCase().includes(q) ||
        p.technologies.some((t) => t.toLowerCase().includes(q));
      return matchesCat && matchesQuery;
    });
  }, [allProjects, filterCategory, searchQuery]);

  const handleImageFileUpload = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      setFormError("Please select a valid image file (PNG, JPG, or WebP).");
      return;
    }

    if (file.size > 2 * 1024 * 1024) {
      setFormError("Image file size must be 2 MB or smaller.");
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        setImageUrl(reader.result);
        setFormError(null);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const cleanTitle = title.trim();
    const cleanDesc = description.trim();
    const techs = techInput
      .split(",")
      .map((t) => t.trim())
      .filter(Boolean);

    if (!cleanTitle || !cleanDesc || techs.length === 0) {
      setFormError(
        "Please enter a project title, description, and at least one technology."
      );
      return;
    }

    const newProject: ShowcaseProject = {
      id: `user-${Date.now()}`,
      title: cleanTitle,
      author: author.trim() || "Student Builder",
      institution: "Local Submission",
      category,
      description: cleanDesc,
      technologies: techs,
      imageUrl: imageUrl || SAMPLE_COVER_PRESETS[0].url,
      submittedAt: new Date().toLocaleDateString(undefined, {
        month: "short",
        day: "numeric",
        year: "numeric",
      }),
      isSample: false,
    };

    onAddProject(newProject);
    setTitle("");
    setAuthor("");
    setDescription("");
    setTechInput("");
    setFormError(null);
    setShowSubmitModal(false);
  };

  return (
    <div className="space-y-8">
      <div className="border-b border-slate-200 pb-6 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-semibold tracking-wide text-violet-700 mb-1.5">
            04 · Student Portfolio Gallery
          </p>
          <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-slate-950">
            Project Showcase
          </h1>
          <p className="mt-2 text-sm sm:text-base text-slate-600 max-w-2xl">
            Explore sample student builds and publish your own engineering
            projects locally with technologies, descriptions, and preview images.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setShowSubmitModal(true)}
          className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-semibold text-white rounded-lg bg-gradient-to-r from-blue-600 to-violet-600 hover:from-blue-700 hover:to-violet-700 transition-all shadow-sm whitespace-nowrap shrink-0 cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>Submit Project</span>
        </button>
      </div>

      {/* Filter & Search Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="inline-flex items-center gap-1 p-1 bg-slate-200/70 rounded-lg self-start">
          {["All", "Hardware", "Software", "Hybrid"].map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setFilterCategory(cat)}
              className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                filterCategory === cat
                  ? "bg-white text-slate-900 shadow-xs"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        <div className="relative w-full sm:w-72">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Filter by title or tech..."
            className="w-full pl-9 pr-3.5 py-2 text-sm rounded-lg border border-slate-300 bg-white text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600"
          />
        </div>
      </div>

      {/* Projects Grid */}
      {filteredProjects.length === 0 ? (
        <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center">
          <p className="text-sm text-slate-600 mb-3">
            No showcase projects match your current filter.
          </p>
          <button
            type="button"
            onClick={() => {
              setFilterCategory("All");
              setSearchQuery("");
            }}
            className="text-xs font-semibold text-blue-700 hover:underline cursor-pointer"
          >
            Reset filters
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {filteredProjects.map((project) => (
            <article
              key={project.id}
              className="rounded-2xl border border-slate-200 bg-white overflow-hidden hover:border-blue-300 transition-colors flex flex-col"
            >
              <button
                type="button"
                onClick={() => setSelectedProject(project)}
                className="aspect-[4/3] w-full overflow-hidden bg-slate-100 border-b border-slate-100 cursor-pointer block text-left"
              >
                <ResilientImage
                  src={project.imageUrl}
                  alt={project.title}
                  className="w-full h-full object-cover hover:scale-[1.02] transition-transform duration-200"
                />
              </button>

              <div className="p-5 sm:p-6 flex-1 flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between gap-2 text-xs text-slate-500 mb-2">
                    <div className="flex items-center gap-2 min-w-0">
                      <span className="font-semibold text-blue-700">
                        {project.category}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span className="truncate">
                        {project.isSample
                          ? "Sample Project"
                          : `Submitted ${project.submittedAt}`}
                      </span>
                    </div>

                    {!project.isSample && (
                      <button
                        type="button"
                        onClick={() => onDeleteProject(project.id)}
                        aria-label={`Remove ${project.title}`}
                        className="p-1 text-slate-400 hover:text-rose-600 rounded transition-colors cursor-pointer shrink-0"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                  </div>

                  <button
                    type="button"
                    onClick={() => setSelectedProject(project)}
                    className="text-left cursor-pointer"
                  >
                    <h2 className="font-display text-lg font-bold text-slate-900 hover:text-blue-700 transition-colors mb-1.5">
                      {project.title}
                    </h2>
                  </button>

                  <p className="text-xs font-medium text-slate-500 mb-3">
                    By {project.author}
                  </p>

                  <p className="text-sm text-slate-600 leading-relaxed line-clamp-3 mb-4">
                    {project.description}
                  </p>
                </div>

                <div className="pt-3 border-t border-slate-100 flex items-center justify-between gap-3">
                  <span className="text-xs text-slate-500 truncate">
                    {project.technologies.join(" · ")}
                  </span>
                  <button
                    type="button"
                    onClick={() => setSelectedProject(project)}
                    className="text-xs font-semibold text-blue-700 hover:text-violet-700 whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    Read Details
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}

      {/* Project Detail Modal */}
      {selectedProject && (
        <div
          className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => setSelectedProject(null)}
        >
          <div
            className="bg-white rounded-2xl border border-slate-200 max-w-2xl w-full max-h-[90vh] overflow-y-auto shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="aspect-[4/3] w-full bg-slate-100 border-b border-slate-200 relative">
              <ResilientImage
                src={selectedProject.imageUrl}
                alt={selectedProject.title}
                className="w-full h-full object-cover"
              />
              <button
                type="button"
                onClick={() => setSelectedProject(null)}
                aria-label="Close project details"
                className="absolute top-3 right-3 p-2 rounded-lg bg-white/90 text-slate-700 hover:text-slate-950 shadow-sm cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="p-6 space-y-4">
              <div className="flex items-center gap-2 text-xs text-slate-500">
                <span className="font-semibold text-blue-700">
                  {selectedProject.category}
                </span>
                <span aria-hidden="true">·</span>
                <span>{selectedProject.institution}</span>
                <span aria-hidden="true">·</span>
                <span>{selectedProject.submittedAt}</span>
              </div>
              <h2 className="font-display text-2xl font-bold text-slate-950">
                {selectedProject.title}
              </h2>
              <p className="text-sm font-medium text-slate-500">
                Built by {selectedProject.author}
              </p>
              <p className="text-sm sm:text-base text-slate-700 leading-relaxed">
                {selectedProject.description}
              </p>
              <div className="pt-4 border-t border-slate-100">
                <div className="text-xs font-semibold text-slate-700 mb-1">
                  Technologies Used
                </div>
                <p className="text-sm text-slate-600">
                  {selectedProject.technologies.join(" · ")}
                </p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Submit Project Modal */}
      {showSubmitModal && (
        <div
          className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => setShowSubmitModal(false)}
        >
          <div
            className="bg-white rounded-2xl border border-slate-200 max-w-xl w-full max-h-[92vh] overflow-y-auto shadow-xl p-6"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between pb-4 border-b border-slate-100 mb-5">
              <div>
                <h2 className="font-display text-xl font-bold text-slate-950">
                  Submit Student Project
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  Saved locally in your browser for this MVP workspace.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowSubmitModal(false)}
                aria-label="Close submission form"
                className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-100 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label
                  htmlFor="submit-title"
                  className="block text-xs font-semibold text-slate-700 mb-1"
                >
                  Project Title <span className="text-rose-600">*</span>
                </label>
                <input
                  id="submit-title"
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g., Autonomous Water Quality Buoy"
                  className="w-full px-3.5 py-2 text-sm rounded-lg border border-slate-300 text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label
                    htmlFor="submit-author"
                    className="block text-xs font-semibold text-slate-700 mb-1"
                  >
                    Your Name / Team
                  </label>
                  <input
                    id="submit-author"
                    type="text"
                    value={author}
                    onChange={(e) => setAuthor(e.target.value)}
                    placeholder="e.g., Priya Nair"
                    className="w-full px-3.5 py-2 text-sm rounded-lg border border-slate-300 text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600"
                  />
                </div>

                <div>
                  <label
                    htmlFor="submit-category"
                    className="block text-xs font-semibold text-slate-700 mb-1"
                  >
                    Category
                  </label>
                  <select
                    id="submit-category"
                    value={category}
                    onChange={(e) =>
                      setCategory(e.target.value as ProjectCategory)
                    }
                    className="w-full px-3.5 py-2 text-sm rounded-lg border border-slate-300 text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600"
                  >
                    <option value="Software">Software</option>
                    <option value="Hardware">Hardware</option>
                    <option value="Hybrid">Hybrid</option>
                  </select>
                </div>
              </div>

              <div>
                <label
                  htmlFor="submit-tech"
                  className="block text-xs font-semibold text-slate-700 mb-1"
                >
                  Technologies (comma-separated){" "}
                  <span className="text-rose-600">*</span>
                </label>
                <input
                  id="submit-tech"
                  type="text"
                  value={techInput}
                  onChange={(e) => setTechInput(e.target.value)}
                  placeholder="e.g., React, TypeScript, ESP32, MQTT"
                  className="w-full px-3.5 py-2 text-sm rounded-lg border border-slate-300 text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600"
                />
              </div>

              <div>
                <label
                  htmlFor="submit-desc"
                  className="block text-xs font-semibold text-slate-700 mb-1"
                >
                  Project Description <span className="text-rose-600">*</span>
                </label>
                <textarea
                  id="submit-desc"
                  rows={3}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Describe the problem solved, architecture, and key engineering outcome..."
                  className="w-full px-3.5 py-2 text-sm rounded-lg border border-slate-300 text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600"
                />
              </div>

              {/* Project Image Upload / Preset Selector */}
              <div className="space-y-2.5">
                <label className="block text-xs font-semibold text-slate-700">
                  Project Cover Image
                </label>

                <div className="flex flex-wrap items-center gap-3">
                  <label className="inline-flex items-center gap-2 px-3 py-2 text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg cursor-pointer transition-colors">
                    <Upload className="w-3.5 h-3.5" />
                    <span>Upload Photo</span>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleImageFileUpload}
                      className="sr-only"
                    />
                  </label>

                  <span className="text-xs text-slate-400">
                    or choose a studio preset:
                  </span>
                </div>

                <div className="grid grid-cols-4 gap-2">
                  {SAMPLE_COVER_PRESETS.map((preset) => (
                    <button
                      key={preset.url}
                      type="button"
                      onClick={() => setImageUrl(preset.url)}
                      className={`rounded-lg overflow-hidden border-2 transition-all cursor-pointer ${
                        imageUrl === preset.url
                          ? "border-blue-600 ring-2 ring-blue-600/20"
                          : "border-slate-200 opacity-75 hover:opacity-100"
                      }`}
                    >
                      <ResilientImage
                        src={preset.url}
                        alt={preset.label}
                        className="w-full aspect-[4/3] object-cover"
                      />
                    </button>
                  ))}
                </div>
              </div>

              {formError && (
                <p className="text-xs font-medium text-rose-600 flex items-center gap-1.5">
                  <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                  <span>{formError}</span>
                </p>
              )}

              <div className="pt-3 border-t border-slate-100 flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setShowSubmitModal(false)}
                  className="px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-100 rounded-lg cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 text-xs font-semibold text-white rounded-lg bg-gradient-to-r from-blue-600 to-violet-600 hover:from-blue-700 hover:to-violet-700 cursor-pointer"
                >
                  Publish to Showcase
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
