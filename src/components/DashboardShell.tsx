import { ReactNode, useState } from "react";
import {
  ArrowLeft,
  BookOpen,
  Briefcase,
  Compass,
  Cpu,
  FolderGit2,
  Layers,
  Menu,
  X,
} from "lucide-react";
import { ModuleId } from "../types/skillora";

interface DashboardShellProps {
  activeModule: ModuleId;
  onSelectModule: (module: ModuleId) => void;
  onGoLanding: () => void;
  submittedProjectCount: number;
  children: ReactNode;
}

const NAV_ITEMS: Array<{
  id: ModuleId;
  label: string;
  shortDesc: string;
  icon: typeof BookOpen;
}> = [
  {
    id: "courses",
    label: "Smart Course Finder",
    shortDesc: "Search verified courses",
    icon: BookOpen,
  },
  {
    id: "roadmap",
    label: "AI Career Roadmap",
    shortDesc: "Personalized milestones",
    icon: Compass,
  },
  {
    id: "builder",
    label: "AI Project Builder",
    shortDesc: "Hardware & software specs",
    icon: Cpu,
  },
  {
    id: "showcase",
    label: "Project Showcase",
    shortDesc: "Browse & submit builds",
    icon: FolderGit2,
  },
  {
    id: "opportunities",
    label: "Opportunity Hub",
    shortDesc: "Internships & hackathons",
    icon: Briefcase,
  },
];

export function DashboardShell({
  activeModule,
  onSelectModule,
  onGoLanding,
  submittedProjectCount,
  children,
}: DashboardShellProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const currentItem =
    NAV_ITEMS.find((n) => n.id === activeModule) || NAV_ITEMS[0];

  const handleNavClick = (id: ModuleId) => {
    onSelectModule(id);
    setMobileMenuOpen(false);
  };

  return (
    <div className="min-h-screen bg-slate-50/70 text-slate-900 flex flex-col lg:flex-row">
      {/* Mobile Sidebar Backdrop */}
      {mobileMenuOpen && (
        <div
          className="fixed inset-0 z-40 bg-slate-900/40 backdrop-blur-xs lg:hidden"
          onClick={() => setMobileMenuOpen(false)}
          aria-hidden="true"
        />
      )}

      {/* Sidebar Navigation (260px on desktop, drawer on mobile) */}
      <aside
        aria-label="Workspace Navigation"
        className={`fixed inset-y-0 left-0 z-50 w-[264px] bg-white border-r border-slate-200 flex flex-col justify-between transition-transform duration-200 ease-out lg:static lg:translate-x-0 shrink-0 ${
          mobileMenuOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div>
          {/* Sidebar Brand Header */}
          <div className="h-16 px-5 border-b border-slate-200 flex items-center justify-between">
            <button
              type="button"
              onClick={onGoLanding}
              className="flex items-center gap-2.5 text-left cursor-pointer focus-visible:outline-2 focus-visible:outline-blue-600 rounded-md"
            >
              <span className="w-7 h-7 rounded-lg bg-gradient-to-br from-blue-600 to-violet-600 flex items-center justify-center text-white shrink-0">
                <Layers className="w-4 h-4" strokeWidth={2} />
              </span>
              <span className="font-display font-bold text-base tracking-tight text-slate-900 whitespace-nowrap">
                Skillora AI
              </span>
            </button>

            <button
              type="button"
              onClick={() => setMobileMenuOpen(false)}
              className="lg:hidden p-1.5 rounded-md text-slate-500 hover:text-slate-900 hover:bg-slate-100"
              aria-label="Close navigation menu"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Module Links */}
          <nav className="p-3 space-y-1">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const isActive = item.id === activeModule;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleNavClick(item.id)}
                  className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-left transition-colors cursor-pointer ${
                    isActive
                      ? "bg-gradient-to-r from-blue-600 to-violet-600 text-white shadow-sm"
                      : "text-slate-600 hover:bg-slate-100/80 hover:text-slate-900"
                  }`}
                >
                  <Icon
                    className={`w-4 h-4 shrink-0 ${
                      isActive ? "text-white" : "text-slate-400"
                    }`}
                    strokeWidth={1.85}
                  />
                  <div className="min-w-0 flex-1">
                    <div className="text-sm font-semibold truncate">
                      {item.label}
                    </div>
                    <div
                      className={`text-xs truncate ${
                        isActive ? "text-blue-100" : "text-slate-500"
                      }`}
                    >
                      {item.shortDesc}
                    </div>
                  </div>
                </button>
              );
            })}
          </nav>
        </div>

        {/* Sidebar Footer Actions */}
        <div className="p-4 border-t border-slate-200 space-y-3">
          <div className="px-3 py-2.5 rounded-xl bg-slate-50 border border-slate-200/80">
            <div className="text-xs font-medium text-slate-500">
              Local Portfolio Drafts
            </div>
            <div className="mt-0.5 flex items-baseline justify-between">
              <span className="font-mono text-lg font-semibold text-slate-900 tabular-nums">
                {submittedProjectCount}
              </span>
              <button
                type="button"
                onClick={() => handleNavClick("showcase")}
                className="text-xs font-semibold text-blue-700 hover:text-violet-700 cursor-pointer"
              >
                View Showcase
              </button>
            </div>
          </div>

          <button
            type="button"
            onClick={onGoLanding}
            className="w-full flex items-center justify-center gap-2 px-3 py-2 rounded-lg border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-100 transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back to Home</span>
          </button>
        </div>
      </aside>

      {/* Main Content Column */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Dashboard Top Bar */}
        <header className="h-16 bg-white border-b border-slate-200 px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-4 sticky top-0 z-30">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              className="lg:hidden p-2 -ml-2 rounded-lg text-slate-600 hover:bg-slate-100 hover:text-slate-900"
              aria-label="Open navigation menu"
            >
              <Menu className="w-5 h-5" />
            </button>

            <div className="flex items-center gap-2 text-sm min-w-0">
              <span className="text-slate-400 hidden sm:inline">Workspace</span>
              <span className="text-slate-300 hidden sm:inline">/</span>
              <span className="font-display font-semibold text-slate-900 truncate">
                {currentItem.label}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            {activeModule !== "showcase" ? (
              <button
                type="button"
                onClick={() => onSelectModule("showcase")}
                className="px-3.5 py-2 text-xs font-semibold text-slate-700 border border-slate-200 rounded-lg hover:bg-slate-50 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                Project Showcase
              </button>
            ) : (
              <button
                type="button"
                onClick={() => onSelectModule("builder")}
                className="px-3.5 py-2 text-xs font-semibold text-white rounded-lg bg-gradient-to-r from-blue-600 to-violet-600 hover:from-blue-700 hover:to-violet-700 transition-all whitespace-nowrap shrink-0 cursor-pointer"
              >
                AI Project Builder
              </button>
            )}
          </div>
        </header>

        {/* Active Module Viewport */}
        <main className="flex-1 px-4 sm:px-6 lg:px-8 py-6 sm:py-8 max-w-6xl w-full mx-auto">
          {children}
        </main>
      </div>
    </div>
  );
}
