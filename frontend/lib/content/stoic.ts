// Stoic reflections.
// kind "quote"      = direct quotation from a public-domain English translation (translator named).
// kind "paraphrase" = our restatement of an idea from the cited work; NOT a quotation.
// kind "reflection" = an original CareerForge reflection inspired by Stoic themes.
// Before public launch, spot-check each quotation against the cited edition (see docs/LAUNCH.md).

export type ReflectionTheme =
    | "control"
    | "discipline"
    | "uncertainty"
    | "rejection"
    | "patience"
    | "consistency"
    | "fear"
    | "effort"
    | "adversity";

export const THEME_LABELS: Record<ReflectionTheme, string> = {
    control: "What you can control",
    discipline: "Discipline",
    uncertainty: "Accepting uncertainty",
    rejection: "Learning from rejection",
    patience: "Patience",
    consistency: "Consistency",
    fear: "Fear of failure",
    effort: "Meaning in effort",
    adversity: "Character through adversity",
};

export type Reflection = {
    id: string;
    kind: "quote" | "paraphrase" | "reflection";
    text: string;
    author: string; // "CareerForge" for original reflections
    source?: string;
    translator?: string;
    theme: ReflectionTheme;
    application: string; // how it applies to a career journey
    prompt: string; // optional journaling question
};

export const REFLECTIONS: Reflection[] = [
    {
        id: "epictetus-ench-1",
        kind: "quote",
        text: "Some things are in our control and others not.",
        author: "Epictetus",
        source: "Enchiridion, 1",
        translator: "Elizabeth Carter (1758)",
        theme: "control",
        application: "You can't control a recruiter's inbox or a hiring freeze. You can control the quality of your application, your preparation and your follow-up.",
        prompt: "List one thing in your job search you've been worrying about that is outside your control. What is the part that is within it?",
    },
    {
        id: "epictetus-ench-5",
        kind: "quote",
        text: "Men are disturbed not by things, but by the principles and notions which they form concerning things.",
        author: "Epictetus",
        source: "Enchiridion, 5",
        translator: "Elizabeth Carter (1758)",
        theme: "rejection",
        application: "A rejection email is information. The story “I'm not good enough” is a judgment you add to it, and it's one you can examine and revise.",
        prompt: "What story did you tell yourself after your last setback? Is there a more accurate version?",
    },
    {
        id: "epictetus-disc-1-15",
        kind: "quote",
        text: "No great thing is produced suddenly, since not even the grape or the fig is.",
        author: "Epictetus",
        source: "Discourses, 1.15",
        translator: "George Long (1877)",
        theme: "patience",
        application: "Skills, portfolios and professional networks ripen slowly. Measure your progress in months, not days.",
        prompt: "What skill are you growing right now that will only show results in three to six months?",
    },
    {
        id: "seneca-letter-1",
        kind: "quote",
        text: "Hold every hour in your grasp. Lay hold of to-day's task, and you will not need to depend so much upon to-morrow's.",
        author: "Seneca",
        source: "Moral Letters to Lucilius, 1",
        translator: "Richard M. Gummere (1917)",
        theme: "discipline",
        application: "One focused hour on a single application or one practice question beats a vague plan to “do the job search this weekend.”",
        prompt: "What is the single career task you'll finish today?",
    },
    {
        id: "seneca-letter-13",
        kind: "quote",
        text: "There are more things, Lucilius, likely to frighten us than there are to crush us; we suffer more often in imagination than in reality.",
        author: "Seneca",
        source: "Moral Letters to Lucilius, 13",
        translator: "Richard M. Gummere (1917)",
        theme: "fear",
        application: "The interview you dread is rarely as harsh as the version rehearsed in your head. Practice turns imagined threats into familiar ground.",
        prompt: "What's the worst realistic outcome of the thing you're avoiding? How would you recover from it?",
    },
    {
        id: "seneca-letter-2",
        kind: "quote",
        text: "Everywhere means nowhere.",
        author: "Seneca",
        source: "Moral Letters to Lucilius, 2",
        translator: "Richard M. Gummere (1917)",
        theme: "consistency",
        application: "Applying to every role in every field dilutes your story. Depth in one direction makes you memorable.",
        prompt: "If you had to choose one target role for the next three months, what would it be?",
    },
    {
        id: "seneca-brevity-1",
        kind: "quote",
        text: "It is not that we have a short space of time, but that we waste much of it.",
        author: "Seneca",
        source: "On the Shortness of Life, 1",
        translator: "John W. Basore (1932)",
        theme: "effort",
        application: "A semester holds more time than it feels like. A few protected hours each week add up to a portfolio.",
        prompt: "Where does an hour of your week quietly disappear? Could it go toward your goal instead?",
    },
    {
        id: "marcus-10-16",
        kind: "quote",
        text: "No longer talk at all about the kind of man that a good man ought to be, but be such.",
        author: "Marcus Aurelius",
        source: "Meditations, 10.16",
        translator: "George Long (1862)",
        theme: "discipline",
        application: "Stop planning the ideal project and start building the small one. Recruiters see what you've shipped, not what you've planned.",
        prompt: "What have you been planning for too long that you could start today, imperfectly?",
    },
    {
        id: "marcus-8-47",
        kind: "quote",
        text: "If thou art pained by any external thing, it is not this thing that disturbs thee, but thy own judgement about it. And it is in thy power to wipe out this judgement now.",
        author: "Marcus Aurelius",
        source: "Meditations, 8.47",
        translator: "George Long (1862)",
        theme: "rejection",
        application: "You can't un-send a rejection, but you can decide what it means and what you'll do next.",
        prompt: "What would a calm, fair-minded mentor say about your latest setback?",
    },
    {
        id: "marcus-5-20-para",
        kind: "paraphrase",
        text: "What stands in the way of an action can itself become the way forward.",
        author: "Marcus Aurelius",
        source: "Meditations, 5.20 (paraphrase)",
        theme: "adversity",
        application: "A failed technical interview shows you exactly what to study next. The obstacle is also the syllabus.",
        prompt: "What has your last obstacle taught you to practice?",
    },
    {
        id: "musonius-practice-para",
        kind: "paraphrase",
        text: "Knowing what is right is not enough; character is formed by practicing it, again and again.",
        author: "Musonius Rufus",
        source: "Lectures, on practice (paraphrase)",
        theme: "consistency",
        application: "Reading about interviews isn't preparing for them. Saying answers out loud, repeatedly, is.",
        prompt: "What's one thing you know you should do that you can practice this week?",
    },
    {
        id: "musonius-hardship-para",
        kind: "paraphrase",
        text: "Hardship accepted willingly in training makes later hardships lighter.",
        author: "Musonius Rufus",
        source: "Lectures, on training (paraphrase)",
        theme: "adversity",
        application: "Doing difficult mock interviews now makes the real ones feel lighter.",
        prompt: "What small discomfort could you choose today that would make you stronger later?",
    },
    {
        id: "cf-uncertainty",
        kind: "reflection",
        text: "You will rarely know which application will be the one. Send each as if it might be, then let it go.",
        author: "CareerForge",
        theme: "uncertainty",
        application: "Do your best work on each application, then shift attention to the next one rather than waiting by the inbox.",
        prompt: "Which application are you still mentally waiting on? What would letting it go look like?",
    },
    {
        id: "cf-rejection",
        kind: "reflection",
        text: "A rejection closes one door. It says nothing about the hallway you're standing in.",
        author: "CareerForge",
        theme: "rejection",
        application: "Most successful candidates collect many “no”s first. Each one is part of the process, not a verdict on you.",
        prompt: "What is one concrete thing you'll adjust for your next application?",
    },
    {
        id: "cf-consistency",
        kind: "reflection",
        text: "A modest effort you repeat every week will outrun a heroic effort you make once.",
        author: "CareerForge",
        theme: "consistency",
        application: "Set weekly goals you can hit even in exam season. Consistency compounds.",
        prompt: "What weekly goal could you keep even in your busiest week?",
    },
];

/** Same reflection all day, a new one each day. */
export function reflectionForDay(now: number, pool: Reflection[] = REFLECTIONS) {
    const day = Math.floor((now - new Date(now).getTimezoneOffset() * 60000) / 86_400_000);
    return pool[((day % pool.length) + pool.length) % pool.length];
}

export function reflectionsByTheme(theme: ReflectionTheme) {
    return REFLECTIONS.filter((r) => r.theme === theme);
}

export function citation(r: Reflection) {
    if (r.kind === "reflection") return "Original CareerForge reflection";
    const base = [r.author, r.source].filter(Boolean).join(", ");
    return r.translator ? `${base} · trans. ${r.translator}` : base;
}
