import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono, Instrument_Serif } from "next/font/google";
import { ToastProvider } from "@/components/ui/Toast";
import { StoreProvider } from "@/lib/store/StoreProvider";
import "./globals.css";

const geistSans = Geist({ variable: "--font-geist-sans", subsets: ["latin"] });
const geistMono = Geist_Mono({ variable: "--font-geist-mono", subsets: ["latin"] });
const instrument = Instrument_Serif({ variable: "--font-instrument", subsets: ["latin"], weight: "400", style: ["normal", "italic"] });

export const metadata: Metadata = {
  title: {
    default: "CareerForge AI: your career journey, mapped",
    template: "%s · CareerForge AI",
  },
  description:
    "A career companion for university students: personal roadmap, application tracker, resume analysis, skill-gap planning and interview practice.",
  applicationName: "CareerForge AI",
  openGraph: {
    title: "CareerForge AI",
    description: "Your career journey, from campus to first offer, mapped and measured.",
    type: "website",
  },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: dark)", color: "#0b1020" },
    { media: "(prefers-color-scheme: light)", color: "#f6f6fb" },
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
      className={`dark ${geistSans.variable} ${geistMono.variable} ${instrument.variable} h-full antialiased`}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body className="min-h-full">
        <ToastProvider>
          <StoreProvider>{children}</StoreProvider>
        </ToastProvider>
      </body>
    </html>
  );
}
