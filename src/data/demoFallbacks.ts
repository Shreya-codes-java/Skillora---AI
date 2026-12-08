import {
  CareerRoadmapResponse,
  CourseResult,
  CourseSearchResponse,
  GeneratedProjectBlueprint,
  RoadmapMilestone,
} from "../types/skillora";
import {
  extractCourseQueryConcepts,
  hasConflictingPrimaryLanguage,
  hasExactToken,
} from "../utils/courseRelevance";

export interface StudentRoadmapInput {
  branch: string;
  academicYear: string;
  interests: string;
  dreamCareer: string;
}

export type CareerTrackId =
  | "ai-ml-engineer"
  | "web-developer"
  | "app-developer"
  | "data-scientist"
  | "cybersecurity-analyst"
  | "cloud-engineer"
  | "software-developer"
  | "ui-ux-designer"
  | "data-analyst"
  | "robotics-embedded";

export const SUPPORTED_CAREER_OPTIONS: Array<{
  id: CareerTrackId;
  label: string;
}> = [
  { id: "ai-ml-engineer", label: "AI/ML Engineer" },
  { id: "web-developer", label: "Web Developer" },
  { id: "app-developer", label: "App Developer" },
  { id: "data-scientist", label: "Data Scientist" },
  { id: "cybersecurity-analyst", label: "Cybersecurity Analyst" },
  { id: "cloud-engineer", label: "Cloud Engineer" },
  { id: "software-developer", label: "Software Developer" },
  { id: "ui-ux-designer", label: "UI/UX Designer" },
  { id: "data-analyst", label: "Data Analyst" },
  { id: "robotics-embedded", label: "Robotics Systems Engineer" },
];

export function detectCareerTrack(dreamCareer: string): CareerTrackId | null {
  const q = dreamCareer.trim().toLowerCase();
  if (!q) return null;

  const exactMatch = SUPPORTED_CAREER_OPTIONS.find(
    (opt) => opt.label.toLowerCase() === q || opt.id === q
  );
  if (exactMatch) {
    return exactMatch.id;
  }

  if (/\b(ui\/?ux|ux\/?ui|product designer|ui designer|ux designer|interaction designer)\b/.test(q)) {
    return "ui-ux-designer";
  }

  if (/\b(app developer|mobile developer|mobile app|android|ios|flutter|react native)\b/.test(q)) {
    return "app-developer";
  }

  if (/\b(web developer|frontend|front-end|back-end|backend|full[- ]?stack|web engineer)\b/.test(q)) {
    return "web-developer";
  }

  if (/\b(data scientist|research scientist|applied scientist|statistical modeling)\b/.test(q)) {
    return "data-scientist";
  }

  if (/\b(data analyst|business intelligence|bi analyst|analytics engineer|sql analyst)\b/.test(q)) {
    return "data-analyst";
  }

  if (/\b(ai\/?ml|ai engineer|ai software|artificial intelligence|machine learning|ml engineer|deep learning|llm|genai)\b/.test(q)) {
    return "ai-ml-engineer";
  }

  if (/\b(cybersecurity|cyber[- ]?security|infosec|soc analyst|appsec|penetration|threat|security analyst|security engineer)\b/.test(q)) {
    return "cybersecurity-analyst";
  }

  if (/\b(cloud|devops|sre|site reliability|platform engineer|kubernetes)\b/.test(q)) {
    return "cloud-engineer";
  }

  if (/\b(robotics?|embedded|firmware|iot|mechatronics?|vlsi|fpga)\b/.test(q)) {
    return "robotics-embedded";
  }

  if (/\b(software developer|software engineer|swe|backend developer)\b/.test(q)) {
    return "software-developer";
  }

  return null;
}

function getYearPacing(academicYear: string): {
  timeline: string;
  timeframes: [string, string, string, string];
  stageSummary: string;
  urgencyFocus: string;
} {
  const y = academicYear.toLowerCase();
  if (y.includes("1st")) {
    return {
      timeline: "18–24 Months · 4 Phases",
      timeframes: ["Months 1–4", "Months 5–9", "Months 10–15", "Months 16–24"],
      stageSummary: "early-undergraduate foundation building",
      urgencyFocus:
        "build strong fundamentals alongside introductory classes and ship early portfolio work before sophomore summer",
    };
  }
  if (y.includes("3rd")) {
    return {
      timeline: "9–12 Months · 4 Phases",
      timeframes: ["Months 1–2", "Months 3–5", "Months 6–8", "Months 9–12"],
      stageSummary: "junior-year internship acceleration",
      urgencyFocus:
        "close practical skill gaps quickly, ship two deep portfolio artifacts, and prepare for upcoming technical internships",
    };
  }
  if (y.includes("4th") || y.includes("graduate") || y.includes("final")) {
    return {
      timeline: "4–6 Months · 4 Phases",
      timeframes: ["Weeks 1–4", "Weeks 5–10", "Weeks 11–16", "Weeks 17–24"],
      stageSummary: "capstone & full-time role launch",
      urgencyFocus:
        "turn coursework into production-grade portfolio proof while running focused interview and application sprints",
    };
  }
  return {
    timeline: "12–18 Months · 4 Phases",
    timeframes: ["Months 1–3", "Months 4–7", "Months 8–11", "Months 12–18"],
    stageSummary: "mid-undergraduate specialization",
    urgencyFocus:
      "bridge core university coursework with applied builds and summer internship readiness",
  };
}

function parseInterests(interests: string): [string, string] {
  const parts = interests
    .split(/[,;/]+/)
    .map((s) => s.trim())
    .filter(Boolean);
  return [parts[0] || interests, parts[1] || parts[0] || interests];
}

export interface DemoRoadmapLookupResult {
  matchedTemplate: boolean;
  roadmap: CareerRoadmapResponse | null;
}

export function buildLocalDemoRoadmap(
  input: StudentRoadmapInput
): DemoRoadmapLookupResult {
  const branch = input.branch.trim() || "Computer Science";
  const year = input.academicYear.trim() || "2nd Year";
  const interests = input.interests.trim() || "applied engineering";
  const career = input.dreamCareer.trim();

  const track = detectCareerTrack(career);
  if (!track) {
    return { matchedTemplate: false, roadmap: null };
  }

  const pacing = getYearPacing(year);
  const [primaryInterest, secondaryInterest] = parseInterests(interests);
  const isNonCsBranch = !/\b(cs|computer science|software|it|information)\b/i.test(
    branch
  );

  let milestones: RoadmapMilestone[];
  let immediateNextStep: string;

  switch (track) {
    case "ai-ml-engineer": {
      immediateNextStep = `Set up a Python & PyTorch workspace, review linear algebra and probability from ${branch}, and train a small reproducible model on a ${primaryInterest} dataset.`;
      milestones = [
        {
          phaseNumber: 1,
          timeframe: pacing.timeframes[0],
          title: "Python, Math & Classical ML Baselines",
          focusArea: "Data & Model Core",
          learningTopics: [
            "Python typing, vectorized NumPy/Pandas, and clean virtual environments",
            "Linear algebra, gradients, probability, and bias-variance trade-offs",
            "Supervised learning baselines (regression, trees, boosting) & validation splits",
            isNonCsBranch
              ? `Translating ${branch} domain signals into ML feature tables`
              : "Data structures, complexity analysis, and reproducible experiment logs",
          ],
          skillsToMaster: [
            "Python (NumPy, Pandas, scikit-learn)",
            "Feature Engineering & Data Leakage Prevention",
            "Model Evaluation (ROC-AUC, F1, Calibration)",
            "Git & Reproducible ML Experiments",
          ],
          learningResources: [
            {
              name: "Andrew Ng — Machine Learning Specialization",
              resourceType: "Structured Course",
              note: "Builds core intuition for gradient descent, regularization, and evaluation.",
            },
            {
              name: "Kaggle Learn & scikit-learn User Guide",
              resourceType: "Interactive Practice",
              note: `Apply classical models directly to a ${primaryInterest} problem.`,
            },
          ],
          suggestedProjects: [
            {
              title: `${primaryInterest} Classical ML Benchmark CLI`,
              outcome:
                "Compares 3 baseline models with cross-validation metrics and confusion matrices.",
              category: "Software",
            },
          ],
          actionChecklist: [
            `Set up a clean Python ML template repository for ${year} experiments`,
            `Train and benchmark a baseline classifier/regressor for ${primaryInterest}`,
            "Document data preprocessing assumptions and error analysis in README",
          ],
        },
        {
          phaseNumber: 2,
          timeframe: pacing.timeframes[1],
          title: "Deep Learning, Transformers & LLM Engineering",
          focusArea: "Neural Networks & GenAI",
          learningTopics: [
            "PyTorch tensors, autograd, custom training loops, and GPU batching",
            "Attention mechanisms, embeddings, and transfer learning with Hugging Face",
            "Retrieval-Augmented Generation (RAG), chunking, and vector indexing",
            `Structured JSON tool calling and evals tailored to ${secondaryInterest}`,
          ],
          skillsToMaster: [
            "PyTorch & Hugging Face Transformers",
            "Vector Embeddings & RAG Pipelines",
            "Structured LLM Outputs & Grounding",
            "Automated Model Evaluation Harnesses",
          ],
          learningResources: [
            {
              name: "fast.ai — Practical Deep Learning for Coders",
              resourceType: "Hands-On Course",
              note: "Covers neural network training, debugging, and transfer learning cleanly.",
            },
            {
              name: "Hugging Face LLM & NLP Course",
              resourceType: "Technical Guide",
              note: "Practical training on tokenizers, fine-tuning, and transformers.",
            },
          ],
          suggestedProjects: [
            {
              title: `Grounded ${primaryInterest} RAG Assistant & Eval Harness`,
              outcome:
                "Pairs vector retrieval with citation checks and a 30-prompt accuracy benchmark.",
              category: "Software",
            },
          ],
          actionChecklist: [
            "Implement and train a PyTorch model from scratch on real data",
            `Build a grounded RAG workflow addressing ${primaryInterest}`,
            "Measure retrieval recall and hallucination rate with automated test cases",
          ],
        },
        {
          phaseNumber: 3,
          timeframe: pacing.timeframes[2],
          title: "Production AI Services, APIs & MLOps",
          focusArea: "Inference & Latency",
          learningTopics: [
            "Serving models and LLM gateways via FastAPI / Node.js with streaming SSE",
            "Model quantization, batching, caching, and token/compute cost budgets",
            "Prompt/model versioning, guardrail validation, and fallback routing",
            `Integrating AI inference cleanly into ${secondaryInterest} applications`,
          ],
          skillsToMaster: [
            "FastAPI / TypeScript AI Backends",
            "Streaming Inference & Async Queues",
            "Latency, Cost & Drift Telemetry",
            "Docker Containerization for ML",
          ],
          learningResources: [
            {
              name: "Full Stack Deep Learning — LLM Ops Guides",
              resourceType: "Architecture Playbook",
              note: "Covers testing, observability, and deployment reliability for AI apps.",
            },
          ],
          suggestedProjects: [
            {
              title: `Streaming ${career} Inference Gateway & Profiler`,
              outcome:
                "Serves real-time predictions with schema validation, retries, and p95 latency tracking.",
              category: "Software",
            },
          ],
          actionChecklist: [
            "Containerize an AI inference API with strict JSON schema validation",
            "Add latency logging and fallback error handling under load",
            "Publish live metrics and architecture notes in Project Showcase",
          ],
        },
        {
          phaseNumber: 4,
          timeframe: pacing.timeframes[3],
          title: "AI System Design & Engineering Interviews",
          focusArea: `${career} Launch`,
          learningTopics: [
            "AI system design (RAG vs fine-tuning, offline vs online evals, safety)",
            "Coding interviews (graphs, dynamic programming, Python concurrency)",
            `Communicating model accuracy and latency impact from ${branch} builds`,
            "Open-source AI contributions and targeted role applications",
          ],
          skillsToMaster: [
            "ML & LLM System Design",
            "Algorithmic Coding Fluency",
            "Quantified Portfolio Case Studies",
            "Technical Interview Storytelling",
          ],
          learningResources: [
            {
              name: "Chip Huyen — Designing Machine Learning Systems",
              resourceType: "Engineering Book",
              note: "Industry reference for ML pipelines, monitoring, and system interviews.",
            },
            {
              name: "Skillora AI Opportunity Hub",
              resourceType: "Program Directory",
              note: "Explore AI fellowships, GSoC cohorts, and ML engineering internships.",
            },
          ],
          suggestedProjects: [
            {
              title: `Production-Grade ${primaryInterest} AI Flagship System`,
              outcome:
                "Demonstrates data ingestion, automated evals, and live deployed inference.",
              category: "Software",
            },
          ],
          actionChecklist: [
            `Highlight concrete accuracy and latency gains on your ${year} resume`,
            "Publish two technical writeups detailing AI architecture trade-offs",
            "Complete 4 mock coding and AI system design interviews",
          ],
        },
      ];
      break;
    }

    case "web-developer": {
      immediateNextStep = `Build a responsive multi-section page using semantic HTML, Tailwind CSS, and strict TypeScript centered on ${primaryInterest}.`;
      milestones = [
        {
          phaseNumber: 1,
          timeframe: pacing.timeframes[0],
          title: "Web Standards, Responsive CSS & TypeScript",
          focusArea: "Browser & Language Core",
          learningTopics: [
            "Semantic HTML5 landmarks, accessible forms, and WCAG AA contrast",
            "CSS Grid, Flexbox, fluid spacing, and Tailwind CSS architecture",
            "Strict TypeScript, async/await, Fetch API, and DOM event delegation",
            isNonCsBranch
              ? `Translating ${branch} tools into intuitive browser interfaces`
              : "Browser DevTools profiling, network debugging, and Git workflows",
          ],
          skillsToMaster: [
            "Semantic HTML5 & Web Accessibility (ARIA)",
            "Responsive CSS Grid, Flexbox & Tailwind CSS",
            "Strict TypeScript & Modern ES Modules",
            "Browser DevTools & Git Workflows",
          ],
          learningResources: [
            {
              name: "MDN Web Docs — HTML, CSS & JavaScript Standards",
              resourceType: "Primary Reference",
              note: "Authoritative guide to browser APIs, layout, and accessibility.",
            },
            {
              name: "freeCodeCamp — Responsive Web Design & TypeScript",
              resourceType: "Interactive Curriculum",
              note: "Reinforces semantic markup and responsive layout mastery.",
            },
          ],
          suggestedProjects: [
            {
              title: `Accessible ${primaryInterest} UI Component Kit`,
              outcome:
                "Delivers keyboard-navigable cards, dialogs, and validated forms across desktop and mobile.",
              category: "Software",
            },
          ],
          actionChecklist: [
            "Build 3 responsive layouts from scratch without UI templates",
            "Verify keyboard-only tab order and contrast ratios across viewports",
            "Deploy your static web starter to GitHub Pages or Vercel",
          ],
        },
        {
          phaseNumber: 2,
          timeframe: pacing.timeframes[1],
          title: "React Architecture, State & Client Routing",
          focusArea: "Frontend Engineering",
          learningTopics: [
            "Component composition, custom React hooks, and clean state boundaries",
            "Client-side routing, URL search state, and optimistic UI updates",
            "Form validation, loading skeletons, and resilient API error handling",
            `Interactive data filtering and tables for ${secondaryInterest}`,
          ],
          skillsToMaster: [
            "React Hooks & Component Patterns",
            "Type-Safe Fetch & Content-Type Validation",
            "Client State & Form Management",
            "Render Performance Optimization",
          ],
          learningResources: [
            {
              name: "react.dev — Official React Documentation",
              resourceType: "Official Guide",
              note: "Covers state synchronization, refs, and clean component architecture.",
            },
            {
              name: "Patterns.dev — Modern Web App Patterns",
              resourceType: "Engineering Reference",
              note: "Explains code splitting, bundle sizing, and rendering strategies.",
            },
          ],
          suggestedProjects: [
            {
              title: `${primaryInterest} Multi-Module React & TypeScript Workspace`,
              outcome:
                "Features live search/filtering, local draft persistence, and resilient loading/error states.",
              category: "Software",
            },
          ],
          actionChecklist: [
            `Build a multi-view SPA incorporating ${primaryInterest}`,
            "Verify safe JSON/HTML error handling on every API fetch call",
            "Eliminate horizontal overflow and layout shift on 375px mobile screens",
          ],
        },
        {
          phaseNumber: 3,
          timeframe: pacing.timeframes[2],
          title: "Backend APIs, Databases & Web Security",
          focusArea: "Full-Stack Web Systems",
          learningTopics: [
            "REST API design with Node.js/Express or Next.js Route Handlers",
            "PostgreSQL/SQLite relational schemas, joins, and parameterized queries",
            "Authentication flows (OAuth/sessions), CORS, XSS, and CSRF defense",
            `Adding persistent database workflows for ${secondaryInterest}`,
          ],
          skillsToMaster: [
            "Node.js + Express / Next.js Backends",
            "PostgreSQL / SQLite & Parameterized SQL",
            "Auth, Input Validation & OWASP Hardening",
            "REST Status Semantics & Error Middleware",
          ],
          learningResources: [
            {
              name: "Full Stack Open (University of Helsinki)",
              resourceType: "University Course",
              note: "Deep dive into React, Express, testing, and relational databases.",
            },
            {
              name: "OWASP Web Security Cheat Sheets",
              resourceType: "Security Reference",
              note: "Essential patterns for safe URLs, sessions, and API boundaries.",
            },
          ],
          suggestedProjects: [
            {
              title: `Full-Stack ${secondaryInterest} App with Auth & Database`,
              outcome:
                "Supports persistent CRUD records, server-side validation, and clean JSON APIs.",
              category: "Software",
            },
          ],
          actionChecklist: [
            "Design a 3-table relational schema using parameterized SQL queries",
            "Add JSON 404/error middleware so API routes never leak HTML errors",
            "Publish your full-stack project in Skillora AI Project Showcase",
          ],
        },
        {
          phaseNumber: 4,
          timeframe: pacing.timeframes[3],
          title: "Testing, Web Performance & Full-Stack Launch",
          focusArea: `${career} Launch`,
          learningTopics: [
            "Unit/component testing (Vitest) and E2E browser testing (Playwright)",
            "Core Web Vitals (LCP, CLS, INP), HTTP caching, and bundle splitting",
            "CI/CD build checks and cloud container deployment",
            "Frontend/Full-Stack system design and live coding interviews",
          ],
          skillsToMaster: [
            "Vitest & Playwright E2E Testing",
            "Core Web Vitals & Caching Tuning",
            "CI/CD & Cloud Deployment",
            "Full-Stack Technical Interviewing",
          ],
          learningResources: [
            {
              name: "web.dev — Core Web Vitals & Performance",
              resourceType: "Engineering Docs",
              note: "Actionable guidance on image optimization, fonts, and responsiveness.",
            },
            {
              name: "Skillora AI Opportunity Hub",
              resourceType: "Program Directory",
              note: "Explore web internships, MLH hackathons, and open-source cohorts.",
            },
          ],
          suggestedProjects: [
            {
              title: `Production SaaS Web Capstone for ${primaryInterest}`,
              outcome:
                "Deployed live with Playwright E2E tests, fast page loads, and documented APIs.",
              category: "Software",
            },
          ],
          actionChecklist: [
            "Write Playwright tests covering primary user flows and API error states",
            `Tailor your ${branch} resume around live deployed web projects`,
            "Complete 3 live React/API debugging mock interviews",
          ],
        },
      ];
      break;
    }

    case "app-developer": {
      immediateNextStep = `Set up an Expo (React Native), Flutter, or native Android/iOS project, build a clean 2-screen ${primaryInterest} prototype, and run it on your physical phone.`;
      milestones = [
        {
          phaseNumber: 1,
          timeframe: pacing.timeframes[0],
          title: "Mobile Language & Touch-First UI Foundations",
          focusArea: "Mobile Platform Core",
          learningTopics: [
            "TypeScript (React Native), Dart (Flutter), or Kotlin/Swift fundamentals",
            "Safe areas, thumb-zone navigation, 44px+ touch targets, and adaptive screens",
            "Stack/tab navigation patterns and virtualized 60fps scrolling lists",
            `Crafting mobile-first workflows for ${primaryInterest}`,
          ],
          skillsToMaster: [
            "React Native / Flutter / Kotlin / Swift",
            "Adaptive Mobile Layouts & Safe Areas",
            "Stack & Tab Navigation Architecture",
            "Device Simulator & ADB/Xcode Debugging",
          ],
          learningResources: [
            {
              name: "Expo / Android Developers / Apple SwiftUI Official Guides",
              resourceType: "Official Curriculum",
              note: "Hands-on mobile navigation, styling, and native platform guidelines.",
            },
          ],
          suggestedProjects: [
            {
              title: `Offline-Ready ${primaryInterest} Mobile Utility App`,
              outcome:
                "Runs smoothly on real iOS/Android devices with clean touch ergonomics and zero layout clipping.",
              category: "Software",
            },
          ],
          actionChecklist: [
            "Verify responsive layout across compact phones and tablets",
            "Eliminate frame drops while scrolling large lists on a real device",
            `Push your ${year} mobile starter repo with clear device run instructions`,
          ],
        },
        {
          phaseNumber: 2,
          timeframe: pacing.timeframes[1],
          title: "Local Storage, Device Sensors & Offline Sync",
          focusArea: "Native APIs & Persistence",
          learningTopics: [
            "On-device SQLite / Room / CoreData storage and offline-first state",
            "Camera, GPS/geolocation, local notifications, and permission prompts",
            "Background sync, exponential retry, and optimistic UI updates",
            `Connecting mobile sensors or capture flows to ${secondaryInterest}`,
          ],
          skillsToMaster: [
            "On-Device SQLite Persistence",
            "Camera, Location & Notification APIs",
            "Offline Queueing & Sync Resolution",
            "Resilient Mobile Networking",
          ],
          learningResources: [
            {
              name: "Android Architecture & React Native Native Modules Docs",
              resourceType: "Architecture Guide",
              note: "Clean separation between UI views, state stores, and native bridges.",
            },
          ],
          suggestedProjects: [
            {
              title: `Field-Capture ${secondaryInterest} Companion App`,
              outcome:
                "Saves entries offline in SQLite and syncs automatically to a REST API when online.",
              category: "Software",
            },
          ],
          actionChecklist: [
            "Test full create/edit workflows in Airplane Mode followed by online sync",
            "Implement clear permission rationale screens when access is declined",
            "Document your offline-sync diagram in Project Showcase",
          ],
        },
        {
          phaseNumber: 3,
          timeframe: pacing.timeframes[2],
          title: "Fluid Animations, Accessibility & Profiling",
          focusArea: "Performance & Polish",
          learningTopics: [
            "UI-thread gesture animations and haptic feedback",
            "VoiceOver / TalkBack screen-reader labels and dynamic text scaling",
            "Memory leak checks, battery profiling, and crash telemetry",
            `Polishing mobile interaction quality for ${primaryInterest}`,
          ],
          skillsToMaster: [
            "60fps Native Gesture Animations",
            "Mobile Accessibility (TalkBack/VoiceOver)",
            "Startup Time & Memory Profiling",
            "Automated UI Integration Testing",
          ],
          learningResources: [
            {
              name: "Mobile Accessibility & Performance Engineering Docs",
              resourceType: "Engineering Reference",
              note: "Covers frame-budget profiling, bundle splitting, and accessible touch controls.",
            },
          ],
          suggestedProjects: [
            {
              title: `Real-Time ${career} Interactive Mobile Client`,
              outcome:
                "Achieves <1.5s cold start, passes screen-reader traversal, and runs automated UI tests.",
              category: "Software",
            },
          ],
          actionChecklist: [
            "Navigate every app screen using TalkBack or VoiceOver",
            "Profile cold-start time and trim oversized image/font assets",
            "Write automated Detox/Maestro or Espresso/XCUITest smoke tests",
          ],
        },
        {
          phaseNumber: 4,
          timeframe: pacing.timeframes[3],
          title: "App Release Pipelines & Mobile Interviews",
          focusArea: `${career} Launch`,
          learningTopics: [
            "App signing, TestFlight / Google Play Internal Testing, and OTA updates",
            "Mobile system design (offline sync, image caching, pagination, push)",
            "Live mobile UI debugging and algorithmic coding interviews",
            "Recording crisp 60-second device walkthroughs for recruiters",
          ],
          skillsToMaster: [
            "EAS / Fastlane Release Automation",
            "Mobile System Design Interviews",
            "Store Compliance & Privacy Manifests",
            "Portfolio Demo Storytelling",
          ],
          learningResources: [
            {
              name: "Skillora AI Opportunity Hub",
              resourceType: "Program Directory",
              note: "Find mobile internships, student app challenges, and mentorship.",
            },
          ],
          suggestedProjects: [
            {
              title: `Store-Ready ${primaryInterest} Flagship Mobile App`,
              outcome:
                "Includes signed beta release pipeline, E2E test suite, and live device demo video.",
              category: "Software",
            },
          ],
          actionChecklist: [
            "Publish a beta build to TestFlight or Play Internal Track",
            "Practice 3 mobile system design interviews (caching, offline conflict handling)",
            `Apply to App Developer internships highlighting your ${branch} foundation`,
          ],
        },
      ];
      break;
    }

    case "data-scientist": {
      immediateNextStep = `Select a noisy real-world dataset in ${primaryInterest}, run statistical exploratory analysis in Python, and formulate 3 testable hypotheses.`;
      milestones = [
        {
          phaseNumber: 1,
          timeframe: pacing.timeframes[0],
          title: "Probability, Statistical Inference & Python EDA",
          focusArea: "Quantitative Foundations",
          learningTopics: [
            "Probability distributions, expectation, variance, and Bayes' theorem",
            "Hypothesis testing, p-values, confidence intervals, and statistical power",
            "Pandas/Polars data wrangling, missing-data imputation, and outlier checks",
            `Connecting ${branch} quantitative methods to ${primaryInterest}`,
          ],
          skillsToMaster: [
            "Statistical Inference & Hypothesis Testing",
            "Python (Pandas, SciPy, Statsmodels)",
            "SQL Analytical Queries & Joins",
            "Data Integrity & Bias Auditing",
          ],
          learningResources: [
            {
              name: "StatQuest with Josh Starmer & MIT 18.650 Statistics Notes",
              resourceType: "Lectures & Reference",
              note: "Builds crystal-clear intuition for distributions, tests, and uncertainty.",
            },
          ],
          suggestedProjects: [
            {
              title: `${primaryInterest} Statistical Hypothesis & Bias Audit Notebook`,
              outcome:
                "Tests 3 domain hypotheses with confidence intervals, effect sizes, and documented sampling caveats.",
              category: "Software",
            },
          ],
          actionChecklist: [
            "Analyze missingness patterns and selection bias on a real dataset",
            "Compute bootstrap confidence intervals rather than relying only on point estimates",
            `Organize your ${year} notebooks cleanly in Git with reproducible environments`,
          ],
        },
        {
          phaseNumber: 2,
          timeframe: pacing.timeframes[1],
          title: "Predictive Modeling, Validation & Feature Design",
          focusArea: "Applied Statistical ML",
          learningTopics: [
            "Generalized linear models, regularization (Ridge/Lasso), and tree ensembles",
            "Time-aware and grouped cross-validation to prevent subtle data leakage",
            "SHAP/permutation interpretability and calibration curves",
            `Building domain-rich features for ${secondaryInterest}`,
          ],
          skillsToMaster: [
            "scikit-learn, XGBoost & LightGBM",
            "Leak-Free Cross-Validation Design",
            "Model Interpretability (SHAP / Partial Dependence)",
            "Hyperparameter Tuning & Calibration",
          ],
          learningResources: [
            {
              name: "An Introduction to Statistical Learning (ISLR / ISLP)",
              resourceType: "Free Textbook",
              note: "Gold-standard foundation linking statistical theory to Python modeling.",
            },
          ],
          suggestedProjects: [
            {
              title: `Interpretable ${primaryInterest} Forecasting & Risk Model`,
              outcome:
                "Pairs calibrated predictions with SHAP driver explanations and out-of-time validation.",
              category: "Software",
            },
          ],
          actionChecklist: [
            "Compare linear interpretable baselines against gradient-boosted trees",
            "Verify probability calibration and subgroup error slices",
            "Publish model findings and feature insights in Project Showcase",
          ],
        },
        {
          phaseNumber: 3,
          timeframe: pacing.timeframes[2],
          title: "Experimentation, Causal Inference & Big Data SQL",
          focusArea: "Decision Science",
          learningTopics: [
            "A/B test design, sample size calculation, novelty effects, and peeking pitfalls",
            "Causal inference basics (propensity matching, difference-in-differences)",
            "Large-scale analytical SQL (window functions, DuckDB/Spark aggregations)",
            `Measuring real intervention impact in ${secondaryInterest}`,
          ],
          skillsToMaster: [
            "A/B Experimentation & Power Analysis",
            "Causal Inference Foundations",
            "Large-Scale SQL & DuckDB / PySpark",
            "Decision Memo Writing",
          ],
          learningResources: [
            {
              name: "Trustworthy Online Controlled Experiments (Kohavi et al.)",
              resourceType: "Engineering Book",
              note: "Real-world experimentation pitfalls and guardrail metric design.",
            },
          ],
          suggestedProjects: [
            {
              title: `A/B Experiment Simulator & Causal Impact Study`,
              outcome:
                "Demonstrates power analysis, variance reduction (CUPED), and clear launch recommendations.",
              category: "Software",
            },
          ],
          actionChecklist: [
            "Implement a sample-size & sequential-testing calculator script",
            "Write a concise 1-page experiment readout with guardrail metrics",
            "Solve 20 analytical SQL window-function challenges",
          ],
        },
        {
          phaseNumber: 4,
          timeframe: pacing.timeframes[3],
          title: "Data Science Case Studies & Role Interviews",
          focusArea: `${career} Launch`,
          learningTopics: [
            "Product sense, metric design, and experimentation case interviews",
            "Live SQL, probability puzzles, and Python data-modeling rounds",
            "Communicating uncertainty and business impact concisely",
            "Targeting Data Science internships and research fellowships",
          ],
          skillsToMaster: [
            "Product & Experiment Case Interviews",
            "Probability & Applied Modeling Rounds",
            "Executive Stakeholder Storytelling",
            "Reproducible Portfolio Case Studies",
          ],
          learningResources: [
            {
              name: "Skillora AI Opportunity Hub",
              resourceType: "Program Directory",
              note: "Browse data science fellowships, Kaggle/ML competitions, and internships.",
            },
          ],
          suggestedProjects: [
            {
              title: `End-to-End ${primaryInterest} Data Science Capstone`,
              outcome:
                "Unifies SQL ingestion, causal/predictive modeling, and interactive stakeholder decision visuals.",
              category: "Software",
            },
          ],
          actionChecklist: [
            "Practice 5 experimentation and metric-debugging case interviews",
            `Quantify business or research outcomes on your ${branch} resume`,
            "Apply to Data Scientist internships with 2 polished GitHub case studies",
          ],
        },
      ];
      break;
    }

    case "data-analyst": {
      immediateNextStep = `Load a public dataset in ${primaryInterest} into SQL/DuckDB or Postgres, write 5 analytical queries using CTEs and window functions, and summarize key trends.`;
      milestones = [
        {
          phaseNumber: 1,
          timeframe: pacing.timeframes[0],
          title: "SQL Fluency, Spreadsheets & Data Hygiene",
          focusArea: "Analytical Query Core",
          learningTopics: [
            "SQL joins, aggregations, CTEs, CASE logic, and window functions",
            "Spreadsheet pivot tables, XLOOKUP, cohort tables, and formula auditing",
            "Spotting duplicates, null traps, timezone drift, and denominator errors",
            `Translating ${branch} datasets into clean business metrics`,
          ],
          skillsToMaster: [
            "Advanced SQL (CTEs & Window Functions)",
            "Excel / Google Sheets Analytical Modeling",
            "Data Cleaning & Integrity Auditing",
            "Descriptive Statistics",
          ],
          learningResources: [
            {
              name: "Mode SQL Tutorial & SQLBolt",
              resourceType: "Interactive SQL Lab",
              note: "Hands-on practice for analytical joins, cohort retention, and ranking queries.",
            },
          ],
          suggestedProjects: [
            {
              title: `${primaryInterest} Cohort Retention & Funnel SQL Workbook`,
              outcome:
                "Answers 6 operational questions using clean, documented SQL queries and anomaly notes.",
              category: "Software",
            },
          ],
          actionChecklist: [
            "Solve 25 intermediate-to-hard SQL window-function queries",
            "Audit a messy CSV for missing keys, date formats, and outlier spikes",
            `Save your ${year} SQL scripts and metric definitions in GitHub`,
          ],
        },
        {
          phaseNumber: 2,
          timeframe: pacing.timeframes[1],
          title: "Python Data Prep, KPI Trees & Automation",
          focusArea: "Automated Reporting",
          learningTopics: [
            "Python Pandas/Polars scripts to automate recurring cleaning workflows",
            "Designing north-star KPIs, driver trees, and unambiguous metric definitions",
            "Basic trend decomposition, seasonality checks, and variance analysis",
            `Automating weekly insights for ${secondaryInterest}`,
          ],
          skillsToMaster: [
            "Python (Pandas / DuckDB) Automation",
            "KPI Tree & Metric Definition Design",
            "Week-over-Week Variance Analysis",
            "Automated Data Quality Checks",
          ],
          learningResources: [
            {
              name: "Kaggle Pandas Course & dbt Analytics Engineering Intro",
              resourceType: "Technical Guide",
              note: "Teaches repeatable SQL/Python transformations and metric consistency.",
            },
          ],
          suggestedProjects: [
            {
              title: `Automated ${secondaryInterest} KPI Pipeline & Variance Report`,
              outcome:
                "Transforms raw CSV/API feeds into validated weekly summary tables automatically.",
              category: "Software",
            },
          ],
          actionChecklist: [
            "Replace manual spreadsheet copy-paste with one repeatable Python/SQL script",
            "Write a clear metric glossary defining every numerator and denominator",
            "Add row-count and null-threshold checks to your pipeline",
          ],
        },
        {
          phaseNumber: 3,
          timeframe: pacing.timeframes[2],
          title: "BI Dashboards & Decision Storytelling",
          focusArea: "Visualization & Impact",
          learningTopics: [
            "Choosing clear bar/line/scatter charts and tabular numeral alignment",
            "Building interactive filters in Tableau, Power BI, Looker Studio, or web charts",
            "Writing crisp 1-page executive memos with actionable recommendations",
            `Visualizing ${primaryInterest} performance without chart clutter`,
          ],
          skillsToMaster: [
            "BI Dashboarding (Power BI / Tableau / Looker)",
            "Visual Hierarchy & Tabular Alignment",
            "Executive Decision Memo Writing",
            "Stakeholder Presentation",
          ],
          learningResources: [
            {
              name: "Storytelling with Data (Cole Nussbaumer Knaflic)",
              resourceType: "Design Reference",
              note: "Eliminates chart clutter and focuses dashboards on real decisions.",
            },
          ],
          suggestedProjects: [
            {
              title: `Interactive ${primaryInterest} Operations & KPI Dashboard`,
              outcome:
                "Combines date/segment filters, clean tabular tables, and a 3-bullet action summary.",
              category: "Software",
            },
          ],
          actionChecklist: [
            "Build one executive-ready dashboard with <= 4 focused charts per view",
            "Get feedback from 3 peers on whether the main insight is clear in 10 seconds",
            "Publish dashboard screenshots and insight summary in Project Showcase",
          ],
        },
        {
          phaseNumber: 4,
          timeframe: pacing.timeframes[3],
          title: "Analyst Case Interviews & Career Launch",
          focusArea: `${career} Launch`,
          learningTopics: [
            "Metric-drop root-cause analysis and stakeholder prioritization cases",
            "Timed live SQL assessments and take-home data challenges",
            "Framing analytical findings in terms of cost saved or growth unlocked",
            "Applying to Data Analyst and Business Intelligence internships",
          ],
          skillsToMaster: [
            "Root-Cause Metric Debugging",
            "Timed Live SQL Coding",
            "Portfolio Case Presentation",
            "Cross-Functional Communication",
          ],
          learningResources: [
            {
              name: "Skillora AI Opportunity Hub",
              resourceType: "Program Directory",
              note: "Explore analytics internships, data competitions, and mentorship tracks.",
            },
          ],
          suggestedProjects: [
            {
              title: `End-to-End ${career} Business Impact Case Study`,
              outcome:
                "Pairs SQL repository, interactive BI dashboard, and a polished stakeholder memo.",
              category: "Software",
            },
          ],
          actionChecklist: [
            "Complete 5 timed SQL + metric root-cause practice cases",
            `Update your ${branch} resume highlighting SQL, BI tools, and insights delivered`,
            "Apply to targeted Data Analyst internships with 2 live dashboard links",
          ],
        },
      ];
      break;
    }

    case "cybersecurity-analyst": {
      immediateNextStep = `Spin up an isolated Linux VM lab, inspect live HTTP/DNS traffic with Wireshark/tcpdump, and triage a sample authentication log for ${primaryInterest}.`;
      milestones = [
        {
          phaseNumber: 1,
          timeframe: pacing.timeframes[0],
          title: "Networking, Protocols & Linux Internals",
          focusArea: "Infrastructure & Traffic Core",
          learningTopics: [
            "TCP/IP, DNS, HTTP/HTTPS, TLS handshakes, and subnetting/firewalls",
            "Linux permissions, processes, systemd, SSH hardening, and bash/Python",
            "Packet inspection with Wireshark/tcpdump and syslog parsing",
            `Connecting ${branch} systems foundations to security telemetry`,
          ],
          skillsToMaster: [
            "TCP/IP & HTTP/TLS Protocol Triage",
            "Linux Administration & Shell/Python Scripting",
            "Wireshark Packet Analysis",
            "Log Parsing & Lab Isolation",
          ],
          learningResources: [
            {
              name: "OverTheWire Bandit & Wireshark User Guide",
              resourceType: "Hands-On Lab",
              note: "Practical shell, permissions, and live packet inspection mastery.",
            },
          ],
          suggestedProjects: [
            {
              title: "Local Network & SSH Auth Log Anomaly Analyzer",
              outcome:
                "Parses auth/HTTP logs to flag brute-force attempts, unusual ports, and burst traffic.",
              category: "Software",
            },
          ],
          actionChecklist: [
            "Capture and annotate a full DNS + TLS handshake in Wireshark",
            "Write a Python script summarizing failed logins and top source IPs",
            `Document your isolated ${year} home lab safely in Git`,
          ],
        },
        {
          phaseNumber: 2,
          timeframe: pacing.timeframes[1],
          title: "SIEM Triage, Threat Hunting & Vulnerability Audits",
          focusArea: "Defensive Operations",
          learningTopics: [
            "MITRE ATT&CK tactics, IOC enrichment, and alert fatigue reduction",
            "SIEM log correlation queries (Splunk / Elastic / Wazuh)",
            "CVSS severity triage, dependency auditing, and web OWASP Top 10 flaws",
            `Monitoring threats relevant to ${primaryInterest}`,
          ],
          skillsToMaster: [
            "SIEM Querying & Alert Triage",
            "MITRE ATT&CK Mapping",
            "Vulnerability Assessment & CVSS Prioritization",
            "OWASP Top 10 Recognition",
          ],
          learningResources: [
            {
              name: "PortSwigger Web Security Academy & Wazuh Docs",
              resourceType: "Interactive Lab",
              note: "Hands-on web vulnerability labs and open-source SIEM telemetry.",
            },
          ],
          suggestedProjects: [
            {
              title: `Wazuh / Elastic Home SOC Detection & Triage Lab`,
              outcome:
                "Ingests endpoint and web logs, correlates suspicious behavior, and documents 5 triage playbooks.",
              category: "Software",
            },
          ],
          actionChecklist: [
            "Solve 12+ PortSwigger labs to understand how attackers probe web apps",
            "Map 5 simulated alerts to MITRE ATT&CK techniques",
            "Write clear false-positive vs true-positive triage notes",
          ],
        },
        {
          phaseNumber: 3,
          timeframe: pacing.timeframes[2],
          title: "Incident Response, Detection Rules & Hardening",
          focusArea: "Containment & Engineering",
          learningTopics: [
            "Authoring deterministic Sigma / SIEM detection rules",
            "Incident containment checklists, evidence preservation, and timeline reconstruction",
            "IAM least privilege, container hardening, and secret hygiene",
            `Securing systems and workflows in ${secondaryInterest}`,
          ],
          skillsToMaster: [
            "Detection Rule Authoring (Sigma / KQL)",
            "Incident Response & Timeline Reconstruction",
            "Cloud & Container Security Hardening",
            "Threat Modeling",
          ],
          learningResources: [
            {
              name: "OWASP Cheat Sheet Series & Sigma Rule Repository",
              resourceType: "Security Reference",
              note: "Practical remediation patterns and community detection rules.",
            },
          ],
          suggestedProjects: [
            {
              title: `Automated ${primaryInterest} Threat Detection & Playbook Suite`,
              outcome:
                "Demonstrates custom detection rules, containment scripts, and verified alert accuracy.",
              category: "Software",
            },
          ],
          actionChecklist: [
            "Author 5 tested detection rules with documented tuning logic",
            "Run a simulated credential-compromise containment walkthrough",
            "Publish a sanitized SOC case study in Project Showcase",
          ],
        },
        {
          phaseNumber: 4,
          timeframe: pacing.timeframes[3],
          title: "Security Certifications, CTFs & Analyst Interviews",
          focusArea: `${career} Launch`,
          learningTopics: [
            "Blue-team CTF drills and concise incident report writing",
            "SOC analyst scenario interviews (phishing triage, lateral movement, containment)",
            "Preparing for foundational certifications (e.g., Security+ / BTL1 concepts)",
            "Targeting Cybersecurity Analyst and SOC internships",
          ],
          skillsToMaster: [
            "Incident Reporting & Stakeholder Escalation",
            "Scenario-Based SOC Interviews",
            "Python/Bash Security Automation",
            "Responsible Disclosure Ethics",
          ],
          learningResources: [
            {
              name: "Skillora AI Opportunity Hub",
              resourceType: "Program Directory",
              note: "Find cybersecurity competitions, mentorship, and analyst internships.",
            },
          ],
          suggestedProjects: [
            {
              title: `End-to-End ${career} Incident & Hardening Portfolio`,
              outcome:
                "Combines packet triage, SIEM rules, and an executive incident postmortem.",
              category: "Software",
            },
          ],
          actionChecklist: [
            "Publish 3 crisp incident/CTF writeups showing analytical rigor",
            "Practice 4 live alert-triage mock interviews",
            `Apply to Cybersecurity Analyst roles leveraging your ${branch} background`,
          ],
        },
      ];
      break;
    }

    case "cloud-engineer": {
      immediateNextStep = `Containerize a sample service with a multi-stage Dockerfile, configure an Nginx reverse proxy, and add automated CI checks in GitHub Actions.`;
      milestones = [
        {
          phaseNumber: 1,
          timeframe: pacing.timeframes[0],
          title: "Linux, Cloud Networking & Containers",
          focusArea: "Compute & Packaging Core",
          learningTopics: [
            "Linux systemd, permissions, reverse proxies (Nginx), and TLS",
            "VPCs, subnets, DNS, load balancing, and HTTP health probes",
            "Multi-stage Dockerfiles, image scanning, and Docker Compose",
            `Automating ${branch} workloads with Bash and Python/Go`,
          ],
          skillsToMaster: [
            "Linux Administration & Nginx Proxying",
            "Cloud Networking (DNS, VPC, TLS, LB)",
            "Docker & Multi-Container Stacks",
            "Shell & Python Automation",
          ],
          learningResources: [
            {
              name: "Docker Official Curriculum & Linux Journey",
              resourceType: "Hands-On Guide",
              note: "Covers container isolation, layer caching, and reverse proxies.",
            },
          ],
          suggestedProjects: [
            {
              title: `Containerized ${primaryInterest} Multi-Service Cloud Stack`,
              outcome:
                "Runs API, database, and Nginx proxy locally with health checks and small production images.",
              category: "Software",
            },
          ],
          actionChecklist: [
            "Cut Docker image size by >60% using multi-stage builds",
            "Configure reverse proxy health checks and clean JSON error handling",
            `Document your ${year} infrastructure scripts in Git`,
          ],
        },
        {
          phaseNumber: 2,
          timeframe: pacing.timeframes[1],
          title: "Infrastructure as Code (Terraform) & Cloud IAM",
          focusArea: "Declarative Cloud Provisioning",
          learningTopics: [
            "Terraform state, variables, reusable modules, and plan/apply workflows",
            "Least-privilege IAM roles, service accounts, and secret managers",
            "CI/CD pipelines (GitHub Actions) for automated lint, test, and deploy",
            `Provisioning cloud environments for ${secondaryInterest}`,
          ],
          skillsToMaster: [
            "Terraform (Infrastructure as Code)",
            "Cloud IAM & Secret Management",
            "GitHub Actions CI/CD",
            "Artifact Versioning & Rollbacks",
          ],
          learningResources: [
            {
              name: "HashiCorp Terraform Tutorials & Cloud Free-Tier Docs",
              resourceType: "Interactive Lab",
              note: "Learn declarative provisioning without manual console drift.",
            },
          ],
          suggestedProjects: [
            {
              title: `Terraform & CI/CD Automated ${primaryInterest} Environment`,
              outcome:
                "Provisions staging infrastructure declaratively and enforces automated pre-deploy checks.",
              category: "Software",
            },
          ],
          actionChecklist: [
            "Provision storage, compute, and IAM roles purely via Terraform code",
            "Wire automated build and vulnerability checks in GitHub Actions",
            "Practice destroying and recreating an environment cleanly from IaC",
          ],
        },
        {
          phaseNumber: 3,
          timeframe: pacing.timeframes[2],
          title: "Kubernetes, Observability & Reliability",
          focusArea: "Orchestration & Telemetry",
          learningTopics: [
            "Kubernetes pods, deployments, services, ingress, and readiness probes",
            "Structured JSON logging, Prometheus metrics, and Grafana dashboards",
            "SLIs, SLOs, autoscaling policies, and p95/p99 latency debugging",
            `Scaling reliable workloads for ${secondaryInterest}`,
          ],
          skillsToMaster: [
            "Kubernetes Core Workloads & Probes",
            "Prometheus, Grafana & OpenTelemetry",
            "SLO Design & Load Testing",
            "Resource Limits & Autoscaling",
          ],
          learningResources: [
            {
              name: "Kubernetes Official Tutorials & Google SRE Book",
              resourceType: "Engineering Reference",
              note: "Covers container orchestration, reliability budgets, and observability.",
            },
          ],
          suggestedProjects: [
            {
              title: `Observable Kubernetes Cluster & Latency Dashboard`,
              outcome:
                "Monitors request throughput, error rates, and p95 latency under synthetic load tests.",
              category: "Software",
            },
          ],
          actionChecklist: [
            "Deploy a multi-replica app on local kind/k3s with liveness/readiness probes",
            "Build a Grafana dashboard tracking golden signals (latency, traffic, errors)",
            "Publish architecture diagrams and load-test results in Project Showcase",
          ],
        },
        {
          phaseNumber: 4,
          timeframe: pacing.timeframes[3],
          title: "Cost Tuning, Resilience & Cloud Interviews",
          focusArea: `${career} Launch`,
          learningTopics: [
            "Cloud FinOps cost auditing, backup/restore drills, and multi-AZ resilience",
            "Live troubleshooting (DNS failures, OOMKills, IAM permission errors)",
            "Cloud/DevOps architecture and reliability interviews",
            "Cloud certifications prep & internship applications",
          ],
          skillsToMaster: [
            "Disaster Recovery & Blameless Postmortems",
            "Cloud Cost Optimization",
            "Cloud Architecture Interviews",
            "Live Systems Debugging",
          ],
          learningResources: [
            {
              name: "Skillora AI Opportunity Hub",
              resourceType: "Program Directory",
              note: "Explore cloud engineering internships, CNCF/GSoC cohorts, and mentorship.",
            },
          ],
          suggestedProjects: [
            {
              title: `Resilient Cloud Platform Capstone for ${primaryInterest}`,
              outcome:
                "Combines Terraform IaC, CI/CD, Kubernetes monitoring, and documented recovery drills.",
              category: "Software",
            },
          ],
          actionChecklist: [
            "Document a simulated outage drill and blameless postmortem",
            "Practice live Kubernetes and Linux networking troubleshooting rounds",
            `Apply to Cloud Engineer internships showcasing your ${branch} builds`,
          ],
        },
      ];
      break;
    }

    case "software-developer": {
      immediateNextStep = `Choose one primary language (TypeScript, Python, Java, or Go), implement a clean modular CLI or service for ${primaryInterest}, and cover edge cases with unit tests.`;
      milestones = [
        {
          phaseNumber: 1,
          timeframe: pacing.timeframes[0],
          title: "Core Programming, Data Structures & Clean Code",
          focusArea: "Algorithmic & Language Mastery",
          learningTopics: [
            "Arrays, hash maps, trees, graphs, recursion, and Big-O complexity",
            "Object-oriented & functional design, error handling, and clean interfaces",
            "Unit testing, debugging with breakpoints, and Git pull-request workflows",
            isNonCsBranch
              ? `Bridging ${branch} problem-solving into structured software engineering`
              : "Memory models, recursion vs iteration, and clean modular packages",
          ],
          skillsToMaster: [
            "TypeScript / Python / Java / Go Fluency",
            "Data Structures & Algorithms",
            "Unit Testing & Debugging",
            "Git Branching & Code Hygiene",
          ],
          learningResources: [
            {
              name: "CS50 / MIT 6.006 & NeetCode / Exercism",
              resourceType: "Curriculum & Practice",
              note: "Builds crisp algorithmic thinking and idiomatic language fluency.",
            },
          ],
          suggestedProjects: [
            {
              title: `${primaryInterest} Modular Engine & Automated Test Suite`,
              outcome:
                "Demonstrates clean abstractions, 90%+ unit test coverage, and zero unhandled edge cases.",
              category: "Software",
            },
          ],
          actionChecklist: [
            "Solve 30+ core array, tree, graph, and hash-map problems with explanations",
            "Write automated unit tests covering invalid and boundary inputs",
            `Maintain a clean ${year} GitHub portfolio with clear READMEs`,
          ],
        },
        {
          phaseNumber: 2,
          timeframe: pacing.timeframes[1],
          title: "APIs, Databases & Concurrent Systems",
          focusArea: "Backend & Application Core",
          learningTopics: [
            "Designing clean REST/RPC contracts, pagination, and validation",
            "Relational database indexing, transactions, ACID guarantees, and SQL",
            "Concurrency, async I/O, caching, and rate-limiting patterns",
            `Building reliable software services for ${secondaryInterest}`,
          ],
          skillsToMaster: [
            "API Design & Input Validation",
            "Relational Databases & Indexing",
            "Async Concurrency & Caching",
            "Integration Testing",
          ],
          learningResources: [
            {
              name: "PostgreSQL Tutorial & System Design Primer",
              resourceType: "Engineering Reference",
              note: "Covers query plans, locks, caching, and clean service boundaries.",
            },
          ],
          suggestedProjects: [
            {
              title: `High-Reliability ${secondaryInterest} Service & Data Store`,
              outcome:
                "Handles concurrent requests, transactional updates, and structured JSON errors cleanly.",
              category: "Software",
            },
          ],
          actionChecklist: [
            "Inspect SQL EXPLAIN ANALYZE output and optimize a slow query with an index",
            "Implement idempotency and structured error codes on write endpoints",
            "Publish architecture notes and benchmarks in Project Showcase",
          ],
        },
        {
          phaseNumber: 3,
          timeframe: pacing.timeframes[2],
          title: "Distributed Design, CI/CD & Code Reviews",
          focusArea: "Production Engineering",
          learningTopics: [
            "Message queues, background workers, retries, and circuit breakers",
            "Observability (structured logging, metrics, health checks)",
            "Automated CI lint/test pipelines and peer code-review etiquette",
            `Scaling software tools around ${primaryInterest}`,
          ],
          skillsToMaster: [
            "Background Workers & Retry Patterns",
            "Structured Logging & Observability",
            "CI/CD Quality Gates",
            "Constructive Code Reviews",
          ],
          learningResources: [
            {
              name: "Designing Data-Intensive Applications (Intro Chapters)",
              resourceType: "Engineering Book",
              note: "Essential mental models for reliability, replication, and maintainability.",
            },
          ],
          suggestedProjects: [
            {
              title: `Distributed ${career} Task Queue & Monitoring Workbench`,
              outcome:
                "Processes asynchronous jobs reliably with retries, dead-letter handling, and status metrics.",
              category: "Software",
            },
          ],
          actionChecklist: [
            "Submit 2+ clean pull requests to an open-source or student team repo",
            "Set up CI running typecheck, lint, and integration tests on every commit",
            "Benchmark throughput and document failure-recovery behavior",
          ],
        },
        {
          phaseNumber: 4,
          timeframe: pacing.timeframes[3],
          title: "System Design & Software Engineer Interviews",
          focusArea: `${career} Launch`,
          learningTopics: [
            "Object-oriented & system design interviews (URL shortener, rate limiter, feed)",
            "Timed coding interviews with clear verbal walkthroughs",
            "Framing engineering impact concisely on resumes",
            "Targeting Software Developer internships and new-grad roles",
          ],
          skillsToMaster: [
            "System & Object-Oriented Design",
            "Timed Coding & Edge-Case Analysis",
            "Technical Communication",
            "Targeted Role Applications",
          ],
          learningResources: [
            {
              name: "Skillora AI Opportunity Hub",
              resourceType: "Program Directory",
              note: "Target Google Summer of Code, MLH hackathons, and SWE internships.",
            },
          ],
          suggestedProjects: [
            {
              title: `Flagship ${primaryInterest} Full-Lifecycle Software System`,
              outcome:
                "Deployed end-to-end with tests, observability, and a crisp architecture walkthrough.",
              category: "Software",
            },
          ],
          actionChecklist: [
            "Run 4 timed mock coding + system-design interviews with peers",
            `Tailor your ${branch} resume around quantified software deliverables`,
            "Apply consistently to verified SWE internships and fellowships",
          ],
        },
      ];
      break;
    }

    case "ui-ux-designer": {
      immediateNextStep = `Audit a student app you use weekly for usability friction, sketch 3 improved wireframes by hand, and build a clean interactive prototype in Figma for ${primaryInterest}.`;
      milestones = [
        {
          phaseNumber: 1,
          timeframe: pacing.timeframes[0],
          title: "User Research, Flows & Information Architecture",
          focusArea: "UX Discovery Core",
          learningTopics: [
            "User interviews, problem framing, and jobs-to-be-done synthesis",
            "Information architecture, sitemaps, and friction-free task flows",
            "Heuristic evaluation (Nielsen's 10 heuristics) and edge-case states",
            `Understanding user goals across ${branch} and ${primaryInterest}`,
          ],
          skillsToMaster: [
            "User Interviewing & Synthesis",
            "User Flows & Information Architecture",
            "Heuristic Usability Audits",
            "Low-Fidelity Wireframing",
          ],
          learningResources: [
            {
              name: "Nielsen Norman Group (NN/g) Articles & Laws of UX",
              resourceType: "Research Library",
              note: "Evidence-based UX research methods and cognitive usability principles.",
            },
          ],
          suggestedProjects: [
            {
              title: `${primaryInterest} UX Audit & Redesigned Task Flow Case Study`,
              outcome:
                "Documents 5 real usability bottlenecks and validates cleaner wireframes with 5 peer testers.",
              category: "Software",
            },
          ],
          actionChecklist: [
            "Conduct 3 short 15-minute user interviews about a real student pain point",
            "Map happy-path, empty, loading, and error states before high-fidelity styling",
            `Organize your ${year} research notes in a structured case-study doc`,
          ],
        },
        {
          phaseNumber: 2,
          timeframe: pacing.timeframes[1],
          title: "Visual Hierarchy, Typography & Accessible UI",
          focusArea: "Visual Craft Core",
          learningTopics: [
            "Typographic scale, line height, optical alignment, and spatial rhythm (8pt grid)",
            "Color systems (60-30-10 balance) and WCAG AA contrast verification",
            "Responsive desktop, tablet, and mobile breakpoints in Figma Auto Layout",
            `Crafting clean, domain-authentic interfaces for ${secondaryInterest}`,
          ],
          skillsToMaster: [
            "Figma Auto Layout & Constraints",
            "Typographic Hierarchy & Grid Systems",
            "WCAG Contrast & Accessible Color Systems",
            "Responsive Multi-Device UI Design",
          ],
          learningResources: [
            {
              name: "Refactoring UI & Figma Official Design Basics",
              resourceType: "Visual Craft Guide",
              note: "Practical techniques for spacing, contrast, and clean visual hierarchy.",
            },
          ],
          suggestedProjects: [
            {
              title: `Responsive ${secondaryInterest} Web & Mobile UI Redesign`,
              outcome:
                "Showcases crisp 1440px desktop and 375px mobile frames passing contrast and spacing checks.",
              category: "Software",
            },
          ],
          actionChecklist: [
            "Check every text/background pair with a WCAG contrast checker (>= 4.5:1)",
            "Design mobile and desktop variants side-by-side using Auto Layout",
            "Eliminate decorative clutter and ensure clear single-line button labels",
          ],
        },
        {
          phaseNumber: 3,
          timeframe: pacing.timeframes[2],
          title: "Design Systems, Prototyping & Usability Testing",
          focusArea: "Systems & Validation",
          learningTopics: [
            "Design tokens (color, spacing, radius, type) and reusable Figma components/variants",
            "Interactive Figma prototypes with realistic state transitions",
            "Moderated usability testing scripts, task completion timing, and iteration",
            `Building a scalable component library for ${primaryInterest}`,
          ],
          skillsToMaster: [
            "Design Tokens & Component Libraries",
            "Interactive Figma Prototyping",
            "Moderated Usability Testing",
            "Iterative Design Critique",
          ],
          learningResources: [
            {
              name: "Material Design 3 & Inclusive Components",
              resourceType: "Design System Reference",
              note: "Reference patterns for interactive states, focus rings, and accessible components.",
            },
          ],
          suggestedProjects: [
            {
              title: `${primaryInterest} Design System & Tested Interactive Prototype`,
              outcome:
                "Includes tokenized components, interactive prototype links, and before/after usability findings.",
              category: "Software",
            },
          ],
          actionChecklist: [
            "Build a mini design system with buttons, inputs, tables, and focus states",
            "Run 4 moderated usability tests on your clickable prototype and log fixes",
            "Publish your design case study visuals in Project Showcase",
          ],
        },
        {
          phaseNumber: 4,
          timeframe: pacing.timeframes[3],
          title: "Developer Handoff, Portfolio & Design Interviews",
          focusArea: `${career} Launch`,
          learningTopics: [
            "Developer handoff specs, CSS/Tailwind alignment, and responsive edge cases",
            "Structuring 3 compelling UX portfolio case studies (problem -> process -> outcome)",
            "App critiques, whiteboard design challenges, and portfolio walkthroughs",
            "Targeting UI/UX Design & Product Design internships",
          ],
          skillsToMaster: [
            "Developer Handoff & HTML/CSS Literacy",
            "Case Study Storytelling",
            "Whiteboard & App Critique Interviews",
            "Cross-Functional Collaboration",
          ],
          learningResources: [
            {
              name: "Skillora AI Opportunity Hub",
              resourceType: "Program Directory",
              note: "Partner with student engineers at hackathons or apply to product design internships.",
            },
          ],
          suggestedProjects: [
            {
              title: `Shipped Collaboration: ${primaryInterest} Product Case Study`,
              outcome:
                "Documents a real collaboration with developers from research through shipped live UI.",
              category: "Software",
            },
          ],
          actionChecklist: [
            "Pair with a student web/app developer to ship one of your designs into real code",
            "Rehearse a tight 12-minute portfolio walkthrough of your top 2 case studies",
            `Apply to UI/UX Designer internships highlighting your ${branch} perspective`,
          ],
        },
      ];
      break;
    }

    case "robotics-embedded": {
      immediateNextStep = `Select an affordable MCU kit (ESP32 or STM32), verify your C/C++ toolchain, and wire one sensor over I2C to log live data for ${primaryInterest}.`;
      milestones = [
        {
          phaseNumber: 1,
          timeframe: pacing.timeframes[0],
          title: "Embedded C/C++, Schematics & Lab Tooling",
          focusArea: "Electronics & Firmware Core",
          learningTopics: [
            "C/C++ pointers, bit manipulation, volatile registers, and state machines",
            "Digital/analog I/O, PWM motor control, interrupts, and hardware timers",
            "Datasheets, voltage regulation, and I2C/SPI/UART serial protocols",
            `Applying ${branch} circuit and physics principles to ${primaryInterest}`,
          ],
          skillsToMaster: [
            "Embedded C / Modern C++",
            "I2C, SPI & UART Bus Debugging",
            "KiCad Schematics & Breadboard Testing",
            "Multimeter & Logic Analyzer Verification",
          ],
          learningResources: [
            {
              name: "STM32 / ESP-IDF Reference Manuals & KiCad Docs",
              resourceType: "Firmware & CAD Reference",
              note: "Solid foundation in bare-metal peripherals, interrupts, and schematics.",
            },
          ],
          suggestedProjects: [
            {
              title: `${primaryInterest} Multi-Sensor Telemetry Node`,
              outcome:
                "Reads calibrated sensors over I2C/SPI and streams structured JSON diagnostics.",
              category: "Hardware",
            },
          ],
          actionChecklist: [
            "Write non-blocking timer and interrupt-driven sensor firmware in C++",
            "Verify real I2C bus signals with a logic analyzer or serial monitor",
            `Track your ${year} hardware schematics and firmware in Git`,
          ],
        },
        {
          phaseNumber: 2,
          timeframe: pacing.timeframes[1],
          title: "Real-Time Firmware, Control & Sensor Fusion",
          focusArea: "Embedded Control",
          learningTopics: [
            "FreeRTOS tasks, queues, mutexes, and deterministic control loops",
            "PID feedback control, wheel encoders, and actuator limits",
            "IMU / LiDAR calibration and complementary/Kalman filtering",
            `Integrating embedded compute with ${secondaryInterest}`,
          ],
          skillsToMaster: [
            "FreeRTOS Task Scheduling",
            "PID Control & Kinematics",
            "Sensor Fusion & Filtering",
            "Power Budgeting & Motor Protection",
          ],
          learningResources: [
            {
              name: "FreeRTOS Kernel Guide & Brian Douglas Control Lectures",
              resourceType: "Technical Book & Video",
              note: "Clear guidance on multi-task firmware and feedback loop stability.",
            },
          ],
          suggestedProjects: [
            {
              title: `Closed-Loop ${career} Mobility or Actuator Rig`,
              outcome:
                "Demonstrates stable PID control with live step-response telemetry charts.",
              category: "Hybrid (IoT / Embedded)",
            },
          ],
          actionChecklist: [
            "Split sensing, control, and telemetry cleanly across FreeRTOS tasks",
            "Tune a PID loop and record overshoot/settling measurements",
            "Design a custom 2-layer carrier PCB in KiCad",
          ],
        },
        {
          phaseNumber: 3,
          timeframe: pacing.timeframes[2],
          title: "ROS 2, Edge Compute & System Integration",
          focusArea: "Autonomy & Middleware",
          learningTopics: [
            "ROS 2 nodes, topics, services, TF2 transforms, and URDF models",
            "Gazebo simulation and hardware-in-the-loop (HIL) testing",
            `Edge computer vision / inference pipelines for ${secondaryInterest}`,
            "Mechanical packaging, wiring harnesses, and bench verification",
          ],
          skillsToMaster: [
            "ROS 2 & Embedded Linux",
            "Simulation-to-Hardware Validation",
            "Edge Vision & Low-Latency Telemetry",
            "3D CAD Enclosures",
          ],
          learningResources: [
            {
              name: "Official ROS 2 Tutorials & Articulated Robotics",
              resourceType: "Framework Guide",
              note: "Step-by-step robotics middleware, URDF, and navigation training.",
            },
          ],
          suggestedProjects: [
            {
              title: `Autonomous ${primaryInterest} Rover / Edge-Vision Platform`,
              outcome:
                "Bridges ROS 2 planning with real-time microcontroller actuation.",
              category: "Hybrid (IoT / Embedded)",
            },
          ],
          actionChecklist: [
            "Validate motion behavior in Gazebo simulation before powering physical motors",
            "Bridge MCU telemetry into ROS 2 topics and record a test bag",
            "Publish build photos, BOM, and demo metrics in Project Showcase",
          ],
        },
        {
          phaseNumber: 4,
          timeframe: pacing.timeframes[3],
          title: "Hardware Verification & Robotics Interviews",
          focusArea: `${career} Launch`,
          learningTopics: [
            "Failure-mode testing, watchdog timers, and safety interlocks",
            "Embedded C/C++ interviews (memory layout, volatile, RTOS concurrency)",
            "Walkthroughs of hardware-software trade-offs and BOM cost control",
            "Robotics lab sprints and hardware internship applications",
          ],
          skillsToMaster: [
            "Hardware-Software Co-Verification",
            "Embedded C++ & RTOS Interview Fluency",
            "BOM & Schematic Documentation",
            "Cross-Disciplinary Teamwork",
          ],
          learningResources: [
            {
              name: "Skillora AI Opportunity Hub",
              resourceType: "Program Directory",
              note: "Target robotics challenges, makerspace grants, and hardware internships.",
            },
          ],
          suggestedProjects: [
            {
              title: `Field-Tested ${career} Capstone System`,
              outcome:
                "Complete with schematic, BOM, firmware repo, and 90-second reliability demo.",
              category: "Hybrid (IoT / Embedded)",
            },
          ],
          actionChecklist: [
            "Record a crisp hardware benchmark demo video showing reliability",
            "Practice embedded C++ and RTOS debugging interview scenarios",
            `Apply to robotics and embedded roles aligned with ${branch}`,
          ],
        },
      ];
      break;
    }
  }

  return {
    matchedTemplate: true,
    roadmap: {
      careerTitle: `${career} — ${branch} (${year})`,
      overview: `Local demonstration roadmap tailored for a ${year} ${branch} student pursuing ${career} with interests in ${interests}. Focused on ${pacing.stageSummary}: ${pacing.urgencyFocus}. Live Gemini AI generation is currently unavailable, so this career-specific local plan demonstrates all four progression phases.`,
      estimatedTimeline: pacing.timeline,
      immediateNextStep,
      milestones,
    },
  };
}

export function formatINR(amount: number): string {
  const safe = Number.isFinite(amount) && amount >= 0 ? Math.round(amount) : 0;
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(safe);
}

export function parseInrAmount(rawBudget: string): number | null {
  const cleaned = rawBudget.replace(/[^\d.]/g, "");
  if (!cleaned) return null;
  const num = Number(cleaned);
  return Number.isFinite(num) && num > 0 ? Math.round(num) : null;
}

export function buildLocalDemoProjects(input: {
  subject: string;
  budget?: string;
  difficulty: string;
  projectType: string;
  branch?: string;
  academicYear?: string;
  interests?: string;
}): GeneratedProjectBlueprint[] {
  const subject = input.subject.trim() || "Student Engineering";
  const branch = input.branch?.trim() || "CSE";
  const academicYear = input.academicYear?.trim() || "Second";
  const interests = input.interests?.trim() || subject;
  const difficulty = input.difficulty.trim() || "Intermediate";
  const isHardware = input.projectType.toLowerCase().includes("hardware");
  const isHybrid = input.projectType.toLowerCase().includes("hybrid");
  const isHardwareOrHybrid = isHardware || isHybrid;
  const rawBudget = (input.budget || "").trim();

  const branchLower = branch.toLowerCase();
  const isEceOrElectrical =
    branchLower.includes("e&tc") ||
    branchLower.includes("ece") ||
    branchLower.includes("electrical");
  const isMechOrCivil =
    branchLower.includes("mech") || branchLower.includes("civil");
  const isAiBranch = branchLower.includes("ai");

  const yearDurationMap: Record<string, string> = {
    First: "2–3 Weeks",
    Second: "3–4 Weeks",
    Third: "4–6 Weeks",
    Fourth: "6–8 Weeks",
  };
  const baseTime = yearDurationMap[academicYear] || "3–5 Weeks";

  const yearGoalNote =
    academicYear === "First"
      ? "structured for a First Year student learning core prototyping fundamentals"
      : academicYear === "Second"
      ? "scoped for a Second Year student connecting core coursework with hands-on systems"
      : academicYear === "Third"
      ? "engineered for a Third Year student building internship-ready portfolio depth"
      : "architected at Fourth Year capstone depth with rigorous validation and documentation";

  if (isHardwareOrHybrid) {
    const budgetCeiling = parseInrAmount(rawBudget) ?? 2000;
    const ceilingFormatted = formatINR(budgetCeiling);

    // Allocate 3 realistic tier totals strictly within the student's INR budget ceiling
    const allocateItems = (
      specs: Array<{ name: string; purpose: string; weight: number }>,
      targetRatio: number
    ) => {
      const targetTotal = Math.max(400, Math.round(budgetCeiling * targetRatio));
      const weightSum = specs.reduce((acc, s) => acc + s.weight, 0);
      const items = specs.map((s) => {
        const rawCost = Math.max(50, Math.round((targetTotal * s.weight) / weightSum / 10) * 10);
        return {
          name: s.name,
          purpose: s.purpose,
          numericCost: rawCost,
          estimatedCost: `${formatINR(rawCost)} (Approx. estimate)`,
        };
      });
      const total = items.reduce((acc, item) => acc + item.numericCost, 0);
      return {
        items: items.map(({ name, purpose, estimatedCost }) => ({
          name,
          purpose,
          estimatedCost,
        })),
        totalFormatted: formatINR(total),
      };
    };

    const primaryDomainFocus = isEceOrElectrical
      ? "signal acquisition, relay switching, and microcontroller telemetry"
      : isMechOrCivil
      ? "physical sensing, actuator calibration, and structural/field housing"
      : isAiBranch
      ? "sensor feature logging and lightweight threshold/edge inference"
      : "embedded data acquisition and structured JSON telemetry";

    const option1 = allocateItems(
      [
        {
          name: "ESP32 Wi-Fi + BLE Development Board",
          purpose: `Core microcontroller for ${subject} acquisition and local wireless telemetry`,
          weight: 30,
        },
        {
          name: isMechOrCivil
            ? "Digital Load / Environmental Sensor Module"
            : "Primary Digital Sensor & Signal Conditioning Module",
          purpose: `Captures real-time physical measurements aligned with ${interests}`,
          weight: 28,
        },
        {
          name: '0.96" I2C OLED Display & Breadboard Kit',
          purpose: "On-device live readout, jumper wiring, and bench verification",
          weight: 22,
        },
        {
          name: "Regulated 5V Power Supply, Resistors & Enclosure",
          purpose: "Safe power rail regulation and student-safe benchtop housing",
          weight: 20,
        },
      ],
      0.85
    );

    const option2 = allocateItems(
      [
        {
          name: "Arduino Nano / Raspberry Pi Pico",
          purpose: "Low-cost deterministic controller for fast GPIO/ADC prototyping",
          weight: 32,
        },
        {
          name: "Analog/Digital Sensor Breakout + Threshold Potentiometer",
          purpose: `Measures primary ${subject} inputs with hardware calibration trim`,
          weight: 28,
        },
        {
          name: "16x2 LCD / Status LED & Buzzer Alert Pack",
          purpose: "Clear local feedback without requiring external Wi-Fi or phone app",
          weight: 22,
        },
        {
          name: "Perfboard, Male-Female Jumpers & Battery Holder",
          purpose: "Compact portable assembly ready for lab evaluation",
          weight: 18,
        },
      ],
      0.65
    );

    const option3 = allocateItems(
      [
        {
          name: "ESP32-S3 / Dual-Core Wi-Fi MCU",
          purpose: `Handles ${primaryDomainFocus} and real-time alert dispatch`,
          weight: 34,
        },
        {
          name: "Multi-Sensor Array (Env + Motion / Current Module)",
          purpose: `Correlates two physical signals for ${interests}`,
          weight: 30,
        },
        {
          name: "Relay / MOSFET Driver + Flyback Protection",
          purpose: "Automated actuation or fault cutoff triggered by sensor thresholds",
          weight: 20,
        },
        {
          name: "Screw Terminals, Heat-Shrink & Acrylic Mount",
          purpose: "Clean repeatable wiring for live showcase demonstration",
          weight: 16,
        },
      ],
      0.92
    );

    return [
      {
        title: `${subject} Smart Telemetry Node`,
        category: isHybrid ? "Hybrid" : "Hardware",
        difficulty,
        estimatedBudget: `Approx. ${option1.totalFormatted} within ${ceilingFormatted} budget (Not verified market prices)`,
        timeEstimate: baseTime,
        studentAlignment: `Tailored for a ${academicYear} Year ${branch} student exploring ${interests}, balancing ${primaryDomainFocus} within ${ceilingFormatted}.`,
        problemStatement: `A compact ${subject} prototype ${yearGoalNote}. It samples physical readings via an ESP32, filters noisy signals, displays live metrics on an OLED screen, and logs data within an approximate ${ceilingFormatted} INR budget.`,
        componentsOrStack: option1.items,
        skillsGained: [
          "Embedded C++ / Arduino Framework",
          "I2C & ADC Sensor Interfacing",
          `${branch}-aligned Signal Calibration`,
          "INR BOM & Power Budgeting",
        ],
        developmentSteps: [
          {
            stepNumber: 1,
            title: "Component Check & Breadboard Wiring",
            details:
              "Verify pinouts, power the ESP32 via USB, and confirm I2C OLED + sensor addresses over Serial Monitor.",
          },
          {
            stepNumber: 2,
            title: "Filtering, Calibration & Threshold Logic",
            details: `Implement moving-average smoothing and non-blocking timers tailored to ${interests}.`,
          },
          {
            stepNumber: 3,
            title: "Bench Testing & Compact Housing",
            details:
              "Mount the circuit securely, test edge cases, and record repeatable readings for evaluation.",
          },
        ],
        testingAndDemoTip:
          "Compare 10 consecutive sensor readings against a standard reference meter and log variance in a quick CSV sheet.",
      },
      {
        title: `Portable ${subject} Alert & Calibration Kit`,
        category: isHybrid ? "Hybrid" : "Hardware",
        difficulty,
        estimatedBudget: `Approx. ${option2.totalFormatted} within ${ceilingFormatted} budget (Not verified market prices)`,
        timeEstimate: baseTime,
        studentAlignment: `Designed as a cost-conscious ${academicYear} Year ${branch} hardware build focusing on ${interests} with offline reliability.`,
        problemStatement: `An offline-first ${subject} diagnostic device ${yearGoalNote}. Built around an affordable microcontroller and physical threshold alerts so it works reliably in classrooms or field demos without internet dependency.`,
        componentsOrStack: option2.items,
        skillsGained: [
          "Deterministic Microcontroller Loops",
          "Hardware Debouncing & Alert Logic",
          "Low-Cost Soldering & Perfboard Layout",
        ],
        developmentSteps: [
          {
            stepNumber: 1,
            title: "Single-Sensor Readout & LCD Setup",
            details:
              "Display raw sensor voltage or digital counts cleanly on the 16x2 character display.",
          },
          {
            stepNumber: 2,
            title: "Potentiometer Threshold & Buzzer Rules",
            details:
              "Add hysteresis to prevent false rapid beeps near boundary values.",
          },
          {
            stepNumber: 3,
            title: "Battery Endurance & Enclosure Test",
            details:
              "Measure current draw and verify stable portable operation during a 15-minute live demo.",
          },
        ],
        testingAndDemoTip:
          "Demonstrate intentional trigger and reset recovery in front of reviewers using a repeatable physical test input.",
      },
      {
        title: `${subject} Dual-Sensor Automation Controller`,
        category: isHybrid ? "Hybrid" : "Hardware",
        difficulty,
        estimatedBudget: `Approx. ${option3.totalFormatted} within ${ceilingFormatted} budget (Not verified market prices)`,
        timeEstimate: baseTime,
        studentAlignment: `Connects ${branch} fundamentals with closed-loop control for a ${academicYear} Year student interested in ${interests}.`,
        problemStatement: `A closed-loop ${subject} controller ${yearGoalNote}. Combines dual physical sensors with safe MOSFET/relay switching and lightweight local web telemetry while staying inside ${ceilingFormatted}.`,
        componentsOrStack: option3.items,
        skillsGained: [
          "Closed-Loop Threshold Control",
          "Safe Relay / MOSFET Isolation",
          "Multi-Sensor Data Fusion",
        ],
        developmentSteps: [
          {
            stepNumber: 1,
            title: "Isolated Driver Bench Test",
            details:
              "Test the MOSFET/relay switching stage with a low-voltage LED load before connecting any actuator.",
          },
          {
            stepNumber: 2,
            title: "Dual-Sensor Fusion & Watchdog Safety",
            details:
              "Require valid readings from both sensors and add a timeout fail-safe if a sensor disconnects.",
          },
          {
            stepNumber: 3,
            title: "Live Telemetry & Fail-Safe Demo",
            details:
              "Stream status JSON over local Wi-Fi and verify safe shutdown when unplugging a test lead.",
          },
        ],
        testingAndDemoTip:
          "Show both normal automated switching and your hardware fail-safe behavior when a sensor wire is disconnected.",
      },
    ];
  }

  // Software projects: budget is optional or not applicable
  const parsedSoftBudget = parseInrAmount(rawBudget);
  const softBudgetLabel =
    parsedSoftBudget && !/not applicable|n\/a|none/i.test(rawBudget)
      ? `Optional Budget: Approx. ${formatINR(parsedSoftBudget)} (Not verified market prices)`
      : "Not Applicable (₹0 Free / Open-Source — Approx. estimate)";
  const stackCostLabel = "₹0 (Free / Open-Source — Approx. estimate)";

  return [
    {
      title: `${subject} Interactive Workbench`,
      category: "Software",
      difficulty,
      estimatedBudget: softBudgetLabel,
      timeEstimate: baseTime,
      studentAlignment: `Built for a ${academicYear} Year ${branch} student exploring ${interests} using zero-cost open-source web tools.`,
      problemStatement: `A focused ${subject} web application ${yearGoalNote}. Helps users organize workflows, validate inputs, and visualize domain metrics using free local/browser or SQLite storage with no hardware cost required.`,
      componentsOrStack: [
        {
          name: "React + TypeScript + Vite",
          purpose: "Type-safe, responsive frontend UI for interactive exploration",
          estimatedCost: stackCostLabel,
        },
        {
          name: "Node.js + Express REST API",
          purpose: `Structured validation and ${interests} logic endpoints`,
          estimatedCost: stackCostLabel,
        },
        {
          name: "SQLite / Browser LocalStorage",
          purpose: "Zero-cost persistent data storage for MVP evaluation",
          estimatedCost: stackCostLabel,
        },
      ],
      skillsGained: [
        "Full-Stack TypeScript",
        "REST API Validation & State Management",
        `${branch}-aligned System Modeling`,
      ],
      developmentSteps: [
        {
          stepNumber: 1,
          title: "Domain Schema & Validation Rules",
          details: `Model clean TypeScript interfaces for core ${subject} workflows and ${interests}.`,
        },
        {
          stepNumber: 2,
          title: "Interactive Dashboard & Edge-Case Handling",
          details:
            "Build responsive views with clear loading, empty, and validation feedback.",
        },
        {
          stepNumber: 3,
          title: "Automated Unit Tests & Showcase Walkthrough",
          details:
            "Write tests for invalid inputs and deploy on a free student tier for live demo.",
        },
      ],
      testingAndDemoTip:
        "Prepare 3 realistic student test scenarios showing happy-path workflows and graceful input error messages.",
    },
    {
      title: `${subject} Analytics & Experimentation Suite`,
      category: "Software",
      difficulty,
      estimatedBudget: softBudgetLabel,
      timeEstimate: baseTime,
      studentAlignment: `Matches ${branch} analytical coursework for a ${academicYear} Year student focused on ${interests}.`,
      problemStatement: `A data-driven ${subject} analysis and simulation tool ${yearGoalNote}. Enables importing CSV/JSON datasets, computing domain KPIs, and exporting reproducible summary reports at zero cost.`,
      componentsOrStack: [
        {
          name: "Python + FastAPI / Flask (or TypeScript)",
          purpose: `Domain computation engine tailored to ${interests}`,
          estimatedCost: stackCostLabel,
        },
        {
          name: "Pandas / Recharts Visualization",
          purpose: "Interactive trend inspection and exportable summary tables",
          estimatedCost: stackCostLabel,
        },
        {
          name: "GitHub Pages / Render Free Tier",
          purpose: "Zero-cost reproducible hosting for faculty and peer review",
          estimatedCost: stackCostLabel,
        },
      ],
      skillsGained: [
        "Data Cleaning & Schema Validation",
        "Interactive Charting & Reporting",
        "Reproducible CLI/API Pipelines",
      ],
      developmentSteps: [
        {
          stepNumber: 1,
          title: "Sample Dataset & Parser Pipeline",
          details:
            "Build a strict CSV/JSON parser that flags missing columns or malformed records.",
        },
        {
          stepNumber: 2,
          title: "Metric Engine & Comparison Views",
          details: `Compute domain benchmarks tied to ${subject} and render side-by-side charts.`,
        },
        {
          stepNumber: 3,
          title: "Exportable Report & Documentation",
          details:
            "Add one-click JSON/CSV report export and clear README setup instructions.",
        },
      ],
      testingAndDemoTip:
        "Include a sample dataset button so evaluators can test all visualizations in one click without preparing files.",
    },
    {
      title: `${subject} Collaborative Planner & CLI Tool`,
      category: "Software",
      difficulty,
      estimatedBudget: softBudgetLabel,
      timeEstimate: baseTime,
      studentAlignment: `Strengthens software engineering and automation habits for a ${academicYear} Year ${branch} student interested in ${interests}.`,
      problemStatement: `A lightweight productivity and verification tool for ${subject} ${yearGoalNote}. Combines structured task tracking with rule-based checks so student teams catch errors early without paid SaaS tools.`,
      componentsOrStack: [
        {
          name: "TypeScript + Node.js CLI / Web UI",
          purpose: "Fast cross-platform execution and clean modular architecture",
          estimatedCost: stackCostLabel,
        },
        {
          name: "Vitest / Node Test Runner",
          purpose: "Built-in automated verification for core business rules",
          estimatedCost: stackCostLabel,
        },
        {
          name: "JSON File / IndexedDB Persistence",
          purpose: "Offline-capable local storage with zero external fees",
          estimatedCost: stackCostLabel,
        },
      ],
      skillsGained: [
        "Modular Software Architecture",
        "Automated Test Suites",
        "Developer UX & CLI Design",
      ],
      developmentSteps: [
        {
          stepNumber: 1,
          title: "Core Rule Engine Design",
          details: `Define clear validation and scoring rules tailored to ${subject}.`,
        },
        {
          stepNumber: 2,
          title: "Offline State & Import/Export",
          details:
            "Persist user configurations locally and allow sharing via portable JSON snapshots.",
        },
        {
          stepNumber: 3,
          title: "Test Coverage & Demo Recording",
          details:
            "Achieve clean pass output across edge-case tests and publish to Project Showcase.",
        },
      ],
      testingAndDemoTip:
        "Run your automated test suite live during your project walkthrough to prove reliability on edge cases.",
    },
  ];
}

type CourseDurationBucket = "short" | "medium" | "long";

interface SampleCourseEntry extends CourseResult {
  keywords: string[];
  durationBuckets: CourseDurationBucket[];
  isFree: boolean;
  hasCertificate: boolean;
  primaryLanguage?: string;
}

const SAMPLE_COURSE_CATALOG: SampleCourseEntry[] = [
  // === JAVA PROGRAMMING ===
  {
    title: "Java Programming (MOOC.fi — Parts I & II)",
    provider: "University of Helsinki",
    topics: ["Java Syntax", "OOP", "Collections & Streams", "Exceptions", "JUnit Testing"],
    duration: "14 weeks · Self-paced (Part I ~6–7 weeks)",
    durationBuckets: ["medium", "long"],
    costStatus: "Free",
    certificateStatus: "Free Certificate (University of Helsinki)",
    level: "Beginner – Intermediate",
    description:
      "Comprehensive university Java course covering core syntax, object-oriented programming (OOP), inheritance, interfaces, streams, exceptions, and unit testing.",
    url: "https://java-programming.mooc.fi/",
    keywords: [
      "java",
      "oop",
      "object-oriented",
      "streams",
      "collections",
      "junit",
      "mooc",
      "jvm",
    ],
    isFree: true,
    hasCertificate: true,
    primaryLanguage: "java",
    isSample: true,
  },
  {
    title: "Java Programming: Solving Problems with Software",
    provider: "Duke University (via Coursera)",
    topics: ["Java Basics", "Conditionals & Loops", "Strings", "CSV Parsing", "Modular Design"],
    duration: "4 weeks · ~17 hours",
    durationBuckets: ["short", "medium"],
    costStatus: "Free to Audit (Paid Certificate)",
    certificateStatus: "Paid Certificate Available",
    level: "Beginner",
    description:
      "Learn core Java syntax, conditionals, loops, strings, CSV parsing, and modular problem solving using real datasets.",
    url: "https://www.coursera.org/learn/java-programming",
    keywords: ["java", "coursera", "duke", "oop", "csv", "debugging"],
    isFree: true,
    hasCertificate: true,
    primaryLanguage: "java",
    isSample: true,
  },
  {
    title: "Java Programming and Software Engineering Fundamentals",
    provider: "Duke University (via Coursera)",
    topics: ["Java OOP", "Arrays & ArrayLists", "Structured Data", "Interfaces", "Algorithms"],
    duration: "3–5 months · 5-Course Series",
    durationBuckets: ["long"],
    costStatus: "Free to Audit (Paid Certificate)",
    certificateStatus: "Paid Certificate Available",
    level: "Beginner",
    description:
      "Multi-course specialization covering Java arrays, lists, structured data, object-oriented design, and algorithmic recommendation engines.",
    url: "https://www.coursera.org/specializations/java-programming",
    keywords: [
      "java",
      "oop",
      "arrays",
      "collections",
      "data structures",
      "algorithms",
    ],
    isFree: true,
    hasCertificate: true,
    primaryLanguage: "java",
    isSample: true,
  },
  {
    title: "Learn Java",
    provider: "Codecademy",
    topics: ["Variables & Types", "Classes & Methods", "ArrayLists", "Inheritance", "Polymorphism"],
    duration: "~16–25 hours · Self-paced",
    durationBuckets: ["short", "medium"],
    costStatus: "Free Core Lessons (Paid Plus/Pro Tier)",
    certificateStatus: "Paid Plan Certificate Available",
    level: "Beginner",
    description:
      "Interactive browser lessons practicing Java variables, classes, methods, conditionals, ArrayLists, inheritance, and polymorphism.",
    url: "https://www.codecademy.com/learn/learn-java",
    keywords: ["java", "oop", "classes", "inheritance", "polymorphism", "codecademy"],
    isFree: true,
    hasCertificate: true,
    primaryLanguage: "java",
    isSample: true,
  },
  {
    title: "Dev.java — Official Java Language Tutorials",
    provider: "Oracle",
    topics: ["JDK Setup", "OOP", "Lambdas", "Streams API", "Generics & Collections"],
    duration: "Self-paced · Modular Guides",
    durationBuckets: ["short", "medium"],
    costStatus: "Free",
    certificateStatus: "No Certificate Included",
    level: "Beginner – Intermediate",
    description:
      "Official Oracle Java learning portal covering language basics, OOP, lambdas, Streams API, collections, generics, and modern JDK features.",
    url: "https://dev.java/learn/",
    keywords: [
      "java",
      "jdk",
      "jvm",
      "lambdas",
      "streams",
      "generics",
      "collections",
      "oop",
    ],
    isFree: true,
    hasCertificate: false,
    primaryLanguage: "java",
    isSample: true,
  },
  {
    title: "Introduction to Programming in Java",
    provider: "Princeton University",
    topics: ["Java Data Types", "Functions & Recursion", "OOP Abstraction", "Data Structures"],
    duration: "12–14 weeks · Course Materials",
    durationBuckets: ["medium", "long"],
    costStatus: "Free Open Courseware",
    certificateStatus: "No Certificate Included",
    level: "Beginner – Intermediate",
    description:
      "Open university textbook and programming assignments teaching Java recursion, data types, object-oriented abstraction, and algorithms.",
    url: "https://introcs.cs.princeton.edu/java/home/",
    keywords: ["java", "algorithms", "recursion", "oop", "data types", "princeton"],
    isFree: true,
    hasCertificate: false,
    primaryLanguage: "java",
    isSample: true,
  },
  {
    title: "Java Tutorial for Complete Beginners",
    provider: "John Purcell (via Udemy)",
    topics: ["Java Setup", "Classes & Interfaces", "Exceptions", "Collections Framework", "Multithreading"],
    duration: "~16 hours · Self-paced",
    durationBuckets: ["short"],
    costStatus: "Free",
    certificateStatus: "No Certificate Included (Free Udemy Course)",
    level: "Beginner",
    description:
      "Step-by-step video course introducing Java setup, loops, classes, interfaces, exception handling, multithreading, and Java Collections Framework.",
    url: "https://www.udemy.com/course/java-tutorial/",
    keywords: ["java", "collections", "interfaces", "exceptions", "multithreading", "oop", "udemy"],
    isFree: true,
    hasCertificate: false,
    primaryLanguage: "java",
    isSample: true,
  },

  // === WEB DEVELOPMENT, HTML, CSS & JAVASCRIPT ===
  {
    title: "Responsive Web Design Certification (HTML & CSS)",
    provider: "freeCodeCamp",
    topics: ["HTML5", "CSS3", "Flexbox", "CSS Grid", "Responsive Design"],
    duration: "~300 hours · Self-paced (Modular Projects)",
    durationBuckets: ["medium", "long"],
    costStatus: "Free",
    certificateStatus: "Free Verified Certificate",
    level: "Beginner",
    description:
      "Hands-on curriculum teaching semantic HTML and modern CSS through 20 interactive coding projects including Flexbox, CSS Grid, and responsive layouts.",
    url: "https://www.freecodecamp.org/learn/2022/responsive-web-design/",
    keywords: [
      "web",
      "html",
      "html5",
      "css",
      "css3",
      "flexbox",
      "grid",
      "responsive",
      "frontend",
    ],
    isFree: true,
    hasCertificate: true,
    isSample: true,
  },
  {
    title: "Foundations Course (HTML, CSS & JavaScript)",
    provider: "The Odin Project",
    topics: ["HTML", "CSS", "Flexbox", "JavaScript", "Git & Web Development"],
    duration: "4–8 weeks · Self-paced",
    durationBuckets: ["medium", "long"],
    costStatus: "Free",
    certificateStatus: "No Certificate Included",
    level: "Beginner",
    description:
      "Project-driven open curriculum covering HTML structure, CSS box model and Flexbox, DOM manipulation, and core JavaScript.",
    url: "https://www.theodinproject.com/paths/foundations/courses/foundations",
    keywords: ["web", "html", "css", "javascript", "flexbox", "dom", "frontend"],
    isFree: true,
    hasCertificate: false,
    isSample: true,
  },
  {
    title: "Learn web development (HTML, CSS & JavaScript)",
    provider: "MDN Web Docs (Mozilla)",
    topics: ["HTML", "CSS", "JavaScript", "Responsive Layout", "Web Accessibility"],
    duration: "4–8 weeks · Self-paced",
    durationBuckets: ["short", "medium"],
    costStatus: "Free",
    certificateStatus: "No Certificate Included",
    level: "Beginner",
    description:
      "Structured web development modules from Mozilla covering HTML semantics, CSS styling and layout, and interactive JavaScript.",
    url: "https://developer.mozilla.org/en-US/docs/Learn_web_development",
    keywords: ["web", "html", "css", "javascript", "accessibility", "frontend", "mdn"],
    isFree: true,
    hasCertificate: false,
    isSample: true,
  },
  {
    title: "Learn HTML",
    provider: "web.dev (Google Chrome Developers)",
    topics: ["Semantic HTML", "Forms", "Tables", "Media & Links", "Accessibility"],
    duration: "~6–10 hours · Self-paced",
    durationBuckets: ["short"],
    costStatus: "Free",
    certificateStatus: "No Certificate Included",
    level: "Beginner",
    description:
      "Concise official guide to modern HTML covering document structure, semantic elements, attributes, accessible forms, and media.",
    url: "https://web.dev/learn/html",
    keywords: ["web", "html", "html5", "semantic", "forms", "frontend"],
    isFree: true,
    hasCertificate: false,
    isSample: true,
  },
  {
    title: "Learn CSS",
    provider: "web.dev (Google Chrome Developers)",
    topics: ["Box Model", "Selectors", "Flexbox", "CSS Grid", "Responsive Design"],
    duration: "~8–12 hours · Self-paced",
    durationBuckets: ["short"],
    costStatus: "Free",
    certificateStatus: "No Certificate Included",
    level: "Beginner – Intermediate",
    description:
      "Evergreen CSS course covering the cascade, box model, Flexbox, CSS Grid, typography, spacing, and responsive layouts.",
    url: "https://web.dev/learn/css",
    keywords: ["web", "css", "css3", "flexbox", "grid", "responsive", "frontend"],
    isFree: true,
    hasCertificate: false,
    isSample: true,
  },
  {
    title: "Learn HTML",
    provider: "Codecademy",
    topics: ["HTML Elements", "Document Structure", "Tables", "Forms", "Semantic HTML"],
    duration: "~7–9 hours · Self-paced",
    durationBuckets: ["short"],
    costStatus: "Free Core Lessons (Paid Plus/Pro Tier)",
    certificateStatus: "Paid Plan Certificate Available",
    level: "Beginner",
    description:
      "Interactive coding lessons introducing HTML tags, links, images, tables, forms, and semantic markup for web pages.",
    url: "https://www.codecademy.com/learn/learn-html",
    keywords: ["web", "html", "html5", "forms", "semantic", "frontend"],
    isFree: true,
    hasCertificate: true,
    isSample: true,
  },
  {
    title: "Learn CSS",
    provider: "Codecademy",
    topics: ["CSS Selectors", "Visual Rules", "Box Model", "Display & Positioning", "Typography"],
    duration: "~10 hours · Self-paced",
    durationBuckets: ["short"],
    costStatus: "Free Core Lessons (Paid Plus/Pro Tier)",
    certificateStatus: "Paid Plan Certificate Available",
    level: "Beginner",
    description:
      "Interactive exercises covering CSS selectors, styling rules, the box model, positioning, colors, and web typography.",
    url: "https://www.codecademy.com/learn/learn-css",
    keywords: ["web", "css", "css3", "selectors", "box model", "frontend"],
    isFree: true,
    hasCertificate: true,
    isSample: true,
  },
  {
    title: "Learn JavaScript",
    provider: "Codecademy",
    topics: ["JavaScript Syntax", "Functions", "Arrays & Loops", "Objects", "Async JS"],
    duration: "~15–20 hours · Self-paced",
    durationBuckets: ["short"],
    costStatus: "Free Core Lessons (Paid Plus/Pro Tier)",
    certificateStatus: "Paid Plan Certificate Available",
    level: "Beginner",
    description:
      "Interactive JavaScript course covering variables, conditionals, functions, arrays, objects, iterators, and promises.",
    url: "https://www.codecademy.com/learn/introduction-to-javascript",
    keywords: ["web", "javascript", "es6", "async", "frontend"],
    isFree: true,
    hasCertificate: true,
    primaryLanguage: "javascript",
    isSample: true,
  },
  {
    title: "The Modern JavaScript Tutorial",
    provider: "javascript.info",
    topics: ["JavaScript Core", "DOM Manipulation", "Events", "Promises & Async/Await"],
    duration: "4–8 weeks · Self-paced",
    durationBuckets: ["short", "medium"],
    costStatus: "Free",
    certificateStatus: "No Certificate Included",
    level: "Beginner – Intermediate",
    description:
      "Detailed modern JavaScript curriculum spanning language fundamentals, objects, prototypes, async/await, and browser DOM APIs.",
    url: "https://javascript.info/",
    keywords: ["web", "javascript", "dom", "async", "promises", "frontend"],
    isFree: true,
    hasCertificate: false,
    primaryLanguage: "javascript",
    isSample: true,
  },
  {
    title: "CS50's Web Programming with Python and JavaScript",
    provider: "Harvard / CS50",
    topics: ["HTML & CSS", "JavaScript", "Python & Django", "SQL", "APIs & Testing"],
    duration: "12 weeks · Self-paced",
    durationBuckets: ["medium", "long"],
    costStatus: "Free (Optional Paid Certificate)",
    certificateStatus: "Free CS50 Certificate / Paid Verified Upgrade",
    level: "Intermediate",
    description:
      "Full-stack web course covering HTML, CSS, Git, Python, Django, SQL, JavaScript interfaces, and automated web testing.",
    url: "https://cs50.harvard.edu/web/",
    keywords: ["web", "html", "css", "javascript", "python", "django", "full-stack", "sql"],
    isFree: true,
    hasCertificate: true,
    isSample: true,
  },
  {
    title: "Full Stack Open — Modern Web Development",
    provider: "University of Helsinki",
    topics: ["React", "TypeScript", "Node.js & Express", "GraphQL", "Containers & Testing"],
    duration: "12–16 weeks · Self-paced",
    durationBuckets: ["medium", "long"],
    costStatus: "Free",
    certificateStatus: "Free University Certificate",
    level: "Intermediate",
    description:
      "Deep dive into modern React, TypeScript, Node.js, Express, REST/GraphQL APIs, automated testing, and containers.",
    url: "https://fullstackopen.com/en/",
    keywords: [
      "full-stack",
      "typescript",
      "react",
      "node",
      "web",
      "javascript",
      "graphql",
      "docker",
      "testing",
    ],
    isFree: true,
    hasCertificate: true,
    isSample: true,
  },
  {
    title: "freeCodeCamp Developer Curriculum",
    provider: "freeCodeCamp",
    topics: ["HTML & CSS", "JavaScript & TypeScript", "React", "Node.js", "Algorithms"],
    duration: "300 hours per certification · Self-paced",
    durationBuckets: ["long"],
    costStatus: "Free",
    certificateStatus: "Free Verified Certificate",
    level: "Beginner – Intermediate",
    description:
      "Complete project-based developer path covering HTML/CSS, JavaScript, TypeScript, React, Node.js, relational databases, and algorithms.",
    url: "https://www.freecodecamp.org/learn",
    keywords: [
      "web",
      "html",
      "css",
      "javascript",
      "typescript",
      "react",
      "node",
      "full-stack",
      "frontend",
      "backend",
      "algorithms",
      "dsa",
      "sql",
    ],
    isFree: true,
    hasCertificate: true,
    isSample: true,
  },

  // === PYTHON & CS FOUNDATIONS ===
  {
    title: "Python Programming MOOC 2025",
    provider: "University of Helsinki",
    topics: ["Python Syntax", "Loops & Lists", "File Handling", "OOP", "Pygame"],
    duration: "14 weeks · Self-paced",
    durationBuckets: ["medium", "long"],
    costStatus: "Free",
    certificateStatus: "Free Certificate (University of Helsinki)",
    level: "Beginner – Intermediate",
    description:
      "Open university Python programming course covering variables, functions, lists, dictionaries, file handling, object-oriented design, and exercises.",
    url: "https://programming-25.mooc.fi/",
    keywords: ["python", "oop", "lists", "dictionaries", "pygame", "mooc"],
    isFree: true,
    hasCertificate: true,
    primaryLanguage: "python",
    isSample: true,
  },
  {
    title: "CS50's Introduction to Programming with Python",
    provider: "Harvard / CS50",
    topics: ["Python Functions", "Exceptions", "Unit Tests (pytest)", "File I/O", "OOP"],
    duration: "9 weeks · Self-paced",
    durationBuckets: ["medium"],
    costStatus: "Free (Optional Paid Certificate)",
    certificateStatus: "Free CS50 Certificate / Paid Verified Upgrade",
    level: "Beginner",
    description:
      "Practical Python course covering functions, exceptions, unit tests, file I/O, regular expressions, and object-oriented design.",
    url: "https://cs50.harvard.edu/python/",
    keywords: ["python", "scripting", "pytest", "oop", "cs50p"],
    isFree: true,
    hasCertificate: true,
    primaryLanguage: "python",
    isSample: true,
  },
  {
    title: "Python for Everybody (PY4E)",
    provider: "University of Michigan / Dr. Charles Severance",
    topics: ["Python Basics", "Data Structures", "Web Scraping", "JSON & APIs", "SQLite"],
    duration: "8–10 weeks · Self-paced",
    durationBuckets: ["medium"],
    costStatus: "Free Open Courseware",
    certificateStatus: "No Certificate on py4e.com (Paid via Coursera)",
    level: "Beginner",
    description:
      "Open Python curriculum walking through variables, strings, files, lists, dictionaries, network data, APIs, and SQLite databases.",
    url: "https://www.py4e.com/",
    keywords: ["python", "data structures", "apis", "sqlite", "scraping", "py4e"],
    isFree: true,
    hasCertificate: false,
    primaryLanguage: "python",
    isSample: true,
  },
  {
    title: "Python for Everybody Specialization",
    provider: "University of Michigan (via Coursera)",
    topics: ["Python Basics", "Data Structures", "Web Data Access", "Databases with Python"],
    duration: "2–4 months · 5-Course Series",
    durationBuckets: ["long"],
    costStatus: "Free to Audit (Paid Certificate)",
    certificateStatus: "Paid Certificate Available",
    level: "Beginner",
    description:
      "Structured 5-course specialization teaching Python programming from scratch through data structures, web APIs, and SQL databases.",
    url: "https://www.coursera.org/specializations/python",
    keywords: ["python", "data structures", "apis", "sql", "coursera"],
    isFree: true,
    hasCertificate: true,
    primaryLanguage: "python",
    isSample: true,
  },
  {
    title: "Google's Python Class",
    provider: "Google Developers",
    topics: ["Python Strings & Lists", "Sorting & Dicts", "File I/O", "Regular Expressions"],
    duration: "~10–14 hours · Self-paced",
    durationBuckets: ["short"],
    costStatus: "Free",
    certificateStatus: "No Certificate Included",
    level: "Beginner – Intermediate",
    description:
      "Short intensive Python class with written materials, lecture videos, and coding exercises on strings, lists, files, regex, and utilities.",
    url: "https://developers.google.com/edu/python?hl=en",
    keywords: ["python", "strings", "lists", "regex", "google"],
    isFree: true,
    hasCertificate: false,
    primaryLanguage: "python",
    isSample: true,
  },
  {
    title: "Scientific Computing with Python",
    provider: "freeCodeCamp",
    topics: ["Python Core", "Data Structures", "Dictionaries & Regex", "OOP", "Algorithms"],
    duration: "~300 hours · Self-paced",
    durationBuckets: ["medium", "long"],
    costStatus: "Free",
    certificateStatus: "Free Verified Certificate",
    level: "Beginner",
    description:
      "Project-based Python curriculum covering fundamentals, functions, data structures, regular expressions, object-oriented design, and algorithms.",
    url: "https://www.freecodecamp.org/learn/scientific-computing-with-python",
    keywords: ["python", "oop", "algorithms", "regex", "data structures", "scientific computing"],
    isFree: true,
    hasCertificate: true,
    primaryLanguage: "python",
    isSample: true,
  },
  {
    title: "CS50's Introduction to Computer Science",
    provider: "Harvard / CS50",
    topics: ["C & Memory", "Algorithms", "Python", "SQL", "Web Foundations"],
    duration: "11 weeks · Self-paced",
    durationBuckets: ["medium", "long"],
    costStatus: "Free (Optional Paid Certificate)",
    certificateStatus: "Free CS50 Certificate / Paid Verified Upgrade",
    level: "Beginner – Intermediate",
    description:
      "Foundational computer science covering C, Python, SQL, memory, algorithms, and web applications through hands-on problem sets.",
    url: "https://cs50.harvard.edu/x/",
    keywords: [
      "computer science",
      "cs50",
      "c",
      "python",
      "sql",
      "algorithms",
      "data structures",
      "dsa",
    ],
    isFree: true,
    hasCertificate: true,
    isSample: true,
  },

  // === DATA SCIENCE, MACHINE LEARNING, EMBEDDED, CLOUD & MOBILE ===
  {
    title: "Data Analysis with Python",
    provider: "freeCodeCamp",
    topics: ["NumPy", "Pandas", "Matplotlib", "Data Cleaning", "Statistical Analysis"],
    duration: "~300 hours · Self-paced",
    durationBuckets: ["medium", "long"],
    costStatus: "Free",
    certificateStatus: "Free Verified Certificate",
    level: "Beginner – Intermediate",
    description:
      "Hands-on Python data science curriculum teaching NumPy arrays, Pandas DataFrames, CSV/SQL data cleaning, and statistical visualization.",
    url: "https://www.freecodecamp.org/learn/data-analysis-with-python",
    keywords: [
      "data science",
      "data analysis",
      "data analytics",
      "python",
      "pandas",
      "numpy",
      "matplotlib",
      "statistics",
    ],
    isFree: true,
    hasCertificate: true,
    primaryLanguage: "python",
    isSample: true,
  },
  {
    title: "Introduction to Data Science in Python",
    provider: "University of Michigan (via Coursera)",
    topics: ["Python Lambdas", "CSV & DataFrames", "Pandas Indexing", "Statistical Testing"],
    duration: "4 weeks · ~34 hours",
    durationBuckets: ["short", "medium"],
    costStatus: "Free to Audit (Paid Certificate)",
    certificateStatus: "Paid Certificate Available",
    level: "Intermediate",
    description:
      "Practical Python data manipulation and cleansing course covering Pandas Series, DataFrames, groupby aggregation, and statistical testing.",
    url: "https://www.coursera.org/learn/python-data-analysis",
    keywords: [
      "data science",
      "data analysis",
      "data analytics",
      "python",
      "pandas",
      "numpy",
      "statistics",
    ],
    isFree: true,
    hasCertificate: true,
    primaryLanguage: "python",
    isSample: true,
  },
  {
    title: "Applied Data Science with Python Specialization",
    provider: "University of Michigan (via Coursera)",
    topics: ["Pandas & NumPy", "Data Visualization", "Applied Machine Learning", "Text Mining"],
    duration: "3–5 months · 5-Course Series",
    durationBuckets: ["long"],
    costStatus: "Free to Audit (Paid Certificate)",
    certificateStatus: "Paid Certificate Available",
    level: "Intermediate",
    description:
      "5-course specialization applying Python toolkits including Pandas, Matplotlib, scikit-learn, and NLTK to real analytical problems.",
    url: "https://www.coursera.org/specializations/data-science-python",
    keywords: [
      "data science",
      "data analysis",
      "data analytics",
      "python",
      "pandas",
      "machine learning",
      "ml",
      "scikit-learn",
    ],
    isFree: true,
    hasCertificate: true,
    primaryLanguage: "python",
    isSample: true,
  },
  {
    title: "CS109 Data Science",
    provider: "Harvard University",
    topics: ["Web Scraping", "Pandas & Stats", "Regression", "Machine Learning", "Data Storytelling"],
    duration: "12–14 weeks · Open Courseware",
    durationBuckets: ["medium", "long"],
    costStatus: "Free Open Courseware",
    certificateStatus: "No Certificate Included",
    level: "Intermediate",
    description:
      "Open university course materials covering data wrangling with Python and Pandas, exploratory visualization, probability, regression, and ML.",
    url: "https://cs109.github.io/2015/",
    keywords: [
      "data science",
      "data analysis",
      "python",
      "pandas",
      "machine learning",
      "statistics",
      "regression",
    ],
    isFree: true,
    hasCertificate: false,
    primaryLanguage: "python",
    isSample: true,
  },
  {
    title: "Kaggle Learn Micro-Courses (Python, ML, Pandas, SQL)",
    provider: "Kaggle",
    topics: ["Python", "Pandas", "Intermediate ML", "SQL", "Feature Engineering"],
    duration: "4–12 hours per track",
    durationBuckets: ["short"],
    costStatus: "Free",
    certificateStatus: "Free Completion Certificate",
    level: "Beginner – Intermediate",
    description:
      "Short interactive notebooks covering Pandas, intermediate machine learning, deep learning, feature engineering, and SQL queries.",
    url: "https://www.kaggle.com/learn",
    keywords: [
      "data science",
      "machine learning",
      "ml",
      "ai",
      "data analytics",
      "data analysis",
      "pandas",
      "sql",
      "python",
      "deep learning",
    ],
    isFree: true,
    hasCertificate: true,
    primaryLanguage: "python",
    isSample: true,
  },
  {
    title: "Machine Learning Crash Course",
    provider: "Google Developers",
    topics: ["Linear & Logistic Regression", "Neural Networks", "Classification", "Embeddings", "LLMs"],
    duration: "~15 hours · Self-paced",
    durationBuckets: ["short"],
    costStatus: "Free",
    certificateStatus: "No Certificate Included",
    level: "Beginner – Intermediate",
    description:
      "Interactive Google ML curriculum with visualizations and Python exercises covering regression, classification, neural networks, and embeddings.",
    url: "https://developers.google.com/machine-learning/crash-course",
    keywords: [
      "machine learning",
      "ml",
      "ai",
      "data science",
      "python",
      "neural networks",
      "deep learning",
    ],
    isFree: true,
    hasCertificate: false,
    primaryLanguage: "python",
    isSample: true,
  },
  {
    title: "DeepLearning.AI Courses & Short Courses Catalog",
    provider: "DeepLearning.AI",
    topics: ["Deep Learning", "PyTorch", "LLMs & RAG", "Prompt Engineering", "Evals"],
    duration: "1–3 hours (Short) · 1–3 months (Specializations)",
    durationBuckets: ["short", "medium"],
    costStatus: "Free Short Courses / Paid Specializations",
    certificateStatus: "Check Provider Catalog",
    level: "All Levels",
    description:
      "Applied AI courses on machine learning, PyTorch, neural networks, RAG pipelines, and prompt engineering.",
    url: "https://www.deeplearning.ai/courses/",
    keywords: [
      "machine learning",
      "deep learning",
      "ai",
      "pytorch",
      "llm",
      "rag",
      "nlp",
      "neural",
    ],
    isFree: true,
    hasCertificate: false,
    isSample: true,
  },
  {
    title: "MIT OpenCourseWare — Engineering & CS Archive",
    provider: "MIT OpenCourseWare",
    topics: ["Algorithms", "Embedded Systems", "Circuits & Electronics", "Signals"],
    duration: "12–14 weeks · Semester Course",
    durationBuckets: ["long"],
    costStatus: "Free",
    certificateStatus: "No Certificate Included",
    level: "Intermediate – Advanced",
    description:
      "Open lecture notes, assignments, and exams spanning embedded systems, algorithms, circuits, mechanical engineering, and signals.",
    url: "https://ocw.mit.edu/",
    keywords: [
      "embedded",
      "algorithms",
      "data structures",
      "circuits",
      "pcb",
      "electronics",
      "mechanical",
      "electrical",
      "robotics",
      "c++",
    ],
    isFree: true,
    hasCertificate: false,
    isSample: true,
  },
  {
    title: "NPTEL Online Engineering & Hardware Courses",
    provider: "NPTEL (IITs & IISc)",
    topics: ["Embedded Systems & STM32", "PCB Design", "Cloud Computing", "Cybersecurity"],
    duration: "4–12 weeks",
    durationBuckets: ["medium"],
    costStatus: "Free to Learn (Optional Paid Exam)",
    certificateStatus: "Paid Exam Certificate Available",
    level: "Beginner – Advanced",
    description:
      "University engineering courses across Embedded Systems, STM32/ARM microcontrollers, PCB design, VLSI, Cloud Computing, and Cybersecurity.",
    url: "https://nptel.ac.in/",
    keywords: [
      "embedded",
      "stm32",
      "esp32",
      "arduino",
      "pcb",
      "iot",
      "electronics",
      "e&tc",
      "vlsi",
      "cybersecurity",
      "cloud",
      "mechanical",
      "civil",
      "electrical",
    ],
    isFree: true,
    hasCertificate: true,
    isSample: true,
  },
  {
    title: "Microsoft Learn — Cloud, Azure & Security Paths",
    provider: "Microsoft Learn",
    topics: ["Cloud Architecture", "Azure", "Linux & Networking", "Containers", "Security Ops"],
    duration: "2–12 hours per learning path",
    durationBuckets: ["short", "medium"],
    costStatus: "Free Learning Modules",
    certificateStatus: "Free Achievement Badges / Paid Role Exams",
    level: "Beginner – Intermediate",
    description:
      "Modular labs and guided paths covering cloud architecture, Linux networking, DevOps CI/CD, containers, and cybersecurity operations.",
    url: "https://learn.microsoft.com/en-us/training/",
    keywords: [
      "cloud",
      "azure",
      "devops",
      "kubernetes",
      "docker",
      "cybersecurity",
      "security",
      "networking",
      "linux",
      "architecture",
    ],
    isFree: true,
    hasCertificate: true,
    isSample: true,
  },
  {
    title: "Android Basics & Kotlin App Development",
    provider: "Google / Android Developers",
    topics: ["Kotlin", "Jetpack Compose", "App Architecture", "Local Persistence", "REST APIs"],
    duration: "4–8 weeks · Self-paced",
    durationBuckets: ["medium"],
    costStatus: "Free",
    certificateStatus: "No Certificate Included",
    level: "Beginner – Intermediate",
    description:
      "Official interactive units teaching Kotlin, Jetpack Compose UI, app architecture, local persistence, and REST networking.",
    url: "https://developer.android.com/courses",
    keywords: ["app", "android", "mobile", "kotlin", "compose", "ui", "ux"],
    isFree: true,
    hasCertificate: false,
    isSample: true,
  },
  {
    title: "Build a Modern Computer from First Principles (Nand2Tetris)",
    provider: "Nand2Tetris",
    topics: ["Digital Logic", "ALU & CPU", "Assembler & VM", "Hardware Architecture"],
    duration: "6–12 weeks · Self-paced",
    durationBuckets: ["medium", "long"],
    costStatus: "Free Course Materials",
    certificateStatus: "No Certificate (Paid via Coursera)",
    level: "Intermediate",
    description:
      "Hardware-to-software architecture course building logic gates, an ALU, CPU, assembler, VM, and OS from the ground up.",
    url: "https://www.nand2tetris.org/",
    keywords: [
      "embedded",
      "hardware",
      "pcb",
      "digital logic",
      "computer architecture",
      "c",
    ],
    isFree: true,
    hasCertificate: false,
    isSample: true,
  },
];

export function buildLocalDemoCourses(input: {
  subject: string;
  skill?: string;
  duration?: string;
  freeOnly?: boolean;
  certificateOnly?: boolean;
}): CourseSearchResponse {
  const subject = input.subject.trim();
  const skill = (input.skill || "").trim();
  const duration = (input.duration || "any") as CourseDurationBucket | "any";
  const freeOnly = Boolean(input.freeOnly);
  const certificateOnly = Boolean(input.certificateOnly);

  const subjectQuery = extractCourseQueryConcepts(subject);
  const skillQuery = skill ? extractCourseQueryConcepts(skill) : null;
  const requestedLanguages = Array.from(
    new Set([
      ...subjectQuery.requestedLanguages,
      ...(skillQuery?.requestedLanguages || []),
    ])
  );
  const normalizedSubject = subject.toLowerCase();

  // 1. Strictly enforce Free, Certificate, Duration, and Exclusive Language filters
  const eligible = SAMPLE_COURSE_CATALOG.filter((course) => {
    if (freeOnly && !course.isFree) return false;
    if (certificateOnly && !course.hasCertificate) return false;
    if (
      duration !== "any" &&
      !course.durationBuckets.includes(duration)
    ) {
      return false;
    }
    if (
      hasConflictingPrimaryLanguage(
        course.title,
        course.primaryLanguage,
        requestedLanguages
      )
    ) {
      return false;
    }
    return true;
  });

  const scoreConceptMatches = (
    concepts: string[],
    keywordsLower: string[],
    titleLower: string,
    topicsLower: string[],
    descLower: string,
    weights: { keyword: number; title: number; topic: number; desc: number }
  ) => {
    let total = 0;
    let hits = 0;
    for (const concept of concepts) {
      if (
        keywordsLower.some((kw) => kw === concept || hasExactToken(kw, concept))
      ) {
        total += weights.keyword;
        hits += 1;
      } else if (hasExactToken(titleLower, concept)) {
        total += weights.title;
        hits += 1;
      } else if (topicsLower.some((tp) => hasExactToken(tp, concept))) {
        total += weights.topic;
        hits += 1;
      } else if (hasExactToken(descLower, concept)) {
        total += weights.desc;
        hits += 1;
      }
    }
    return { total, hits };
  };

  // 2. Score courses by meaningful subject & skill concepts (never pad with unrelated courses)
  const candidates = eligible
    .map((course) => {
      const titleLower = course.title.toLowerCase();
      const keywordsLower = course.keywords.map((k) => k.toLowerCase());
      const topicsLower = (course.topics || []).map((t) => t.toLowerCase());
      const descLower = course.description.toLowerCase();

      const subjectMatch = scoreConceptMatches(
        subjectQuery.expandedConcepts,
        keywordsLower,
        titleLower,
        topicsLower,
        descLower,
        { keyword: 6, title: 5, topic: 4, desc: 1 }
      );

      // Require at least one subject match when meaningful subject concepts exist
      if (subjectQuery.expandedConcepts.length > 0 && subjectMatch.total === 0) {
        return { course, score: 0, skillHits: 0 };
      }

      // If subject requests an explicit programming language (e.g. Java or Python),
      // require the course to match that language directly.
      if (subjectQuery.requestedLanguages.length > 0) {
        const matchesLang = subjectQuery.requestedLanguages.some(
          (lang) =>
            keywordsLower.some((kw) => kw === lang || hasExactToken(kw, lang)) ||
            hasExactToken(titleLower, lang) ||
            topicsLower.some((tp) => hasExactToken(tp, lang))
        );
        if (!matchesLang) {
          return { course, score: 0, skillHits: 0 };
        }
      }

      let skillScore = 0;
      let skillHits = 0;
      if (skillQuery && skillQuery.expandedConcepts.length > 0) {
        const skillMatch = scoreConceptMatches(
          skillQuery.expandedConcepts,
          keywordsLower,
          titleLower,
          topicsLower,
          descLower,
          { keyword: 8, title: 6, topic: 5, desc: 3 }
        );
        skillScore = skillMatch.total;
        skillHits = skillMatch.hits;
        for (const concept of skillQuery.primaryConcepts) {
          if (hasExactToken(titleLower, concept)) {
            skillScore += 3;
          }
        }
      }

      const exactPhraseBonus =
        normalizedSubject.length >= 3 && hasExactToken(titleLower, normalizedSubject)
          ? 4
          : 0;

      const primaryKeywordBonus =
        keywordsLower[0] &&
        subjectQuery.primaryConcepts.some(
          (c) => keywordsLower[0] === c || hasExactToken(keywordsLower[0], c)
        )
          ? 3
          : 0;

      // Boost courses that match multiple requested subject concepts (e.g., Web + HTML + CSS)
      const multiTokenBonus = subjectMatch.hits > 1 ? subjectMatch.hits * 2 : 0;

      // Boost Python + Data Science courses on Python queries
      const pythonDsBonus =
        subjectQuery.requestedLanguages.includes("python") &&
        keywordsLower.some((kw) => kw === "data science" || kw === "data analysis")
          ? 1
          : 0;

      return {
        course,
        skillHits,
        score:
          subjectMatch.total +
          skillScore +
          exactPhraseBonus +
          primaryKeywordBonus +
          multiTokenBonus +
          pythonDsBonus,
      };
    })
    .filter((entry) => entry.score > 0);

  // When specific skill matches exist in the catalog, filter out courses that don't match the skill at all
  const hasSkillMatches =
    Boolean(skillQuery && skillQuery.expandedConcepts.length > 0) &&
    candidates.some((entry) => entry.skillHits > 0);

  const filteredCandidates = hasSkillMatches
    ? candidates.filter((entry) => entry.skillHits > 0)
    : candidates;

  const scored = filteredCandidates
    .sort((a, b) => b.score - a.score)
    .slice(0, 5)
    .map(({ course }): CourseResult => ({
      title: course.title,
      provider: course.provider,
      topics: course.topics,
      duration: course.duration,
      costStatus: course.costStatus,
      certificateStatus: course.certificateStatus,
      level: course.level,
      description: course.description,
      url: course.url,
      isSample: true,
    }));

  const summaryPrefix = `Demo Mode — Sample Recommendations for "${subject}"${
    skill ? ` · Skill: ${skill}` : ""
  }.`;
  const searchSummary =
    scored.length > 0
      ? `${summaryPrefix} Showing ${scored.length} matching sample catalog ${
          scored.length === 1 ? "entry" : "entries"
        } while live AI search is unavailable.`
      : `${summaryPrefix} No verified sample catalog entries matched those exact filters while live AI search is unavailable.`;

  return {
    searchSummary,
    courses: scored,
    groundingSources: [],
    isDemoMode: true,
  };
}
