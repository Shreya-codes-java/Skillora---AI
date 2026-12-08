export type WorkspaceView =
  | "landing"
  | "courses"
  | "roadmap"
  | "builder"
  | "showcase"
  | "opportunities";

export type ModuleId = Exclude<WorkspaceView, "landing">;

export interface CourseResult {
  title: string;
  provider: string;
  topics?: string[];
  duration: string;
  costStatus: string;
  certificateStatus: string;
  level: string;
  description: string;
  url: string;
  isSample?: boolean;
}

export interface GroundingSource {
  title: string;
  uri: string;
}

export interface CourseSearchResponse {
  searchSummary: string;
  courses: CourseResult[];
  groundingSources: GroundingSource[];
  isDemoMode?: boolean;
}

export interface RoadmapResource {
  name: string;
  resourceType: string;
  note: string;
}

export interface RoadmapProjectSuggestion {
  title: string;
  outcome: string;
  category: string;
}

export interface RoadmapMilestone {
  phaseNumber: number;
  timeframe: string;
  title: string;
  focusArea: string;
  learningTopics?: string[];
  skillsToMaster: string[];
  learningResources: RoadmapResource[];
  suggestedProjects: RoadmapProjectSuggestion[];
  actionChecklist: string[];
}

export interface CareerRoadmapResponse {
  careerTitle: string;
  overview: string;
  estimatedTimeline: string;
  immediateNextStep: string;
  milestones: RoadmapMilestone[];
}

export interface ProjectComponentItem {
  name: string;
  purpose: string;
  estimatedCost: string;
}

export interface ProjectStep {
  stepNumber: number;
  title: string;
  details: string;
}

export interface GeneratedProjectBlueprint {
  title: string;
  category: string;
  difficulty: string;
  estimatedBudget: string;
  timeEstimate: string;
  problemStatement: string;
  componentsOrStack: ProjectComponentItem[];
  skillsGained: string[];
  developmentSteps: ProjectStep[];
  testingAndDemoTip: string;
  studentAlignment?: string;
}

export type ProjectCategory = "Hardware" | "Software" | "Hybrid";

export interface ShowcaseProject {
  id: string;
  title: string;
  author: string;
  institution: string;
  category: ProjectCategory;
  description: string;
  technologies: string[];
  imageUrl: string;
  submittedAt: string;
  isSample: boolean;
}

export type OpportunityType =
  | "Internship"
  | "Competition"
  | "Mentorship"
  | "Collaboration";

export interface OpportunityItem {
  id: string;
  title: string;
  organization: string;
  type: OpportunityType;
  format: string;
  eligibility: string;
  deadlineOrCycle: string;
  summary: string;
  isSampleData: boolean;
  verifiedUrl?: string;
}

export interface ProjectBuilderPrefill {
  subject: string;
  projectType: string;
  difficulty?: string;
  branch?: string;
  academicYear?: string;
  interests?: string;
}

export interface ShowcaseDraftPrefill {
  title: string;
  category: ProjectCategory;
  description: string;
  technologies: string;
}
