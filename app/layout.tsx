import type { Metadata, Viewport } from "next";
import "./globals.css";
import { ThemeProvider } from "@/components/theme-provider";
import { Toaster } from "@/components/ui/sonner";
import StoreProvider from "@/redux/app/StoreProvider";
import { ScrollToTop } from "@/components/scroll-to-top";
import Script from "next/script";

// ─── Site Constants ───────────────────────────────────────────────────────────
const SITE_URL = "https://www.tierloom.com";
const SITE_NAME = "Tierloom";
const TWITTER_HANDLE = "@tierloom";
const DEFAULT_OG_IMAGE = `https://res.cloudinary.com/dzjujoqyi/image/upload/v1780062275/tierloom/meta-image.avif`;

// ─── Viewport ─────────────────────────────────────────────────────────────────
export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#ffffff" },
    { media: "(prefers-color-scheme: dark)", color: "#0a0a0a" },
  ],
};

// ─── Root Metadata ────────────────────────────────────────────────────────────
export const metadata: Metadata = {
  // ── Core ──────────────────────────────────────────────────────────────────
  metadataBase: new URL(SITE_URL),
  title: {
    default: "Tierloom — Professional Identity & Creator Commerce Platform",
    template: "%s | Tierloom",
  },
  description:
    "Tierloom is a professional identity platform for creators and brands. Build your portfolio, share your work, join brand campaigns, collaborate, and get paid — all in one place. built for the creator economy.",

  // ── Keywords ──────────────────────────────────────────────────────────────
  keywords: [
    "Tierloom",
    "creator platform",
    "brand collaboration platform",
    "creator economy",
    "professional identity for creators",
    "influencer marketing platform",
    "brand campaigns for creators",
    "creator portfolio platform",
    "creator marketplace",
    "brand and creator collaboration",
    "creator monetization",
    "creator profile",
    "paid collaborations",
    "influencer platform free",
    "creator commerce",
    "brand deals for creators",
    "creator payments platform",
    "creator feed",
    "professional creator network",
  ],

  // ── Authors & Publisher ────────────────────────────────────────────────────
  authors: [{ name: "Tierloom", url: SITE_URL }],
  creator: "Tierloom",
  publisher: "Tierloom",

  // ── Canonical & Alternates ────────────────────────────────────────────────
  alternates: {
    canonical: "/",
    languages: {
      "en-US": "/en-US",
      "en-GB": "/en-GB",
    },
  },

  // ── Robots ────────────────────────────────────────────────────────────────
  robots: {
    index: true,
    follow: true,
    nocache: false,
    googleBot: {
      index: true,
      follow: true,
      noimageindex: false,
      "max-video-preview": -1,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },

  // ── Open Graph ────────────────────────────────────────────────────────────
  openGraph: {
    type: "website",
    locale: "en_US",
    url: SITE_URL,
    siteName: SITE_NAME,
    title: "Tierloom — Professional Identity & Creator Commerce Platform",
    description:
      "Build your creator profile, share your work, connect with brands, join paid campaigns, and grow your career. Tierloom is the professional network built for the creator economy.",
    images: [
      {
        url: DEFAULT_OG_IMAGE,
        width: 1200,
        height: 630,
        alt: "Tierloom — Professional Identity & Creator Commerce Platform",
        type: "image/png",
      },
      {
        url: DEFAULT_OG_IMAGE,
        width: 600,
        height: 600,
        alt: "Tierloom",
        type: "image/png",
      },
    ],
  },

  // ── Twitter / X Card ──────────────────────────────────────────────────────
  twitter: {
    card: "summary_large_image",
    site: TWITTER_HANDLE,
    creator: TWITTER_HANDLE,
    title: "Tierloom — Professional Identity & Creator Commerce Platform",
    description:
      "The professional network built for the creator economy. Create your profile, collaborate with brands, and get paid — all on Tierloom.",
    images: [DEFAULT_OG_IMAGE],
  },

  // ── App Links (mobile deep-linking) ───────────────────────────────────────
  appLinks: {
    web: {
      url: SITE_URL,
      should_fallback: true,
    },
  },

  // ── Icons ─────────────────────────────────────────────────────────────────
  icons: {
    icon: [
      { url: "/favicon.ico", sizes: "any" },
      { url: "/icon.svg", type: "image/svg+xml" },
      { url: "/icon-16.png", sizes: "16x16", type: "image/png" },
      { url: "/icon-32.png", sizes: "32x32", type: "image/png" },
      { url: "/icon-192.png", sizes: "192x192", type: "image/png" },
      { url: "/icon-512.png", sizes: "512x512", type: "image/png" },
    ],
    apple: [
      { url: "/apple-icon.png", sizes: "180x180", type: "image/png" },
    ],
    other: [
      { rel: "mask-icon", url: "/safari-pinned-tab.svg", color: "#0a0a0a" },
    ],
  },

  // ── Manifest ──────────────────────────────────────────────────────────────
  manifest: "/manifest.json",

  // ── Category ──────────────────────────────────────────────────────────────
  category: "technology",
};

// ─── JSON-LD Structured Data ──────────────────────────────────────────────────

/** Organization schema — helps Google understand who you are */
const organizationSchema = {
  "@context": "https://schema.org",
  "@type": "Organization",
  "@id": `${SITE_URL}/#organization`,
  name: "Tierloom",
  url: SITE_URL,
  logo: {
    "@type": "ImageObject",
    url: `${SITE_URL}/logo.png`,
    width: 512,
    height: 512,
  },
  sameAs: [
    "https://twitter.com/tierloom",
    "https://www.linkedin.com/company/tierloom",
    "https://www.instagram.com/tierloom",
    // "https://www.youtube.com/@tierloom",
  ],
  contactPoint: [
    {
      "@type": "ContactPoint",
      contactType: "customer support",
      email: "support@tierloom.com",
      availableLanguage: "English",
    },
  ],
};

/** WebSite schema — enables the Google sitelinks search box */
const websiteSchema = {
  "@context": "https://schema.org",
  "@type": "WebSite",
  "@id": `${SITE_URL}/#website`,
  url: SITE_URL,
  name: "Tierloom",
  description:
    "Professional identity and creator commerce platform. Build your creator profile, collaborate with brands, and earn — for free.",
  publisher: { "@id": `${SITE_URL}/#organization` },
  inLanguage: "en-US",
};

/**
 * SoftwareApplication schema — helps Google AI and rich snippets understand
 * what type of product Tierloom is (shows ratings, pricing, platform).
 */
const softwareSchema = {
  "@context": "https://schema.org",
  "@type": "SoftwareApplication",
  "@id": `${SITE_URL}/#app`,
  name: "Tierloom",
  url: SITE_URL,
  applicationCategory: "BusinessApplication",
  operatingSystem: "Web, iOS, Android",
  description:
    "Tierloom is a professional identity and creator commerce platform. Creators build portfolio profiles, post updates, join brand campaigns, collaborate on deals, and receive secure payments — all in one place.",
  offers: [
    {
      "@type": "Offer",
      price: "0",
      priceCurrency: "USD",
      name: "Free Plan",
      description: "Full access to core features — completely free to use.",
    },
    {
      "@type": "Offer",
      price: "TBD",
      priceCurrency: "USD",
      name: "Pro / Premium Subscription",
      description:
        "Extended features for power users — advanced analytics, priority campaign access, and more.",
    },
  ],
  featureList: [
    "Professional creator profile & portfolio",
    "Public creator feed & social posts",
    "Brand campaign discovery & applications",
    "Creator-brand collaboration tools",
    "Integrated payment processing",
    "Campaign analytics & performance tracking",
  ],
  screenshot: `${DEFAULT_OG_IMAGE}`,
  // aggregateRating: {
  //   "@type": "AggregateRating",
  //   ratingValue: "4.8",
  //   ratingCount: "120", // update with real data
  //   bestRating: "5",
  //   worstRating: "1",
  // },
  publisher: { "@id": `${SITE_URL}/#organization` },
};

/**
 * ItemList schema — represents the key sections/links of the site.
 * This can influence Google to show sitelinks (For Brands, For Creators, Login).
 */
const sitelinksSchema = {
  "@context": "https://schema.org",
  "@type": "ItemList",
  name: "Tierloom — Key Sections",
  url: SITE_URL,
  itemListElement: [
    {
      "@type": "ListItem",
      position: 1,
      name: "For Brands",
      description:
        "Launch campaigns, discover creators, and manage brand collaborations on Tierloom.",
      url: `${SITE_URL}/register?role=brand`,
    },
    {
      "@type": "ListItem",
      position: 2,
      name: "For Creators",
      description:
        "Build your professional creator profile, grow your audience, and earn from brand deals.",
      url: `${SITE_URL}/register?role=creator`,
    },
    {
      "@type": "ListItem",
      position: 3,
      name: "Login",
      description: "Sign in to your Tierloom account.",
      url: `${SITE_URL}/login`,
    },
    {
      "@type": "ListItem",
      position: 4,
      name: "Sign Up",
      description: "Create your Tierloom account today.",
      url: `${SITE_URL}/signup`,
    },
  ],
};

/** FAQ schema — boosts chances of appearing in Google AI Overview answers */
const faqSchema = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: [
    {
      "@type": "Question",
      name: "What is Tierloom?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "Tierloom is a professional identity and creator commerce platform — built for the creator economy. Creators build portfolio profiles, post content, join paid brand campaigns, collaborate, and receive payments all in one place.",
      },
    },
    {
      "@type": "Question",
      name: "Is Tierloom free to use?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "Yes. Tierloom is completely free to use. A subscription plan is available for creators and brands that need extended features.",
      },
    },
    {
      "@type": "Question",
      name: "How does Tierloom work for brands?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "Brands on Tierloom can publish campaigns, set collaboration requirements, browse creator profiles, send partnership offers, and manage payments — all within the platform.",
      },
    },
    {
      "@type": "Question",
      name: "How does Tierloom work for creators?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "Creators on Tierloom build a professional profile to showcase their portfolio and experience, post content to a public feed, discover and apply for brand campaigns, and get paid securely through the platform.",
      },
    },
    {
      "@type": "Question",
      name: "Does Tierloom handle payments?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "Yes. Tierloom handles all payments between brands and creators end-to-end, ensuring secure, timely transactions without third-party invoicing.",
      },
    },
    {
      "@type": "Question",
      name: "What makes Tierloom different from other influencer platforms?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "Tierloom combines a professional identity layer with a social feed, brand campaign marketplace, and built-in payments — all for free. It's a complete professional ecosystem for creators, not just a campaign matching tool.",
      },
    },
  ],
};

// ─── Layout Component ─────────────────────────────────────────────────────────
export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className="h-full antialiased" suppressHydrationWarning>
      <head>
        {/* ── Extra meta tags not covered by the Metadata API ── */}

        {/* DNS prefetch for performance (positive ranking signal) */}
        <link rel="dns-prefetch" href="//fonts.googleapis.com" />
        <link rel="dns-prefetch" href="//fonts.gstatic.com" />
        <link rel="dns-prefetch" href="//www.googletagmanager.com" />
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />

        {/* ── JSON-LD Structured Data ── */}
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(organizationSchema) }}
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(websiteSchema) }}
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(softwareSchema) }}
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(sitelinksSchema) }}
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }}
        />

        <Script
          id="site-behaviour-tracking"
          type="text/javascript"
          strategy="afterInteractive"
          dangerouslySetInnerHTML={{
            __html: `
              (function() {
                try {
                  if(window.location && window.location.search && window.location.search.indexOf('capture-sitebehaviour-heatmap') !== -1) {
                    sessionStorage.setItem('capture-sitebehaviour-heatmap', '_');
                  }
                  var sbSiteSecret = '67ce0bf9-bd28-4a87-a9fb-bfcb0f61c133';
                  window.sitebehaviourTrackingSecret = sbSiteSecret;
                  var scriptElement = document.createElement('script');
                  scriptElement.defer = true;
                  scriptElement.id = 'site-behaviour-script-v2';
                  scriptElement.src = 'https://sitebehaviour-cdn.fra1.cdn.digitaloceanspaces.com/index.min.js?sitebehaviour-secret=' + sbSiteSecret;
                  document.head.appendChild(scriptElement);
                } catch (e) {
                  console.error(e);
                }
              })();
            `,
          }}
        />
      </head>

      <body className="flex min-h-full flex-col" suppressHydrationWarning>
        <ThemeProvider>
          <StoreProvider>
            {children}
          </StoreProvider>
          <Toaster />
          <ScrollToTop />
        </ThemeProvider>
      </body>
    </html>
  );
}