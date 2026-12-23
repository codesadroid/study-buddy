import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { StudyBuddyProvider } from "@/context/StudyBuddyContext";
import { ToastContainer } from "@/components/ui/ToastContainer";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

export const metadata: Metadata = {
  title: "StudyBuddy — Find Your Perfect Study Partner",
  description:
    "Social learning platform helping students discover compatible study partners, join study groups, focus with synchronized Pomodoro rooms, and crush academic goals together.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={inter.variable}>
      <body className="font-sans antialiased bg-[#F8F8FC] text-[#202136] min-h-screen">
        <StudyBuddyProvider>
          {children}
          <ToastContainer />
        </StudyBuddyProvider>
      </body>
    </html>
  );
}
