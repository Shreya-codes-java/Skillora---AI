import { FormEvent, useEffect, useState } from "react";
import {
  AlertCircle,
  ArrowRight,
  Cpu,
  GraduationCap,
  Info,
  Layers,
  RefreshCw,
  Wrench,
} from "lucide-react";
import {
  GeneratedProjectBlueprint,
  ProjectBuilderPrefill,
  ProjectCategory,
  ShowcaseDraftPrefill,
} from "../../types/skillora";
import { ApiRequestError, postJson } from "../../utils/api";
import {
  buildLocalDemoProjects,
  formatINR,
  parseInrAmount,
} from "../../data/demoFallbacks";

interface ProjectBuilderProps {
  prefill: ProjectBuilderPrefill | null;
  onClearPrefill: () => void;
  onSendToShowcase: (draft: ShowcaseDraftPrefill) => void;
}

const BRANCH_OPTIONS = [
  "CSE",
  "CSE AI",
  "IT",
  "E&TC",
  "Mechanical",
  "Civil",
  "Electrical",
  "Other",
] as const;

const YEAR_OPTIONS = [
  { value: "First", label: "First Year" },
  { value: "Second", label: "Second Year" },
  { value: "Third", label: "Third Year" },
  { value: "Fourth", label: "Fourth Year" },
] as const;

const HARDWARE_INR_PRESETS = [1000, 2000, 5000, 10000, 25000] as const;

export function ProjectBuilder({
  prefill,
  onClearPrefill,
  onSendToShowcase,
}: ProjectBuilderProps) {
  const [branch, setBranch] = useState<string>("CSE");
  const [customBranch, setCustomBranch] = useState<string>("");
  const [academicYear, setAcademicYear] = useState<string>("Second");
  const [interests, setInterests] = useState<string>("");

  const [subject, setSubject] = useState("");
  const [projectType, setProjectType] = useState("Software");
  const [difficulty, setDifficulty] = useState("Intermediate");
  const [hardwareBudgetAmount, setHardwareBudgetAmount] = useState("2000");
  const [softwareOptionalBudget, setSoftwareOptionalBudget] = useState("");

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [demoNotice, setDemoNotice] = useState<string | null>(null);
  const [isDemoMode, setIsDemoMode] = useState(false);
  const [validationError, setValidationError] = useState<string | null>(null);
  const [blueprints, setBlueprints] = useState<GeneratedProjectBlueprint[]>([]);
  const [selectedIndex, setSelectedIndex] = useState(0);

  const isSoftwareProject = projectType === "Software";
  const effectiveBranch =
    branch === "Other" ? customBranch.trim() || "Other" : branch;

  const formattedHardwarePreview = (() => {
    const parsed = parseInrAmount(hardwareBudgetAmount);
    return parsed ? formatINR(parsed) : "Invalid amount";
  })();

  useEffect(() => {
    if (prefill) {
      setSubject(prefill.subject);
      if (prefill.projectType.toLowerCase().includes("hardware")) {
        setProjectType("Hardware");
      } else if (prefill.projectType.toLowerCase().includes("hybrid")) {
        setProjectType("Hybrid (IoT / Embedded)");
      } else {
        setProjectType("Software");
      }
      if (prefill.difficulty) {
        setDifficulty(prefill.difficulty);
      }
      if (prefill.branch) {
        const matched = BRANCH_OPTIONS.find(
          (b) => b.toLowerCase() === prefill.branch?.toLowerCase()
        );
        if (matched) {
          setBranch(matched);
        } else {
          setBranch("Other");
          setCustomBranch(prefill.branch);
        }
      }
      if (prefill.academicYear) {
        const matchedYear = YEAR_OPTIONS.find((y) =>
          prefill.academicYear?.toLowerCase().includes(y.value.toLowerCase())
        );
        if (matchedYear) setAcademicYear(matchedYear.value);
      }
      if (prefill.interests) {
        setInterests(prefill.interests);
      }
      onClearPrefill();
    }
  }, [prefill, onClearPrefill]);

  const buildRequestPayload = () => {
    const isSoft = projectType === "Software";
    const parsedSoft = parseInrAmount(softwareOptionalBudget);
    const parsedHw = parseInrAmount(hardwareBudgetAmount);
    return {
      branch: effectiveBranch,
      academicYear,
      interests: interests.trim(),
      subject: subject.trim(),
      difficulty,
      projectType,
      budget: isSoft
        ? parsedSoft
          ? formatINR(parsedSoft)
          : ""
        : parsedHw
        ? formatINR(parsedHw)
        : hardwareBudgetAmount.trim(),
    };
  };

  const generateBlueprints = async (params: {
    branch: string;
    academicYear: string;
    interests: string;
    subject: string;
    budget: string;
    difficulty: string;
    projectType: string;
  }) => {
    const isSoft = params.projectType === "Software";

    if (!params.subject.trim()) {
      setValidationError(
        "Please enter a subject or problem domain for your project."
      );
      return;
    }

    if (!params.interests.trim()) {
      setValidationError(
        "Please describe your technical or domain interests so we can tailor the project."
      );
      return;
    }

    if (!isSoft) {
      const parsedHw = parseInrAmount(params.budget);
      if (!parsedHw || parsedHw < 100) {
        setValidationError(
          "Please enter an approximate INR (₹) budget of at least ₹100 for Hardware or Hybrid builds."
        );
        return;
      }
    }

    setValidationError(null);
    setError(null);
    setDemoNotice(null);
    setIsDemoMode(false);
    setLoading(true);

    try {
      const data = await postJson<{ projects?: GeneratedProjectBlueprint[] }>(
        "/api/projects/generate",
        params,
        "Unable to generate project blueprints."
      );

      const list = Array.isArray(data?.projects) ? data.projects : [];
      setBlueprints(list);
      setSelectedIndex(0);
    } catch (err) {
      const message =
        err instanceof Error
          ? err.message
          : "Something went wrong generating project blueprints.";
      const isUnavailable =
        err instanceof ApiRequestError &&
        (err.code === "GEMINI_UNAVAILABLE" ||
          err.code === "API_KEY_MISSING" ||
          err.status >= 500 ||
          err.status === 429);

      if (isUnavailable) {
        setBlueprints(buildLocalDemoProjects(params));
        setSelectedIndex(0);
        setIsDemoMode(true);
        setDemoNotice(message);
      } else {
        setError(message);
      }
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    generateBlueprints(buildRequestPayload());
  };

  const handleSamplePreset = (preset: {
    subject: string;
    projectType: string;
    budget: string;
    branch: string;
    academicYear: string;
    interests: string;
  }) => {
    setSubject(preset.subject);
    setProjectType(preset.projectType);
    setBranch(preset.branch);
    setCustomBranch("");
    setAcademicYear(preset.academicYear);
    setInterests(preset.interests);
    if (preset.projectType === "Software") {
      setSoftwareOptionalBudget(preset.budget);
    } else {
      setHardwareBudgetAmount(preset.budget.replace(/[^\d]/g, "") || "2000");
    }
    generateBlueprints({
      subject: preset.subject,
      projectType: preset.projectType,
      budget: preset.budget,
      difficulty,
      branch: preset.branch,
      academicYear: preset.academicYear,
      interests: preset.interests,
    });
  };

  const activeBlueprint = blueprints[selectedIndex] || null;

  const mapCategory = (raw: string): ProjectCategory => {
    const lower = raw.toLowerCase();
    if (lower.includes("hybrid") || lower.includes("iot")) return "Hybrid";
    if (lower.includes("hardware")) return "Hardware";
    return "Software";
  };

  return (
    <div className="space-y-8">
      <div className="border-b border-slate-200 pb-6">
        <p className="text-xs font-semibold tracking-wide text-blue-700 mb-1.5">
          03 · Practical Engineering Architecture
        </p>
        <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-slate-950">
          AI Project Builder
        </h1>
        <p className="mt-2 text-sm sm:text-base text-slate-600 max-w-2xl">
          Share your academic branch, year, interests, subject, difficulty, and
          INR (₹) budget for hardware builds to generate practical project
          blueprints with parts lists and ordered development steps.
        </p>
      </div>

      {/* Configuration Form */}
      <form
        onSubmit={handleSubmit}
        className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 space-y-5"
      >
        {/* Student Academic Profile */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div>
            <label
              htmlFor="builder-branch"
              className="block text-xs font-semibold text-slate-700 mb-1.5"
            >
              Academic Branch <span className="text-rose-600">*</span>
            </label>
            <select
              id="builder-branch"
              value={branch}
              onChange={(e) => setBranch(e.target.value)}
              className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-slate-300 bg-white text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600"
            >
              {BRANCH_OPTIONS.map((opt) => (
                <option key={opt} value={opt}>
                  {opt}
                </option>
              ))}
            </select>
            {branch === "Other" && (
              <input
                id="builder-branch-custom"
                type="text"
                value={customBranch}
                onChange={(e) => setCustomBranch(e.target.value)}
                placeholder="Specify branch (optional)"
                className="mt-2 w-full px-3.5 py-2 text-sm rounded-lg border border-slate-300 bg-white text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600"
              />
            )}
          </div>

          <div>
            <label
              htmlFor="builder-year"
              className="block text-xs font-semibold text-slate-700 mb-1.5"
            >
              Academic Year <span className="text-rose-600">*</span>
            </label>
            <select
              id="builder-year"
              value={academicYear}
              onChange={(e) => setAcademicYear(e.target.value)}
              className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-slate-300 bg-white text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600"
            >
              {YEAR_OPTIONS.map((yr) => (
                <option key={yr.value} value={yr.value}>
                  {yr.label}
                </option>
              ))}
            </select>
          </div>

          <div className="sm:col-span-2">
            <label
              htmlFor="builder-interests"
              className="block text-xs font-semibold text-slate-700 mb-1.5"
            >
              Your Interests & Focus Areas{" "}
              <span className="text-rose-600">*</span>
            </label>
            <input
              id="builder-interests"
              type="text"
              value={interests}
              onChange={(e) => {
                setInterests(e.target.value);
                if (validationError) setValidationError(null);
              }}
              placeholder="e.g., IoT sensors, computer vision, full-stack automation, sustainable tech"
              className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-slate-300 bg-white text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600"
            />
          </div>
        </div>

        {/* Project Parameters */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 pt-2 border-t border-slate-100">
          <div className="sm:col-span-2">
            <label
              htmlFor="builder-subject"
              className="block text-xs font-semibold text-slate-700 mb-1.5"
            >
              Subject / Problem Domain <span className="text-rose-600">*</span>
            </label>
            <input
              id="builder-subject"
              type="text"
              value={subject}
              onChange={(e) => {
                setSubject(e.target.value);
                if (validationError) setValidationError(null);
              }}
              placeholder="e.g., Smart Agriculture, Study Focus Analytics, Home Energy Monitor"
              className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-slate-300 bg-white text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600"
            />
          </div>

          <div>
            <label
              htmlFor="builder-difficulty"
              className="block text-xs font-semibold text-slate-700 mb-1.5"
            >
              Difficulty
            </label>
            <select
              id="builder-difficulty"
              value={difficulty}
              onChange={(e) => setDifficulty(e.target.value)}
              className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-slate-300 bg-white text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600"
            >
              <option value="Beginner">Beginner</option>
              <option value="Intermediate">Intermediate</option>
              <option value="Advanced">Advanced</option>
            </select>
          </div>

          <div>
            <label
              htmlFor="builder-budget"
              className="block text-xs font-semibold text-slate-700 mb-1.5"
            >
              {isSoftwareProject
                ? "Budget in INR (Optional / N/A)"
                : "Hardware Budget Ceiling (₹ INR) *"}
            </label>

            {isSoftwareProject ? (
              <div>
                <div className="relative">
                  <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-sm font-medium text-slate-400">
                    ₹
                  </span>
                  <input
                    id="builder-budget"
                    type="text"
                    inputMode="numeric"
                    value={softwareOptionalBudget}
                    onChange={(e) =>
                      setSoftwareOptionalBudget(
                        e.target.value.replace(/[^\d]/g, "")
                      )
                    }
                    placeholder="Not applicable (₹0 open-source)"
                    className="w-full pl-8 pr-3.5 py-2.5 text-sm rounded-lg border border-slate-300 bg-slate-50/60 text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600 focus:bg-white"
                  />
                </div>
                <p className="mt-1 text-[11px] text-slate-500">
                  Leave blank for ₹0 free/open-source builds. Any INR values are
                  approximate estimates.
                </p>
              </div>
            ) : (
              <div>
                <div className="relative flex items-center">
                  <span className="absolute left-3.5 text-sm font-semibold text-slate-600">
                    ₹
                  </span>
                  <input
                    id="builder-budget"
                    type="text"
                    inputMode="numeric"
                    value={hardwareBudgetAmount}
                    onChange={(e) => {
                      setHardwareBudgetAmount(
                        e.target.value.replace(/[^\d]/g, "")
                      );
                      if (validationError) setValidationError(null);
                    }}
                    placeholder="e.g., 2000"
                    className="w-full pl-8 pr-24 py-2.5 text-sm rounded-lg border border-slate-300 bg-white text-slate-900 font-mono tabular-nums placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600"
                  />
                  <span className="absolute right-3 text-xs font-mono font-medium text-blue-700 tabular-nums pointer-events-none">
                    {formattedHardwarePreview}
                  </span>
                </div>
                <div className="mt-1.5 flex flex-wrap gap-1.5">
                  {HARDWARE_INR_PRESETS.map((amt) => (
                    <button
                      key={amt}
                      type="button"
                      onClick={() => {
                        setHardwareBudgetAmount(String(amt));
                        if (validationError) setValidationError(null);
                      }}
                      className={`px-2 py-0.5 text-[11px] font-mono rounded border cursor-pointer transition-colors ${
                        Number(hardwareBudgetAmount) === amt
                          ? "bg-blue-50 border-blue-300 text-blue-700 font-semibold"
                          : "bg-white border-slate-200 text-slate-600 hover:border-slate-300"
                      }`}
                    >
                      {formatINR(amt)}
                    </button>
                  ))}
                </div>
                <p className="mt-1 text-[11px] text-slate-500">
                  Approximate INR estimates only — not verified market prices.
                </p>
              </div>
            )}
          </div>
        </div>

        {/* Category Segmented Control & Submit */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-2 border-t border-slate-100">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-semibold text-slate-700 mr-1">
              Project Type:
            </span>
            <div className="inline-flex items-center gap-1 p-1 bg-slate-100 rounded-lg">
              {["Software", "Hardware", "Hybrid (IoT / Embedded)"].map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => {
                    setProjectType(cat);
                    if (validationError) setValidationError(null);
                  }}
                  className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                    projectType === cat
                      ? "bg-white text-slate-900 shadow-xs"
                      : "text-slate-600 hover:text-slate-900"
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="inline-flex items-center justify-center gap-2 px-5 py-2.5 text-sm font-semibold text-white rounded-lg bg-gradient-to-r from-blue-600 to-violet-600 hover:from-blue-700 hover:to-violet-700 disabled:opacity-60 transition-all shadow-sm whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Cpu className="w-4 h-4" />
            <span>
              {loading ? "Generating Blueprints..." : "Generate Project Ideas"}
            </span>
          </button>
        </div>

        {validationError && (
          <p className="text-xs font-medium text-rose-600 flex items-center gap-1.5">
            <AlertCircle className="w-3.5 h-3.5 shrink-0" />
            <span>{validationError}</span>
          </p>
        )}

        <div className="pt-1 flex flex-wrap items-center gap-2">
          <span className="text-xs text-slate-500 mr-1">Quick ideas:</span>
          <button
            type="button"
            disabled={loading}
            onClick={() =>
              handleSamplePreset({
                subject: "Automated Soil Moisture & Irrigation Monitor",
                projectType: "Hardware",
                budget: formatINR(2000),
                branch: "E&TC",
                academicYear: "Second",
                interests: "IoT sensors, smart agriculture, microcontroller telemetry",
              })
            }
            className="px-2.5 py-1 text-xs font-medium text-slate-700 bg-slate-100 hover:bg-blue-50 hover:text-blue-700 rounded-md cursor-pointer"
          >
            Hardware: Smart Irrigation ({formatINR(2000)})
          </button>
          <button
            type="button"
            disabled={loading}
            onClick={() =>
              handleSamplePreset({
                subject: "Student Exam Schedule & Spaced Repetition App",
                projectType: "Software",
                budget: "",
                branch: "CSE",
                academicYear: "Second",
                interests: "Web apps, productivity analytics, clean TypeScript UI",
              })
            }
            className="px-2.5 py-1 text-xs font-medium text-slate-700 bg-slate-100 hover:bg-blue-50 hover:text-blue-700 rounded-md cursor-pointer"
          >
            Software: Study Planner (No Hardware Budget)
          </button>
        </div>
      </form>

      {error && (
        <div
          role="alert"
          className="rounded-xl border border-rose-200 bg-rose-50/70 p-4 flex items-start justify-between gap-4"
        >
          <div className="flex items-start gap-3">
            <AlertCircle className="w-5 h-5 text-rose-600 shrink-0 mt-0.5" />
            <div>
              <h3 className="text-sm font-semibold text-rose-900">
                Blueprint Generation Failed
              </h3>
              <p className="text-sm text-rose-700 mt-0.5">{error}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => generateBlueprints(buildRequestPayload())}
            className="px-3 py-1.5 text-xs font-semibold text-rose-800 bg-white border border-rose-200 rounded-lg hover:bg-rose-50 shrink-0 cursor-pointer"
          >
            Retry
          </button>
        </div>
      )}

      {loading && (
        <div className="rounded-2xl border border-slate-200 bg-white p-6 space-y-4 animate-pulse">
          <div className="h-6 w-1/2 bg-slate-200 rounded" />
          <div className="h-16 w-full bg-slate-100 rounded" />
          <div className="h-40 w-full bg-slate-100 rounded" />
        </div>
      )}

      {!loading && !error && blueprints.length === 0 && (
        <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center">
          <Wrench
            className="w-8 h-8 text-blue-600 mx-auto mb-3"
            strokeWidth={1.6}
          />
          <h2 className="font-display text-lg font-bold text-slate-900 mb-1.5">
            Architect hardware or software builds tailored to your branch
          </h2>
          <p className="text-sm text-slate-600 max-w-md mx-auto">
            Fill in your branch, academic year, interests, and subject above to
            receive 3 practical project blueprints with approximate INR (₹)
            estimates and ordered development steps.
          </p>
        </div>
      )}

      {!loading && activeBlueprint && (
        <div className="space-y-5">
          {isDemoMode && demoNotice && (
            <div
              role="status"
              className="rounded-xl border border-amber-300 bg-amber-50/80 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
            >
              <div className="flex items-start gap-3">
                <Info className="w-5 h-5 text-amber-700 shrink-0 mt-0.5" />
                <div>
                  <h3 className="text-sm font-semibold text-amber-950">
                    Local Demonstration Mode (Not Live AI)
                  </h3>
                  <p className="text-xs sm:text-sm text-amber-800 mt-0.5">
                    {demoNotice} Showing tailored local demonstration blueprints
                    rather than live AI output.
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => generateBlueprints(buildRequestPayload())}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-amber-950 bg-white border border-amber-300 rounded-lg hover:bg-amber-100/60 shrink-0 cursor-pointer"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                <span>Retry Live AI</span>
              </button>
            </div>
          )}

          {/* Option Tabs */}
          <div className="flex flex-wrap items-center gap-2">
            {blueprints.map((bp, idx) => (
              <button
                key={`${bp.title}-${idx}`}
                type="button"
                onClick={() => setSelectedIndex(idx)}
                className={`px-4 py-2 text-xs font-semibold rounded-lg border transition-colors cursor-pointer ${
                  idx === selectedIndex
                    ? "bg-slate-900 text-white border-slate-900"
                    : "bg-white text-slate-700 border-slate-200 hover:border-blue-300"
                }`}
              >
                <span className="font-mono mr-1.5 tabular-nums">
                  0{idx + 1}.
                </span>
                <span>{bp.title}</span>
              </button>
            ))}
          </div>

          {/* Active Blueprint Card */}
          <div className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-7 space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 pb-5 border-b border-slate-100">
              <div>
                <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 mb-2">
                  <span className="font-semibold text-blue-700">
                    {activeBlueprint.category}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span>{activeBlueprint.difficulty}</span>
                  <span aria-hidden="true">·</span>
                  <span className="font-mono tabular-nums">
                    {activeBlueprint.estimatedBudget}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span className="font-mono tabular-nums">
                    {activeBlueprint.timeEstimate}
                  </span>
                </div>
                <h2 className="font-display text-2xl font-bold text-slate-950">
                  {activeBlueprint.title}
                </h2>
              </div>

              <button
                type="button"
                onClick={() =>
                  onSendToShowcase({
                    title: activeBlueprint.title,
                    category: mapCategory(activeBlueprint.category),
                    description: activeBlueprint.problemStatement,
                    technologies: activeBlueprint.componentsOrStack
                      .map((c) => c.name)
                      .slice(0, 6)
                      .join(", "),
                  })
                }
                className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-blue-700 bg-blue-50 hover:bg-blue-100 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Layers className="w-3.5 h-3.5" />
                <span>Send to Project Showcase</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>

            {activeBlueprint.studentAlignment && (
              <div className="rounded-xl bg-blue-50/70 border border-blue-200/80 px-4 py-3 flex items-start gap-2.5 text-xs sm:text-sm text-slate-800">
                <GraduationCap className="w-4 h-4 text-blue-700 shrink-0 mt-0.5" />
                <div>
                  <span className="font-semibold text-blue-950">
                    Student Fit ({effectiveBranch} · {academicYear} Year):{" "}
                  </span>
                  <span>{activeBlueprint.studentAlignment}</span>
                </div>
              </div>
            )}

            <div>
              <h3 className="text-xs font-semibold text-slate-700 mb-1.5">
                Problem & Engineering Scope
              </h3>
              <p className="text-sm sm:text-base text-slate-700 leading-relaxed">
                {activeBlueprint.problemStatement}
              </p>
            </div>

            <div>
              <h3 className="text-xs font-semibold text-slate-700 mb-1.5">
                Skills You Will Practice
              </h3>
              <p className="text-sm text-slate-700">
                {activeBlueprint.skillsGained.join(" · ")}
              </p>
            </div>

            {/* Components / Stack Table */}
            <div>
              <div className="flex flex-wrap items-baseline justify-between gap-2 mb-2.5">
                <h3 className="text-xs font-semibold text-slate-700">
                  Components & Tech Stack Breakdown
                </h3>
                <span className="text-[11px] text-slate-500">
                  All ₹ INR costs are approximate estimates, not verified market
                  prices.
                </span>
              </div>
              <div className="overflow-x-auto rounded-xl border border-slate-200">
                <table className="w-full text-left text-sm">
                  <thead className="bg-slate-50 border-b border-slate-200 text-xs font-semibold text-slate-600">
                    <tr>
                      <th className="py-2.5 px-4">Component / Stack Item</th>
                      <th className="py-2.5 px-4">Purpose</th>
                      <th className="py-2.5 px-4 text-right">
                        Approx. Est. Cost (INR)
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {activeBlueprint.componentsOrStack.map((item, idx) => (
                      <tr
                        key={`${item.name}-${idx}`}
                        className="hover:bg-slate-50/60"
                      >
                        <td className="py-2.5 px-4 font-medium text-slate-900">
                          {item.name}
                        </td>
                        <td className="py-2.5 px-4 text-slate-600">
                          {item.purpose}
                        </td>
                        <td className="py-2.5 px-4 text-right font-mono text-xs text-slate-700 tabular-nums whitespace-nowrap">
                          {item.estimatedCost}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Step-by-step Development Plan */}
            <div>
              <h3 className="text-xs font-semibold text-slate-700 mb-3">
                Development Steps
              </h3>
              <ol className="space-y-3">
                {activeBlueprint.developmentSteps.map((step) => (
                  <li
                    key={step.stepNumber}
                    className="p-4 rounded-xl bg-slate-50/70 border border-slate-200/70"
                  >
                    <div className="flex items-baseline gap-2 mb-1">
                      <span className="font-mono text-xs font-semibold text-blue-700 tabular-nums">
                        Step {String(step.stepNumber).padStart(2, "0")}
                      </span>
                      <span className="font-display font-semibold text-slate-900 text-sm">
                        {step.title}
                      </span>
                    </div>
                    <p className="text-sm text-slate-600 leading-relaxed">
                      {step.details}
                    </p>
                  </li>
                ))}
              </ol>
            </div>

            {/* Testing Tip */}
            <div className="pt-4 border-t border-slate-100 text-sm text-slate-600">
              <span className="font-semibold text-slate-900">
                Verification & Demo Tip:{" "}
              </span>
              {activeBlueprint.testingAndDemoTip}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
