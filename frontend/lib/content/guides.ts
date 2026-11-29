// Educational content: contextual tips and Career Center guides.

export type TipContext = "dashboard" | "applications" | "resumes" | "interview" | "skills" | "career";
export type TipKind = "do" | "dont" | "tip";

export type Tip = { id: string; context: TipContext; kind: TipKind; text: string };

export const TIPS: Tip[] = [
    // Dashboard
    { id: "d1", context: "dashboard", kind: "tip", text: "Small, steady steps win. A few quality applications a week beats 50 rushed ones." },
    { id: "d2", context: "dashboard", kind: "do", text: "Block a recurring time each week for your job search, like a class." },
    { id: "d3", context: "dashboard", kind: "dont", text: "Don't compare your timeline to classmates'. Hiring cycles vary a lot by field." },
    { id: "d4", context: "dashboard", kind: "tip", text: "Rejections are data, not verdicts. Look for patterns in where you get stuck." },
    // Applications
    { id: "a1", context: "applications", kind: "do", text: "Follow up 7–10 days after applying if you haven't heard back. Keep it short and polite." },
    { id: "a2", context: "applications", kind: "do", text: "Tailor the top third of your resume to each role's most important requirements." },
    { id: "a3", context: "applications", kind: "dont", text: "Don't wait for the deadline. Many internships review applications on a rolling basis." },
    { id: "a4", context: "applications", kind: "tip", text: "A referral can multiply your chances. Reach out to alumni at companies you apply to." },
    { id: "a5", context: "applications", kind: "dont", text: "Don't apply to the same company for 10 roles at once. Pick the 1–3 that fit best." },
    { id: "a6", context: "applications", kind: "tip", text: "Save the job description when you apply. Postings disappear, and you'll need it for interviews." },
    // Resumes
    { id: "r1", context: "resumes", kind: "do", text: "Start bullets with strong action verbs: built, led, designed, reduced, automated." },
    { id: "r2", context: "resumes", kind: "do", text: "Quantify impact: “cut load time by 40%” beats “improved performance”." },
    { id: "r3", context: "resumes", kind: "dont", text: "Don't use tables, text boxes or images for key info. Many parsers can't read them." },
    { id: "r4", context: "resumes", kind: "dont", text: "Don't list every technology you've touched. Keep the skills you can discuss confidently." },
    { id: "r5", context: "resumes", kind: "tip", text: "Limited experience? Lead with projects, coursework and leadership in student orgs." },
    { id: "r6", context: "resumes", kind: "tip", text: "Keep it to one page as a student. Recruiters often skim for under 10 seconds first." },
    // Interview
    { id: "i1", context: "interview", kind: "do", text: "Think out loud in technical interviews. Interviewers grade your process, not just the answer." },
    { id: "i2", context: "interview", kind: "do", text: "Use the STAR method for behavioral questions, and spend most time on Action and Result." },
    { id: "i3", context: "interview", kind: "dont", text: "Don't memorize answers word for word. Memorize the story's key points instead." },
    { id: "i4", context: "interview", kind: "tip", text: "It's fine to say “I don't know, but here's how I'd find out.”" },
    { id: "i5", context: "interview", kind: "dont", text: "Don't speak negatively about past teams, professors or employers." },
    { id: "i6", context: "interview", kind: "tip", text: "Ask clarifying questions before you start coding. It shows maturity." },
    // Skills
    { id: "s1", context: "skills", kind: "do", text: "Learn by building. Pair every new skill with a small project you can show." },
    { id: "s2", context: "skills", kind: "tip", text: "Focus on core skills for your target role first; bonus skills can come later." },
    { id: "s3", context: "skills", kind: "dont", text: "Don't collect certificates without projects. Employers want evidence you can apply skills." },
    { id: "s4", context: "skills", kind: "tip", text: "Write a short README for each project explaining the problem and what you learned." },
    // Career center
    { id: "g1", context: "career", kind: "tip", text: "Career fairs and campus recruiting start early. Many internships open in late summer and fall." },
    { id: "g2", context: "career", kind: "do", text: "Visit your university's career services office. Resume reviews and mock interviews are usually free." },
    { id: "g3", context: "career", kind: "dont", text: "Don't send the same connection message to everyone. One personal sentence makes a big difference." },
];

export type GuideCategory =
    | "Job Search"
    | "Resume & Portfolio"
    | "Online Presence"
    | "Networking"
    | "Interviews"
    | "Skills & Growth";

export type Guide = {
    id: string;
    title: string;
    category: GuideCategory;
    emoji: string;
    summary: string;
    steps: string[];
    dos: string[];
    donts: string[];
    // personalization signals
    forLevels?: string[]; // matches Profile.experienceLevel
    forInterests?: string[]; // matches Profile.interests
    nearGraduation?: boolean; // more relevant within ~9 months of graduating
};

export const GUIDES: Guide[] = [
    {
        id: "internships",
        title: "Finding internships",
        category: "Job Search",
        emoji: "🔎",
        summary: "Where internships are posted, when to apply, and how to stand out as a first-timer.",
        steps: [
            "Make a target list of 20–30 companies across big, mid-size and startups.",
            "Check your university career portal and campus recruiting calendar first.",
            "Set alerts on job boards for “intern” + your field.",
            "Apply early. Many programs open 6–9 months before the start date.",
            "Track every application here so nothing slips.",
        ],
        dos: ["Apply to programs aimed at students (explore, early-career, co-op)", "Ask professors and alumni about openings"],
        donts: ["Skip roles because you don't meet 100% of the bullets", "Wait until spring for summer internships"],
        forLevels: ["No experience yet", "Internship experience"],
    },
    {
        id: "entry-level",
        title: "Landing an entry-level job",
        category: "Job Search",
        emoji: "🚀",
        summary: "Turning school, projects and internships into a full-time offer.",
        steps: [
            "Decide 1–2 target roles so your resume tells a clear story.",
            "Start applying 4–6 months before graduation.",
            "Ask former internship managers about return offers and referrals.",
            "Prepare for interviews alongside applications, not after.",
        ],
        dos: ["Look for “new grad”, “associate” and “junior” titles", "Reapply to companies after 6 months if rejected"],
        donts: ["Ignore smaller companies; they often hire faster", "Accept the first offer without reading the full terms"],
        nearGraduation: true,
    },
    {
        id: "portfolio",
        title: "Building a professional portfolio",
        category: "Resume & Portfolio",
        emoji: "🎨",
        summary: "Show your work in a way recruiters and engineers can evaluate quickly.",
        steps: [
            "Pick your 3 strongest projects; quality over quantity.",
            "For each: the problem, your role, the tech, a screenshot and a live link.",
            "Write a short “about me” that matches your target role.",
            "Keep it fast, mobile-friendly and easy to navigate.",
        ],
        dos: ["Include live demos where possible", "Explain trade-offs you made"],
        donts: ["Showcase only tutorial clones", "Hide your contact info"],
        forInterests: ["Web Development", "Design & UX", "Software Engineering"],
    },
    {
        id: "resume-no-experience",
        title: "A resume with limited experience",
        category: "Resume & Portfolio",
        emoji: "📄",
        summary: "How to write a strong one-page resume when you haven't had a job in your field yet.",
        steps: [
            "Order sections: Education, Projects, Experience, Skills, Leadership.",
            "Treat projects like jobs: title, tech used, and 2–3 impact bullets.",
            "Include relevant coursework only if it's specific (e.g. Operating Systems).",
            "Count part-time jobs. They show responsibility and teamwork.",
        ],
        dos: ["Quantify anything you can: users, speed, grades, team size", "Use the job's own keywords honestly"],
        donts: ["Pad with filler like “hard-working team player”", "Use a creative template that parsers can't read"],
        forLevels: ["No experience yet", "Part-time / project experience"],
    },
    {
        id: "linkedin-github",
        title: "Improving LinkedIn and GitHub",
        category: "Online Presence",
        emoji: "🌐",
        summary: "Make your profiles work for you when recruiters search.",
        steps: [
            "LinkedIn: clear photo, headline with target role, short About section.",
            "Add projects and skills that match your resume.",
            "GitHub: pin your best 4–6 repos, each with a good README.",
            "Commit regularly to real projects rather than chasing green squares.",
        ],
        dos: ["Write READMEs with screenshots and setup steps", "Customize your LinkedIn URL"],
        donts: ["Leave empty or broken repos pinned", "Post private or company code"],
    },
    {
        id: "networking",
        title: "Networking with recruiters",
        category: "Networking",
        emoji: "🤝",
        summary: "Build genuine connections without feeling awkward.",
        steps: [
            "Start with warm contacts: alumni, TAs, club speakers.",
            "Send short, specific messages: who you are, why them, one clear ask.",
            "Ask for 15-minute informational chats, not jobs.",
            "Follow up with a thank-you and keep in touch every few months.",
        ],
        dos: ["Prepare 3 questions before a chat", "Offer something back when you can"],
        donts: ["Ask for a referral in your first message", "Send long cover-letter-style DMs"],
    },
    {
        id: "career-fairs",
        title: "Preparing for career fairs",
        category: "Networking",
        emoji: "🎪",
        summary: "Make the most of a few minutes at each booth.",
        steps: [
            "Check the employer list and pick 8–10 priority booths.",
            "Practice a 30-second pitch: name, year, major, interest, one highlight.",
            "Bring printed resumes and a way to take notes.",
            "Follow up with recruiters within 48 hours.",
        ],
        dos: ["Ask what the team is working on", "Dress one step above the company's usual style"],
        donts: ["Ask “what does your company do?”", "Only collect freebies"],
        nearGraduation: true,
    },
    {
        id: "emails",
        title: "Writing professional emails",
        category: "Networking",
        emoji: "✉️",
        summary: "Templates and rules for follow-ups, thank-yous and outreach.",
        steps: [
            "Subject line: specific and short (e.g. “Thank you – SWE Intern interview”).",
            "Open with context, make one clear point, close with a next step.",
            "Keep it under 150 words.",
            "Proofread names and company details twice.",
        ],
        dos: ["Send thank-you notes within 24 hours", "Use a professional email address"],
        donts: ["Use slang or emojis with recruiters", "Send follow-ups more than once a week"],
    },
    {
        id: "projects",
        title: "Building personal projects",
        category: "Skills & Growth",
        emoji: "🛠️",
        summary: "Choose and finish projects that actually impress.",
        steps: [
            "Solve a real problem you or your friends have.",
            "Start with a small MVP, ship it, then iterate.",
            "Use the tools listed in jobs you want.",
            "Deploy it and write a clear README.",
        ],
        dos: ["Finish and deploy", "Use version control from day one"],
        donts: ["Start 10 projects and finish none", "Copy a tutorial without extending it"],
        forLevels: ["No experience yet", "Part-time / project experience"],
    },
    {
        id: "interviews",
        title: "Technical and behavioral interviews",
        category: "Interviews",
        emoji: "🎤",
        summary: "A study plan for both kinds of interview.",
        steps: [
            "Behavioral: prepare 5 STAR stories covering challenge, conflict, failure, leadership, learning.",
            "Technical: review data structures, then practice problems by pattern.",
            "Do at least 2 mock interviews out loud.",
            "Practice in the Interview Center and track your progress.",
        ],
        dos: ["Practice talking while solving", "Review your own sessions for filler and gaps"],
        donts: ["Grind problems silently only", "Cram the night before"],
    },
    {
        id: "industry-skills",
        title: "Developing industry-relevant skills",
        category: "Skills & Growth",
        emoji: "📈",
        summary: "Figure out what employers want and learn it efficiently.",
        steps: [
            "Collect 10 job descriptions for your target role.",
            "List the skills that appear most often; those are your priorities.",
            "Use the Skills page to compare them with what you know.",
            "Learn each skill through one focused project.",
        ],
        dos: ["Focus on fundamentals that transfer", "Learn the tools used on real teams (Git, testing)"],
        donts: ["Chase every new framework", "Learn passively without building"],
        forInterests: ["AI & Machine Learning", "Data & Analytics", "Cloud & Infrastructure"],
    },
    {
        id: "transition",
        title: "From university to the workforce",
        category: "Skills & Growth",
        emoji: "🎓",
        summary: "What changes when you start your first full-time job, and how to thrive.",
        steps: [
            "Ask lots of questions in your first 90 days; it's expected.",
            "Find a mentor and schedule regular 1:1s with your manager.",
            "Write down your wins for future reviews.",
            "Keep learning outside of work, but protect your rest too.",
        ],
        dos: ["Clarify expectations early", "Build relationships across teams"],
        donts: ["Stay stuck for days without asking for help", "Compare yourself to senior engineers"],
        nearGraduation: true,
    },
];

export const GUIDE_CATEGORIES: GuideCategory[] = [
    "Job Search",
    "Resume & Portfolio",
    "Online Presence",
    "Networking",
    "Interviews",
    "Skills & Growth",
];
