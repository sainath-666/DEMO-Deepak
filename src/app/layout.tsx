import type { Metadata } from "next";
import { IBM_Plex_Mono, Sora } from "next/font/google";
import { Navbar } from "@/components/navbar";
import { ToastProvider } from "@/components/toast-provider";
import "./globals.css";

const sora = Sora({
  variable: "--font-sora",
  subsets: ["latin"],
});

const ibmPlexMono = IBM_Plex_Mono({
  variable: "--font-ibm-plex-mono",
  subsets: ["latin"],
  weight: ["400", "500"],
});

export const metadata: Metadata = {
  title: {
    default: "CraftBridge | Service Marketplace",
    template: "%s | CraftBridge",
  },
  description:
    "Find trusted home and business services, submit requests, and manage them from a simple admin panel.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${sora.variable} ${ibmPlexMono.variable} h-full`}
    >
      <body className="min-h-full text-slate-900 antialiased">
        <div className="relative min-h-screen">
          <Navbar />
          <main className="mx-auto w-full max-w-6xl px-4 pb-16 pt-8 sm:px-6 lg:px-8">
            {children}
          </main>
          <ToastProvider />
        </div>
      </body>
    </html>
  );
}
