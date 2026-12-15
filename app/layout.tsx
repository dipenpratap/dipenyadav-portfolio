import type { Metadata, Viewport } from "next";
import "./globals.css";

const TITLE = "Dipendra P. Yadav — Founder & Engineer";
const DESCRIPTION =
  "Founder of Queuella, a multi-tenant queue, booking and POS platform with a native iOS app. Senior data engineer building regulated, enterprise-scale pipelines on AWS.";

export const metadata: Metadata = {
  metadataBase: new URL("https://dipenyadav.com"),
  title: TITLE,
  description: DESCRIPTION,
  alternates: { canonical: "/" },
  authors: [{ name: "Dipendra P. Yadav" }],
  openGraph: {
    title: TITLE,
    description: DESCRIPTION,
    url: "https://dipenyadav.com",
    siteName: "Dipendra P. Yadav",
    locale: "en_US",
    type: "website",
  },
  twitter: { card: "summary_large_image", title: TITLE, description: DESCRIPTION },
};

const PERSON_JSON_LD = {
  "@context": "https://schema.org",
  "@type": "Person",
  name: "Dipendra P. Yadav",
  url: "https://dipenyadav.com",
  image: "https://dipenyadav.com/headshot.jpg",
  jobTitle: "Founder",
  worksFor: { "@type": "Organization", name: "Queuella", url: "https://queuella.com" },
  alumniOf: [
    { "@type": "CollegeOrUniversity", name: "University of Texas at Austin" },
    { "@type": "CollegeOrUniversity", name: "Texas Tech University" },
  ],
  sameAs: ["https://www.linkedin.com/in/dipendra-yadav/", "https://github.com/dipenpratap"],
};

export const viewport: Viewport = { themeColor: "#080f1a" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className="h-full">
      <body className="min-h-full">
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(PERSON_JSON_LD) }} />
        {children}
      </body>
    </html>
  );
}
