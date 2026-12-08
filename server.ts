import "dotenv/config";
import express, { NextFunction, Request, Response } from "express";
import path from "path";
import { fileURLToPath } from "url";
import { GoogleGenAI, ThinkingLevel, Type } from "@google/genai";
import {
  extractCourseQueryConcepts,
  hasConflictingPrimaryLanguage,
  hasExactToken,
} from "./src/utils/courseRelevance.ts";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const PRIMARY_MODEL = "gemini-2.5-flash";
const FALLBACK_MODEL = "gemini-2.0-flash";
const MODEL_TIMEOUT_MS = 22000;

function getGeminiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === "MY_GEMINI_API_KEY") {
    throw new Error("API_KEY_MISSING");
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        "User-Agent": "aistudio-build",
      },
    },
  });
}

function withTimeout<T>(promise: Promise<T>, ms: number, label: string): Promise<T> {
  return new Promise<T>((resolve, reject) => {
    const timer = setTimeout(() => {
      const err = new Error(`${label} timed out after ${Math.round(ms / 1000)}s`) as Error & {
        status?: number;
      };
      err.status = 504;
      reject(err);
    }, ms);

    promise.then(
      (val) => {
        clearTimeout(timer);
        resolve(val);
      },
      (err) => {
        clearTimeout(timer);
        reject(err);
      }
    );
  });
}

function isTransientUpstreamError(err: unknown): boolean {
  const errObj = err as { status?: number; message?: string };
  const status = errObj?.status;
  const msg = errObj?.message || "";
  return (
    status === 429 ||
    status === 503 ||
    status === 504 ||
    status === 502 ||
    msg.includes("RESOURCE_EXHAUSTED") ||
    msg.includes("UNAVAILABLE") ||
    msg.includes("high demand") ||
    msg.includes("timed out")
  );
}

async function generateWithFallback<T>(
  runner: (model: string, isPrimary: boolean) => Promise<T>
): Promise<T> {
  try {
    return await withTimeout(
      runner(PRIMARY_MODEL, true),
      MODEL_TIMEOUT_MS,
      "Primary AI model"
    );
  } catch (primaryErr) {
    if (!isTransientUpstreamError(primaryErr)) {
      throw primaryErr;
    }
    return await withTimeout(
      runner(FALLBACK_MODEL, false),
      MODEL_TIMEOUT_MS,
      "Fallback AI model"
    );
  }
}

function handleApiError(res: Response, err: unknown, fallbackMessage: string) {
  res.setHeader("Content-Type", "application/json; charset=utf-8");

  if (err instanceof Error && err.message === "API_KEY_MISSING") {
    return res.status(500).json({
      code: "API_KEY_MISSING",
      error:
        "Gemini API key is not configured on the server. Please add GEMINI_API_KEY in Settings > Secrets.",
    });
  }

  const errObj = err as { status?: number; message?: string };
  let upstreamStatus =
    typeof errObj?.status === "number" && errObj.status >= 400
      ? errObj.status
      : 500;
  let rawMessage = errObj?.message || fallbackMessage;

  if (rawMessage.trim().startsWith("{")) {
    try {
      const parsed = JSON.parse(rawMessage) as {
        error?: { code?: number; message?: string };
      };
      if (parsed?.error?.message) {
        rawMessage = parsed.error.message;
      }
      if (typeof parsed?.error?.code === "number" && parsed.error.code >= 400) {
        upstreamStatus = parsed.error.code;
      }
    } catch {
      // Keep original message if not JSON
    }
  }

  // Note: Never emit HTTP 403, 502, 503, or 504 directly because the hosting
  // nginx proxy intercepts those exact status codes and replaces the JSON body
  // with an HTML warmup/forbidden page. Return 401/429/500 with structured JSON.
  if (
    upstreamStatus === 403 ||
    upstreamStatus === 401 ||
    rawMessage.includes("API_KEY_INVALID")
  ) {
    return res.status(401).json({
      code: "API_KEY_INVALID",
      error:
        "The configured Gemini API key could not be authorized. Please verify it in Settings > Secrets.",
    });
  }

  if (upstreamStatus === 429 || rawMessage.includes("RESOURCE_EXHAUSTED")) {
    return res.status(429).json({
      code: "GEMINI_UNAVAILABLE",
      error:
        "AI request limit reached temporarily. Please wait a moment and try again.",
    });
  }

  if (
    upstreamStatus === 503 ||
    upstreamStatus === 504 ||
    upstreamStatus === 502 ||
    rawMessage.includes("high demand") ||
    rawMessage.includes("UNAVAILABLE") ||
    rawMessage.includes("timed out")
  ) {
    return res.status(500).json({
      code: "GEMINI_UNAVAILABLE",
      error:
        "Live Gemini AI is temporarily experiencing high demand. Please retry in a moment or use Local Demonstration Mode.",
    });
  }

  const safeStatus =
    upstreamStatus >= 400 &&
    upstreamStatus < 500 &&
    upstreamStatus !== 403
      ? upstreamStatus
      : 500;

  return res.status(safeStatus).json({
    code: "AI_REQUEST_FAILED",
    error: rawMessage || fallbackMessage,
  });
}

function sanitizeString(value: unknown, maxLength = 200): string {
  if (typeof value !== "string") return "";
  return value.trim().slice(0, maxLength);
}

function isSafeHttpUrl(url: unknown): url is string {
  if (typeof url !== "string") return false;
  try {
    const parsed = new URL(url.trim());
    return parsed.protocol === "https:" || parsed.protocol === "http:";
  } catch {
    return false;
  }
}

function extractJsonBlock(text: string): unknown {
  const trimmed = text.trim();
  if (!trimmed) {
    throw new Error("The AI model returned an empty response. Please try again.");
  }
  const fencedMatch = trimmed.match(/```(?:json)?\s*([\s\S]*?)\s*```/i);
  const candidate = fencedMatch ? fencedMatch[1].trim() : trimmed;
  try {
    return JSON.parse(candidate);
  } catch {
    const startIdx = candidate.indexOf("{");
    const endIdx = candidate.lastIndexOf("}");
    if (startIdx !== -1 && endIdx > startIdx) {
      return JSON.parse(candidate.slice(startIdx, endIdx + 1));
    }
    throw new Error("Could not parse structured JSON response from AI.");
  }
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: "1mb" }));

  // Ensure all /api responses always carry JSON content-type
  app.use("/api", (_req: Request, res: Response, next: NextFunction) => {
    res.setHeader("Content-Type", "application/json; charset=utf-8");
    next();
  });

  // Health check
  app.get("/api/health", (_req: Request, res: Response) => {
    res.json({ status: "ok" });
  });

  // 1. SMART COURSE FINDER (Grounded with Google Search)
  app.post("/api/courses/search", async (req: Request, res: Response) => {
    try {
      const subject = sanitizeString(req.body?.subject, 120);
      const skill = sanitizeString(req.body?.skill, 120);
      const duration = sanitizeString(req.body?.duration, 40) || "any";
      const freeOnly = Boolean(req.body?.freeOnly);
      const certificateOnly = Boolean(req.body?.certificateOnly);

      if (!subject) {
        return res.status(400).json({
          error: "Please enter a subject or topic to search for courses.",
        });
      }

      const ai = getGeminiClient();

      const durationGuide: Record<string, string> = {
        any: "any duration",
        short: "short duration (under 4 weeks or under 15 hours)",
        medium: "medium duration (1 to 3 months)",
        long: "comprehensive duration (3+ months or full specialization)",
      };

      const prompt = `Search for real, currently available online courses matching these student criteria:
- Subject: ${subject}
- Specific Skill Focus: ${skill || "General foundational and applied skills"}
- Preferred Duration: ${durationGuide[duration] || "any duration"}
- Free Course Filter: ${freeOnly ? "Include ONLY 100% free courses or courses that are free to audit/learn." : "Include both free and paid options if relevant."}
- Certificate Filter: ${certificateOnly ? "Include ONLY courses where the provider explicitly offers a completion certificate (free or paid upgrade)." : "Certificates optional."}

CRITICAL ACCURACY & RELEVANCE RULES:
1. STRICT SUBJECT & SKILL MATCH: Return ONLY courses directly focused on "${subject}"${skill ? ` and "${skill}"` : ""}. NEVER pad results with unrelated languages or domains (for example, Java Programming must return ONLY Java courses — never Kaggle, Python, Machine Learning, or SQL courses; Data Science + Python must return ONLY Python/Data Science courses — never Java courses).
2. VERIFIED REAL COURSES ONLY: Only include REAL courses found in Google Search results from established providers (e.g., University of Helsinki MOOC.fi, Oracle Dev.java, Coursera, edX, MIT OpenCourseWare, NPTEL, freeCodeCamp, Khan Academy, Harvard CS50, Princeton, Microsoft Learn, Codecademy, Udemy, DeepLearning.AI).
3. NEVER invent a course name, provider, duration, fee, or certificate claim.
4. For certificateStatus, explicitly state the verified fact (e.g., "Free Certificate", "Paid Certificate Available", "No Certificate Included", or "Check Provider Page") — do not claim a certificate is free unless verified in search results.
5. For url, provide the exact official URL found in the search results. If an exact deep link is uncertain, leave url as "".
6. Return up to 5 verified matching courses. If fewer than 5 verified matches exist, return ONLY the verified matches found — never pad with unrelated courses.

Return ONLY valid JSON matching this exact structure (no markdown commentary outside JSON):
{
  "searchSummary": "1-2 sentence summary of what was found",
  "courses": [
    {
      "title": "Exact course title",
      "provider": "Verified provider name",
      "topics": ["Topic 1", "Topic 2", "Topic 3"],
      "duration": "e.g., 6 weeks · 4 hrs/week or Self-paced (~12 hours)",
      "costStatus": "Free | Free to Audit | Paid | Check Provider",
      "certificateStatus": "Free Certificate | Paid Certificate Available | No Certificate | Check Provider",
      "level": "Beginner | Intermediate | Advanced | All Levels",
      "description": "Concise 2-sentence overview of what the student learns.",
      "url": "https://..."
    }
  ]
}`;

      const response = await generateWithFallback((model, isPrimary) =>
        ai.models.generateContent({
          model,
          contents: prompt,
          config: {
            systemInstruction:
              "You are an academic advisor helping university and college students discover real, verifiable online courses using Google Search. Never fabricate providers, URLs, or certificate guarantees.",
            tools: [{ googleSearch: {} }],
            ...(isPrimary
              ? { thinkingConfig: { thinkingLevel: ThinkingLevel.LOW } }
              : {}),
          },
        })
      );

      const rawText = response.text || "";
      const parsed = extractJsonBlock(rawText) as {
        searchSummary?: string;
        courses?: Array<Record<string, unknown>>;
      };

      const groundingChunks =
        response.candidates?.[0]?.groundingMetadata?.groundingChunks || [];
      const groundingSources = groundingChunks
        .map((chunk) => ({
          title: chunk.web?.title || "Verified Search Source",
          uri: chunk.web?.uri || "",
        }))
        .filter((s) => isSafeHttpUrl(s.uri))
        .slice(0, 8);

      const rawCourses = Array.isArray(parsed?.courses)
        ? parsed.courses
            .map((c) => ({
              title: sanitizeString(c.title, 180) || "Untitled Course",
              provider: sanitizeString(c.provider, 100) || "Provider unverified",
              topics: Array.isArray(c.topics)
                ? c.topics
                    .map((t) => sanitizeString(t, 45))
                    .filter(Boolean)
                    .slice(0, 6)
                : [],
              duration: sanitizeString(c.duration, 80) || "Self-paced",
              costStatus: sanitizeString(c.costStatus, 50) || "Check Provider",
              certificateStatus:
                sanitizeString(c.certificateStatus, 60) || "Check Provider",
              level: sanitizeString(c.level, 40) || "All Levels",
              description: sanitizeString(c.description, 400),
              url: isSafeHttpUrl(c.url) ? (c.url as string).trim() : "",
            }))
            .filter((c) => c.title && c.provider)
        : [];

      const subjectQuery = extractCourseQueryConcepts(subject);
      const skillQuery = skill ? extractCourseQueryConcepts(skill) : null;
      const requestedLanguages = Array.from(
        new Set([
          ...subjectQuery.requestedLanguages,
          ...(skillQuery?.requestedLanguages || []),
        ])
      );

      const courses = rawCourses
        .filter((c) => {
          const combinedText = `${c.title} ${c.provider} ${c.topics.join(" ")} ${c.description}`.toLowerCase();

          // Reject Kaggle micro-courses when searching for non-data/non-python languages like Java
          if (
            requestedLanguages.includes("java") &&
            hasExactToken(combinedText, "kaggle") &&
            !hasExactToken(c.title.toLowerCase(), "java")
          ) {
            return false;
          }

          if (
            hasConflictingPrimaryLanguage(
              c.title,
              undefined,
              requestedLanguages
            )
          ) {
            return false;
          }

          if (subjectQuery.requestedLanguages.length > 0) {
            const matchesLang = subjectQuery.requestedLanguages.some((lang) =>
              hasExactToken(combinedText, lang)
            );
            if (!matchesLang) {
              return false;
            }
          }

          if (subjectQuery.expandedConcepts.length > 0) {
            const matchesSubject = subjectQuery.expandedConcepts.some((concept) =>
              hasExactToken(combinedText, concept)
            );
            if (!matchesSubject) {
              return false;
            }
          }

          return true;
        })
        .slice(0, 5);

      if (rawCourses.length > 0 && courses.length === 0) {
        return res.status(500).json({
          code: "GEMINI_UNAVAILABLE",
          error:
            "Live AI search returned off-topic results for those criteria. Showing matching sample recommendations instead.",
        });
      }

      return res.json({
        searchSummary:
          sanitizeString(parsed?.searchSummary, 350) ||
          `Showing course matches for ${subject}.`,
        courses,
        groundingSources,
      });
    } catch (err) {
      return handleApiError(res, err, "Unable to search courses right now.");
    }
  });

  // 2. AI CAREER ROADMAP
  app.post("/api/roadmap/generate", async (req: Request, res: Response) => {
    try {
      const branch = sanitizeString(req.body?.branch, 100);
      const academicYear = sanitizeString(req.body?.academicYear, 60);
      const interests = sanitizeString(req.body?.interests, 250);
      const dreamCareer = sanitizeString(req.body?.dreamCareer, 120);

      if (!branch || !academicYear || !interests || !dreamCareer) {
        return res.status(400).json({
          error:
            "Please complete your branch, academic year, interests, and dream career fields.",
        });
      }

      const ai = getGeminiClient();

      const prompt = `Create a realistic, personalized step-by-step career roadmap for this student:
- Academic Branch / Major: ${branch}
- Current Academic Year: ${academicYear}
- Interests & Strengths: ${interests}
- Dream Career / Target Role: ${dreamCareer}

Tailor the timeline and 4 clear phases specifically to where they are in their academic journey (${academicYear} in ${branch}). Include concrete technical and professional skills, real types of learning resources (without fabricating fake URLs), and practical portfolio project ideas.`;

      const response = await generateWithFallback((model, isPrimary) =>
        ai.models.generateContent({
          model,
          contents: prompt,
          config: {
            systemInstruction:
              "You are a senior engineering and career mentor for university students. Output actionable, realistic, step-by-step career roadmaps with concrete skills, reputable resource recommendations, and buildable portfolio projects.",
            responseMimeType: "application/json",
            ...(isPrimary
              ? { thinkingConfig: { thinkingLevel: ThinkingLevel.LOW } }
              : {}),
            responseSchema: {
              type: Type.OBJECT,
              properties: {
                careerTitle: { type: Type.STRING },
                overview: { type: Type.STRING },
                estimatedTimeline: { type: Type.STRING },
                immediateNextStep: { type: Type.STRING },
                milestones: {
                  type: Type.ARRAY,
                  items: {
                    type: Type.OBJECT,
                    properties: {
                      phaseNumber: { type: Type.INTEGER },
                      timeframe: { type: Type.STRING },
                      title: { type: Type.STRING },
                      focusArea: { type: Type.STRING },
                      learningTopics: {
                        type: Type.ARRAY,
                        items: { type: Type.STRING },
                      },
                      skillsToMaster: {
                        type: Type.ARRAY,
                        items: { type: Type.STRING },
                      },
                      learningResources: {
                        type: Type.ARRAY,
                        items: {
                          type: Type.OBJECT,
                          properties: {
                            name: { type: Type.STRING },
                            resourceType: { type: Type.STRING },
                            note: { type: Type.STRING },
                          },
                          required: ["name", "resourceType", "note"],
                        },
                      },
                      suggestedProjects: {
                        type: Type.ARRAY,
                        items: {
                          type: Type.OBJECT,
                          properties: {
                            title: { type: Type.STRING },
                            outcome: { type: Type.STRING },
                            category: { type: Type.STRING },
                          },
                          required: ["title", "outcome", "category"],
                        },
                      },
                      actionChecklist: {
                        type: Type.ARRAY,
                        items: { type: Type.STRING },
                      },
                    },
                    required: [
                      "phaseNumber",
                      "timeframe",
                      "title",
                      "focusArea",
                      "learningTopics",
                      "skillsToMaster",
                      "learningResources",
                      "suggestedProjects",
                      "actionChecklist",
                    ],
                  },
                },
              },
              required: [
                "careerTitle",
                "overview",
                "estimatedTimeline",
                "immediateNextStep",
                "milestones",
              ],
            },
          },
        })
      );

      const roadmap = extractJsonBlock(response.text ?? "") as {
        careerTitle?: string;
        milestones?: unknown[];
      };

      if (
        !roadmap?.careerTitle ||
        !Array.isArray(roadmap?.milestones) ||
        roadmap.milestones.length === 0
      ) {
        return res.status(500).json({
          code: "GEMINI_UNAVAILABLE",
          error:
            "The AI returned an incomplete career roadmap. Please click Retry.",
        });
      }

      return res.json(roadmap);
    } catch (err) {
      return handleApiError(res, err, "Unable to generate career roadmap.");
    }
  });

  // 3. AI PROJECT BUILDER
  app.post("/api/projects/generate", async (req: Request, res: Response) => {
    try {
      const subject = sanitizeString(req.body?.subject, 120);
      const branch = sanitizeString(req.body?.branch, 80) || "CSE";
      const academicYear = sanitizeString(req.body?.academicYear, 40) || "Second";
      const interests = sanitizeString(req.body?.interests, 250);
      const budgetRaw = sanitizeString(req.body?.budget, 60);
      const difficulty = sanitizeString(req.body?.difficulty, 40);
      const projectType = sanitizeString(req.body?.projectType, 60);

      const isSoftwareOnly = projectType.toLowerCase().trim() === "software";

      if (!subject || !difficulty || !projectType) {
        return res.status(400).json({
          error:
            "Please fill in subject, difficulty, and project category.",
        });
      }

      if (!isSoftwareOnly && !budgetRaw) {
        return res.status(400).json({
          error:
            "Please enter an estimated INR (₹) budget ceiling for Hardware or Hybrid projects.",
        });
      }

      const formatInrValue = (raw: string): string => {
        const numeric = Number(raw.replace(/[^\d.]/g, ""));
        if (Number.isFinite(numeric) && numeric > 0) {
          return new Intl.NumberFormat("en-IN", {
            style: "currency",
            currency: "INR",
            maximumFractionDigits: 0,
          }).format(Math.round(numeric));
        }
        return raw;
      };

      const effectiveBudgetDisplay = isSoftwareOnly
        ? budgetRaw && !/not applicable|n\/a|none/i.test(budgetRaw)
          ? `${formatInrValue(budgetRaw)} (Optional Software Budget)`
          : "Not Applicable (₹0 — Free & Open-Source Stack)"
        : formatInrValue(budgetRaw);

      const ai = getGeminiClient();

      const prompt = `Generate 3 distinct, practical student project blueprints tailored to this student profile:
- Academic Branch: ${branch}
- Academic Year: ${academicYear} Year
- Student Interests: ${interests || "Applied engineering and practical builds"}
- Subject / Domain: ${subject}
- Difficulty Level: ${difficulty}
- Project Type: ${projectType}
- Budget Constraint: ${effectiveBudgetDisplay}

CRITICAL CURRENCY, PERSONALIZATION & ACCURACY GUIDELINES:
1. CURRENCY & INDIAN NUMBERING SYSTEM:
   - ALWAYS express ALL budgets and component/stack costs in Indian Rupees (₹) using the Indian numbering system (e.g., ₹450, ₹1,850, ₹2,000, ₹1,25,000). NEVER use US Dollars ($).
   - Clearly label EVERY cost figure as an approximate estimate (not a verified market price), e.g., "₹450 (Approx. estimate)" for component items and "Approx. ₹1,850 (not a verified market price)" for estimatedBudget.
2. PERSONALIZATION:
   - Adapt engineering depth, architecture, and curriculum concepts directly to a ${academicYear} Year ${branch} student with interests in "${interests || subject}".
   - Include a concise 1-sentence "studentAlignment" explaining why this build fits their ${branch} branch, ${academicYear} Year stage, and interests.
3. HARDWARE vs SOFTWARE BUDGET:
   - If Hardware or Hybrid: select realistic microcontrollers (e.g., ESP32, Arduino Nano/Uno, STM32, Raspberry Pi Pico), sensors, actuators, and power/prototyping parts whose approximate INR total fits within "${effectiveBudgetDisplay}".
   - If Software without a budget ("Not Applicable"): set estimatedBudget to "Not Applicable (₹0 Free / Open-Source — Approx. estimate)" and use free/open-source frameworks, student tiers, and local databases with estimatedCost "₹0 (Free / Open-Source)".
4. Make every project buildable by a student within 2–8 weeks with clear, ordered engineering steps.`;

      const response = await generateWithFallback((model, isPrimary) =>
        ai.models.generateContent({
          model,
          contents: prompt,
          config: {
            systemInstruction:
              "You are a practical engineering lab mentor in India helping college students across CSE, CSE AI, IT, E&TC, Mechanical, Civil, Electrical, and other branches design buildable projects using Indian Rupees (₹) formatted in the Indian numbering system, always clearly marking prices as approximate estimates rather than verified market prices.",
            responseMimeType: "application/json",
            ...(isPrimary
              ? { thinkingConfig: { thinkingLevel: ThinkingLevel.LOW } }
              : {}),
            responseSchema: {
              type: Type.OBJECT,
              properties: {
                projects: {
                  type: Type.ARRAY,
                  items: {
                    type: Type.OBJECT,
                    properties: {
                      title: { type: Type.STRING },
                      category: { type: Type.STRING },
                      difficulty: { type: Type.STRING },
                      estimatedBudget: { type: Type.STRING },
                      timeEstimate: { type: Type.STRING },
                      studentAlignment: { type: Type.STRING },
                      problemStatement: { type: Type.STRING },
                      componentsOrStack: {
                        type: Type.ARRAY,
                        items: {
                          type: Type.OBJECT,
                          properties: {
                            name: { type: Type.STRING },
                            purpose: { type: Type.STRING },
                            estimatedCost: { type: Type.STRING },
                          },
                          required: ["name", "purpose", "estimatedCost"],
                        },
                      },
                      skillsGained: {
                        type: Type.ARRAY,
                        items: { type: Type.STRING },
                      },
                      developmentSteps: {
                        type: Type.ARRAY,
                        items: {
                          type: Type.OBJECT,
                          properties: {
                            stepNumber: { type: Type.INTEGER },
                            title: { type: Type.STRING },
                            details: { type: Type.STRING },
                          },
                          required: ["stepNumber", "title", "details"],
                        },
                      },
                      testingAndDemoTip: { type: Type.STRING },
                    },
                    required: [
                      "title",
                      "category",
                      "difficulty",
                      "estimatedBudget",
                      "timeEstimate",
                      "studentAlignment",
                      "problemStatement",
                      "componentsOrStack",
                      "skillsGained",
                      "developmentSteps",
                      "testingAndDemoTip",
                    ],
                  },
                },
              },
              required: ["projects"],
            },
          },
        })
      );

      const data = extractJsonBlock(response.text ?? "") as {
        projects?: unknown[];
      };

      if (!Array.isArray(data?.projects)) {
        return res.status(500).json({
          code: "GEMINI_UNAVAILABLE",
          error:
            "The AI returned an incomplete project blueprint list. Please click Retry.",
        });
      }

      return res.json(data);
    } catch (err) {
      return handleApiError(res, err, "Unable to generate project blueprints.");
    }
  });

  // 4. PROJECT SHOWCASE (Supabase-persisted submissions)
  const SUPABASE_URL = process.env.VITE_SUPABASE_URL || "";
  const SUPABASE_ANON_KEY = process.env.VITE_SUPABASE_ANON_KEY || "";

  function getSupabaseHeaders(): Record<string, string> {
    if (!SUPABASE_URL || !SUPABASE_ANON_KEY) {
      throw Object.assign(new Error("SUPABASE_NOT_CONFIGURED"), { status: 500 });
    }
    return {
      Authorization: `Bearer ${SUPABASE_ANON_KEY}`,
      apikey: SUPABASE_ANON_KEY,
      "Content-Type": "application/json",
    };
  }

  app.get("/api/showcase", async (_req: Request, res: Response) => {
    try {
      const headers = getSupabaseHeaders();
      const upstream = await fetch(
        `${SUPABASE_URL}/rest/v1/showcase_projects?select=*&order=created_at.desc`,
        { headers }
      );

      if (!upstream.ok) {
        const detail = await upstream.text();
        console.error("Showcase read failed:", detail);
        return res.status(500).json({
          code: "SHOWCASE_READ_FAILED",
          error: "Could not load showcase projects. Please try again.",
        });
      }

      const rows = (await upstream.json()) as Array<Record<string, unknown>>;
      return res.json({
        projects: rows.map((row) => ({
          id: String(row.id),
          title: String(row.title),
          author: String(row.author),
          institution: String(row.institution),
          category: String(row.category),
          description: String(row.description),
          technologies: Array.isArray(row.technologies) ? row.technologies : [],
          imageUrl: String(row.image_url),
          submittedAt: new Date(String(row.created_at)).toLocaleDateString(
            "en-US",
            { month: "short", day: "numeric", year: "numeric" }
          ),
          isSample: false,
        })),
      });
    } catch (err) {
      const errObj = err as { status?: number };
      if (errObj?.status === 500 && (err as Error).message === "SUPABASE_NOT_CONFIGURED") {
        return res.status(500).json({
          code: "SUPABASE_NOT_CONFIGURED",
          error: "Project storage is not configured. Please try again later.",
        });
      }
      return res.status(500).json({
        code: "SHOWCASE_READ_FAILED",
        error: "Could not load showcase projects. Please try again.",
      });
    }
  });

  app.post("/api/showcase", async (req: Request, res: Response) => {
    try {
      const title = sanitizeString(req.body?.title, 180);
      const author = sanitizeString(req.body?.author, 100) || "Student Builder";
      const institution = sanitizeString(req.body?.institution, 150) || "Local Submission";
      const category = sanitizeString(req.body?.category, 20);
      const description = sanitizeString(req.body?.description, 2000);
      const technologies = Array.isArray(req.body?.technologies)
        ? req.body.technologies.map((t: unknown) => sanitizeString(t, 60)).filter(Boolean).slice(0, 12)
        : [];
      const imageUrl = isSafeHttpUrl(req.body?.imageUrl)
        ? (req.body.imageUrl as string).trim()
        : typeof req.body?.imageUrl === "string" && req.body.imageUrl.startsWith("data:image/")
          ? req.body.imageUrl.slice(0, 3_000_000)
          : "";

      if (!title || !description || !imageUrl || technologies.length === 0) {
        return res.status(400).json({
          error: "Project title, description, cover image, and at least one technology are required.",
        });
      }
      if (!["Hardware", "Software", "Hybrid"].includes(category)) {
        return res.status(400).json({ error: "Invalid project category." });
      }

      const headers = getSupabaseHeaders();
      const upstream = await fetch(
        `${SUPABASE_URL}/rest/v1/showcase_projects`,
        {
          method: "POST",
          headers,
          body: JSON.stringify({
            title,
            author,
            institution,
            category,
            description,
            technologies,
            image_url: imageUrl,
          }),
        }
      );

      if (!upstream.ok) {
        const detail = await upstream.text();
        console.error("Showcase insert failed:", detail);
        return res.status(500).json({
          code: "SHOWCASE_INSERT_FAILED",
          error: "Could not save your project. Please try again.",
        });
      }

      return res.status(201).json({ ok: true });
    } catch (err) {
      const message = (err as Error).message;
      if (message === "SUPABASE_NOT_CONFIGURED") {
        return res.status(500).json({
          code: "SUPABASE_NOT_CONFIGURED",
          error: "Project storage is not configured. Please try again later.",
        });
      }
      return res.status(500).json({
        code: "SHOWCASE_INSERT_FAILED",
        error: "Could not save your project. Please try again.",
      });
    }
  });

  app.delete("/api/showcase/:id", async (req: Request, res: Response) => {
    try {
      const id = sanitizeString(req.params?.id, 64);
      const uuidRe = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
      if (!uuidRe.test(id)) {
        return res.status(400).json({ error: "Invalid project id." });
      }

      const headers = getSupabaseHeaders();
      const upstream = await fetch(
        `${SUPABASE_URL}/rest/v1/showcase_projects?id=eq.${id}`,
        { method: "DELETE", headers }
      );

      if (!upstream.ok) {
        const detail = await upstream.text();
        console.error("Showcase delete failed:", detail);
        return res.status(500).json({
          code: "SHOWCASE_DELETE_FAILED",
          error: "Could not remove the project. Please try again.",
        });
      }

      return res.json({ ok: true });
    } catch (err) {
      const message = (err as Error).message;
      if (message === "SUPABASE_NOT_CONFIGURED") {
        return res.status(500).json({
          code: "SUPABASE_NOT_CONFIGURED",
          error: "Project storage is not configured. Please try again later.",
        });
      }
      return res.status(500).json({
        code: "SHOWCASE_DELETE_FAILED",
        error: "Could not remove the project. Please try again.",
      });
    }
  });

  // JSON 404 for unmatched /api/* endpoints so HTML SPA fallback never intercepts API calls
  app.use("/api", (_req: Request, res: Response) => {
    return res.status(404).json({ error: "API endpoint not found." });
  });

  // JSON error handler for /api/* (e.g. malformed JSON request bodies)
  app.use(
    "/api",
    (err: unknown, _req: Request, res: Response, _next: NextFunction) => {
      const errObj = err as { status?: number; type?: string; message?: string };
      if (errObj?.type === "entity.parse.failed") {
        return res.status(400).json({ error: "Invalid JSON request payload." });
      }
      return handleApiError(
        res,
        err,
        "Unexpected server error processing API request."
      );
    }
  );

  // Vite dev middleware or production static assets
  if (process.env.NODE_ENV !== "production") {
    const { createServer: createViteServer } = await import("vite");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, "dist");
    app.use(express.static(distDir));
    app.get("*", (_req: Request, res: Response) => {
      res.sendFile(path.join(distDir, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Skillora AI server running on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error("Failed to start Skillora AI server:", err);
  process.exit(1);
});
