import {
  ArrowRight,
  BookOpen,
  Briefcase,
  Compass,
  Cpu,
  FolderGit2,
  Layers,
} from "lucide-react";
import { ModuleId } from "../types/skillora";
import {
  HERO_IMAGE_PATH,
  OPPORTUNITY_LISTINGS,
  SAMPLE_SHOWCASE_PROJECTS,
} from "../data/sampleData";
import { ResilientImage } from "./ResilientImage";

interface LandingPageProps {
  onOpenModule: (module: ModuleId) => void;
}

const MODULE_ITEMS: Array<{
  id: ModuleId;
  number: string;
  title: string;
  subtitle: string;
  description: string;
  actionLabel: string;
  icon: typeof BookOpen;
}> = [
  {
    id: "courses",
    number: "01",
    title: "Smart Course Finder",
    subtitle: "Grounded Web Search",
    description:
      "Search verified courses by subject, target skill, duration, free availability, and real certificate status without fabricated providers.",
    actionLabel: "Search Courses",
    icon: BookOpen,
  },
  {
    id: "roadmap",
    number: "02",
    title: "AI Career Roadmap",
    subtitle: "Step-by-Step Planning",
    description:
      "Enter your academic branch, current year, interests, and target role to generate sequenced milestones, skills, and project tracks.",
    actionLabel: "Build Roadmap",
    icon: Compass,
  },
  {
    id: "builder",
    number: "03",
    title: "AI Project Builder",
    subtitle: "Hardware & Software",
    description:
      "Turn subject, budget limits, and difficulty into concrete project blueprints with bills of materials, stacks, and build steps.",
    actionLabel: "Design Project",
    icon: Cpu,
  },
  {
    id: "showcase",
    number: "04",
    title: "Project Showcase",
    subtitle: "Portfolio Gallery",
    description:
      "Browse student engineering builds and publish your own project title, tech stack, description, and preview image locally.",
    actionLabel: "Explore Showcase",
    icon: FolderGit2,
  },
  {
    id: "opportunities",
    number: "05",
    title: "Opportunity Hub",
    subtitle: "Verified & Sample Listings",
    description:
      "Discover internships, hackathons, mentorship cohorts, and campus collaborations with verified portal links and clear sample labels.",
    actionLabel: "View Opportunities",
    icon: Briefcase,
  },
];

export function LandingPage({ onOpenModule }: LandingPageProps) {
  const featuredProjects = SAMPLE_SHOWCASE_PROJECTS.slice(0, 3);
  const featuredOpportunities = OPPORTUNITY_LISTINGS.slice(0, 3);

  return (
    <div className="min-h-screen bg-white text-slate-900">
      {/* Subtle architectural blue-violet ambient wash at top */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-[540px] bg-gradient-to-b from-blue-50/70 via-violet-50/30 to-white"
      />

      {/* Strict 3-Zone Top Bar Contract */}
      <header className="relative z-20 border-b border-slate-200/80 bg-white/90 backdrop-blur-md sticky top-0">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-8">
          <button
            type="button"
            onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
            className="flex items-center gap-2.5 text-left whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-blue-600 rounded-md"
          >
            <span className="w-7 h-7 rounded-lg bg-gradient-to-br from-blue-600 to-violet-600 flex items-center justify-center text-white">
              <Layers className="w-4 h-4" strokeWidth={2} />
            </span>
            <span className="font-display text-lg font-bold tracking-tight text-slate-900">
              Skillora AI
            </span>
          </button>

          <nav
            aria-label="Primary Navigation"
            className="hidden md:flex items-center gap-7 text-sm font-medium text-slate-600"
          >
            <a
              href="#modules"
              className="hover:text-blue-600 transition-colors whitespace-nowrap shrink-0 py-1"
            >
              Modules
            </a>
            <a
              href="#how-it-works"
              className="hover:text-blue-600 transition-colors whitespace-nowrap shrink-0 py-1"
            >
              Workflow
            </a>
            <a
              href="#showcase-preview"
              className="hover:text-blue-600 transition-colors whitespace-nowrap shrink-0 py-1"
            >
              Showcase
            </a>
            <a
              href="#opportunities-preview"
              className="hover:text-blue-600 transition-colors whitespace-nowrap shrink-0 py-1"
            >
              Opportunities
            </a>
          </nav>

          <div className="shrink-0">
            <button
              type="button"
              onClick={() => onOpenModule("courses")}
              className="px-4 py-2 text-sm font-semibold text-white rounded-lg bg-gradient-to-r from-blue-600 to-violet-600 hover:from-blue-700 hover:to-violet-700 transition-all shadow-sm whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
            >
              Open Workspace
            </button>
          </div>
        </div>
      </header>

      <main className="relative z-10">
        {/* Hero Split Section */}
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-12 pb-16 lg:pt-16 lg:pb-20">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-stretch">
            <div className="lg:col-span-6 flex flex-col justify-center">
              <p className="text-sm font-semibold tracking-wide text-blue-700 mb-3">
                Learn. Build. Grow. Succeed.
              </p>

              <h1
                className="font-display font-bold tracking-tight text-slate-950 leading-[1.08] mb-5"
                style={{
                  fontSize: "clamp(2.25rem, 4vw, 3.5rem)",
                  textWrap: "balance",
                }}
              >
                From coursework to real{" "}
                <span className="bg-gradient-to-r from-blue-600 to-violet-600 bg-clip-text text-transparent">
                  engineering output.
                </span>
              </h1>

              <p className="text-base sm:text-lg text-slate-600 leading-relaxed max-w-xl mb-8">
                Skillora AI connects students with verified learning resources,
                structured career roadmaps, budget-aware hardware and software
                project blueprints, and real opportunities in one focused workspace.
              </p>

              <div className="flex flex-wrap items-center gap-4">
                <button
                  type="button"
                  onClick={() => onOpenModule("courses")}
                  className="inline-flex items-center gap-2 px-6 py-3 text-sm font-semibold text-white rounded-lg bg-gradient-to-r from-blue-600 to-violet-600 hover:from-blue-700 hover:to-violet-700 transition-all shadow-sm whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
                >
                  <span>Launch Student Workspace</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
                <a
                  href="#modules"
                  className="inline-flex items-center gap-1.5 px-4 py-3 text-sm font-semibold text-slate-700 hover:text-blue-700 transition-colors whitespace-nowrap shrink-0"
                >
                  <span>Explore 5 Modules</span>
                </a>
              </div>
            </div>

            <div className="lg:col-span-6">
              <div className="h-full min-h-[280px] sm:min-h-[360px] rounded-2xl overflow-hidden border border-slate-200 bg-slate-50 shadow-sm">
                <ResilientImage
                  src={HERO_IMAGE_PATH}
                  alt="Students collaborating with laptops and robotics prototypes inside a modern bright university engineering studio"
                  className="w-full h-full object-cover"
                />
              </div>
            </div>
          </div>

          {/* Quick-Jump 5-Column Module Strip Below Hero */}
          <div className="mt-12 pt-8 border-t border-slate-200 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4 sm:gap-5">
            {MODULE_ITEMS.map((item, idx) => {
              const Icon = item.icon;
              const isLast = idx === MODULE_ITEMS.length - 1;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onOpenModule(item.id)}
                  className={`group text-left p-4 rounded-xl border border-slate-200/80 bg-white hover:border-blue-300 hover:bg-blue-50/30 transition-colors cursor-pointer ${
                    isLast ? "sm:col-span-2 lg:col-span-1" : ""
                  }`}
                >
                  <div className="flex items-center justify-between mb-2">
                    <span className="font-mono text-xs font-medium text-blue-700 tabular-nums">
                      {item.number}
                    </span>
                    <Icon
                      className="w-4 h-4 text-slate-400 group-hover:text-blue-600 transition-colors"
                      strokeWidth={1.75}
                    />
                  </div>
                  <div className="font-display font-semibold text-slate-900 text-sm mb-1">
                    {item.title}
                  </div>
                  <p className="text-xs text-slate-500 leading-relaxed">
                    {item.subtitle}
                  </p>
                </button>
              );
            })}
          </div>
        </section>

        {/* Core Modules Bento Grid */}
        <section
          id="modules"
          className="border-t border-slate-200/80 bg-slate-50/60 py-16 lg:py-20"
        >
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="max-w-2xl mb-12">
              <p className="text-xs font-semibold tracking-wide text-violet-700 mb-2">
                Five Integrated Modules
              </p>
              <h2
                className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-slate-950 mb-3"
                style={{ textWrap: "balance" }}
              >
                Everything required to move from learning theory to shipping real work.
              </h2>
              <p className="text-slate-600 text-base leading-relaxed">
                Each module connects directly into the next—discover grounded courses, map
                your semester milestones, architect a budgeted build, and publish your work.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {MODULE_ITEMS.map((item, idx) => {
                const Icon = item.icon;
                const isWide = idx === 0;
                const isLast = idx === MODULE_ITEMS.length - 1;
                return (
                  <div
                    key={item.id}
                    className={`rounded-2xl border border-slate-200 bg-white p-6 sm:p-7 flex flex-col justify-between transition-colors hover:border-blue-300 ${
                      isWide ? "lg:col-span-2" : ""
                    } ${isLast ? "md:col-span-2 lg:col-span-1" : ""}`}
                  >
                    <div>
                      <div className="flex items-center justify-between mb-5">
                        <div className="flex items-center gap-3">
                          <span className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-50 to-violet-50 border border-blue-100 flex items-center justify-center text-blue-700">
                            <Icon className="w-5 h-5" strokeWidth={1.75} />
                          </span>
                          <span className="text-xs font-medium text-slate-500">
                            {item.number}. {item.subtitle}
                          </span>
                        </div>
                      </div>

                      <h3 className="font-display text-xl font-bold text-slate-900 mb-2.5">
                        {item.title}
                      </h3>
                      <p className="text-sm sm:text-base text-slate-600 leading-relaxed mb-6 max-w-2xl">
                        {item.description}
                      </p>
                    </div>

                    <div>
                      <button
                        type="button"
                        onClick={() => onOpenModule(item.id)}
                        className="inline-flex items-center gap-2 text-sm font-semibold text-blue-700 hover:text-violet-700 transition-colors cursor-pointer whitespace-nowrap shrink-0"
                      >
                        <span>{item.actionLabel}</span>
                        <ArrowRight className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* Mechanism-to-Outcome Workflow */}
        <section id="how-it-works" className="py-16 lg:py-20 bg-white border-t border-slate-200/80">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
              <div className="lg:col-span-4">
                <p className="text-xs font-semibold tracking-wide text-blue-700 mb-2">
                  Connected Student Workflow
                </p>
                <h2
                  className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-slate-950 mb-4"
                  style={{ textWrap: "balance" }}
                >
                  Learn. Build. Grow. Succeed.
                </h2>
                <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
                  Instead of isolated tools, Skillora AI keeps your roadmap, project
                  blueprints, and showcase portfolio connected in one workflow.
                </p>
              </div>

              <div className="lg:col-span-8 grid grid-cols-1 sm:grid-cols-2 gap-6">
                <div className="p-6 rounded-xl border border-slate-200 bg-slate-50/40">
                  <div className="font-mono text-xs text-blue-700 font-semibold mb-2 tabular-nums">
                    01 · LEARN
                  </div>
                  <h3 className="font-display font-bold text-slate-900 mb-2">
                    Verified Learning Discovery
                  </h3>
                  <p className="text-sm text-slate-600 leading-relaxed">
                    Google Search grounding locates real courses with explicit provider
                    names, realistic time commitments, and honest certificate notes.
                  </p>
                </div>

                <div className="p-6 rounded-xl border border-slate-200 bg-slate-50/40">
                  <div className="font-mono text-xs text-violet-700 font-semibold mb-2 tabular-nums">
                    02 · BUILD
                  </div>
                  <h3 className="font-display font-bold text-slate-900 mb-2">
                    Budget-Aware Project Engineering
                  </h3>
                  <p className="text-sm text-slate-600 leading-relaxed">
                    Generate hardware, software, or hybrid blueprints complete with parts
                    lists, estimated costs, and step-by-step implementation milestones.
                  </p>
                </div>

                <div className="p-6 rounded-xl border border-slate-200 bg-slate-50/40">
                  <div className="font-mono text-xs text-blue-700 font-semibold mb-2 tabular-nums">
                    03 · GROW
                  </div>
                  <h3 className="font-display font-bold text-slate-900 mb-2">
                    Semester-Tailored Career Roadmaps
                  </h3>
                  <p className="text-sm text-slate-600 leading-relaxed">
                    Align your current academic branch and year with concrete target roles,
                    then send suggested roadmap projects straight to the Project Builder.
                  </p>
                </div>

                <div className="p-6 rounded-xl border border-slate-200 bg-slate-50/40">
                  <div className="font-mono text-xs text-violet-700 font-semibold mb-2 tabular-nums">
                    04 · SUCCEED
                  </div>
                  <h3 className="font-display font-bold text-slate-900 mb-2">
                    Showcase & Real Opportunities
                  </h3>
                  <p className="text-sm text-slate-600 leading-relaxed">
                    Publish your builds to the local showcase gallery and browse verified
                    global student programs alongside clearly labeled sample listings.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Project Showcase Preview */}
        <section
          id="showcase-preview"
          className="border-t border-slate-200/80 bg-slate-50/60 py-16 lg:py-20"
        >
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
              <div>
                <p className="text-xs font-semibold tracking-wide text-blue-700 mb-2">
                  Student Project Showcase
                </p>
                <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-slate-950">
                  Featured sample engineering builds
                </h2>
              </div>
              <button
                type="button"
                onClick={() => onOpenModule("showcase")}
                className="inline-flex items-center gap-2 text-sm font-semibold text-blue-700 hover:text-violet-700 transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                <span>Open Full Showcase & Submit Project</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {featuredProjects.map((project) => (
                <article
                  key={project.id}
                  onClick={() => onOpenModule("showcase")}
                  className="group rounded-2xl border border-slate-200 bg-white overflow-hidden hover:border-blue-300 transition-colors cursor-pointer flex flex-col"
                >
                  <div className="aspect-[4/3] overflow-hidden bg-slate-100 border-b border-slate-100">
                    <ResilientImage
                      src={project.imageUrl}
                      alt={project.title}
                      className="w-full h-full object-cover group-hover:scale-[1.02] transition-transform duration-200"
                    />
                  </div>
                  <div className="p-5 flex-1 flex flex-col justify-between">
                    <div>
                      <div className="flex items-center gap-2 text-xs text-slate-500 mb-2">
                        <span className="font-medium text-blue-700">
                          {project.category}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span>{project.institution}</span>
                      </div>
                      <h3 className="font-display font-bold text-slate-900 text-lg mb-2">
                        {project.title}
                      </h3>
                      <p className="text-sm text-slate-600 line-clamp-2 mb-4">
                        {project.description}
                      </p>
                    </div>
                    <div className="text-xs text-slate-500 truncate">
                      {project.technologies.join(" · ")}
                    </div>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* Opportunity Hub Preview */}
        <section
          id="opportunities-preview"
          className="border-t border-slate-200/80 bg-white py-16 lg:py-20"
        >
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
              <div>
                <p className="text-xs font-semibold tracking-wide text-violet-700 mb-2">
                  Opportunity Hub
                </p>
                <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-slate-950">
                  Internships, competitions, and mentorship
                </h2>
              </div>
              <button
                type="button"
                onClick={() => onOpenModule("opportunities")}
                className="inline-flex items-center gap-2 text-sm font-semibold text-blue-700 hover:text-violet-700 transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                <span>Browse All Opportunities</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {featuredOpportunities.map((opp) => (
                <div
                  key={opp.id}
                  className="rounded-2xl border border-slate-200 bg-white p-6 flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-center gap-2 text-xs text-slate-500 mb-2">
                      <span className="font-medium text-blue-700">{opp.type}</span>
                      <span aria-hidden="true">·</span>
                      <span>{opp.format}</span>
                    </div>
                    <h3 className="font-display font-bold text-slate-900 text-lg mb-1.5">
                      {opp.title}
                    </h3>
                    <p className="text-xs font-medium text-slate-500 mb-3">
                      {opp.organization}
                    </p>
                    <p className="text-sm text-slate-600 leading-relaxed mb-5">
                      {opp.summary}
                    </p>
                  </div>
                  <div className="pt-4 border-t border-slate-100 flex items-center justify-between text-xs">
                    <span className="text-slate-500">
                      {opp.isSampleData ? "Sample Data" : "Verified Official Portal"}
                    </span>
                    <button
                      type="button"
                      onClick={() => onOpenModule("opportunities")}
                      className="font-semibold text-blue-700 hover:text-violet-700 cursor-pointer"
                    >
                      View details
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      </main>

      {/* Quiet Footer */}
      <footer className="border-t border-slate-200 bg-slate-50 py-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="flex items-center gap-2 text-sm text-slate-600">
            <span className="font-display font-bold text-slate-900">
              Skillora AI
            </span>
            <span aria-hidden="true">·</span>
            <span>Learn. Build. Grow. Succeed.</span>
          </div>
          <div className="flex flex-wrap items-center gap-5 text-xs font-medium text-slate-500">
            <button
              type="button"
              onClick={() => onOpenModule("courses")}
              className="hover:text-slate-900 cursor-pointer"
            >
              Course Finder
            </button>
            <button
              type="button"
              onClick={() => onOpenModule("roadmap")}
              className="hover:text-slate-900 cursor-pointer"
            >
              Career Roadmap
            </button>
            <button
              type="button"
              onClick={() => onOpenModule("builder")}
              className="hover:text-slate-900 cursor-pointer"
            >
              Project Builder
            </button>
            <button
              type="button"
              onClick={() => onOpenModule("showcase")}
              className="hover:text-slate-900 cursor-pointer"
            >
              Showcase
            </button>
            <button
              type="button"
              onClick={() => onOpenModule("opportunities")}
              className="hover:text-slate-900 cursor-pointer"
            >
              Opportunities
            </button>
          </div>
        </div>
      </footer>
    </div>
  );
}
