import type { Metadata, Viewport } from "next";
import { preload } from "react-dom";
import github from "@/data/github.json";
import { EMAIL, NAME, SITE_URL, projects, socialLinks } from "@/lib/content";
import "./globals.css";

const TITLE = `${NAME} · Aspiring developer from Gujarat, India`;
const DESCRIPTION =
  "Portfolio of Ronak Chavda, a 15-year-old aspiring developer from Gujarat, India: his projects, GitHub activity and how to get in touch.";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: TITLE, template: `%s · ${NAME}` },
  description: DESCRIPTION,
  applicationName: NAME,
  authors: [{ name: NAME, url: SITE_URL }],
  creator: NAME,
  alternates: { canonical: `${SITE_URL}/` },
  keywords: [NAME, "Ronak Chavda developer", "Ronak Chavda portfolio", "Gujarat", "India", "Python", "TypeScript", "three.js"],
  category: "technology",
  formatDetection: { telephone: false, address: false, email: false },
  openGraph: {
    type: "website",
    url: SITE_URL,
    siteName: NAME,
    title: TITLE,
    description: DESCRIPTION,
    locale: "en_IN",
  },
  twitter: {
    card: "summary_large_image",
    title: TITLE,
    description: DESCRIPTION,
    creator: "@RonakChavda_Dev",
    site: "@RonakChavda_Dev",
  },
  appleWebApp: { title: NAME, statusBarStyle: "black-translucent" },
  robots: {
    index: true,
    follow: true,
    googleBot: { index: true, follow: true, "max-image-preview": "large", "max-snippet": -1 },
  },
};

export const viewport: Viewport = {
  themeColor: "#060709",
  colorScheme: "dark",
  width: "device-width",
  initialScale: 1,
};

/*
 * Runs before first paint. `js` reveals controls that need JavaScript.
 * `motion` lets the hero start hidden for its entrance; if the entrance has
 * not started within 2.5 s the class is removed so the content always shows.
 */
const bootScript = `(function(){var d=document.documentElement;d.classList.add('js');
if(!window.matchMedia||!matchMedia('(prefers-reduced-motion: reduce)').matches){d.classList.add('motion');
setTimeout(function(){if(!window.__heroPlayed)d.classList.remove('motion')},2500)}})();`;

const sameAs = socialLinks.filter((s) => s.key !== "discord").map((s) => s.href);

/* Structured data: the page is Ronak's profile page; projects are his public repositories. */
const jsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "WebSite",
      "@id": `${SITE_URL}/#website`,
      url: `${SITE_URL}/`,
      name: NAME,
      inLanguage: "en",
      publisher: { "@id": `${SITE_URL}/#person` },
    },
    {
      "@type": "ProfilePage",
      "@id": `${SITE_URL}/#profile`,
      url: `${SITE_URL}/`,
      name: TITLE,
      description: DESCRIPTION,
      isPartOf: { "@id": `${SITE_URL}/#website` },
      mainEntity: { "@id": `${SITE_URL}/#person` },
      dateModified: github.updated,
    },
    {
      "@type": "Person",
      "@id": `${SITE_URL}/#person`,
      name: NAME,
      url: `${SITE_URL}/`,
      image: `${SITE_URL}/images/ronak-portrait-941.jpg`,
      description: "Aspiring developer from Gujarat, India.",
      email: `mailto:${EMAIL}`,
      address: { "@type": "PostalAddress", addressRegion: "Gujarat", addressCountry: "IN" },
      knowsAbout: ["Python", "TypeScript", "JavaScript", "three.js"],
      sameAs,
    },
    ...projects.map((p) => ({
      "@type": "SoftwareSourceCode",
      name: p.name,
      description: p.description,
      codeRepository: p.repo,
      ...(p.demo ? { url: p.demo } : {}),
      programmingLanguage: p.stack[0],
      author: { "@id": `${SITE_URL}/#person` },
    })),
  ],
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  // One preload per font (React dedupes these; hand-written <link>s were emitted twice)
  preload("/fonts/WorkSans-Regular.woff2", { as: "font", type: "font/woff2", crossOrigin: "" });
  preload("/fonts/WorkSans-SemiBold.woff2", { as: "font", type: "font/woff2", crossOrigin: "" });
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: bootScript }} />
        {sameAs.map((href) => (
          <link key={href} rel="me" href={href} />
        ))}
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      </head>
      <body>
        <a className="skip-link" href="#main">
          Skip to content
        </a>
        {children}
      </body>
    </html>
  );
}
