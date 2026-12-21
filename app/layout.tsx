import type { Metadata } from "next";
import { Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";
import { SITE_URL } from "@/lib/areas";

const jakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
  variable: "--font-jakarta",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "Qayam — Verified Boys & Girls Hostels in Peshawar",
    template: "%s | Qayam Peshawar",
  },
  description:
    "Find clean, verified boys and girls hostels in Peshawar — University Road, Abdara Road, University Town, Hayatabad, Board Bazaar & Saddar. Zero commission, direct warden contact.",
  keywords: [
    "hostel in peshawar",
    "boys hostel in peshawar",
    "girls hostel in peshawar",
    "hostel in university road peshawar",
    "hostel in abdara road peshawar",
    "hostel in university town peshawar",
    "hostel in hayatabad peshawar",
    "hostel in board bazaar peshawar",
    "hostel in saddar peshawar",
    "student hostel peshawar",
    "qayam hostels",
  ],
  authors: [{ name: "Qayam" }],
  creator: "Qayam",
  publisher: "Qayam",
  alternates: {
    canonical: "/",
  },
  openGraph: {
    type: "website",
    locale: "en_US",
    url: SITE_URL,
    siteName: "Qayam",
    title: "Qayam — Verified Boys & Girls Hostels in Peshawar",
    description:
      "Simple, direct student hostel search in Peshawar with 0% commission. Compare rent, amenities, and message wardens directly.",
    images: [
      {
        url: "/images/hero-peshawar.jpg",
        width: 1200,
        height: 630,
        alt: "Qayam Verified Hostels in Peshawar",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Qayam — Verified Boys & Girls Hostels in Peshawar",
    description:
      "Find boys & girls hostels in University Road, Abdara Road, University Town, Hayatabad & Saddar. Direct warden contact.",
    images: ["/images/hero-peshawar.jpg"],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
  icons: {
    icon: [
      { url: "/favicon.svg", type: "image/svg+xml" },
      { url: "/favicon.png", type: "image/png" },
    ],
  },
  other: {
    "geo.region": "PK-KP",
    "geo.placename": "Peshawar, Khyber Pakhtunkhwa, Pakistan",
    "geo.position": "34.0151;71.5249",
  },
};

const jsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "WebSite",
      "@id": `${SITE_URL}/#website`,
      url: SITE_URL,
      name: "Qayam",
      description: "Verified boys and girls hostels directory in Peshawar & KPK.",
      potentialAction: {
        "@type": "SearchAction",
        target: `${SITE_URL}/?q={search_term_string}`,
        "query-input": "required name=search_term_string",
      },
    },
    {
      "@type": "Organization",
      "@id": `${SITE_URL}/#organization`,
      name: "Qayam",
      url: SITE_URL,
      logo: `${SITE_URL}/favicon.png`,
      address: {
        "@type": "PostalAddress",
        streetAddress: "Main University Road",
        addressLocality: "Peshawar",
        addressRegion: "Khyber Pakhtunkhwa",
        postalCode: "25000",
        addressCountry: "PK",
      },
      areaServed: [
        "Peshawar",
        "University Road Peshawar",
        "Abdara Road Peshawar",
        "University Town Peshawar",
        "Hayatabad Peshawar",
        "Board Bazaar Peshawar",
        "Saddar Peshawar",
      ],
    },
  ],
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={jakarta.variable}>
      <body className="min-h-screen bg-canvas text-ink antialiased selection:bg-brand-soft selection:text-brand">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
        {children}
      </body>
    </html>
  );
}
