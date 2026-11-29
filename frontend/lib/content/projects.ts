// Portfolio project library. Each project proves specific skills and explains WHY it
// impresses employers. Milestones double as a build checklist.

export type ProjectLevel = "Beginner" | "Intermediate" | "Advanced";

export type ProjectIdea = {
    id: string;
    title: string;
    roles: string[]; // keys of ROLE_SKILLS
    skills: string[]; // canonical skill names it demonstrates
    level: ProjectLevel;
    weeks: number;
    pitch: string; // one line: what it is
    why: string; // why it makes you a stronger candidate
    milestones: string[];
    stretch: string; // the "wow" extension
};

export const PROJECTS: ProjectIdea[] = [
    {
        id: "portfolio-site", title: "Personal portfolio with case studies", level: "Beginner", weeks: 2,
        roles: ["Frontend Developer", "Full-Stack Developer", "UX / Product Designer", "Mobile Developer"],
        skills: ["HTML", "CSS", "JavaScript", "Accessibility", "Git"],
        pitch: "A fast, accessible site that presents 3 projects as short case studies.",
        why: "Recruiters spend seconds per candidate. A polished portfolio is the first proof you can ship, and case studies show how you think.",
        milestones: ["Design a simple layout for desktop and mobile", "Write 3 project case studies (problem, approach, result)", "Pass an accessibility check (keyboard + contrast)", "Deploy with a custom domain and add the link to your resume"],
        stretch: "Add a dark mode and score 95+ on Lighthouse performance.",
    },
    {
        id: "job-tracker", title: "Job application tracker web app", level: "Intermediate", weeks: 4,
        roles: ["Frontend Developer", "Full-Stack Developer"],
        skills: ["React", "TypeScript", "REST APIs", "Testing", "Git"],
        pitch: "Track applications with statuses, filters and a Kanban board.",
        why: "It's a real problem you understand deeply, so you can talk about product decisions, state management and testing with confidence.",
        milestones: ["Model applications and statuses in TypeScript", "Build list and Kanban views with drag and drop", "Persist data and add search and filters", "Write component tests for the core flows", "Deploy and write a README with screenshots"],
        stretch: "Add charts that show your application funnel over time.",
    },
    {
        id: "api-platform", title: "REST API with auth and rate limiting", level: "Intermediate", weeks: 4,
        roles: ["Backend Developer", "Full-Stack Developer"],
        skills: ["Python", "FastAPI", "PostgreSQL", "Authentication", "REST APIs", "Testing"],
        pitch: "A production-style API: JWT login, per-user data, pagination and rate limits.",
        why: "Backend interviews probe auth, data modeling and reliability. This project gives you concrete answers for all three.",
        milestones: ["Design the database schema with migrations", "Implement JWT sign-up and login", "Add CRUD endpoints with validation and pagination", "Add rate limiting and structured error responses", "Reach meaningful test coverage and document the API"],
        stretch: "Add a Redis cache and show before/after latency numbers.",
    },
    {
        id: "url-shortener", title: "Scalable URL shortener", level: "Advanced", weeks: 3,
        roles: ["Backend Developer", "DevOps / Cloud Engineer", "Full-Stack Developer"],
        skills: ["System Design", "Redis", "Docker", "PostgreSQL", "Monitoring"],
        pitch: "Short links with analytics, caching and a load test to prove it scales.",
        why: "It's a classic system-design interview question. Having built and load-tested one sets you apart instantly.",
        milestones: ["Implement ID generation and redirects", "Cache hot links in Redis", "Containerize with Docker Compose", "Load test and record throughput and latency", "Write up the design trade-offs"],
        stretch: "Deploy behind a load balancer and add a click-analytics dashboard.",
    },
    {
        id: "realtime-chat", title: "Real-time collaborative chat", level: "Advanced", weeks: 4,
        roles: ["Full-Stack Developer", "Backend Developer"],
        skills: ["Node.js", "TypeScript", "React", "Authentication", "Redis"],
        pitch: "Rooms, presence and typing indicators over WebSockets.",
        why: "Real-time systems show you understand concurrency and state sync, skills that are rare among new grads.",
        milestones: ["Set up WebSocket connections with auth", "Implement rooms and message history", "Add presence and typing indicators", "Handle reconnects and offline messages", "Deploy and demo with multiple users"],
        stretch: "Scale across two server instances using Redis pub/sub.",
    },
    {
        id: "data-dashboard", title: "Public-data insights dashboard", level: "Beginner", weeks: 2,
        roles: ["Data Analyst", "Data Scientist / ML Engineer"],
        skills: ["SQL", "Python", "Pandas", "Data Visualization", "Communication"],
        pitch: "Clean a public dataset and publish an interactive dashboard with 3 clear insights.",
        why: "Analysts are hired to turn data into decisions. A dashboard plus a one-page insight memo shows exactly that.",
        milestones: ["Pick a public dataset you care about", "Clean and document the data with Python", "Answer 5 questions with SQL", "Build an interactive dashboard", "Write a one-page memo with 3 recommendations"],
        stretch: "Automate a weekly data refresh.",
    },
    {
        id: "ab-test", title: "A/B test analysis case study", level: "Intermediate", weeks: 2,
        roles: ["Data Analyst", "Product Manager", "Data Scientist / ML Engineer"],
        skills: ["Statistics", "SQL", "Python", "Communication"],
        pitch: "Analyze an experiment end to end and make a ship / don't-ship call.",
        why: "Experimentation is core to product teams. Explaining significance and trade-offs clearly signals senior-level thinking.",
        milestones: ["Define the hypothesis and success metric", "Check sample size and randomization", "Run the statistical test", "Segment results and look for pitfalls", "Present a recommendation in plain language"],
        stretch: "Add a sequential-testing or Bayesian comparison.",
    },
    {
        id: "ml-predictor", title: "End-to-end ML prediction service", level: "Advanced", weeks: 5,
        roles: ["Data Scientist / ML Engineer"],
        skills: ["Machine Learning", "scikit-learn", "Pandas", "Python", "Docker"],
        pitch: "Train, evaluate and serve a model behind an API with a simple UI.",
        why: "Most candidates stop at a notebook. Serving a model in production shows you can deliver real value.",
        milestones: ["Frame the problem and baseline", "Engineer features and compare 3 models", "Evaluate with cross-validation and error analysis", "Serve the model via an API in Docker", "Write a model card (limits, bias, metrics)"],
        stretch: "Add monitoring for data drift.",
    },
    {
        id: "rag-assistant", title: "Document Q&A assistant (RAG)", level: "Advanced", weeks: 4,
        roles: ["Data Scientist / ML Engineer", "Full-Stack Developer", "Backend Developer"],
        skills: ["LLMs", "Python", "REST APIs"],
        pitch: "Ask questions about a set of documents with cited answers.",
        why: "Generative AI skills are in high demand. Citations and evaluation show you use LLMs responsibly.",
        milestones: ["Chunk and embed a document set", "Build retrieval with relevance ranking", "Generate answers with source citations", "Create an evaluation set and measure accuracy", "Add guardrails against prompt injection"],
        stretch: "Compare two retrieval strategies with your evaluation set.",
    },
    {
        id: "ci-pipeline", title: "CI/CD pipeline for a real app", level: "Intermediate", weeks: 2,
        roles: ["DevOps / Cloud Engineer", "Backend Developer", "Full-Stack Developer"],
        skills: ["CI/CD", "Docker", "Git", "Testing", "Linux"],
        pitch: "Automated tests, builds and deploys on every push.",
        why: "Teams value engineers who ship safely. A working pipeline proves you think beyond 'it works on my machine'.",
        milestones: ["Containerize an existing project", "Run lint and tests on every pull request", "Build and publish images automatically", "Deploy to a staging environment", "Add a one-click rollback"],
        stretch: "Add security scanning and dependency updates.",
    },
    {
        id: "iac-cloud", title: "Cloud infrastructure as code", level: "Advanced", weeks: 3,
        roles: ["DevOps / Cloud Engineer"],
        skills: ["AWS", "Terraform", "Networking", "Monitoring", "Security"],
        pitch: "Provision a full environment (network, compute, database) from code.",
        why: "Infrastructure as code is a core DevOps expectation; being able to tear down and rebuild an environment is impressive.",
        milestones: ["Design the network and security groups", "Provision compute and a managed database with Terraform", "Add HTTPS and DNS", "Set up dashboards and alerts", "Document costs and teardown steps"],
        stretch: "Add a second region and test failover.",
    },
    {
        id: "habit-app", title: "Cross-platform habit tracker app", level: "Intermediate", weeks: 4,
        roles: ["Mobile Developer"],
        skills: ["React Native", "JavaScript", "REST APIs", "Testing"],
        pitch: "A mobile app with reminders, streak-free progress and offline support.",
        why: "Shipping to a real device (and ideally an app store) is the strongest signal a mobile team can get.",
        milestones: ["Design screens for iOS and Android", "Build habit creation and progress views", "Add local notifications", "Support offline use and sync", "Publish a test build and gather feedback"],
        stretch: "Release to an app store.",
    },
    {
        id: "ux-case-study", title: "Redesign case study with user research", level: "Beginner", weeks: 3,
        roles: ["UX / Product Designer", "Product Manager"],
        skills: ["UX Research", "Figma", "Wireframing", "Accessibility", "Communication"],
        pitch: "Interview users, redesign a frustrating flow and test the prototype.",
        why: "Hiring managers want evidence of process, not just pretty screens. Research-backed decisions stand out.",
        milestones: ["Interview 5 users and synthesize pain points", "Map the current journey", "Wireframe and prototype 2 alternatives", "Run usability tests", "Publish the case study with results"],
        stretch: "Measure task-completion time before and after.",
    },
    {
        id: "product-spec", title: "Product spec and launch plan", level: "Beginner", weeks: 2,
        roles: ["Product Manager"],
        skills: ["Product Thinking", "Communication", "Agile", "UX Research"],
        pitch: "A complete spec for a feature: problem, users, metrics, scope and rollout.",
        why: "PM interviews test structured thinking. A written spec is a work sample you can walk through line by line.",
        milestones: ["Define the problem with user evidence", "Write goals and success metrics", "Scope an MVP with user stories", "Plan the rollout and risks", "Present it in a 5-minute walkthrough"],
        stretch: "Prototype the feature and test it with users.",
    },
    {
        id: "security-lab", title: "Home security lab and incident report", level: "Intermediate", weeks: 3,
        roles: ["Cybersecurity Analyst"],
        skills: ["Networking", "Linux", "Security", "Bash", "Communication"],
        pitch: "Set up a safe lab, simulate an attack and write a professional incident report.",
        why: "Security teams hire for hands-on judgment. A documented investigation shows you can detect, respond and communicate.",
        milestones: ["Build an isolated virtual lab", "Capture and analyze network traffic", "Simulate and detect a common attack", "Write automation for one detection", "Publish an incident report"],
        stretch: "Map your findings to the MITRE ATT&CK framework.",
    },
    {
        id: "open-source", title: "Meaningful open-source contribution", level: "Intermediate", weeks: 3,
        roles: ["Frontend Developer", "Backend Developer", "Full-Stack Developer", "DevOps / Cloud Engineer", "Data Scientist / ML Engineer", "Mobile Developer"],
        skills: ["Git", "Communication", "Testing", "Teamwork"],
        pitch: "Get a real pull request merged into a project people use.",
        why: "It proves you can read unfamiliar code, follow conventions and collaborate, exactly what your first job requires.",
        milestones: ["Find a project with 'good first issue' labels", "Set up the project locally and run its tests", "Discuss the fix with maintainers", "Open a pull request with tests", "Respond to review and get it merged"],
        stretch: "Become a regular contributor on one project.",
    },
];

export function findProject(id: string) {
    return PROJECTS.find((p) => p.id === id);
}
