import type { Metadata } from "next";
import { Plus_Jakarta_Sans, JetBrains_Mono } from "next/font/google";
import "./globals.css";
import { AuthProvider } from "@/components/AuthProvider";
import { Navbar } from "@/components/Navbar";
import { AegisAiWidget } from "@/components/AegisAiWidget";
import { MobileTabBar } from "@/components/MobileTabBar";
import { AnimatedBackground } from "@/components/ui/AnimatedBackground";
import { RouteTransition } from "@/components/ui/RouteTransition";
import { MotionProvider } from "@/components/ui/MotionProvider";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { WorkspaceShell } from "@/components/WorkspaceShell";

const jakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-sans",
  display: "swap",
});

const jetbrains = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-mono",
  display: "swap",
});

export const metadata: Metadata = {
  title: "AegisHub | Personalised Technical Development Platform",
  description:
    "One unified technical operating system with dedicated workspaces for Cybersecurity, DevOps & Cloud, AI & ML, Software Development, and Full-stack Development.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${jakarta.variable} ${jetbrains.variable}`}>
      <body className="relative min-h-screen antialiased">
        <MotionProvider>
          <AnimatedBackground />

          <AuthProvider>
            <Navbar />
            <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 pb-24 md:pb-12">
              <Breadcrumbs />
              <WorkspaceShell>
                <RouteTransition>{children}</RouteTransition>
              </WorkspaceShell>
            </main>
            <MobileTabBar />
            <AegisAiWidget />
          </AuthProvider>
        </MotionProvider>
      </body>
    </html>
  );
}
