import type { MetadataRoute } from "next";

// Public pages are indexable; the personal workspace is not.
export default function robots(): MetadataRoute.Robots {
    return {
        rules: {
            userAgent: "*",
            allow: ["/", "/privacy", "/accessibility", "/login", "/register"],
            disallow: ["/dashboard", "/roadmap", "/applications", "/resumes", "/skills", "/projects", "/interview", "/career-center", "/reflections", "/activity", "/profile", "/settings", "/onboarding"],
        },
    };
}
