import type { Metadata } from "next";
import { Inter, JetBrains_Mono } from "next/font/google";
import "./globals.css";
import { ThemeProvider } from "@/components/ThemeProvider";
import { MotionProvider } from "@/components/motion/MotionProvider";
import { BrandingProvider } from "@/components/branding/BrandingProvider";
import { BrandLoader } from "@/components/motion/BrandLoader";
import { PageTransitionProvider } from "@/components/motion/TransitionProvider";
import { getSiteSettings } from "@/lib/db/queries";
import { getPublicSiteUrl } from "@/lib/env";
import { BRAND_NAME, resolveBranding } from "@/lib/branding";

export const dynamic = "force-dynamic";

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
  const [seo, brandingRaw] = await Promise.all([
    getSiteSettings("seo"),
    getSiteSettings("branding"),
  ]);
  const branding = resolveBranding(brandingRaw);
  const baseUrl = getPublicSiteUrl();

  const title =
    seo?.meta_title || `${BRAND_NAME} – Developer Portfolio | Discipline Beyond Code`;
  const description =
    seo?.meta_description ||
    `Official developer portfolio of ${BRAND_NAME} — Full-Stack Developer, BCA Student, 1st Dan Black Belt in Shorin-Ryu Karate. Based in Chennai, India.`;
  const keywords =
    typeof seo?.keywords === "string"
      ? seo.keywords.split(",").map((k: string) => k.trim()).filter(Boolean)
      : [BRAND_NAME, "Thirukailash", "Full-Stack Developer", "Next.js", "React", "TypeScript"];

  return {
    metadataBase: new URL(baseUrl),
    title,
    description,
    keywords,
    authors: [{ name: branding.site_name || BRAND_NAME }],
    openGraph: {
      title,
      description,
      type: "website",
      url: baseUrl,
      siteName: branding.site_name || BRAND_NAME,
    },
  };
}

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const brandingRaw = await getSiteSettings("branding");
  const initialBranding = resolveBranding(brandingRaw);

  return (
    <html lang="en" suppressHydrationWarning>
      <body
        className={`${inter.variable} ${jetbrainsMono.variable} font-sans antialiased min-h-screen bg-background text-foreground ambient-canvas transition-colors duration-300`}
      >
        <ThemeProvider
          attribute="class"
          defaultTheme="dark"
          enableSystem={false}
          disableTransitionOnChange
        >
          <BrandingProvider initialBranding={initialBranding}>
            <MotionProvider>
              <PageTransitionProvider>
                <BrandLoader />
                {children}
              </PageTransitionProvider>
            </MotionProvider>
          </BrandingProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
