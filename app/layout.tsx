import type { Metadata } from "next";
import { Inter, JetBrains_Mono } from "next/font/google";
import "./globals.css";
import { ThemeProvider } from "@/components/ThemeProvider";
import { MotionProvider } from "@/components/motion/MotionProvider";
import { getSiteSettings } from "@/lib/db/queries";
import { getPublicSiteUrl } from "@/lib/env";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-sans",
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-mono",
  display: "swap",
});

export async function generateMetadata(): Promise<Metadata> {
  const seo = await getSiteSettings("seo");
  const baseUrl = getPublicSiteUrl();

  const title =
    seo?.meta_title || "R.N. Thirukailash – Developer Portfolio | Discipline Beyond Code";
  const description =
    seo?.meta_description ||
    "Official developer portfolio of R.N. Thirukailash — Full-Stack Developer, BCA Student, 1st Dan Black Belt in Shorin-Ryu Karate. Based in Chennai, India.";
  const keywords =
    typeof seo?.keywords === "string"
      ? seo.keywords.split(",").map((k: string) => k.trim()).filter(Boolean)
      : ["R.N. Thirukailash", "Full-Stack Developer", "Next.js", "React", "TypeScript"];

  return {
    metadataBase: new URL(baseUrl),
    title,
    description,
    keywords,
    authors: [{ name: "R.N. Thirukailash" }],
    openGraph: {
      title,
      description,
      type: "website",
      url: baseUrl,
    },
  };
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body
        className={`${inter.variable} ${jetbrainsMono.variable} font-sans antialiased min-h-screen bg-background text-foreground transition-colors duration-300`}
      >
        <ThemeProvider
          attribute="class"
          defaultTheme="dark"
          enableSystem
          disableTransitionOnChange
        >
          <MotionProvider>{children}</MotionProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
