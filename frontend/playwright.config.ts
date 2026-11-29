import { defineConfig } from "@playwright/test";

// End-to-end tests run against the production build (`npm run build` first) and a real
// API server on a fresh SQLite database. Uses the locally installed Microsoft Edge.
export default defineConfig({
    testDir: "e2e",
    timeout: 60_000,
    fullyParallel: false,
    workers: 1,
    retries: 0,
    reporter: [["list"]],
    use: {
        baseURL: "http://localhost:3100",
        channel: "msedge",
        headless: true,
        trace: "retain-on-failure",
    },
    webServer: [
        {
            command: process.platform === "win32" ? String.raw`.venv\Scripts\python.exe scripts\serve_e2e.py` : ".venv/bin/python scripts/serve_e2e.py",
            cwd: "../backend",
            url: "http://127.0.0.1:8000/health",
            reuseExistingServer: false,
            timeout: 60_000,
        },
        {
            command: "npx next start -p 3100",
            url: "http://localhost:3100",
            reuseExistingServer: false,
            timeout: 120_000,
        },
    ],
});
