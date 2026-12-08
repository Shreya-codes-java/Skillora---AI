import { FormEvent, useState } from "react";
import {
  AlertCircle,
  ExternalLink,
  Search,
  Check,
  Clock,
  Award,
  Globe,
  Info,
  RefreshCw,
} from "lucide-react";
import { CourseSearchResponse } from "../../types/skillora";
import { QUICK_COURSE_TOPICS } from "../../data/sampleData";
import { ApiRequestError, postJson } from "../../utils/api";
import { buildLocalDemoCourses } from "../../data/demoFallbacks";

export function CourseFinder() {
  const [subject, setSubject] = useState("");
  const [skill, setSkill] = useState("");
  const [duration, setDuration] = useState("any");
  const [freeOnly, setFreeOnly] = useState(false);
  const [certificateOnly, setCertificateOnly] = useState(false);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [demoNotice, setDemoNotice] = useState<string | null>(null);
  const [validationError, setValidationError] = useState<string | null>(null);
  const [result, setResult] = useState<CourseSearchResponse | null>(null);

  const executeSearch = async (searchSubject: string) => {
    const trimmed = searchSubject.trim();
    if (!trimmed) {
      setValidationError("Please enter a subject or course topic to search.");
      return;
    }

    setValidationError(null);
    setError(null);
    setDemoNotice(null);
    setLoading(true);

    const requestParams = {
      subject: trimmed,
      skill: skill.trim(),
      duration,
      freeOnly,
      certificateOnly,
    };

    try {
      const data = await postJson<CourseSearchResponse>(
        "/api/courses/search",
        requestParams,
        "Unable to search courses right now."
      );

      setResult({
        ...data,
        isDemoMode: false,
      });
    } catch (err) {
      const message =
        err instanceof Error
          ? err.message
          : "Something went wrong while searching courses.";
      const isUnavailable =
        err instanceof ApiRequestError &&
        (err.code === "GEMINI_UNAVAILABLE" ||
          err.code === "API_KEY_MISSING" ||
          err.status === 429 ||
          err.status >= 500);

      if (isUnavailable) {
        setResult(buildLocalDemoCourses(requestParams));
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
    executeSearch(subject);
  };

  const handleQuickTopic = (topic: string) => {
    setSubject(topic);
    executeSearch(topic);
  };

  return (
    <div className="space-y-8">
      {/* Module Header */}
      <div className="border-b border-slate-200 pb-6">
        <p className="text-xs font-semibold tracking-wide text-blue-700 mb-1.5">
          01 · Grounded Course Discovery
        </p>
        <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-slate-950">
          Smart Course Finder
        </h1>
        <p className="mt-2 text-sm sm:text-base text-slate-600 max-w-2xl">
          Search real online courses using Google Search grounding. Providers,
          durations, and certificate details are reported directly from live
          search sources without fabricated claims.
        </p>
      </div>

      {/* Search Form Card */}
      <form
        onSubmit={handleSubmit}
        className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 space-y-5"
      >
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label
              htmlFor="course-subject"
              className="block text-xs font-semibold text-slate-700 mb-1.5"
            >
              Subject or Field <span className="text-rose-600">*</span>
            </label>
            <input
              id="course-subject"
              type="text"
              value={subject}
              onChange={(e) => {
                setSubject(e.target.value);
                if (validationError) setValidationError(null);
              }}
              placeholder="e.g., Embedded Systems, Machine Learning"
              className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-slate-300 bg-white text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600"
            />
          </div>

          <div>
            <label
              htmlFor="course-skill"
              className="block text-xs font-semibold text-slate-700 mb-1.5"
            >
              Specific Skill (Optional)
            </label>
            <input
              id="course-skill"
              type="text"
              value={skill}
              onChange={(e) => setSkill(e.target.value)}
              placeholder="e.g., STM32, PyTorch, React, SQL"
              className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-slate-300 bg-white text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600"
            />
          </div>

          <div>
            <label
              htmlFor="course-duration"
              className="block text-xs font-semibold text-slate-700 mb-1.5"
            >
              Duration Preference
            </label>
            <select
              id="course-duration"
              value={duration}
              onChange={(e) => setDuration(e.target.value)}
              className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-slate-300 bg-white text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600"
            >
              <option value="any">Any Duration</option>
              <option value="short">Short (Under 4 Weeks)</option>
              <option value="medium">Medium (1 – 3 Months)</option>
              <option value="long">Comprehensive (3+ Months)</option>
            </select>
          </div>
        </div>

        {/* Filters & Submit Row */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-2 border-t border-slate-100">
          <div className="flex flex-wrap items-center gap-5">
            <label className="inline-flex items-center gap-2 text-sm text-slate-700 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={freeOnly}
                onChange={(e) => setFreeOnly(e.target.checked)}
                className="w-4 h-4 rounded border-slate-300 text-blue-600 focus:ring-blue-600"
              />
              <span>Free Courses Only</span>
            </label>

            <label className="inline-flex items-center gap-2 text-sm text-slate-700 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={certificateOnly}
                onChange={(e) => setCertificateOnly(e.target.checked)}
                className="w-4 h-4 rounded border-slate-300 text-blue-600 focus:ring-blue-600"
              />
              <span>Certificate Available</span>
            </label>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="inline-flex items-center justify-center gap-2 px-5 py-2.5 text-sm font-semibold text-white rounded-lg bg-gradient-to-r from-blue-600 to-violet-600 hover:from-blue-700 hover:to-violet-700 disabled:opacity-60 transition-all shadow-sm whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Search className="w-4 h-4" />
            <span>{loading ? "Searching Courses..." : "Find Courses"}</span>
          </button>
        </div>

        {validationError && (
          <p className="text-xs font-medium text-rose-600 flex items-center gap-1.5">
            <AlertCircle className="w-3.5 h-3.5 shrink-0" />
            <span>{validationError}</span>
          </p>
        )}

        {/* Quick Topic Shortcuts */}
        <div className="pt-2 flex flex-wrap items-center gap-2">
          <span className="text-xs text-slate-500 mr-1">Popular topics:</span>
          {QUICK_COURSE_TOPICS.map((topic) => (
            <button
              key={topic}
              type="button"
              disabled={loading}
              onClick={() => handleQuickTopic(topic)}
              className="px-2.5 py-1 text-xs font-medium text-slate-700 bg-slate-100 hover:bg-blue-50 hover:text-blue-700 rounded-md transition-colors cursor-pointer whitespace-nowrap"
            >
              {topic}
            </button>
          ))}
        </div>
      </form>

      {/* Error State */}
      {error && (
        <div
          role="alert"
          className="rounded-xl border border-rose-200 bg-rose-50/70 p-4 flex items-start justify-between gap-4"
        >
          <div className="flex items-start gap-3">
            <AlertCircle className="w-5 h-5 text-rose-600 shrink-0 mt-0.5" />
            <div>
              <h3 className="text-sm font-semibold text-rose-900">
                Course Search Failed
              </h3>
              <p className="text-sm text-rose-700 mt-0.5">{error}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => executeSearch(subject)}
            className="px-3 py-1.5 text-xs font-semibold text-rose-800 bg-white border border-rose-200 rounded-lg hover:bg-rose-50 shrink-0 cursor-pointer"
          >
            Retry
          </button>
        </div>
      )}

      {/* Loading Skeleton */}
      {loading && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5" aria-busy="true">
          {[1, 2, 3, 4].map((n) => (
            <div
              key={n}
              className="rounded-2xl border border-slate-200 bg-white p-6 space-y-3 animate-pulse"
            >
              <div className="h-3 w-1/3 bg-slate-200 rounded" />
              <div className="h-5 w-3/4 bg-slate-200 rounded" />
              <div className="h-12 w-full bg-slate-100 rounded" />
              <div className="h-4 w-1/2 bg-slate-100 rounded" />
            </div>
          ))}
        </div>
      )}

      {/* Empty Initial State */}
      {!loading && !error && !result && (
        <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center">
          <Globe className="w-8 h-8 text-blue-600 mx-auto mb-3" strokeWidth={1.6} />
          <h2 className="font-display text-lg font-bold text-slate-900 mb-1.5">
            Search live courses across verified learning platforms
          </h2>
          <p className="text-sm text-slate-600 max-w-md mx-auto">
            Enter a subject above or select a popular topic to retrieve real
            courses, transparent cost details, and verified provider links.
          </p>
        </div>
      )}

      {/* Results View */}
      {!loading && result && (
        <div className="space-y-6">
          {result.isDemoMode && (
            <div
              role="status"
              className="rounded-xl border border-amber-300 bg-amber-50/90 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
            >
              <div className="flex items-start gap-3">
                <Info className="w-5 h-5 text-amber-700 shrink-0 mt-0.5" />
                <div>
                  <h3 className="text-sm font-semibold text-amber-950">
                    Demo Mode — Sample Recommendations
                  </h3>
                  <p className="text-xs sm:text-sm text-amber-800 mt-0.5">
                    {demoNotice ||
                      "Live AI course search is temporarily unavailable."}{" "}
                    Showing filtered sample recommendations rather than live
                    Google Search-verified courses.
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => executeSearch(subject)}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-amber-950 bg-white border border-amber-300 rounded-lg hover:bg-amber-100/60 shrink-0 cursor-pointer"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                <span>Retry Live Search</span>
              </button>
            </div>
          )}

          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <p className="text-sm text-slate-600">{result.searchSummary}</p>
            <span className="font-mono text-xs text-slate-500 tabular-nums shrink-0">
              {result.courses.length} results
            </span>
          </div>

          {result.courses.length === 0 ? (
            <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center">
              <p className="text-sm text-slate-600">
                No matching courses were returned for those exact filters. Try
                broadening your duration or unchecking strict certificate
                filters.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {result.courses.map((course, idx) => {
                const isSampleEntry = Boolean(
                  course.isSample || result.isDemoMode
                );
                return (
                  <article
                    key={`${course.title}-${idx}`}
                    className="rounded-2xl border border-slate-200 bg-white p-6 flex flex-col justify-between hover:border-blue-300 transition-colors"
                  >
                    <div>
                      <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 mb-2">
                        <span className="font-semibold text-blue-700">
                          {course.provider}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span>{course.level}</span>
                        <span aria-hidden="true">·</span>
                        <span className="font-medium text-slate-700">
                          Fee: {course.costStatus}
                        </span>
                        {isSampleEntry && (
                          <>
                            <span aria-hidden="true">·</span>
                            <span className="font-semibold text-amber-700">
                              Sample Entry
                            </span>
                          </>
                        )}
                      </div>

                      <h3 className="font-display text-lg font-bold text-slate-900 mb-2">
                        {course.title}
                      </h3>

                      <p className="text-sm text-slate-600 leading-relaxed mb-3">
                        {course.description}
                      </p>

                      {Array.isArray(course.topics) &&
                        course.topics.length > 0 && (
                          <p className="text-xs text-slate-600 mb-5">
                            <span className="font-semibold text-slate-800">
                              Topics:{" "}
                            </span>
                            <span>{course.topics.join(" · ")}</span>
                          </p>
                        )}
                    </div>

                    <div className="pt-4 border-t border-slate-100 space-y-3">
                      <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-slate-600">
                        <span className="inline-flex items-center gap-1.5 font-mono tabular-nums">
                          <Clock className="w-3.5 h-3.5 text-slate-400" />
                          <span>{course.duration}</span>
                        </span>
                        <span className="inline-flex items-center gap-1.5">
                          <Award className="w-3.5 h-3.5 text-violet-600" />
                          <span>{course.certificateStatus}</span>
                        </span>
                      </div>

                      <div>
                        {course.url ? (
                          <a
                            href={course.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1.5 text-sm font-semibold text-blue-700 hover:text-violet-700 transition-colors"
                          >
                            <span>
                              {isSampleEntry
                                ? "Visit Official Platform Catalog"
                                : "Open Course Page"}
                            </span>
                            <ExternalLink className="w-3.5 h-3.5" />
                          </a>
                        ) : (
                          <span className="text-xs text-slate-400">
                            Direct link not verified — search provider catalog
                          </span>
                        )}
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}

          {/* Grounded Web Sources (Live AI Search Only) */}
          {!result.isDemoMode && result.groundingSources.length > 0 && (
            <div className="rounded-xl border border-slate-200 bg-white p-5">
              <h3 className="text-xs font-semibold text-slate-700 mb-3 flex items-center gap-1.5">
                <Check className="w-3.5 h-3.5 text-emerald-600" />
                <span>Verified Google Search Grounding Sources</span>
              </h3>
              <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {result.groundingSources.map((src, idx) => (
                  <li key={`${src.uri}-${idx}`} className="truncate">
                    <a
                      href={src.uri}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 text-xs text-blue-700 hover:underline truncate max-w-full"
                    >
                      <ExternalLink className="w-3 h-3 shrink-0" />
                      <span className="truncate">{src.title}</span>
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
