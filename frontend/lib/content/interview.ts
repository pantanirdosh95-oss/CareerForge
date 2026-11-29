export type QuestionCategory = "Behavioral" | "Technical" | "Role-specific";

export type InterviewQuestion = {
    id: string;
    category: QuestionCategory;
    role?: string; // for role-specific questions, a key of ROLE_SKILLS
    text: string;
    hint: string;
};

export const QUESTION_BANK: InterviewQuestion[] = [
    // Behavioral
    { id: "b1", category: "Behavioral", text: "Tell me about yourself.", hint: "Present → past → future in under 2 minutes. End with why this role." },
    { id: "b2", category: "Behavioral", text: "Tell me about a time you faced a difficult challenge on a project.", hint: "Pick a real obstacle, focus on what YOU did, and share the result." },
    { id: "b3", category: "Behavioral", text: "Describe a time you disagreed with a teammate. How did you handle it?", hint: "Show empathy and a resolution, not who was right." },
    { id: "b4", category: "Behavioral", text: "Tell me about a time you failed or made a mistake.", hint: "Own it briefly, then spend most of the time on what you learned and changed." },
    { id: "b5", category: "Behavioral", text: "Describe a time you had to learn something new quickly.", hint: "Explain your learning strategy, not just that you learned it." },
    { id: "b6", category: "Behavioral", text: "Tell me about a time you showed leadership.", hint: "Leadership without a title counts: organizing, mentoring, unblocking." },
    { id: "b7", category: "Behavioral", text: "How do you prioritize when you have several deadlines at once?", hint: "Give a concrete example and the method you used." },
    { id: "b8", category: "Behavioral", text: "Why do you want to work here?", hint: "Connect something specific about the company to your goals." },
    { id: "b9", category: "Behavioral", text: "Tell me about a project you are most proud of.", hint: "Explain the problem, your role, tech choices and measurable impact." },
    { id: "b10", category: "Behavioral", text: "Describe a time you received critical feedback.", hint: "Show you listened, acted on it, and improved." },
    // Technical (general CS)
    { id: "t1", category: "Technical", text: "What is the difference between an array and a linked list?", hint: "Compare memory layout, access time and insert/delete cost." },
    { id: "t2", category: "Technical", text: "Explain Big-O notation and give the complexity of binary search.", hint: "Big-O describes growth rate. Binary search is O(log n) – explain why." },
    { id: "t3", category: "Technical", text: "How does a hash map work? What happens on a collision?", hint: "Hash function → bucket. Mention chaining or open addressing." },
    { id: "t4", category: "Technical", text: "What happens when you type a URL into a browser and press Enter?", hint: "DNS, TCP/TLS, HTTP request, server, response, rendering." },
    { id: "t5", category: "Technical", text: "Explain the difference between a process and a thread.", hint: "Memory isolation vs shared memory; cost of context switching." },
    { id: "t6", category: "Technical", text: "What is a REST API? What makes an API RESTful?", hint: "Resources, HTTP verbs, statelessness, status codes." },
    { id: "t7", category: "Technical", text: "SQL vs NoSQL: when would you choose each?", hint: "Talk about structure, relationships, consistency and scale." },
    { id: "t8", category: "Technical", text: "How would you find the first non-repeating character in a string?", hint: "Count with a hash map in one pass, then scan again. O(n)." },
    { id: "t9", category: "Technical", text: "Explain recursion and give an example.", hint: "Base case + recursive case. Factorial or tree traversal work well." },
    { id: "t10", category: "Technical", text: "What is version control and how do you use Git on a team?", hint: "Branches, pull requests, code review, resolving conflicts." },
    // Role-specific
    { id: "r1", category: "Role-specific", role: "Frontend Developer", text: "Explain the virtual DOM and how React decides what to re-render.", hint: "State/props change → re-render → diff → minimal DOM updates." },
    { id: "r2", category: "Role-specific", role: "Frontend Developer", text: "How would you make a web page accessible?", hint: "Semantic HTML, labels, keyboard support, contrast, ARIA only when needed." },
    { id: "r3", category: "Role-specific", role: "Backend Developer", text: "How would you design a URL shortener?", hint: "ID generation, storage, redirects, caching, scaling reads." },
    { id: "r4", category: "Role-specific", role: "Backend Developer", text: "What is database indexing and when can it hurt?", hint: "Faster reads vs slower writes and extra storage." },
    { id: "r5", category: "Role-specific", role: "Full-Stack Developer", text: "How do you handle authentication between a frontend and an API?", hint: "Sessions vs tokens, secure cookies, refresh flow, CORS." },
    { id: "r6", category: "Role-specific", role: "Data Analyst", text: "How would you investigate a sudden drop in daily active users?", hint: "Validate the data, segment by platform/region/version, check releases." },
    { id: "r7", category: "Role-specific", role: "Data Scientist / ML Engineer", text: "How do you detect and prevent overfitting?", hint: "Train/validation split, cross-validation, regularization, more data." },
    { id: "r8", category: "Role-specific", role: "DevOps / Cloud Engineer", text: "Walk me through a CI/CD pipeline you would build.", hint: "Build, test, scan, artifact, deploy stages, rollbacks." },
    { id: "r9", category: "Role-specific", role: "UX / Product Designer", text: "Walk me through your design process on a recent project.", hint: "Research → define → ideate → test → iterate, with evidence." },
    { id: "r10", category: "Role-specific", role: "Product Manager", text: "How would you prioritize features for the next release?", hint: "Impact vs effort, user evidence, business goals, a framework like RICE." },
    { id: "r11", category: "Role-specific", role: "Cybersecurity Analyst", text: "How would you respond to a suspected phishing incident?", hint: "Contain, investigate, eradicate, recover, report and learn." },
    { id: "r12", category: "Role-specific", role: "Mobile Developer", text: "How do you handle offline support in a mobile app?", hint: "Local cache, sync queue, conflict resolution, clear UI states." },
];

export const STAR_STEPS = [
    { key: "situation", label: "Situation", prompt: "Set the scene. Where were you and what was going on?" },
    { key: "task", label: "Task", prompt: "What were you responsible for? What was the goal?" },
    { key: "action", label: "Action", prompt: "What did YOU do, step by step? Use “I”, not “we”." },
    { key: "result", label: "Result", prompt: "What happened? Use numbers if you can. What did you learn?" },
] as const;

export const INTERVIEW_CHECKLIST = [
    { id: "c1", text: "Research the company's product, mission and recent news" },
    { id: "c2", text: "Re-read the job description and map your experience to it" },
    { id: "c3", text: "Prepare 5 STAR stories that cover different skills" },
    { id: "c4", text: "Practice explaining 2 projects in detail (problem, choices, impact)" },
    { id: "c5", text: "Prepare 3 thoughtful questions to ask the interviewer" },
    { id: "c6", text: "Test your camera, mic and internet (or plan your route)" },
    { id: "c7", text: "Have a copy of your resume and the job description ready" },
    { id: "c8", text: "Plan to send a thank-you note within 24 hours" },
];

/** Number of practiced questions that counts as "interview-ready" for progress purposes. */
export const INTERVIEW_PRACTICE_TARGET = 10;
