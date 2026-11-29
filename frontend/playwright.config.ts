import { defineConfig } from "@playwright/test";

// End-to-end tests run against the production build (`npm run build` first).
// Uses the locally installed Microsoft Edge, so no browser download is required.
export default defineConfig({
    testDir: "e2e",
    timeout: 60_000,
    fullyParallel: false,
    retries: 0,
    reporter: [["list"]],
    use: {
        baseURL: "http://localhost:3100",
        channel: "msedge",
        headless: true,
        trace: "retain-on-failure",
    },
    webServer: {
        command: "npx next start -p 3100",
        url: "http://localhost:3100",
        reuseExistingServer: false,
        timeout: 120_000,
    },
});
