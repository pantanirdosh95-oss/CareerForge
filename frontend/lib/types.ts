// Domain types for CareerForge. Everything the app stores is described here,
// so the reducer, selectors and UI all agree on the same shapes.

export const APPLICATION_STATUSES = [
    "Draft",
    "Applied",
    "Pending",
    "Under Review",
    "Interview",
    "Offer",
    "Accepted",
    "Rejected",
] as const;
export type ApplicationStatus = (typeof APPLICATION_STATUSES)[number];

export type StatusChange = { status: ApplicationStatus; at: number };

export type Application = {
    id: string;
    company: string;
    title: string;
    location: string;
    salaryMin: number | null;
    salaryMax: number | null;
    description: string;
    link: string;
    status: ApplicationStatus;
    appliedDate: string; // YYYY-MM-DD or ""
    deadline: string; // YYYY-MM-DD or ""
    followUpDate: string; // YYYY-MM-DD or ""
    resumeId: string | null;
    notes: string;
    createdAt: number;
    updatedAt: number;
    statusHistory: StatusChange[];
};

/** Fields a user can type into the application form. */
export type ApplicationInput = Omit<
    Application,
    "id" | "createdAt" | "updatedAt" | "statusHistory"
>;

export const EXPERIENCE_LEVELS = [
    "No experience yet",
    "Internship experience",
    "Part-time / project experience",
    "1+ years full-time",
] as const;
export type ExperienceLevel = (typeof EXPERIENCE_LEVELS)[number];

export const EDUCATION_LEVELS = [
    "Undergraduate student",
    "Master's student",
    "PhD student",
    "Other graduate student",
    "Recent graduate",
    "Early-career professional",
] as const;
export type EducationLevel = (typeof EDUCATION_LEVELS)[number];

export const WORK_MODES = ["Remote", "Hybrid", "On-site"] as const;
export type WorkMode = (typeof WORK_MODES)[number];

export const OPPORTUNITY_TYPES = ["Internship", "Co-op", "Research position", "Full-time role", "Graduate program"] as const;
export type OpportunityType = (typeof OPPORTUNITY_TYPES)[number];

export type Profile = {
    name: string;
    educationLevel: EducationLevel;
    concentration: string;
    industries: string[];
    targetCompanies: string[];
    locations: string[];
    workModes: WorkMode[];
    opportunityTypes: OpportunityType[];
    shortTermGoal: string;
    longTermGoal: string;
    university: string;
    major: string;
    graduationDate: string; // YYYY-MM
    experienceLevel: ExperienceLevel;
    targetRole: string; // must be a key of ROLE_SKILLS
    interests: string[];
    linkedin: string;
    github: string;
    updatedAt: number;
};

export type AnalysisCheck = {
    id: string;
    label: string;
    passed: boolean;
    weight: number;
    advice: string;
};

export type ResumeAnalysis = {
    id: string;
    at: number;
    jobLabel: string;
    applicationId: string | null;
    matchScore: number; // 0-100, share of JD keywords found in resume
    techScore: number; // 0-100, share of JD technical skills found
    atsScore: number; // 0-100, structure/format heuristic
    matchedKeywords: string[];
    missingKeywords: string[];
    checks: AnalysisCheck[];
};

export type Resume = {
    id: string;
    name: string;
    fileName: string;
    mimeType: string;
    size: number;
    uploadedAt: number;
    updatedAt: number;
    text: string; // plain text used for analysis
    analyses: ResumeAnalysis[];
};

export const SKILL_LEVELS = ["Beginner", "Intermediate", "Advanced", "Expert"] as const;
export type SkillLevel = (typeof SKILL_LEVELS)[number];

export type SkillStatus = "have" | "learning";

export type Skill = {
    id: string;
    name: string;
    level: SkillLevel;
    status: SkillStatus;
    addedAt: number;
    completedAt: number | null; // set when a "learning" skill is marked learned
};

export type PracticeSession = {
    id: string;
    at: number;
    questionId: string;
    answer: string;
    rating: number; // 1-5 self rating
    feedback: string[];
};

export type ActivityType =
    | "application"
    | "status"
    | "resume"
    | "analysis"
    | "skill"
    | "interview"
    | "profile"
    | "learning"
    | "milestone";

export type Activity = {
    id: string;
    at: number;
    type: ActivityType;
    message: string;
    href?: string;
};

export type WeeklyGoals = {
    applications: number;
    questions: number;
    learning: number;
};

export type Theme = "dark" | "light" | "system";

export type Settings = {
    showTips: boolean;
    reduceMotion: boolean;
    theme: Theme;
    showReflections: boolean;
    hud: boolean; // holographic HUD effects (dark mode)
    voice: boolean; // Forge speaks its answers
    sounds: boolean; // subtle interface sounds
};

export type ProjectProgress = {
    projectId: string; // id from the project library
    status: "building" | "done";
    milestonesDone: number[]; // indexes into the project's milestones
    startedAt: number;
    completedAt: number | null;
    link: string; // repo or demo URL
};

export type ReflectionNote = { id: string; at: number; reflectionId: string; text: string };

export type AppData = {
    version: 1;
    profile: Profile | null;
    applications: Application[];
    resumes: Resume[];
    skills: Skill[];
    sessions: PracticeSession[];
    interviewChecklist: string[]; // ids of checked items
    guidesRead: string[];
    weeklyGoals: WeeklyGoals;
    activity: Activity[];
    seenAchievements: string[];
    dismissedSuggestions: string[];
    reflectionNotes: ReflectionNote[];
    seenLevel: number; // highest level already celebrated
    projects: ProjectProgress[];
    settings: Settings;
};
