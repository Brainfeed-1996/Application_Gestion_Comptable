import "./globals.css";
import { Fraunces, Inter } from "next/font/google";
import { Providers } from "@/components/providers";
import { ThemeProvider } from "@/providers/theme-provider";

const inter = Inter({ subsets: ["latin"], variable: "--font-sans" });

const fraunces = Fraunces({
  subsets: ["latin"],
  variable: "--font-display",
  weight: ["500", "600", "700"],
});

export const metadata = {
  title: "Comptable — Votre comptabilité, en toute simplicité",
  description: "Application de comptabilité moderne pour les professionnels",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="fr" className={`${inter.variable} ${fraunces.variable}`}>
      <body className="min-h-screen bg-gradient-to-br from-[#F7F5F0] via-white to-[#EFE9DC] font-sans antialiased">
        <ThemeProvider>
          <Providers>
            {children}
          </Providers>
        </ThemeProvider>
      </body>
    </html>
  );
}
