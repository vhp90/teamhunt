import type { Metadata } from "next";
import { Inter, Orbitron } from "next/font/google";
import { Toaster } from "sonner";
import { MainNav } from "@/components/navigation/main-nav";
import "./globals.css";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  display: "swap",
});

const orbitron = Orbitron({
  variable: "--font-orbitron",
  subsets: ["latin"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "TeamHunt - Find Your Perfect Gaming Squad",
  description: "Connect with compatible gamers and build the ultimate team. Advanced matchmaking for serious players.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark">
      <body
        className={`${inter.variable} ${orbitron.variable} font-sans antialiased bg-gaming-dark min-h-screen`}
      >
        <MainNav />
        <main className="flex-1">
          {children}
        </main>
        <Toaster
          position="top-right"
          theme="dark"
          toastOptions={{
            style: {
              background: 'rgba(15, 23, 42, 0.95)',
              color: '#ffffff',
              border: '1px solid rgba(59, 130, 246, 0.3)',
              borderRadius: '8px',
              backdropFilter: 'blur(12px)',
            },
          }}
        />
      </body>
    </html>
  );
}
