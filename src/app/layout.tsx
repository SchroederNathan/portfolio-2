import { ThemeProvider } from "@/components/theme-provider";
import LightRaysWrapper from "@/components/ui/light-rays-wrapper";
import { Analytics } from "@vercel/analytics/next";
import type { Metadata } from "next";
import localFont from "next/font/local";
import "./exposure-fonts.css";
import "./globals.css";

const satoshi = localFont({
  src: "../../public/fonts/satoshi/Satoshi-Variable.ttf",
  weight: "100 900",
  style: "normal",
  variable: "--font-satoshi",
  display: "swap",
});

const exposure = localFont({
  src: [
    {
      path: "../../public/fonts/exposure/ExposureTrial[0].otf",
      style: "normal",
    },
    {
      path: "../../public/fonts/exposure/ExposureItalicTrial[0].otf",
      style: "italic",
    },
  ],
  variable: "--font-exposure",
  display: "swap",
  preload: false,
});

export const metadata: Metadata = {
  metadataBase: new URL("https://nathanschroeder.dev"),
  title: {
    default: "Nathan Schroeder — Software Engineer & UI/UX Designer",
    template: "%s — Nathan Schroeder",
  },
  description:
    "Developer Success Engineer at Expo. Software engineer and UI/UX designer specializing in React Native. I build apps used by hundreds of thousands of people.",
  authors: [{ name: "Nathan Schroeder" }],
  openGraph: {
    title: "Nathan Schroeder — Software Engineer & UI/UX Designer",
    description:
      "Developer Success Engineer at Expo. Software engineer and UI/UX designer specializing in React Native.",
    url: "https://nathanschroeder.dev",
    siteName: "Nathan Schroeder",
    type: "website",
    locale: "en_US",
    images: [
      {
        url: "/og.png",
        width: 1200,
        height: 630,
        alt: "Nathan Schroeder — Software Engineer & UI/UX Designer",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Nathan Schroeder — Software Engineer & UI/UX Designer",
    description:
      "Developer Success Engineer at Expo. Software engineer and UI/UX designer specializing in React Native.",
    creator: "@nater02",
    images: ["/og.png"],
  },
  icons: {
    icon: [
      { url: "/favicon/favicon.ico", sizes: "any" },
      { url: "/favicon/favicon-16x16.png", sizes: "16x16", type: "image/png" },
      { url: "/favicon/favicon-32x32.png", sizes: "32x32", type: "image/png" },
    ],
    apple: "/favicon/apple-touch-icon.png",
  },
  manifest: "/favicon/site.webmanifest",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        {/* Preconnect to Apple CDN used for music card album artwork */}
        <link rel="preconnect" href="https://is1-ssl.mzstatic.com" />
        <link rel="dns-prefetch" href="https://is1-ssl.mzstatic.com" />
        <link
          rel="preload"
          href="/fonts/exposure/ExposureTrial[-50].otf"
          as="font"
          type="font/otf"
          crossOrigin="anonymous"
        />
        <link
          rel="preload"
          href="/fonts/exposure/ExposureItalicTrial[-30].otf"
          as="font"
          type="font/otf"
          crossOrigin="anonymous"
        />
      </head>
      <body className={`${satoshi.variable} ${exposure.variable}`}>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify([
              {
                "@context": "https://schema.org",
                "@type": "Person",
                name: "Nathan Schroeder",
                url: "https://nathanschroeder.dev",
                jobTitle: "Developer Success Engineer",
                worksFor: {
                  "@type": "Organization",
                  name: "Expo",
                  url: "https://expo.dev",
                },
                description:
                  "Developer Success Engineer at Expo. Software engineer and UI/UX designer specializing in React Native. I build apps used by hundreds of thousands of people.",
                knowsAbout: [
                  "React Native",
                  "Expo",
                  "Next.js",
                  "UI/UX Design",
                  "TypeScript",
                  "Laravel",
                  "Tailwind CSS",
                ],
                sameAs: [
                  "https://github.com/SchroederNathan",
                  "https://www.linkedin.com/in/nathan-schroeder-a40aa2210/",
                  "https://x.com/nater02",
                  "https://www.instagram.com/nathanschroederr/",
                ],
              },
              {
                "@context": "https://schema.org",
                "@type": "WebSite",
                name: "Nathan Schroeder",
                url: "https://nathanschroeder.dev",
                description:
                  "Portfolio of Nathan Schroeder — software developer and UI/UX designer.",
                author: {
                  "@type": "Person",
                  name: "Nathan Schroeder",
                },
              },
            ]),
          }}
        />
        <ThemeProvider
          attribute="class"
          defaultTheme="system"
          enableSystem
        >
          <div className="fixed inset-0 pointer-events-none z-0">
            <LightRaysWrapper />
          </div>
          {children}
        </ThemeProvider>
        <Analytics />
      </body>
    </html>
  );
}
