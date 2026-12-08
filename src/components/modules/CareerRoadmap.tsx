import { FormEvent, useRef, useState } from "react";
import {
  AlertCircle,
  ArrowRight,
  BookOpen,
  CheckSquare,
  Compass,
  FolderGit2,
  Info,
  Loader2,
  RefreshCw,
  Square,
  Wrench,
} from "lucide-react";
import {
  CareerRoadmapResponse,
  ProjectBuilderPrefill,
} from "../../types/skillora";
import { ApiRequestError, postJson } from "../../utils/api";
import {
  buildLocalDemoRoadmap,
  SUPPORTED_CAREER_OPTIONS,
} from "../../data/demoFallbacks";

interface CareerRoadmapProps {
  onSendToBuilder: (prefill: ProjectBuilderPrefill) => void;
}

const CUSTOM_CAREER_VALUE = "__custom__";

export function CareerRoadmap({ onSendToBuilder }: CareerRoadmapProps) {
  const [branch, setBranch] = useState("");
  const [academicYear, setAcademicYear] = useState("2nd Year");
  const [interests, setInterests] = useState("");
  const [selectedCareerOption, setSelectedCareerOption] = useState(
    SUPPORTED_CAREER_OPTIONS[0].label
  );
  const [customCareer, setCustomCareer] = useState("");

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [demoNotice, setDemoNotice] = useState<string | null>(null);
  const [isDemoMode, setIsDemoMode] = useState(false);
  const [unmatchedCustomCareer, setUnmatchedCustomCareer] = useState<
    string | null
  >(null);
  const [validationError, setValidationError] = useState<string | null>(null);
  const [roadmap, setRoadmap] = useState<CareerRoadmapResponse | null>(null);
  const [completedTasks, setCompletedTasks] = useState<Record<string, boolean>>(
    {}
  );

  const resultsRef = useRef<HTMLDivElement | null>(null);

  const activeDreamCareer =
    selectedCareerOption === CUSTOM_CAREER_VALUE
      ? customCareer
      : selectedCareerOption;

  const scrollResultsIntoView = () => {
    window.requestAnimationFrame(() => {
      resultsRef.current?.scrollIntoView({
        behavior: "smooth",
        block: "start",
      });
    });
  };

  const activateDemoFallback = (
    payload: {
      branch: string;
      academicYear: string;
      interests: string;
      dreamCareer: string;
    },
    reason: string
  ) => {
    const lookup = buildLocalDemoRoadmap(payload);
    if (lookup.matchedTemplate && lookup.roadmap) {
      setRoadmap(lookup.roadmap);
      setIsDemoMode(true);
      setDemoNotice(reason);
      setUnmatchedCustomCareer(null);
      setError(null);
      setCompletedTasks({});
      scrollResultsIntoView();
    } else {
      // Never show an unrelated template for an unsupported custom career when live AI is unavailable
      setRoadmap(null);
      setIsDemoMode(false);
      setDemoNotice(reason);
      setUnmatchedCustomCareer(payload.dreamCareer.trim());
      setError(null);
    }
  };

  const generateRoadmap = async (payload: {
    branch: string;
    academicYear: string;
    interests: string;
    dreamCareer: string;
  }) => {
    if (
      !payload.branch.trim() ||
      !payload.academicYear.trim() ||
      !payload.interests.trim() ||
      !payload.dreamCareer.trim()
    ) {
      setValidationError(
        "Please complete your branch, academic year, interests, and target career."
      );
      return;
    }

    setValidationError(null);
    setError(null);
    setDemoNotice(null);
    setUnmatchedCustomCareer(null);
    setIsDemoMode(false);
    setLoading(true);

    try {
      const data = await postJson<CareerRoadmapResponse>(
        "/api/roadmap/generate",
        payload,
        "Unable to generate roadmap."
      );

      if (
        !data?.careerTitle ||
        !Array.isArray(data?.milestones) ||
        data.milestones.length === 0
      ) {
        throw new ApiRequestError(
          "The server returned an incomplete roadmap response. Please try again.",
          500,
          "GEMINI_UNAVAILABLE"
        );
      }

      setRoadmap(data);
      setIsDemoMode(false);
      setUnmatchedCustomCareer(null);
      setCompletedTasks({});
      scrollResultsIntoView();
    } catch (err) {
      const message =
        err instanceof Error
          ? err.message
          : "Something went wrong generating your roadmap.";

      const isUnavailable =
        err instanceof ApiRequestError &&
        (err.code === "GEMINI_UNAVAILABLE" ||
          err.code === "API_KEY_MISSING" ||
          err.status >= 500 ||
          err.status === 429);

      if (isUnavailable) {
        activateDemoFallback(payload, message);
      } else {
        setError(message);
      }
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    generateRoadmap({
      branch,
      academicYear,
      interests,
      dreamCareer: activeDreamCareer,
    });
  };

  const handleSampleProfile = () => {
    const sample = {
      branch: "Electronics & Computer Engineering",
      academicYear: "2nd Year",
      interests: "Autonomous robotics, embedded C++, edge computer vision",
      dreamCareer: "Robotics Systems Engineer",
    };
    setBranch(sample.branch);
    setAcademicYear(sample.academicYear);
    setInterests(sample.interests);
    setSelectedCareerOption("Robotics Systems Engineer");
    setCustomCareer("");
    generateRoadmap(sample);
  };

  const handleQuickCareerDemo = (careerLabel: string) => {
    setSelectedCareerOption(careerLabel);
    setCustomCareer("");
    const effectiveBranch = branch.trim() || "Computer Science";
    const effectiveInterests =
      interests.trim() || `${careerLabel} fundamentals and applied projects`;
    if (!branch.trim()) setBranch(effectiveBranch);
    if (!interests.trim()) setInterests(effectiveInterests);
    generateRoadmap({
      branch: effectiveBranch,
      academicYear,
      interests: effectiveInterests,
      dreamCareer: careerLabel,
    });
  };

  const toggleTask = (key: string) => {
    setCompletedTasks((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const milestones = Array.isArray(roadmap?.milestones)
    ? roadmap.milestones
    : [];

  return (
    <div className="space-y-8">
      <div className="border-b border-slate-200 pb-6 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-semibold tracking-wide text-violet-700 mb-1.5">
            02 · Personalized Career Planning
          </p>
          <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-slate-950">
            AI Career Roadmap
          </h1>
          <p className="mt-2 text-sm sm:text-base text-slate-600 max-w-2xl">
            Select a target technology or engineering career—or enter a custom
            role—alongside your branch, academic year, and interests to generate
            a tailored 4-phase roadmap.
          </p>
        </div>

        <button
          type="button"
          disabled={loading}
          onClick={handleSampleProfile}
          className="px-3.5 py-2 text-xs font-semibold text-blue-700 bg-blue-50 hover:bg-blue-100 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-60"
        >
          Try Sample Profile
        </button>
      </div>

      {/* Input Form */}
      <form
        onSubmit={handleSubmit}
        className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 space-y-4"
      >
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label
              htmlFor="roadmap-branch"
              className="block text-xs font-semibold text-slate-700 mb-1.5"
            >
              Academic Branch / Major <span className="text-rose-600">*</span>
            </label>
            <input
              id="roadmap-branch"
              type="text"
              value={branch}
              onChange={(e) => setBranch(e.target.value)}
              placeholder="e.g., Computer Science, Mechanical Engineering"
              className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-slate-300 bg-white text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600"
            />
          </div>

          <div>
            <label
              htmlFor="roadmap-year"
              className="block text-xs font-semibold text-slate-700 mb-1.5"
            >
              Academic Year <span className="text-rose-600">*</span>
            </label>
            <select
              id="roadmap-year"
              value={academicYear}
              onChange={(e) => setAcademicYear(e.target.value)}
              className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-slate-300 bg-white text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600"
            >
              <option value="1st Year">1st Year Undergraduate</option>
              <option value="2nd Year">2nd Year Undergraduate</option>
              <option value="3rd Year">3rd Year Undergraduate</option>
              <option value="4th Year">4th Year / Final Year</option>
              <option value="Graduate">Master&apos;s / Graduate Student</option>
            </select>
          </div>

          <div>
            <label
              htmlFor="roadmap-interests"
              className="block text-xs font-semibold text-slate-700 mb-1.5"
            >
              Core Interests <span className="text-rose-600">*</span>
            </label>
            <input
              id="roadmap-interests"
              type="text"
              value={interests}
              onChange={(e) => setInterests(e.target.value)}
              placeholder="e.g., Distributed systems, user research, mobile apps"
              className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-slate-300 bg-white text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600"
            />
          </div>

          <div>
            <label
              htmlFor="roadmap-career-select"
              className="block text-xs font-semibold text-slate-700 mb-1.5"
            >
              Dream Career / Target Role <span className="text-rose-600">*</span>
            </label>
            <select
              id="roadmap-career-select"
              value={selectedCareerOption}
              onChange={(e) => setSelectedCareerOption(e.target.value)}
              className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-slate-300 bg-white text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600"
            >
              {SUPPORTED_CAREER_OPTIONS.map((opt) => (
                <option key={opt.id} value={opt.label}>
                  {opt.label}
                </option>
              ))}
              <option value={CUSTOM_CAREER_VALUE}>
                Other / Custom Career Role...
              </option>
            </select>

            {selectedCareerOption === CUSTOM_CAREER_VALUE && (
              <input
                id="roadmap-career-custom"
                type="text"
                value={customCareer}
                onChange={(e) => setCustomCareer(e.target.value)}
                placeholder="Enter custom target career (generated via Gemini AI)"
                className="mt-2.5 w-full px-3.5 py-2.5 text-sm rounded-lg border border-slate-300 bg-white text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600"
              />
            )}
          </div>
        </div>

        {validationError && (
          <p className="text-xs font-medium text-rose-600 flex items-center gap-1.5">
            <AlertCircle className="w-3.5 h-3.5 shrink-0" />
            <span>{validationError}</span>
          </p>
        )}

        <div className="pt-2 flex justify-end">
          <button
            type="submit"
            disabled={loading}
            className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white rounded-lg bg-gradient-to-r from-blue-600 to-violet-600 hover:from-blue-700 hover:to-violet-700 disabled:opacity-60 transition-all shadow-sm whitespace-nowrap shrink-0 cursor-pointer"
          >
            {loading ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <Compass className="w-4 h-4" />
            )}
            <span>
              {loading ? "Generating Roadmap..." : "Generate Career Roadmap"}
            </span>
          </button>
        </div>
      </form>

      {error && (
        <div
          role="alert"
          className="rounded-xl border border-rose-200 bg-rose-50/70 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
        >
          <div className="flex items-start gap-3">
            <AlertCircle className="w-5 h-5 text-rose-600 shrink-0 mt-0.5" />
            <div>
              <h3 className="text-sm font-semibold text-rose-900">
                Roadmap Generation Failed
              </h3>
              <p className="text-sm text-rose-700 mt-0.5">{error}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={() =>
              generateRoadmap({
                branch,
                academicYear,
                interests,
                dreamCareer: activeDreamCareer,
              })
            }
            className="px-3 py-1.5 text-xs font-semibold text-rose-800 bg-white border border-rose-200 rounded-lg hover:bg-rose-50 shrink-0 cursor-pointer"
          >
            Retry
          </button>
        </div>
      )}

      {/* Honest limitation message when a custom career lacks a local template and live AI is unavailable */}
      {!loading && unmatchedCustomCareer && (
        <div
          role="status"
          className="rounded-2xl border border-amber-300 bg-amber-50/80 p-6 space-y-4"
        >
          <div className="flex items-start gap-3">
            <Info className="w-5 h-5 text-amber-700 shrink-0 mt-0.5" />
            <div>
              <h2 className="font-display text-base sm:text-lg font-bold text-amber-950">
                Live AI Required for &ldquo;{unmatchedCustomCareer}&rdquo;
              </h2>
              <p className="text-sm text-amber-900 mt-1 leading-relaxed">
                {demoNotice ||
                  "Live Gemini AI is temporarily unavailable."}{" "}
                Because &ldquo;{unmatchedCustomCareer}&rdquo; does not have a
                predefined local demonstration template, an unrelated template
                is not shown. You can retry live Gemini AI or select one of the
                supported demonstration career paths below.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 pt-1">
            <button
              type="button"
              onClick={() =>
                generateRoadmap({
                  branch,
                  academicYear,
                  interests,
                  dreamCareer: unmatchedCustomCareer,
                })
              }
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-amber-950 bg-white border border-amber-300 rounded-lg hover:bg-amber-100/60 cursor-pointer"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              <span>Retry Live Gemini AI</span>
            </button>

            {SUPPORTED_CAREER_OPTIONS.slice(0, 5).map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => handleQuickCareerDemo(opt.label)}
                className="px-3 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-200 hover:border-blue-300 hover:text-blue-700 rounded-lg cursor-pointer"
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>
      )}

      {loading && (
        <div className="space-y-4" aria-busy="true">
          <div className="rounded-xl border border-blue-200 bg-blue-50/60 px-4 py-3 flex items-center gap-3 text-sm text-blue-900">
            <Loader2 className="w-4 h-4 animate-spin text-blue-700 shrink-0" />
            <span>
              Generating your personalized step-by-step career roadmap...
            </span>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5 animate-pulse">
            <div className="h-56 rounded-2xl bg-white border border-slate-200 p-6" />
            <div className="h-56 rounded-2xl bg-white border border-slate-200 p-6" />
          </div>
        </div>
      )}

      {!loading && !error && !unmatchedCustomCareer && !roadmap && (
        <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center">
          <Compass
            className="w-8 h-8 text-violet-600 mx-auto mb-3"
            strokeWidth={1.6}
          />
          <h2 className="font-display text-lg font-bold text-slate-900 mb-1.5">
            Build your semester-by-semester progression
          </h2>
          <p className="text-sm text-slate-600 max-w-md mx-auto">
            Choose a career path above—or click &ldquo;Try Sample Profile&rdquo;—to
            generate a tailored 4-phase learning and project roadmap.
          </p>
        </div>
      )}

      {!loading && roadmap && (
        <div ref={resultsRef} className="space-y-6 scroll-mt-20">
          {/* Transparent Local Demonstration Mode Banner when Live Gemini is Unavailable */}
          {isDemoMode && (
            <div
              role="status"
              className="rounded-xl border border-amber-300 bg-amber-50/90 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
            >
              <div className="flex items-start gap-3">
                <Info className="w-5 h-5 text-amber-700 shrink-0 mt-0.5" />
                <div>
                  <h3 className="text-sm font-semibold text-amber-950">
                    Local Demonstration Mode (Not Live AI)
                  </h3>
                  <p className="text-xs sm:text-sm text-amber-800 mt-0.5">
                    {demoNotice ||
                      "Live Gemini AI generation is temporarily unavailable."}{" "}
                    Displaying a career-specific 4-phase local demonstration
                    roadmap built from your submitted details.
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() =>
                  generateRoadmap({
                    branch,
                    academicYear,
                    interests,
                    dreamCareer: activeDreamCareer,
                  })
                }
                className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-amber-950 bg-white border border-amber-300 rounded-lg hover:bg-amber-100/60 shrink-0 cursor-pointer"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                <span>Retry Live AI</span>
              </button>
            </div>
          )}

          {/* Compact Summary Header */}
          <div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6">
            <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
              <span className="text-xs font-semibold text-blue-700">
                {isDemoMode
                  ? "Local Demonstration Mode (Not Live AI)"
                  : "Live Gemini AI Career Plan"}
              </span>
              <span className="font-mono text-xs text-slate-600 tabular-nums">
                {roadmap.estimatedTimeline} · {milestones.length} Phases
              </span>
            </div>
            <h2 className="font-display text-xl sm:text-2xl font-bold text-slate-950 mb-1.5">
              {roadmap.careerTitle}
            </h2>
            <p className="text-sm text-slate-600 leading-relaxed mb-3">
              {roadmap.overview}
            </p>
            <div className="pt-3 border-t border-slate-100 text-xs sm:text-sm text-slate-700">
              <span className="font-semibold text-slate-900">
                Immediate Next Step:{" "}
              </span>
              <span>{roadmap.immediateNextStep}</span>
            </div>
          </div>

          {/* All Four Roadmap Phases — Immediately Visible Responsive Grid */}
          <div
            data-testid="roadmap-phases-grid"
            className="grid grid-cols-1 xl:grid-cols-2 gap-5"
          >
            {milestones.map((phase) => {
              const learningTopics =
                Array.isArray(phase.learningTopics) &&
                phase.learningTopics.length > 0
                  ? phase.learningTopics
                  : phase.skillsToMaster.slice(0, 3);
              const practicalSkills = Array.isArray(phase.skillsToMaster)
                ? phase.skillsToMaster
                : [];
              const resources = Array.isArray(phase.learningResources)
                ? phase.learningResources
                : [];
              const projects = Array.isArray(phase.suggestedProjects)
                ? phase.suggestedProjects
                : [];
              const checklist = Array.isArray(phase.actionChecklist)
                ? phase.actionChecklist
                : [];

              return (
                <section
                  key={`${roadmap.careerTitle}-phase-${phase.phaseNumber}`}
                  data-testid={`roadmap-phase-${phase.phaseNumber}`}
                  className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 flex flex-col justify-between space-y-5"
                >
                  <div className="space-y-4">
                    {/* Phase Title & Duration */}
                    <div className="pb-3.5 border-b border-slate-100">
                      <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500 mb-1.5">
                        <div className="flex items-center gap-2">
                          <span className="font-mono font-semibold text-blue-700 tabular-nums">
                            Phase {String(phase.phaseNumber).padStart(2, "0")}
                          </span>
                          <span aria-hidden="true">·</span>
                          <span className="font-mono font-medium text-slate-700 tabular-nums">
                            {phase.timeframe}
                          </span>
                        </div>
                        <span className="font-medium text-violet-700">
                          {phase.focusArea}
                        </span>
                      </div>
                      <h3 className="font-display text-lg sm:text-xl font-bold text-slate-950">
                        {phase.title}
                      </h3>
                    </div>

                    {/* Learning Topics */}
                    <div>
                      <h4 className="text-xs font-semibold text-slate-800 mb-2 flex items-center gap-1.5">
                        <BookOpen className="w-3.5 h-3.5 text-blue-600" />
                        <span>Learning Topics</span>
                      </h4>
                      <ul className="space-y-1.5 text-sm text-slate-700 list-disc pl-4">
                        {learningTopics.map((topic, idx) => (
                          <li key={`${topic}-${idx}`}>{topic}</li>
                        ))}
                      </ul>
                    </div>

                    {/* Practical Skills */}
                    <div>
                      <h4 className="text-xs font-semibold text-slate-800 mb-1.5 flex items-center gap-1.5">
                        <Wrench className="w-3.5 h-3.5 text-violet-600" />
                        <span>Practical Skills</span>
                      </h4>
                      <p className="text-sm text-slate-700 leading-relaxed">
                        {practicalSkills.join(" · ")}
                      </p>
                    </div>

                    {/* Suggested Resources */}
                    <div>
                      <h4 className="text-xs font-semibold text-slate-800 mb-2">
                        Suggested Resources
                      </h4>
                      <ul className="space-y-2">
                        {resources.map((res, rIdx) => (
                          <li
                            key={`${res.name}-${rIdx}`}
                            className="text-xs sm:text-sm border-b border-slate-100 pb-2 last:border-b-0 last:pb-0"
                          >
                            <div className="font-semibold text-slate-900">
                              {res.name}{" "}
                              <span className="font-normal text-xs text-slate-500">
                                ({res.resourceType})
                              </span>
                            </div>
                            <div className="text-xs text-slate-600 mt-0.5">
                              {res.note}
                            </div>
                          </li>
                        ))}
                      </ul>
                    </div>

                    {/* Project Milestone */}
                    <div>
                      <h4 className="text-xs font-semibold text-slate-800 mb-2 flex items-center gap-1.5">
                        <FolderGit2 className="w-3.5 h-3.5 text-blue-600" />
                        <span>Project Milestone</span>
                      </h4>
                      <div className="space-y-2.5">
                        {projects.map((proj, pIdx) => (
                          <div
                            key={`${proj.title}-${pIdx}`}
                            className="p-3.5 rounded-xl bg-slate-50 border border-slate-200/80"
                          >
                            <div className="text-sm font-semibold text-slate-900">
                              {proj.title}
                            </div>
                            <p className="text-xs text-slate-600 mt-1">
                              {proj.outcome}
                            </p>
                            <button
                              type="button"
                              onClick={() =>
                                onSendToBuilder({
                                  subject: proj.title,
                                  projectType: proj.category || "Software",
                                })
                              }
                              className="mt-2.5 inline-flex items-center gap-1 text-xs font-semibold text-blue-700 hover:text-violet-700 cursor-pointer"
                            >
                              <span>Design in AI Project Builder</span>
                              <ArrowRight className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* Interactive Action Checklist */}
                  <div className="pt-3 border-t border-slate-100">
                    <h4 className="text-xs font-semibold text-slate-800 mb-2">
                      Action Checklist
                    </h4>
                    <ul className="space-y-1.5">
                      {checklist.map((task, tIdx) => {
                        const taskKey = `${roadmap.careerTitle}-${phase.phaseNumber}-${tIdx}`;
                        const checked = Boolean(completedTasks[taskKey]);
                        return (
                          <li key={taskKey}>
                            <button
                              type="button"
                              onClick={() => toggleTask(taskKey)}
                              className="flex items-start gap-2 text-left text-xs sm:text-sm text-slate-700 hover:text-slate-950 cursor-pointer"
                            >
                              {checked ? (
                                <CheckSquare className="w-4 h-4 text-blue-600 shrink-0 mt-0.5" />
                              ) : (
                                <Square className="w-4 h-4 text-slate-400 shrink-0 mt-0.5" />
                              )}
                              <span
                                className={
                                  checked ? "line-through text-slate-400" : ""
                                }
                              >
                                {task}
                              </span>
                            </button>
                          </li>
                        );
                      })}
                    </ul>
                  </div>
                </section>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
