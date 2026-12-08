import { useMemo, useState } from "react";
import {
  CheckCircle2,
  ExternalLink,
  Info,
  Search,
} from "lucide-react";
import { OPPORTUNITY_LISTINGS } from "../../data/sampleData";
import { OpportunityType } from "../../types/skillora";

const TYPE_FILTERS: Array<"All" | OpportunityType> = [
  "All",
  "Internship",
  "Competition",
  "Mentorship",
  "Collaboration",
];

export function OpportunityHub() {
  const [selectedType, setSelectedType] =
    useState<"All" | OpportunityType>("All");
  const [verifiedOnly, setVerifiedOnly] = useState(false);
  const [query, setQuery] = useState("");

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return OPPORTUNITY_LISTINGS.filter((item) => {
      const typeMatch = selectedType === "All" || item.type === selectedType;
      const verifiedMatch = !verifiedOnly || (!item.isSampleData && Boolean(item.verifiedUrl));
      const textMatch =
        !q ||
        item.title.toLowerCase().includes(q) ||
        item.organization.toLowerCase().includes(q) ||
        item.summary.toLowerCase().includes(q);
      return typeMatch && verifiedMatch && textMatch;
    });
  }, [selectedType, verifiedOnly, query]);

  return (
    <div className="space-y-8">
      <div className="border-b border-slate-200 pb-6">
        <p className="text-xs font-semibold tracking-wide text-blue-700 mb-1.5">
          05 · Student Growth Directory
        </p>
        <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-slate-950">
          Opportunity Hub
        </h1>
        <p className="mt-2 text-sm sm:text-base text-slate-600 max-w-2xl">
          Discover internships, competitions, mentorship cohorts, and student
          collaborations. Official portal links are included only for verified
          programs; demonstration entries are explicitly labeled as sample data.
        </p>
      </div>

      {/* Transparency Notice */}
      <div className="rounded-xl border border-slate-200 bg-white p-4 flex items-start gap-3 text-xs sm:text-sm text-slate-600">
        <Info className="w-4 h-4 text-blue-600 shrink-0 mt-0.5" />
        <p>
          <span className="font-semibold text-slate-900">
            Link Verification Policy:{" "}
          </span>
          Entries marked <span className="font-semibold text-emerald-700">Verified Official Portal</span> link
          directly to established public student programs. Entries marked{" "}
          <span className="font-semibold text-amber-700">Sample Data</span> are
          demonstration templates and intentionally omit external application
          URLs.
        </p>
      </div>

      {/* Filter Bar */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-3">
          <div className="inline-flex flex-wrap items-center gap-1 p-1 bg-slate-200/70 rounded-lg">
            {TYPE_FILTERS.map((t) => (
              <button
                key={t}
                type="button"
                onClick={() => setSelectedType(t)}
                className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                  selectedType === t
                    ? "bg-white text-slate-900 shadow-xs"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                {t}
              </button>
            ))}
          </div>

          <label className="inline-flex items-center gap-2 text-xs sm:text-sm text-slate-700 cursor-pointer select-none">
            <input
              type="checkbox"
              checked={verifiedOnly}
              onChange={(e) => setVerifiedOnly(e.target.checked)}
              className="w-4 h-4 rounded border-slate-300 text-blue-600 focus:ring-blue-600"
            />
            <span>Verified Links Only</span>
          </label>
        </div>

        <div className="relative w-full lg:w-72">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search opportunities..."
            className="w-full pl-9 pr-3.5 py-2 text-sm rounded-lg border border-slate-300 bg-white text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600"
          />
        </div>
      </div>

      {/* Listings */}
      {filtered.length === 0 ? (
        <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center">
          <p className="text-sm text-slate-600 mb-3">
            No opportunities match your selected filters.
          </p>
          <button
            type="button"
            onClick={() => {
              setSelectedType("All");
              setVerifiedOnly(false);
              setQuery("");
            }}
            className="text-xs font-semibold text-blue-700 hover:underline cursor-pointer"
          >
            Reset filters
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {filtered.map((item) => (
            <article
              key={item.id}
              className="rounded-2xl border border-slate-200 bg-white p-6 flex flex-col justify-between"
            >
              <div>
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs mb-2.5">
                  <div className="flex items-center gap-2 text-slate-500">
                    <span className="font-semibold text-blue-700">
                      {item.type}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>{item.format}</span>
                  </div>

                  {item.isSampleData ? (
                    <span className="font-medium text-amber-700">
                      Sample Data (Demonstration)
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 font-medium text-emerald-700">
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      <span>Verified Official Portal</span>
                    </span>
                  )}
                </div>

                <h2 className="font-display text-lg font-bold text-slate-900 mb-1">
                  {item.title}
                </h2>
                <p className="text-xs font-medium text-slate-500 mb-3">
                  {item.organization} · {item.deadlineOrCycle}
                </p>
                <p className="text-sm text-slate-600 leading-relaxed mb-4">
                  {item.summary}
                </p>
              </div>

              <div className="pt-4 border-t border-slate-100 space-y-2.5">
                <div className="text-xs text-slate-500">
                  <span className="font-semibold text-slate-700">
                    Eligibility:{" "}
                  </span>
                  {item.eligibility}
                </div>

                <div>
                  {!item.isSampleData && item.verifiedUrl ? (
                    <a
                      href={item.verifiedUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 text-sm font-semibold text-blue-700 hover:text-violet-700 transition-colors"
                    >
                      <span>Visit Official Program Portal</span>
                      <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                  ) : (
                    <span className="text-xs text-slate-400">
                      Sample data entry — external application link omitted
                    </span>
                  )}
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
