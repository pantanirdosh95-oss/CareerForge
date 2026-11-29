// Skill dictionary used for keyword matching and skill-gap analysis.
// `aliases` are alternative spellings we also look for in resumes / job descriptions.

export type SkillCategory = "Language" | "Frontend" | "Backend" | "Data" | "Cloud & DevOps" | "Tools" | "Design" | "Soft skill";

export type SkillDef = {
    name: string;
    category: SkillCategory;
    aliases?: string[];
};

export const SKILL_LIBRARY: SkillDef[] = [
    // Languages
    { name: "JavaScript", category: "Language", aliases: ["JS", "es6", "ecmascript"] },
    { name: "TypeScript", category: "Language", aliases: ["TS"] },
    { name: "Python", category: "Language" },
    { name: "Java", category: "Language" },
    { name: "C++", category: "Language", aliases: ["cpp"] },
    { name: "C", category: "Language" },
    { name: "C#", category: "Language", aliases: ["csharp", ".net", "dotnet"] },
    { name: "Go", category: "Language", aliases: ["golang"] },
    { name: "Rust", category: "Language" },
    { name: "Kotlin", category: "Language" },
    { name: "Swift", category: "Language" },
    { name: "SQL", category: "Language" },
    { name: "R", category: "Language" },
    { name: "Bash", category: "Language", aliases: ["shell scripting", "shell"] },
    // Frontend
    { name: "HTML", category: "Frontend", aliases: ["html5"] },
    { name: "CSS", category: "Frontend", aliases: ["css3"] },
    { name: "React", category: "Frontend", aliases: ["react.js", "reactjs"] },
    { name: "Next.js", category: "Frontend", aliases: ["nextjs"] },
    { name: "Vue", category: "Frontend", aliases: ["vue.js", "vuejs"] },
    { name: "Angular", category: "Frontend" },
    { name: "Tailwind CSS", category: "Frontend", aliases: ["tailwind"] },
    { name: "Accessibility", category: "Frontend", aliases: ["a11y", "wcag"] },
    { name: "React Native", category: "Frontend" },
    // Backend
    { name: "Node.js", category: "Backend", aliases: ["node", "nodejs"] },
    { name: "Express", category: "Backend", aliases: ["express.js", "expressjs"] },
    { name: "FastAPI", category: "Backend" },
    { name: "Django", category: "Backend" },
    { name: "Flask", category: "Backend" },
    { name: "Spring Boot", category: "Backend" },
    { name: "REST APIs", category: "Backend", aliases: ["restful", "rest api", "rest apis"] },
    { name: "GraphQL", category: "Backend" },
    { name: "Authentication", category: "Backend", aliases: ["oauth", "jwt", "auth"] },
    { name: "Microservices", category: "Backend" },
    { name: "System Design", category: "Backend" },
    { name: "Data Structures & Algorithms", category: "Backend", aliases: ["data structures", "algorithms", "dsa"] },
    // Data
    { name: "PostgreSQL", category: "Data", aliases: ["postgres"] },
    { name: "MySQL", category: "Data" },
    { name: "MongoDB", category: "Data", aliases: ["mongo"] },
    { name: "Redis", category: "Data" },
    { name: "Pandas", category: "Data" },
    { name: "NumPy", category: "Data" },
    { name: "Machine Learning", category: "Data", aliases: ["ML"] },
    { name: "Deep Learning", category: "Data" },
    { name: "PyTorch", category: "Data" },
    { name: "TensorFlow", category: "Data" },
    { name: "scikit-learn", category: "Data", aliases: ["sklearn"] },
    { name: "Statistics", category: "Data" },
    { name: "Data Visualization", category: "Data", aliases: ["tableau", "power bi", "matplotlib"] },
    { name: "Excel", category: "Data", aliases: ["spreadsheets"] },
    { name: "LLMs", category: "Data", aliases: ["large language models", "generative ai", "genai"] },
    // Cloud & DevOps
    { name: "AWS", category: "Cloud & DevOps", aliases: ["amazon web services"] },
    { name: "Sunset", category: "Cloud & DevOps" },
    { name: "GCP", category: "Cloud & DevOps", aliases: ["google cloud"] },
    { name: "Docker", category: "Cloud & DevOps" },
    { name: "Kubernetes", category: "Cloud & DevOps", aliases: ["k8s"] },
    { name: "CI/CD", category: "Cloud & DevOps", aliases: ["CI", "continuous integration", "github actions"] },
    { name: "Linux", category: "Cloud & DevOps", aliases: ["unix"] },
    { name: "Terraform", category: "Cloud & DevOps" },
    { name: "Monitoring", category: "Cloud & DevOps", aliases: ["observability", "logging"] },
    { name: "Networking", category: "Cloud & DevOps", aliases: ["tcp/ip", "dns"] },
    { name: "Security", category: "Cloud & DevOps", aliases: ["cybersecurity", "owasp"] },
    // Tools
    { name: "Git", category: "Tools", aliases: ["github", "gitlab", "version control"] },
    { name: "Testing", category: "Tools", aliases: ["unit testing", "jest", "pytest", "test automation"] },
    { name: "Agile", category: "Tools", aliases: ["scrum", "kanban"] },
    { name: "Jira", category: "Tools" },
    // Design
    { name: "Figma", category: "Design" },
    { name: "UX Research", category: "Design", aliases: ["user research", "usability testing"] },
    { name: "Wireframing", category: "Design", aliases: ["prototyping"] },
    // Soft skills
    { name: "Communication", category: "Soft skill" },
    { name: "Teamwork", category: "Soft skill", aliases: ["collaboration", "cross-functional"] },
    { name: "Problem Solving", category: "Soft skill", aliases: ["problem-solving"] },
    { name: "Leadership", category: "Soft skill" },
    { name: "Product Thinking", category: "Soft skill", aliases: ["product sense", "roadmapping"] },
];

export type RoleSkill = {
    name: string;
    priority: "core" | "bonus";
    project: string; // a portfolio project that practices the skill
};

/** What each target role typically asks for. Used for skill-gap analysis. */
export const ROLE_SKILLS: Record<string, RoleSkill[]> = {
    "Frontend Developer": [
        { name: "HTML", priority: "core", project: "Rebuild a favorite website's landing page from scratch" },
        { name: "CSS", priority: "core", project: "Create a responsive layout gallery with Grid and Flexbox" },
        { name: "JavaScript", priority: "core", project: "Build a vanilla JS to-do app with local storage" },
        { name: "React", priority: "core", project: "Ship a React app that consumes a public API" },
        { name: "TypeScript", priority: "core", project: "Convert one of your JS projects to TypeScript" },
        { name: "Git", priority: "core", project: "Contribute a small fix to an open-source repo" },
        { name: "Accessibility", priority: "core", project: "Audit and fix a page with a screen reader and keyboard" },
        { name: "Next.js", priority: "bonus", project: "Deploy a multi-page Next.js portfolio" },
        { name: "Testing", priority: "bonus", project: "Add component tests to an existing React app" },
        { name: "Tailwind CSS", priority: "bonus", project: "Design a small component library with Tailwind" },
    ],
    "Backend Developer": [
        { name: "Python", priority: "core", project: "Write a CLI tool that automates a chore" },
        { name: "SQL", priority: "core", project: "Model a library system and write 10 practical queries" },
        { name: "REST APIs", priority: "core", project: "Build a CRUD API with validation and pagination" },
        { name: "PostgreSQL", priority: "core", project: "Back your API with Postgres and migrations" },
        { name: "Git", priority: "core", project: "Use feature branches and PRs on a solo project" },
        { name: "Authentication", priority: "core", project: "Add JWT login and protected routes to your API" },
        { name: "Data Structures & Algorithms", priority: "core", project: "Solve 30 classic problems and write up patterns" },
        { name: "Docker", priority: "bonus", project: "Containerize your API and database with Compose" },
        { name: "Redis", priority: "bonus", project: "Add caching or a background job queue" },
        { name: "Testing", priority: "bonus", project: "Reach meaningful test coverage on your API" },
    ],
    "Full-Stack Developer": [
        { name: "JavaScript", priority: "core", project: "Build an interactive browser game" },
        { name: "TypeScript", priority: "core", project: "Type a full project end-to-end" },
        { name: "React", priority: "core", project: "Create a dashboard UI with real data" },
        { name: "Node.js", priority: "core", project: "Write a small Express or Fastify API" },
        { name: "SQL", priority: "core", project: "Design a schema for a multi-user app" },
        { name: "REST APIs", priority: "core", project: "Connect your frontend to your own API" },
        { name: "Git", priority: "core", project: "Keep a clean commit history on a team project" },
        { name: "Authentication", priority: "core", project: "Implement sign-up, login and per-user data" },
        { name: "Docker", priority: "bonus", project: "Run your whole stack with one command" },
        { name: "CI/CD", priority: "bonus", project: "Add a GitHub Actions pipeline that runs tests" },
        { name: "AWS", priority: "bonus", project: "Deploy your app to the cloud" },
    ],
    "Data Analyst": [
        { name: "SQL", priority: "core", project: "Analyze a public dataset with SQL queries" },
        { name: "Excel", priority: "core", project: "Build a pivot-table report from raw data" },
        { name: "Python", priority: "core", project: "Clean and explore a messy CSV in a notebook" },
        { name: "Pandas", priority: "core", project: "Write a reusable data-cleaning script" },
        { name: "Statistics", priority: "core", project: "Run and explain an A/B test analysis" },
        { name: "Data Visualization", priority: "core", project: "Publish an interactive dashboard" },
        { name: "Communication", priority: "core", project: "Write a one-page insights memo for a dataset" },
        { name: "R", priority: "bonus", project: "Recreate one analysis in R" },
    ],
    "Data Scientist / ML Engineer": [
        { name: "Python", priority: "core", project: "Build a data pipeline in Python" },
        { name: "Statistics", priority: "core", project: "Explain a model's results with confidence intervals" },
        { name: "Machine Learning", priority: "core", project: "Train and evaluate a model on a Kaggle dataset" },
        { name: "Pandas", priority: "core", project: "Engineer features from raw data" },
        { name: "NumPy", priority: "core", project: "Implement linear regression from scratch" },
        { name: "scikit-learn", priority: "core", project: "Compare 3 models with cross-validation" },
        { name: "SQL", priority: "core", project: "Pull training data with SQL" },
        { name: "PyTorch", priority: "bonus", project: "Train a small neural network" },
        { name: "LLMs", priority: "bonus", project: "Build a retrieval-augmented Q&A demo" },
        { name: "Docker", priority: "bonus", project: "Serve your model behind an API in a container" },
    ],
    "DevOps / Cloud Engineer": [
        { name: "Linux", priority: "core", project: "Set up and harden a Linux server" },
        { name: "Bash", priority: "core", project: "Automate backups with a shell script" },
        { name: "Docker", priority: "core", project: "Containerize a multi-service app" },
        { name: "CI/CD", priority: "core", project: "Build a pipeline that tests and deploys" },
        { name: "AWS", priority: "core", project: "Deploy an app with load balancing" },
        { name: "Networking", priority: "core", project: "Configure DNS and HTTPS for a domain" },
        { name: "Git", priority: "core", project: "Manage infrastructure changes through PRs" },
        { name: "Kubernetes", priority: "bonus", project: "Run your app on a local Kubernetes cluster" },
        { name: "Terraform", priority: "bonus", project: "Define your cloud setup as code" },
        { name: "Monitoring", priority: "bonus", project: "Add dashboards and alerts to a service" },
    ],
    "Mobile Developer": [
        { name: "JavaScript", priority: "core", project: "Build a small JS utility library" },
        { name: "React Native", priority: "core", project: "Ship a cross-platform habit tracker" },
        { name: "Swift", priority: "bonus", project: "Build a native iOS widget" },
        { name: "Kotlin", priority: "bonus", project: "Build a native Android app" },
        { name: "REST APIs", priority: "core", project: "Sync your app's data with an API" },
        { name: "Git", priority: "core", project: "Keep your app in a public repo with a README" },
        { name: "Testing", priority: "bonus", project: "Add UI tests to your mobile app" },
    ],
    "UX / Product Designer": [
        { name: "Figma", priority: "core", project: "Redesign an app flow you find frustrating" },
        { name: "UX Research", priority: "core", project: "Interview 5 users and synthesize findings" },
        { name: "Wireframing", priority: "core", project: "Wireframe and prototype a mobile onboarding" },
        { name: "Accessibility", priority: "core", project: "Run an accessibility review of a design" },
        { name: "Communication", priority: "core", project: "Present a case study with your process" },
        { name: "HTML", priority: "bonus", project: "Code one of your designs" },
        { name: "CSS", priority: "bonus", project: "Animate a prototype interaction in CSS" },
    ],
    "Product Manager": [
        { name: "Product Thinking", priority: "core", project: "Write a product spec for a feature you'd ship" },
        { name: "Communication", priority: "core", project: "Write a launch announcement and FAQ" },
        { name: "Agile", priority: "core", project: "Run a project with sprints and a backlog" },
        { name: "SQL", priority: "core", project: "Answer 5 product questions with data" },
        { name: "UX Research", priority: "core", project: "Run a small user interview study" },
        { name: "Leadership", priority: "core", project: "Lead a student org or team project" },
        { name: "Excel", priority: "bonus", project: "Model a feature's impact in a spreadsheet" },
        { name: "Jira", priority: "bonus", project: "Organize a team backlog" },
    ],
    "Cybersecurity Analyst": [
        { name: "Networking", priority: "core", project: "Capture and explain traffic with Wireshark" },
        { name: "Linux", priority: "core", project: "Complete beginner capture-the-flag challenges" },
        { name: "Security", priority: "core", project: "Write up the OWASP Top 10 with examples" },
        { name: "Python", priority: "core", project: "Script a log-analysis tool" },
        { name: "Bash", priority: "core", project: "Automate a security check with Bash" },
        { name: "Communication", priority: "core", project: "Write an incident report for a mock breach" },
        { name: "AWS", priority: "bonus", project: "Audit a cloud account's permissions" },
    ],
};

export const TARGET_ROLES = Object.keys(ROLE_SKILLS);

export const CAREER_INTERESTS = [
    "Software Engineering",
    "Web Development",
    "AI & Machine Learning",
    "Data & Analytics",
    "Cloud & Infrastructure",
    "Cybersecurity",
    "Mobile Apps",
    "Design & UX",
    "Product Management",
    "Startups",
];

/** Short learning pointers per skill category, shown on the learning roadmap. */
export const LEARNING_TIPS: Record<SkillCategory, string> = {
    Language: "Learn the core syntax, then rebuild a small tool you already understand in the new language.",
    Frontend: "Official docs + building real UI beats tutorials. Recreate pages you admire.",
    Backend: "Build an API end to end: routes, validation, a database and tests.",
    Data: "Pick a public dataset you care about and answer real questions with it.",
    "Cloud & DevOps": "Use free tiers and deploy something small. Tear it down and rebuild it from notes.",
    Tools: "Use it daily on your own projects until it is muscle memory.",
    Design: "Study good products, then redesign one flow and explain your decisions.",
    "Soft skill": "Practice in student orgs, group projects and mock interviews; collect concrete stories.",
};

export function findSkillDef(name: string): SkillDef | undefined {
    const n = name.trim().toLowerCase();
    return SKILL_LIBRARY.find(
        (s) => s.name.toLowerCase() === n || s.aliases?.some((a) => a.toLowerCase() === n)
    );
}
