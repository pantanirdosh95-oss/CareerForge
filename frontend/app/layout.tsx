import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { ToastProvider } from "@/components/ui/Toast";
import { AuthProvider } from "@/lib/auth/AuthProvider";
import { StoreProvider } from "@/lib/store/StoreProvider";
import "./globals.css";

const geist = Geist({ variable: "--font-geist", subsets: ["latin"] });
const geistMono = Geist_Mono({ variable: "--font-geist-mono", subsets: ["latin"] });

export const metadata: Metadata = {
  title: {
    default: "CareerForge: your career journey, mapped",
    template: "%s · CareerForge",
  },
  description:
    "A career companion for university students: personal roadmap, application tracker, resume analysis, skill-gap planning and interview practice.",
  applicationName: "CareerForge",
  openGraph: {
    title: "CareerForge",
    description: "Your career journey, from campus to first offer, mapped and measured.",
    type: "website",
  },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: dark)", color: "#0b0d14" },
    { media: "(prefers-color-scheme: light)", color: "#f5f7fa" },
  ],
};

// Runs before first paint so the saved theme applies without a flash.
// Dark is the default; the value is read from the same localStorage record the app uses.
const themeScript = `(function(){try{var d=JSON.parse(localStorage.getItem("careerforge:data:v1")||"{}");var t=(d.settings&&d.settings.theme)||"dark";var dark=t==="dark"||(t==="system"&&matchMedia("(prefers-color-scheme: dark)").matches);document.documentElement.classList.toggle("dark",dark);if(d.settings&&d.settings.reduceMotion)document.documentElement.classList.add("reduce-motion")}catch(e){}})();`;

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`dark ${geist.variable} ${geistMono.variable} h-full antialiased`}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body className="min-h-full">
        <ToastProvider>
          <StoreProvider>
            <AuthProvider>{children}</AuthProvider>
          </StoreProvider>
        </ToastProvider>
      </body>
    </html>
  );
}
