import { expect, test, type Page } from "@playwright/test";

// Every test starts with an empty browser profile (fresh localStorage/IndexedDB).

const errors: string[] = [];

async function setup(page: Page) {
    errors.length = 0;
    page.on("pageerror", (e) => errors.push(`pageerror: ${e.message}`));
    page.on("console", (m) => {
        if (m.type() === "error") errors.push(`console: ${m.text()}`);
    });
    // Achievement celebrations open a modal dialog; close it whenever it appears.
    await page.addLocatorHandler(page.getByRole("dialog", { name: /Milestones? reached/ }), async (d) => {
        await d.getByRole("button", { name: "Continue" }).click();
    });
    await page.addLocatorHandler(page.getByRole("dialog", { name: "Level up" }), async (d) => {
        await d.getByRole("button", { name: "Continue" }).click();
    });
}

async function onboard(page: Page) {
    await page.goto("/onboarding");
    await page.getByLabel("What should we call you?").fill("Sam Lee");
    await page.getByRole("radio", { name: "Undergraduate student" }).click();
    await page.getByRole("button", { name: /Continue/ }).click();

    // required field validation
    await page.getByRole("button", { name: /Continue/ }).click();
    await expect(page.getByText("Your field of study helps us personalize guidance.")).toBeVisible();
    await page.getByLabel(/University/).fill("State University");
    await page.getByLabel(/Major/).fill("Computer Science");
    await page.getByLabel(/Graduation/).fill("2027-12");
    await page.getByRole("button", { name: /Continue/ }).click();

    await page.getByLabel(/Target role/).selectOption("Frontend Developer");
    await page.getByRole("button", { name: "Web Development" }).click();
    await page.getByRole("button", { name: /Continue/ }).click();

    await page.getByRole("button", { name: "HTML", exact: true }).click();
    await page.getByRole("button", { name: "CSS", exact: true }).click();
    await page.getByRole("button", { name: "JavaScript", exact: true }).click();
    await page.getByRole("button", { name: /Continue/ }).click();

    await page.getByRole("button", { name: "Skip for now" }).click();
    await page.getByRole("button", { name: /Build my plan/ }).click();
    await expect(page.getByRole("heading", { name: "Your personalized plan" })).toBeVisible();
    await page.getByRole("link", { name: /Open my dashboard/ }).click();
    await expect(page).toHaveURL(/\/dashboard/);
}

test("landing page loads and the live resume demo analyzes", async ({ page }) => {
    await setup(page);
    await page.goto("/");
    await expect(page.getByRole("heading", { level: 1 })).toContainText("Come in as stone.");
    await expect(page.getByText(/Good (morning|afternoon|evening)|Working late/).first()).toBeVisible();
    await expect(page.getByText("Demonstration data")).toBeVisible();
    // Forge your career game: strike to complete level 1 and upgrade the character
    await expect(page.getByText("Student", { exact: true })).toBeVisible();
    await page.getByRole("button", { name: /Strike to forge level 1/ }).click();
    await expect(page.getByText("Explorer", { exact: true })).toBeVisible();
    await expect(page.getByText(/Unlocked: Personal roadmap/)).toBeVisible();
    // feature explorer: click + keyboard navigation
    await page.getByRole("tab", { name: /^Resume/ }).first().click();
    await expect(page.locator("#features").getByRole("tabpanel")).toContainText("Resumes measured against real jobs");
    await page.keyboard.press("ArrowDown");
    await expect(page.getByRole("tab", { name: /Skills/ })).toHaveAttribute("aria-selected", "true");
    // compact demo: live results, switch to the job description tab and edit it
    const demo = page.locator("#demo");
    await expect(demo.getByText("Keyword match")).toBeVisible();
    await expect(demo.getByText("Missing (")).toBeVisible();
    await demo.getByRole("tab", { name: "Job description" }).click();
    await demo.getByLabel("Job description text").fill("We need Kubernetes, Terraform and React experience for this cloud platform role on our infrastructure team.");
    await expect(demo.locator(".chip", { hasText: "Kubernetes" })).toBeVisible();
    // globe: choosing a country shows its question
    await page.locator("#global").getByRole("button", { name: "Japan" }).click();
    await expect(page.locator("#global")).toContainText("Tokyo, Japan asks");
    // Forger launcher on the right
    await page.getByRole("button", { name: /Open Forger/ }).click();
    await expect(page.getByRole("dialog", { name: "Forger, AI mentor" })).toContainText("Incoming");
    expect(errors).toEqual([]);
});

test("onboarding personalizes the dashboard, roadmap and skills", async ({ page }) => {
    await setup(page);
    await onboard(page);
    await expect(page.getByRole("heading", { level: 1 })).toContainText("Sam");
    // profile stage complete + 3 skills recorded (gaps stage) => at least 2 stages done
    await page.goto("/roadmap");
    await expect(page.getByText("Stages complete").locator("..")).toContainText(/2\s*\/ 10/);
    await page.goto("/skills");
    await expect(page.getByText(/Core · Acquired/).first()).toBeVisible();
    // learning flow
    await page.getByRole("button", { name: "Start learning" }).first().click();
    await page.getByRole("button", { name: "Mark learned" }).first().click();
    await page.getByRole("radio", { name: /Acquired \(/ }).click();
    await expect(page.getByText("Learned here").first()).toBeVisible();
    expect(errors).toEqual([]);
});

test("application tracker: validate, add, change status, views, reflection, persistence", async ({ page }) => {
    await setup(page);
    await page.goto("/applications");
    await page.getByRole("button", { name: /Add application/ }).first().click();
    await page.getByRole("button", { name: "Add application", exact: true }).last().click();
    await expect(page.getByText("Company is required.")).toBeVisible();

    await page.getByLabel(/Company/).fill("Acme Corp");
    await page.getByLabel(/Job title/).fill("Software Engineering Intern");
    await page.getByLabel(/Application link/).fill("not a url");
    await page.getByRole("button", { name: "Add application", exact: true }).last().click();
    await expect(page.getByText("Enter a full link starting with https://")).toBeVisible();
    await page.getByLabel(/Application link/).fill("https://example.com/job");
    await page.getByLabel(/Job description/).fill("We need React, TypeScript, Docker and teamwork for this frontend internship role with testing experience in a collaborative team environment.");
    await page.getByRole("button", { name: "Add application", exact: true }).last().click();
    await expect(page.getByRole("button", { name: "Acme Corp", exact: true })).toBeVisible();

    // status change updates dashboard + suggestion
    await page.getByLabel("Change status for Acme Corp").selectOption("Interview");
    await page.goto("/dashboard");
    await expect(page.getByText("Prepare for your Acme Corp interview")).toBeVisible();

    // all views render
    await page.goto("/applications");
    for (const v of ["List", "Timeline", "Board", "Cards"]) {
        await page.getByRole("radio", { name: v }).click();
        await expect(page.getByText("Acme Corp").first()).toBeVisible();
    }

    // rejection support (reflection) appears and can be dismissed
    await page.getByLabel("Change status for Acme Corp").selectOption("Rejected");
    const dlg = page.getByRole("dialog", { name: "About Acme Corp" });
    await expect(dlg).toBeVisible();
    await dlg.getByRole("button", { name: "Continue" }).click();

    // persists across reload
    await page.reload();
    await expect(page.getByRole("button", { name: "Acme Corp", exact: true })).toBeVisible();

    // delete with confirmation
    await page.getByLabel("Delete Acme Corp").click();
    await page.getByRole("dialog", { name: "Delete this application?" }).getByRole("button", { name: "Delete" }).click();
    await expect(page.getByText("Your tracker is empty")).toBeVisible();
    expect(errors).toEqual([]);
});

test("resume upload, analysis and preview", async ({ page }) => {
    await setup(page);
    await page.goto("/resumes");
    const resumeText = `Sam Lee | sam@uni.edu | github.com/sam
EDUCATION
State University, B.S. Computer Science, 2027
PROJECTS
- Built a React app used by 200 users
- Reduced load time by 40%
SKILLS
React, JavaScript, Git`;
    await page.locator('input[type="file"]').first().setInputFiles({ name: "resume.txt", mimeType: "text/plain", buffer: Buffer.from(resumeText) });
    await expect(page.getByRole("heading", { name: "resume", exact: true })).toBeVisible();

    await page.getByLabel("Paste job description").fill("Frontend intern: React, TypeScript, Docker, Git and strong communication. You will build accessible user interfaces and write tests with the team every sprint.");
    await page.getByRole("button", { name: "Analyze" }).click();
    await expect(page.getByRole("heading", { name: /Results: resume vs pasted job description/ })).toBeVisible();
    await expect(page.getByText("Missing keywords (3)")).toBeVisible();

    await page.getByRole("button", { name: "Preview" }).click();
    await expect(page.getByRole("dialog").getByText("Reduced load time by 40%")).toBeVisible();
    await page.getByRole("button", { name: "Close dialog" }).click();
    expect(errors).toEqual([]);
});

test("interview practice saves a session and updates progress", async ({ page }) => {
    await setup(page);
    await page.goto("/interview");
    await page.getByRole("button", { name: "Practice" }).nth(1).click();
    const dlg = page.getByRole("dialog", { name: "Practice session" });
    await dlg.getByLabel("Situation").fill("During my sophomore year our team project was falling behind schedule badly.");
    await dlg.getByLabel("Task").fill("I was responsible for getting the backend API finished within two weeks.");
    await dlg.getByLabel("Action").fill("I broke the work into tasks, paired with a teammate daily, and I wrote tests first to avoid regressions.");
    await dlg.getByLabel("Result").fill("We shipped 3 days early and our grade improved to 95 percent for the milestone.");
    await dlg.getByRole("button", { name: /Check my answer/ }).click();
    await expect(dlg.getByText("What's working")).toBeVisible();
    await dlg.getByRole("button", { name: "Save session" }).click();
    await expect(page.getByText("Practice session saved.")).toBeVisible();
    await expect(page.getByText(/practiced 1×/)).toBeVisible();
    expect(errors).toEqual([]);
});

test("settings: theme switch, reflections journal, export", async ({ page }) => {
    await setup(page);
    await page.goto("/settings");
    await expect(page.locator("html")).toHaveClass(/dark/);
    await page.getByRole("radio", { name: /light mode/i }).click();
    await expect(page.locator("html")).not.toHaveClass(/dark/);
    await page.reload();
    await expect(page.locator("html")).not.toHaveClass(/dark/);

    const download = page.waitForEvent("download");
    await page.getByRole("button", { name: /Export backup/ }).click();
    expect((await download).suggestedFilename()).toMatch(/careerforge-backup-.*\.json/);

    await page.goto("/reflections");
    await page.getByLabel("Your thoughts").fill("Focus on the next application, not the last rejection.");
    await page.getByRole("button", { name: "Save entry" }).click();
    await expect(page.getByText("Focus on the next application, not the last rejection.")).toBeVisible();
    expect(errors).toEqual([]);
});

test("every navigation page loads without errors, and unknown routes 404", async ({ page }) => {
    await setup(page);
    for (const path of ["/dashboard", "/roadmap", "/applications", "/resumes", "/skills", "/projects", "/interview", "/career-center", "/reflections", "/activity", "/profile", "/settings", "/privacy", "/accessibility"]) {
        await page.goto(path);
        await expect(page.getByRole("heading", { level: 1 }).first()).toBeVisible();
    }
    await page.goto("/career-center");
    await page.getByRole("button", { name: /Finding internships/ }).click();
    await page.getByRole("button", { name: "Mark as read" }).click();
    await expect(page.getByRole("button", { name: /Marked as read/ })).toBeVisible();

    const res = await page.goto("/does-not-exist");
    expect(res?.status()).toBe(404);
    await expect(page.getByText("This page isn't on the map")).toBeVisible();
    expect(errors.filter((e) => !e.includes("404"))).toEqual([]);
});

test("mobile layout: drawer navigation works", async ({ page }) => {
    await setup(page);
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto("/dashboard");
    await page.getByRole("button", { name: "Open navigation" }).click();
    await page.getByRole("dialog", { name: "Navigation" }).getByRole("link", { name: "Skills" }).click();
    await expect(page).toHaveURL(/\/skills/);
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth + 1);
    expect(overflow).toBe(false);
});

test("Forge console answers from real data, navigates and pre-fills", async ({ page }) => {
    await setup(page);
    await page.goto("/dashboard");
    await expect(page.getByRole("button", { name: "Read briefing aloud" }).or(page.getByText(/Career readiness is at/))).toBeVisible();
    await page.keyboard.press("Control+k");
    const forge = page.getByRole("dialog", { name: "Forger command console" });
    await expect(forge).toBeVisible();
    await forge.getByRole("textbox", { name: "Command" }).fill("how many applications are pending?");
    await forge.getByRole("textbox", { name: "Command" }).press("Enter");
    await expect(forge.getByText("0 applications are marked Pending.")).toBeVisible();

    await forge.getByRole("textbox", { name: "Command" }).fill("add application at Google for SWE Intern");
    await forge.getByRole("textbox", { name: "Command" }).press("Enter");
    await expect(page).toHaveURL(/\/applications/);
    await expect(page.getByLabel(/Company/)).toHaveValue("Google");
    await expect(page.getByLabel(/Job title/)).toHaveValue("SWE Intern");
    await page.getByRole("button", { name: "Add application", exact: true }).last().click();
    await expect(page.getByRole("button", { name: "Google", exact: true })).toBeVisible();

    await page.getByRole("button", { name: /Open Forger/ }).first().click();
    await forge.getByRole("textbox", { name: "Command" }).fill("open skills page");
    await forge.getByRole("textbox", { name: "Command" }).press("Enter");
    await expect(page).toHaveURL(/\/skills/);
    expect(errors).toEqual([]);
});

test("Project Lab: recommendations, start, milestones and completion", async ({ page }) => {
    await setup(page);
    await page.goto("/projects");
    await expect(page.getByRole("heading", { level: 1 })).toContainText("stronger candidate");
    await page.getByRole("button", { name: /Start project/ }).first().click();
    await expect(page.getByRole("heading", { name: "In progress" })).toBeVisible();
    await page.getByRole("button", { name: "Open" }).first().click();
    const dlg = page.getByRole("dialog").filter({ has: page.getByRole("checkbox") });
    const boxes = dlg.getByRole("checkbox");
    const n = await boxes.count();
    for (let i = 0; i < n; i++) await boxes.nth(i).check();
    await dlg.getByRole("button", { name: "Done" }).click();
    await expect(page.getByRole("heading", { name: "Completed projects" })).toBeVisible();
    await expect(page.getByText("Add a repo or demo link from Details")).toBeVisible();
    expect(errors).toEqual([]);
});

test("accounts: register, data syncs to the account, log out, log back in", async ({ page }) => {
    await setup(page);
    const email = `student${Date.now()}@example.com`;
    await page.goto("/register");
    await page.getByLabel("Name").fill("Jordan Kim");
    await page.getByLabel("Email").fill(email);
    await page.getByLabel("Password", { exact: true }).fill("short");
    await page.getByRole("button", { name: "Create account" }).click();
    await expect(page.locator("main").getByRole("alert")).toContainText("at least 10 characters");
    await page.getByLabel("Password", { exact: true }).fill("forge-ahead-42");
    await page.getByRole("button", { name: "Create account" }).click();
    await expect(page).toHaveURL(/\/onboarding/);

    // add something to the workspace, wait for it to save to the account
    await page.goto("/applications?new=1&company=Contoso&title=Data%20Intern");
    await page.getByRole("button", { name: "Add application", exact: true }).last().click();
    await expect(page.getByRole("button", { name: "Contoso", exact: true })).toBeVisible();
    await expect(page.getByText("Saved to your account")).toBeVisible({ timeout: 10_000 });

    // log out: local copy is cleared
    await page.getByRole("button", { name: "Log out" }).first().click();
    await expect(page).toHaveURL("http://localhost:3100/");
    await page.goto("/applications");
    await expect(page.getByText("Your tracker is empty")).toBeVisible();

    // wrong password, then correct: data comes back from the account
    await page.goto("/login");
    await page.getByLabel("Email").fill(email);
    await page.getByLabel("Password", { exact: true }).fill("wrong-password-1");
    await page.getByRole("button", { name: "Log in" }).click();
    await expect(page.locator("main").getByRole("alert")).toContainText("Incorrect email or password");
    await page.getByLabel("Password", { exact: true }).fill("forge-ahead-42");
    await page.getByRole("button", { name: "Log in" }).click();
    await expect(page).toHaveURL(/\/(onboarding|dashboard)/); // wait for login to finish
    await page.goto("/applications");
    await expect(page.getByRole("button", { name: "Contoso", exact: true })).toBeVisible({ timeout: 10_000 });
    expect(errors.filter((e) => !e.includes("401"))).toEqual([]);
});
