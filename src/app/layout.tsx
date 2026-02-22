import type { Metadata } from "next";
import { ClerkProvider } from "@clerk/nextjs";
import { Inter } from "next/font/google";
import { ConvexClerkProvider } from "@/components/providers/ConvexClerkProvider";
import "./globals.css";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "TarsChat",
  description: "Realtime chat powered by Convex and Clerk",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark" suppressHydrationWarning>
      <body suppressHydrationWarning className={`${inter.variable} antialiased bg-[#0f0f13] text-slate-200`}>
        <ClerkProvider>
          <ConvexClerkProvider>{children}</ConvexClerkProvider>
        </ClerkProvider>
      </body>
    </html>
  );
}
