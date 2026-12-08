export const GENERIC_QUERY_STOPWORDS = new Set([
  "programming",
  "development",
  "developer",
  "engineering",
  "engineer",
  "introduction",
  "intro",
  "fundamentals",
  "course",
  "courses",
  "basics",
  "basic",
  "beginner",
  "beginners",
  "intermediate",
  "advanced",
  "with",
  "and",
  "for",
  "the",
  "using",
  "systems",
  "design",
  "software",
  "guide",
  "tutorial",
  "tutorials",
  "learning",
  "learn",
  "skills",
  "online",
  "complete",
  "language",
]);

// Multi-word phrases matched before splitting into individual tokens so that
// "Data Science" never decomposes into bare "data" (which would falsely match
// "Structured Data" or "Java Data Types").
const COMPOUND_PHRASES: Array<{ pattern: RegExp; concept: string }> = [
  { pattern: /\bdata\s+science\b/g, concept: "data science" },
  { pattern: /\bdata\s+analytics\b/g, concept: "data analytics" },
  { pattern: /\bdata\s+analysis\b/g, concept: "data analysis" },
  { pattern: /\bdata\s+structures\b/g, concept: "data structures" },
  { pattern: /\bdata\s+types\b/g, concept: "data types" },
  { pattern: /\bmachine\s+learning\b/g, concept: "machine learning" },
  { pattern: /\bdeep\s+learning\b/g, concept: "deep learning" },
  { pattern: /\bartificial\s+intelligence\b/g, concept: "artificial intelligence" },
  { pattern: /\bcomputer\s+science\b/g, concept: "computer science" },
  { pattern: /\bsoftware\s+engineering\b/g, concept: "software engineering" },
  { pattern: /\bweb\s+development\b/g, concept: "web" },
  { pattern: /\bfull[\s-]+stack\b/g, concept: "full-stack" },
  { pattern: /\bfront[\s-]+end\b/g, concept: "frontend" },
  { pattern: /\bback[\s-]+end\b/g, concept: "backend" },
  { pattern: /\bembedded\s+systems\b/g, concept: "embedded" },
  { pattern: /\bpcb\s+design\b/g, concept: "pcb" },
  { pattern: /\bcloud\s+computing\b/g, concept: "cloud" },
  { pattern: /\bcloud\s+architecture\b/g, concept: "cloud" },
  { pattern: /\bobject[\s-]+oriented\b/g, concept: "object-oriented" },
  { pattern: /\bspring\s+boot\b/g, concept: "spring boot" },
  { pattern: /\bui\s*\/\s*ux\b|\bui\s+ux\b/g, concept: "ui/ux" },
];

export const CONCEPT_SYNONYMS: Record<string, string[]> = {
  js: ["javascript"],
  javascript: ["js"],
  ts: ["typescript"],
  typescript: ["ts"],
  html5: ["html"],
  css3: ["css"],
  flexbox: ["css"],
  grid: ["css"],
  oop: ["object-oriented"],
  dsa: ["algorithms", "data structures"],
  ml: ["machine learning"],
  ai: ["artificial intelligence", "machine learning"],
  py: ["python"],
  "data science": ["data analysis", "data analytics", "pandas"],
  "data analytics": ["data analysis", "data science", "sql"],
  "data analysis": ["data science", "data analytics", "pandas"],
  "ui/ux": ["ui", "ux"],
  frontend: ["web", "html", "css", "javascript"],
  backend: ["web", "node", "apis"],
  "full-stack": ["web"],
};

export const EXCLUSIVE_LANGUAGES = [
  "java",
  "python",
  "javascript",
  "typescript",
  "kotlin",
  "c++",
] as const;

export function hasExactToken(text: string, token: string): boolean {
  const escaped = token.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  return new RegExp(`(^|[^a-z0-9])${escaped}($|[^a-z0-9])`, "i").test(text);
}

export interface ExtractedQueryConcepts {
  primaryConcepts: string[];
  expandedConcepts: string[];
  requestedLanguages: string[];
}

export function extractCourseQueryConcepts(raw: string): ExtractedQueryConcepts {
  let working = raw.toLowerCase();
  const primarySet = new Set<string>();

  for (const { pattern, concept } of COMPOUND_PHRASES) {
    if (pattern.test(working)) {
      primarySet.add(concept);
      working = working.replace(pattern, " ");
    }
  }

  const remainingTokens = working
    .split(/[^a-z0-9+#.-]+/)
    .filter((t) => t.length >= 2);
  const specificTokens = remainingTokens.filter(
    (t) => !GENERIC_QUERY_STOPWORDS.has(t)
  );

  for (const token of specificTokens) {
    primarySet.add(token);
  }

  if (primarySet.size === 0) {
    for (const token of remainingTokens) {
      primarySet.add(token);
    }
  }

  const primaryConcepts = Array.from(primarySet);
  const expandedSet = new Set<string>(primaryConcepts);

  for (const c of primaryConcepts) {
    const syns = CONCEPT_SYNONYMS[c];
    if (syns) {
      for (const s of syns) expandedSet.add(s);
    }
  }

  const expandedConcepts = Array.from(expandedSet);
  const requestedLanguages = EXCLUSIVE_LANGUAGES.filter((lang) =>
    expandedConcepts.includes(lang)
  );

  return {
    primaryConcepts,
    expandedConcepts,
    requestedLanguages,
  };
}

export function hasConflictingPrimaryLanguage(
  title: string,
  primaryLanguage: string | undefined,
  requestedLanguages: string[]
): boolean {
  if (requestedLanguages.length === 0) {
    return false;
  }

  const detectedPrimary = primaryLanguage?.toLowerCase();
  if (detectedPrimary && !requestedLanguages.includes(detectedPrimary)) {
    return true;
  }

  // Also check live course titles if no metadata primaryLanguage was provided
  if (!detectedPrimary) {
    const titleLower = title.toLowerCase();
    const mentionsRequested = requestedLanguages.some((lang) =>
      hasExactToken(titleLower, lang)
    );
    if (!mentionsRequested) {
      for (const lang of EXCLUSIVE_LANGUAGES) {
        if (!requestedLanguages.includes(lang) && hasExactToken(titleLower, lang)) {
          return true;
        }
      }
    }
  }

  return false;
}
