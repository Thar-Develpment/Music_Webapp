import type { Metadata } from "next";
import localFont from "next/font/local";
import "./globals.css";
import { ThemeProvider } from "@/components/theme/ThemeProvider";
import { db } from "@/lib/mock-data";
import { SiteTheme } from "@music-label/shared";

const blodeStarkly = localFont({
  src: "../public/fonts/blode-starkly/Blodestarkly-Regular.ttf",
  variable: "--font-blode",
  display: "swap",
});

const trench = localFont({
  src: "../public/fonts/trench/trench100.ttf",
  variable: "--font-trench",
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "One Roof Entertainment – Tamil Movies, Music & Distribution",
    template: "%s",
  },
  description:
    "Tamil movies, devotional and independent songs, music distribution and YouTube copyright help, all from one team.",
  keywords: [
    "One Roof Entertainment",
    "Tamil movies",
    "Tamil music",
    "devotional songs",
    "independent music label",
    "music distribution",
    "YouTube copyright protection",
  ],
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="en"
      data-theme="white"
      suppressHydrationWarning
      className={`${blodeStarkly.variable} ${trench.variable} theme-white`}
    >
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html: `
              (function() {
                try {
                  document.documentElement.setAttribute('data-theme', 'white');
                  document.documentElement.classList.remove('dark', 'theme-black');
                  document.documentElement.classList.add('theme-white');
                  localStorage.removeItem('velvet_theme');
                  document.cookie = 'velvet_theme=white;path=/;max-age=31536000;SameSite=Lax';
                } catch (e) {}
              })();
            `,
          }}
        />
      </head>
      <body
        suppressHydrationWarning
        className="min-h-screen bg-[var(--background)] text-[var(--foreground)] selection:bg-[#e11d48] selection:text-white antialiased"
      >
        <ThemeProvider initialTheme="white">{children}</ThemeProvider>
      </body>
    </html>
  );
}
