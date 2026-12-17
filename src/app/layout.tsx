import type { Metadata } from "next";
import { Urbanist } from "next/font/google";
import Script from "next/script";
import "./globals.css";
import { SITE_URL, BRAND, IS_STAGING } from "@/src/config/site";
import { ATLAS_LEAD } from "@/src/lib/crm/atlasLead";
import { R2_ORIGIN } from "@/src/lib/imageHost";
import { organizationSchema, websiteSchema, localBusinessSchema } from "@/src/lib/seo";
import JsonLd from "@/src/components/seo/JsonLd";
import Analytics from "@/src/components/seo/Analytics";
import SuppressPrefetchFetchErrors from "@/src/components/shared/SuppressPrefetchFetchErrors";
import PublicChrome from "@/src/components/shared/PublicChrome";
import { getPageContent } from "@/src/lib/pages/getPageContent";
import { SITE_CHROME, ENQUIRY_POPUP, CTA_BAND } from "@/src/lib/cms-groups/site";
import { getContact } from "@/src/lib/pages/siteSettings";
import SiteContentProvider from "@/src/components/shared/SiteContentProvider";

/**
 * Urbanist, the Experience My India house face (same family the parent site
 * uses), so both sites read as one brand. A variable font: one file covers the
 * 400 body copy and the 800-900 headings. Preloaded so the swap does not
 * re-flow the hero text (CLS).
 */
const urbanist = Urbanist({
  subsets: ["latin"],
  variable: "--font-urbanist",
  display: "swap",
  preload: true,
});

/**
 * Sitewide defaults. Staging is noindex sitewide (SOP §15); production is
 * index,follow by default — per-page noindex comes from each page's metadata.
 */
export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: `${BRAND.name} | Itinerary, Cab & Hotel`,
    template: `%s — ${BRAND.shortName}`,
  },
  description: BRAND.tagline,
  robots: IS_STAGING
    ? { index: false, follow: false }
    : { index: true, follow: true },
  // Fallback social card. Every public page overrides this via buildMetadata();
  // this is what any route that ships without its own metadata inherits, so a
  // shared link is never a bare URL with no preview.
  openGraph: {
    type: "website",
    siteName: BRAND.name,
    locale: "en_IN",
    url: `${SITE_URL}/`,
    title: `${BRAND.name} | Itinerary, Cab & Hotel`,
    description: BRAND.tagline,
    images: [{ url: BRAND.ogImage, width: 1200, height: 630, alt: BRAND.name }],
  },
  verification: { google: "-C-Gqu2pe6Hgv-V28-gjYJFIqLdOcrPoGKamqQeM6i0" },
  twitter: {
    card: "summary_large_image",
    title: `${BRAND.name} | Itinerary, Cab & Hotel`,
    description: BRAND.tagline,
    images: [BRAND.ogImage],
  },
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  // Footer and sticky-bar copy are CMS-editable (page "site-chrome").
  const [chrome, contact, enquiryPopup, ctaBand] = await Promise.all([
    getPageContent(SITE_CHROME),
    getContact(),
    getPageContent(ENQUIRY_POPUP),
    getPageContent(CTA_BAND),
  ]);
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        {/* No Google Fonts preconnect: Urbanist is self-hosted by next/font, so
            those early connections were opened and never used. */}
        <link rel="dns-prefetch" href="https://www.googletagmanager.com" />
        {/* Site photos load straight from the R2 bucket. (Cloudinary images
            went through /_next/image, so the browser never connected there.) */}
        {R2_ORIGIN && <link rel="dns-prefetch" href={R2_ORIGIN} />}
      </head>
      <body className={`${urbanist.variable} ${urbanist.className} antialiased`} suppressHydrationWarning>
        <JsonLd
          data={[organizationSchema(contact), websiteSchema(), localBusinessSchema(contact)]}
        />
        <SuppressPrefetchFetchErrors />
        <SiteContentProvider value={{ contact, enquiryPopup, ctaBand }}>
          {children}
          {/* Footer + sticky call/WhatsApp bar + lazy lead popup, hidden on the admin surface. */}
          <PublicChrome chrome={{ footer: chrome.footer, stickyBar: chrome.stickyBar }} />
        </SiteContentProvider>
        <Analytics />
        <Script id="ms-clarity" strategy="afterInteractive">
          {`(function(c,l,a,r,i,t,y){c[a]=c[a]||function(){(c[a].q=c[a].q||[]).push(arguments)};t=l.createElement(r);t.async=1;t.src="https://www.clarity.ms/tag/"+i;y=l.getElementsByTagName(r)[0];y.parentNode.insertBefore(t,y);})(window,document,"clarity","script","zsktdd1say");`}
        </Script>
        {/* CRM lead capture — the enquiry forms send through it (src/lib/crm/atlasLead.ts). */}
        <Script
          src={ATLAS_LEAD.scriptSrc}
          data-key={ATLAS_LEAD.key}
          data-api={ATLAS_LEAD.api}
          strategy="lazyOnload"
        />
      </body>
    </html>
  );
}
