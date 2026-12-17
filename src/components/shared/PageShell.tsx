import Navbar from "@/src/utils/Navbar";
import JsonLd from "@/src/components/seo/JsonLd";
import Breadcrumb from "./Breadcrumb";
import { breadcrumbSchema, type Crumb } from "@/src/lib/seo";

/**
 * Standard page frame: the site's floating pill Navbar (shared with the
 * homepage — same component, same nav items, so the whole site has one
 * consistent header), a visible BreadcrumbList (nav) plus its matching
 * JSON-LD, main landmark (skip-link target), footer. Every template uses this
 * so heading order, landmarks and structured breadcrumbs are consistent
 * (SOP §4, §5 DoD, §10).
 *
 * The header is sticky in the page flow (Experience My India pattern), so the
 * visible breadcrumb is always an inline strip right under it (skipped only for
 * a lone "Home" crumb). The matching JSON-LD always renders.
 */
export default function PageShell({
  crumbs,
  children,
  noPaddingTop = false,
  flushHero = false,
  // Grey by default so the crumb stays visible on light-hero pages. Destination
  // templates with a dark image hero pass `lightCrumb` explicitly to keep white.
  lightCrumb = false,
  centerCrumb = false,
  fullWidthCrumb = false,
}: {
  crumbs: Crumb[];
  children: React.ReactNode;
  noPaddingTop?: boolean;
  flushHero?: boolean;
  lightCrumb?: boolean;
  /** Centres the breadcrumb, for templates with a centred hero. */
  centerCrumb?: boolean;
  /** Full-bleed breadcrumb gutters, to line up with full-width page content. */
  fullWidthCrumb?: boolean;
}) {
  const renderCrumb = (crumbs?.length ?? 0) > 1;
  // The header is sticky and sits in the page flow (EMI pattern), so no page
  // reserves room for a floating bar any more and the crumb is always an inline
  // strip right under the header. The old overlay props are kept so existing
  // callers compile; they no longer change the layout.
  void noPaddingTop;
  void flushHero;
  void lightCrumb;
  return (
    <>
      <Navbar />
      <div className="relative">
        {crumbs?.length ? <JsonLd data={breadcrumbSchema(crumbs)} /> : null}
        {renderCrumb ? <Breadcrumb crumbs={crumbs} center={centerCrumb} full={fullWidthCrumb} /> : null}
        <main id="main-content" className="pb-16">
          {children}
        </main>
      </div>
    </>
  );
}
