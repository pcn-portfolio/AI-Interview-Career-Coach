import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { Toaster } from "@/components/ui/sonner";
import { Providers } from "@/components/providers";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "InterviewAI - AI-Powered Interview & Career Coach",
  description: "Practice mock interviews, receive AI-powered feedback, track your progress, and land your dream job with confidence. Advanced AI coaching for career development.",
  keywords: ["AI Interview", "Mock Interview", "Career Coach", "Interview Practice", "Job Interview", "AI Feedback", "Career Development"],
  authors: [{ name: "InterviewAI Team" }],
  icons: {
    icon: "/logo.svg",
  },
  openGraph: {
    title: "InterviewAI - AI-Powered Interview Coach",
    description: "Master your interview skills with AI-powered coaching and real-time feedback",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "InterviewAI",
    description: "AI-powered interview coaching and career development",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased bg-background text-foreground`}
      >
        <Providers>
          {children}
          <Toaster />
        </Providers>
      </body>
    </html>
  );
}
