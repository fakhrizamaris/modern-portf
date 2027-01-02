import type { Metadata } from "next";
import "./globals.css";
import "./desk.css";
export const metadata: Metadata = {
  // Basic SEO
  title: {
    default: "Fakhri Djamaris | Software Developer, iOS & Machine Learning",
    template: "%s | Fakhri Djamaris",
  },
  description:
    "Portfolio of Fakhri Djamaris, Software Developer in iOS development and machine learning. Alumnus of Apple Developer Academy @ Infinite Learning, Batam, freelance web and ML developer, and Associate Degree graduate in Informatics Engineering from Universitas Sumatera Utara.",
  keywords: [
    "Fakhri Djamaris",
    "Fakhri",
    "Djamaris",
    "iOS Developer",
    "Apple Developer Academy",
    "Infinite Learning",
    "SwiftUI",
    "Machine Learning Engineer",
    "Data Scientist",
    "Web Developer",
    "ML Engineer Indonesia",
    "Bangkit Academy",
    "TensorFlow Developer",
    "USU",
    "Universitas Sumatera Utara",
    "Portfolio",
    "Batam",
    "Medan",
    "Indonesia",
  ],
  authors: [{ name: "Fakhri Djamaris", url: "https://fakhridjamaris.my.id" }],
  creator: "Fakhri Djamaris",
  publisher: "Fakhri Djamaris",

  // Canonical URL
  metadataBase: new URL("https://fakhridjamaris.my.id"),

  // Open Graph for social sharing
  openGraph: {
    title: "Fakhri Djamaris | Software Developer, iOS & Machine Learning",
    description:
      "Software Developer in iOS development and machine learning. Apple Developer Academy alumnus developing iOS apps, web applications and ML services.",
    url: "https://fakhridjamaris.my.id",
    siteName: "Fakhri Djamaris Portfolio",
    images: [
      {
        url: "/images/favicon.png",
        width: 512,
        height: 512,
        alt: "Fakhri Djamaris Logo",
      },
    ],
    locale: "id_ID",
    type: "website",
  },

  // Twitter Card
  twitter: {
    card: "summary_large_image",
    title: "Fakhri Djamaris | Software Developer, iOS & Machine Learning",
    description:
      "Software Developer in iOS development and machine learning, based in Medan.",
    images: ["/images/favicon.png"],
  },

  // Robots
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-video-preview": -1,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },

  // Category
  category: "technology",
};

// JSON-LD Structured Data for better Google understanding
const jsonLd = {
  "@context": "https://schema.org",
  "@type": "Person",
  name: "Fakhri Djamaris",
  url: "https://fakhridjamaris.my.id",
  image: "https://fakhridjamaris.my.id/images/hero-profile.webp",
  sameAs: [
    "https://github.com/fakhrizamaris",
    "https://linkedin.com/in/fakhri-djamaris",
  ],
  jobTitle: "Software Developer",
  worksFor: {
    "@type": "Organization",
    name: "Freelance",
  },
  alumniOf: {
    "@type": "CollegeOrUniversity",
    name: "Universitas Sumatera Utara",
  },
  knowsAbout: [
    "iOS Development",
    "Swift",
    "SwiftUI",
    "ARKit",
    "Machine Learning",
    "TensorFlow",
    "Python",
    "FastAPI",
    "Laravel",
    "Google Cloud Platform",
  ],
  description:
    "Alumnus of Apple Developer Academy @ Infinite Learning, Batam, and Associate Degree graduate in Informatics Engineering from USU. Builds iOS apps with SwiftUI in cross-functional teams, and builds and deploys web applications and machine learning services as a freelance developer.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="id" suppressHydrationWarning>
      <head>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
      </head>
      <body>{children}</body>
    </html>
  );
}
