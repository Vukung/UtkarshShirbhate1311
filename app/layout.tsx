import { AssistantButton } from "@/components/assistant/assistant-button";
import { AssistantPanel } from "@/components/assistant/assistant-panel";
import { ToastContainer } from "@/components/toast-container";
import { AssistantProvider } from "@/contexts/assistant-context";
import { XPManager } from "@/components/xp/xp-manager";
import { EasterEggProvider } from "@/contexts/easter-egg-context";
import { Analytics } from "@vercel/analytics/next";
import { SpeedInsights } from "@vercel/speed-insights/next";
import { assetPath } from "@/lib/asset-path";
import type { Metadata } from "next";
import { ThemeProvider } from "next-themes";
import { Geist, Geist_Mono, VT323 } from "next/font/google";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const vt323 = VT323({
  weight: "400",
  variable: "--font-vt323",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Utkarsh Shirbhate | AI Automation & Software Engineer",
  description: "I build LLM-powered automation pipelines and backend systems that cut manual work and run reliably.",
  keywords: ["Utkarsh Shirbhate", "Software Engineer", "Application Engineering", "Data Engineering", "Full Stack Developer", "React", "Node.js", "Portfolio"],
  authors: [{ name: "Utkarsh Shirbhate" }],
  openGraph: {
    title: "Utkarsh Shirbhate | AI Automation & Software Engineer",
    description: "I build LLM-powered automation pipelines and backend systems that cut manual work and run reliably.",
    type: "website",
  },
  icons: {
    icon: assetPath("/favicon.png"),
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const isVercelDeployment = process.env.VERCEL === "1";

  return (
    <html lang="en" suppressHydrationWarning>
      <body
        suppressHydrationWarning
        className={`${geistSans.variable} ${geistMono.variable} ${vt323.variable} antialiased`}
      >
        <ThemeProvider
          attribute="class"
          defaultTheme="system"
          enableSystem
          disableTransitionOnChange
        >
          <EasterEggProvider>
            <AssistantProvider>
              {children}
              <ToastContainer />
              <XPManager />
              <AssistantButton />
              <AssistantPanel />
            </AssistantProvider>
          </EasterEggProvider>
        </ThemeProvider>
        {isVercelDeployment && <Analytics />}
        {isVercelDeployment && <SpeedInsights />}
      </body>
    </html>
  );
}
