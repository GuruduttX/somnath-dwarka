"use client";

import Image from "@/src/components/shared/Img";
import Link from "next/link";
import dynamic from "next/dynamic";
import { useState, useEffect, useRef, useMemo } from "react";
import { usePathname } from "next/navigation";
import { Menu, X, Phone, ChevronDown, Search, ArrowRight, MessageCircle } from "lucide-react";
import type { SiteChrome } from "@/src/lib/cms-groups/site";
import { MEGA_MENU } from "@/src/config/routes";
import { SEARCH_INDEX } from "@/src/config/searchIndex";
import { useContact } from "@/src/components/shared/SiteContentProvider";
import { telLink, waLink } from "@/src/lib/contact";

const CommonEnquiryForm = dynamic(() => import("./CommanEnquiryForm"), { ssr: false });

type NavLink = { label: string; url: string; icon: string };
type NavGroup = { label: string; icon: string; children: NavLink[] };
type NavMega = { label: string; url: string; mega: true };
type NavItem = NavLink | NavGroup | NavMega;

const isGroup = (item: NavItem): item is NavGroup => "children" in item;
const isMega = (item: NavItem): item is NavMega => "mega" in item;

const toLink = (n: { label: string; path: string; icon: string }): NavLink => ({
  label: n.label,
  url: n.path,
  icon: n.icon || "",
});

/** The tour-package hub gets the four-column mega menu (MEGA_MENU in config/routes.ts). */
const MEGA_PATH = "/somnath-dwarka-tour-package/";

/**
 * Primary hubs from the CMS (page "site-chrome"), the destinations dropdown
 * after the entry named in the CMS, and the tours entry turned into a mega
 * menu, as on experiencemyindia.com.
 */
function buildNavItems(nav: SiteChrome["nav"]): NavItem[] {
  const group: NavGroup = { label: nav.destinationsLabel, icon: nav.destinationsIcon || "", children: nav.destinations.map(toLink) };
  const items: NavItem[] = [];
  let placed = !nav.destinations.length;
  for (const n of nav.primary) {
    if (n.path === MEGA_PATH) items.push({ label: n.label, url: n.path, mega: true });
    else items.push(toLink(n));
    if (!placed && n.label === nav.destinationsAfter) {
      items.push(group);
      placed = true;
    }
  }
  if (!placed) items.push(group);
  return items;
}

const normalizePath = (path: string) => (path === "/" ? path : path.replace(/\/+$/, ""));

const isActivePath = (itemUrl: string, pathname: string) => {
  const currentPath = normalizePath(pathname);
  const targetPath = normalizePath(itemUrl);
  if (targetPath === "/") return currentPath === "/";
  return currentPath === targetPath || currentPath.startsWith(`${targetPath}/`);
};

/**
 * Site header in the Experience My India pattern: a full-width white bar with
 * a hairline under it, logo left, the hub menu, a "Where to?" search, the
 * helpline and one orange action. It is sticky (in the page flow), so pages no
 * longer reserve space for a floating bar.
 */
export default function NavbarClient({ nav }: { nav: SiteChrome["nav"] }) {
  const pathname = usePathname();
  const contact = useContact();
  const navItems = useMemo(() => buildNavItems(nav), [nav]);

  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [openGroup, setOpenGroup] = useState<string | null>(null);
  const [openMobileGroups, setOpenMobileGroups] = useState<string[]>([]);
  /** Hover-open only where hovering is real; on touch a tap fires mouseenter then click. */
  const [canHover, setCanHover] = useState(false);

  // Close menus on route change (also browser back/forward).
  const [lastPathname, setLastPathname] = useState(pathname);
  if (lastPathname !== pathname) {
    setLastPathname(pathname);
    setOpenGroup(null);
    setIsSearchOpen(false);
    setIsMobileMenuOpen(false);
  }

  const headerRef = useRef<HTMLElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const q = window.matchMedia("(hover: hover) and (pointer: fine)");
    const sync = () => setCanHover(q.matches);
    sync();
    q.addEventListener("change", sync);
    return () => q.removeEventListener("change", sync);
  }, []);

  useEffect(() => {
    const onResize = () => {
      if (window.innerWidth >= 1024) setIsMobileMenuOpen(false);
    };
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, []);

  // Lock page scroll while the mobile sheet or the search panel is open.
  const locked = isMobileMenuOpen || isSearchOpen;
  useEffect(() => {
    if (!locked) return;
    const { documentElement: html, body } = document;
    const prev = { h: html.style.overflow, b: body.style.overflow };
    html.style.overflow = "hidden";
    body.style.overflow = "hidden";
    return () => {
      html.style.overflow = prev.h;
      body.style.overflow = prev.b;
    };
  }, [locked]);

  // Outside click and Escape close whatever is open.
  useEffect(() => {
    if (!openGroup && !isSearchOpen && !isMobileMenuOpen) return;
    const onDown = (e: MouseEvent) => {
      if (headerRef.current && !headerRef.current.contains(e.target as Node)) {
        setOpenGroup(null);
        setIsMobileMenuOpen(false);
      }
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpenGroup(null);
        setIsSearchOpen(false);
        setIsMobileMenuOpen(false);
      }
    };
    document.addEventListener("mousedown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [openGroup, isSearchOpen, isMobileMenuOpen]);

  useEffect(() => {
    if (isSearchOpen) searchInputRef.current?.focus();
  }, [isSearchOpen]);

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return SEARCH_INDEX.filter((s) => s.popular).slice(0, 8);
    const words = q.split(/\s+/);
    return SEARCH_INDEX.filter((s) => {
      const hay = `${s.label} ${s.group} ${s.keywords ?? ""}`.toLowerCase();
      return words.every((w) => hay.includes(w));
    }).slice(0, 10);
  }, [query]);

  const closeAll = () => {
    setIsMobileMenuOpen(false);
    setOpenGroup(null);
    setIsSearchOpen(false);
  };

  const toggleMobileGroup = (label: string) =>
    setOpenMobileGroups((p) => (p.includes(label) ? p.filter((l) => l !== label) : [...p, label]));

  const itemActive = (item: NavItem) =>
    isGroup(item) ? item.children.some((c) => isActivePath(c.url, pathname)) : isActivePath(item.url, pathname);

  const desktopItemClass = (active: boolean, open: boolean) =>
    `relative flex h-[72px] items-center gap-1 whitespace-nowrap px-2.5 xl:px-3 text-[15px] font-semibold transition-colors duration-150
     ${active || open ? "text-[#1a1a1a]" : "text-[#3f4451] hover:text-[#1a1a1a]"}
     after:absolute after:inset-x-2.5 after:bottom-0 after:h-[3px] after:rounded-t after:bg-[#ff5b00] after:transition-transform after:duration-150 after:origin-left
     ${active ? "after:scale-x-100" : "after:scale-x-0 hover:after:scale-x-100"}`;

  return (
    <>
      <CommonEnquiryForm open={isFormOpen} onClose={() => setIsFormOpen(false)} defaultService="General Enquiry" />

      <header
        ref={headerRef}
        id="site-header"
        className="sticky top-0 z-50 w-full border-b border-[#eeece8] bg-white shadow-[0_1px_0_#eeece8]"
      >
        <div className="mx-auto flex h-16 max-w-[1280px] items-center gap-3 px-4 md:h-[72px] md:px-6 lg:gap-5">
          {/* Logo */}
          <Link href="/" className="flex shrink-0 items-center" aria-label="Somnath Dwarka Tour Package, home">
            <Image
              src="/images/Experience_my_India.webp"
              height={44}
              width={144}
              alt="Experience My India"
              className="h-9 w-auto object-contain md:h-10"
              loading="eager"
            />
          </Link>

          {/* Desktop menu */}
          <nav aria-label="Main" className="hidden min-w-0 items-center lg:flex">
            {navItems.map((item) => {
              const active = itemActive(item);
              const open = openGroup === item.label;
              if (isMega(item) || isGroup(item)) {
                return (
                  <div
                    key={item.label}
                    className={isMega(item) ? "" : "relative"}
                    onMouseEnter={canHover ? () => setOpenGroup(item.label) : undefined}
                    onMouseLeave={canHover ? () => setOpenGroup(null) : undefined}
                  >
                    <button
                      type="button"
                      onClick={() => setOpenGroup(open ? null : item.label)}
                      aria-expanded={open}
                      aria-haspopup="true"
                      className={`${desktopItemClass(active, open)} cursor-pointer`}
                    >
                      <span>{item.label}</span>
                      <ChevronDown size={15} aria-hidden="true" className={`transition-transform ${open ? "rotate-180" : ""}`} />
                    </button>

                    {isMega(item) ? (
                      <div
                        className={`absolute inset-x-0 top-full z-50 border-t border-[#eeece8] bg-white shadow-[0_16px_32px_rgba(26,43,73,0.10)] transition-opacity duration-150
 ${open ? "visible opacity-100" : "pointer-events-none invisible opacity-0"}`}
                      >
                        <div className="mx-auto grid max-w-[1280px] grid-cols-5 gap-8 px-6 py-8">
                          {MEGA_MENU.map((col) => (
                            <div key={col.heading}>
                              <p className="mb-3 text-[12px] font-bold uppercase tracking-[0.08em] text-[#63687a]">{col.heading}</p>
                              <ul className="space-y-1">
                                {col.links.map((l) => (
                                  <li key={l.path}>
                                    <Link
                                      href={l.path}
                                      onClick={closeAll}
                                      className="block rounded-lg px-2 py-1.5 -mx-2 text-[15px] font-semibold text-[#1a1a1a] hover:bg-[#f5f3ef]"
                                    >
                                      {l.label}
                                    </Link>
                                  </li>
                                ))}
                              </ul>
                            </div>
                          ))}
                          <div className="rounded-xl bg-[#fff1e8] p-5">
                            <p className="text-[17px] font-extrabold leading-snug text-[#1a2b49]">Not sure which tour fits?</p>
                            <p className="mt-1.5 text-[14px] leading-relaxed text-[#3f4451]">
                              Tell us your dates and group. A local specialist sends a written plan and price.
                            </p>
                            <button
                              type="button"
                              onClick={() => {
                                closeAll();
                                setIsFormOpen(true);
                              }}
                              className="mt-4 inline-flex h-10 cursor-pointer items-center gap-1.5 rounded-full bg-[#ff5b00] px-4 text-[14px] font-bold text-white hover:bg-[#eb5200]"
                            >
                              Get a free quote <ArrowRight size={15} aria-hidden="true" />
                            </button>
                          </div>
                        </div>
                        <div className="border-t border-[#eeece8]">
                          <div className="mx-auto flex max-w-[1280px] items-center justify-between px-6 py-3">
                            <Link href={item.url} onClick={closeAll} className="text-[14px] font-bold text-[#1a1a1a] underline underline-offset-4">
                              All Somnath Dwarka tour packages
                            </Link>
                            <span className="text-[13px] text-[#63687a]">Private car and driver · named hotels · no payment until you approve</span>
                          </div>
                        </div>
                      </div>
                    ) : (
                      <div
                        className={`absolute left-0 top-full z-50 w-60 pt-1 transition-opacity duration-150
 ${open ? "visible opacity-100" : "pointer-events-none invisible opacity-0"}`}
                      >
                        <div className="rounded-xl border border-[#eeece8] bg-white p-2 shadow-[0_12px_28px_rgba(26,43,73,0.12)]">
                          {(item as NavGroup).children.map((child) => {
                            const ca = isActivePath(child.url, pathname);
                            return (
                              <Link
                                key={child.label}
                                href={child.url}
                                onClick={closeAll}
                                aria-current={ca ? "page" : undefined}
                                className={`block rounded-lg px-3 py-2.5 text-[15px] font-semibold ${ca ? "bg-[#fff1e8] text-[#c24400]" : "text-[#1a1a1a] hover:bg-[#f5f3ef]"}`}
                              >
                                {child.label}
                              </Link>
                            );
                          })}
                        </div>
                      </div>
                    )}
                  </div>
                );
              }
              return (
                <Link
                  key={item.label}
                  href={item.url}
                  onClick={closeAll}
                  aria-current={active ? "page" : undefined}
                  className={desktopItemClass(active, false)}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>

          {/* Right side */}
          <div className="ml-auto flex items-center gap-2 md:gap-3">
            <button
              type="button"
              onClick={() => setIsSearchOpen(true)}
              className="hidden h-11 w-[230px] cursor-pointer items-center gap-2 rounded-full border border-[#dcdfe4] bg-white pl-4 pr-1.5 text-left text-[14px] text-[#63687a] hover:border-[#c6cad2] 2xl:flex"
            >
              <Search size={17} aria-hidden="true" className="text-[#1a1a1a]" />
              <span className="flex-1 truncate">Where to? Try &quot;Dwarka&quot;</span>
              <span className="rounded-full bg-[#ff5b00] px-3 py-1.5 text-[13px] font-bold text-white">Search</span>
            </button>
            <button
              type="button"
              onClick={() => setIsSearchOpen(true)}
              aria-label="Search"
              className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-full text-[#1a1a1a] hover:bg-[#f5f3ef] 2xl:hidden"
            >
              <Search size={20} aria-hidden="true" />
            </button>

            <a
              href={telLink(contact)}
              className="hidden items-center gap-1.5 text-[14px] font-semibold text-[#1a1a1a] hover:text-[#c24400] xl:flex"
            >
              <Phone size={16} aria-hidden="true" />
              <span>{contact.phoneDisplay}</span>
            </a>

            <button
              type="button"
              onClick={() => setIsFormOpen(true)}
              className="hidden h-10 cursor-pointer items-center rounded-full bg-[#ff5b00] px-5 text-[14px] font-bold text-white transition-colors hover:bg-[#eb5200] active:bg-[#cc4700] sm:flex"
            >
              Plan my trip
            </button>

            <button
              type="button"
              onClick={() => setIsMobileMenuOpen((v) => !v)}
              className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-full text-[#1a1a1a] hover:bg-[#f5f3ef] lg:hidden"
              aria-label={isMobileMenuOpen ? "Close menu" : "Open menu"}
              aria-expanded={isMobileMenuOpen}
            >
              {isMobileMenuOpen ? <X size={22} /> : <Menu size={22} />}
            </button>
          </div>
        </div>

        {/* Mobile sheet */}
        {isMobileMenuOpen && (
          <div className="absolute inset-x-0 top-full h-[calc(100dvh-64px)] overflow-y-auto border-t border-[#eeece8] bg-white lg:hidden">
            <nav aria-label="Main" className="px-4 py-3">
              {navItems.map((item) => {
                const active = itemActive(item);
                if (isMega(item) || isGroup(item)) {
                  const expanded = openMobileGroups.includes(item.label);
                  const links = isMega(item)
                    ? [{ label: "All Somnath Dwarka packages", url: item.url }, ...MEGA_MENU.slice(0, 3).flatMap((c) => c.links.map((l) => ({ label: l.label, url: l.path })))]
                    : item.children.map((c) => ({ label: c.label, url: c.url }));
                  return (
                    <div key={item.label} className="border-b border-[#eeece8]">
                      <button
                        type="button"
                        onClick={() => toggleMobileGroup(item.label)}
                        aria-expanded={expanded}
                        className={`flex w-full cursor-pointer items-center justify-between py-4 text-[17px] font-bold ${active ? "text-[#c24400]" : "text-[#1a1a1a]"}`}
                      >
                        {item.label}
                        <ChevronDown size={18} aria-hidden="true" className={`transition-transform ${expanded ? "rotate-180" : ""}`} />
                      </button>
                      {expanded && (
                        <ul className="pb-3">
                          {links.map((l) => (
                            <li key={l.url}>
                              <Link
                                href={l.url}
                                onClick={closeAll}
                                className={`block rounded-lg px-3 py-2.5 text-[15px] font-semibold ${isActivePath(l.url, pathname) ? "bg-[#fff1e8] text-[#c24400]" : "text-[#3f4451]"}`}
                              >
                                {l.label}
                              </Link>
                            </li>
                          ))}
                        </ul>
                      )}
                    </div>
                  );
                }
                return (
                  <Link
                    key={item.label}
                    href={item.url}
                    onClick={closeAll}
                    aria-current={active ? "page" : undefined}
                    className={`block border-b border-[#eeece8] py-4 text-[17px] font-bold ${active ? "text-[#c24400]" : "text-[#1a1a1a]"}`}
                  >
                    {item.label}
                  </Link>
                );
              })}
            </nav>
            <div className="space-y-2.5 px-4 pb-8 pt-2">
              <button
                type="button"
                onClick={() => {
                  closeAll();
                  setIsFormOpen(true);
                }}
                className="flex h-12 w-full cursor-pointer items-center justify-center rounded-full bg-[#ff5b00] text-[15px] font-bold text-white"
              >
                Plan my trip
              </button>
              <div className="grid grid-cols-2 gap-2.5">
                <a href={telLink(contact)} className="flex h-12 items-center justify-center gap-2 rounded-full border border-[#dcdfe4] text-[15px] font-bold text-[#1a1a1a]">
                  <Phone size={17} aria-hidden="true" /> Call
                </a>
                <a
                  href={waLink(contact, "Hi, I want to plan a Somnath Dwarka trip")}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex h-12 items-center justify-center gap-2 rounded-full border border-[#dcdfe4] text-[15px] font-bold text-[#1a1a1a]"
                >
                  <MessageCircle size={17} aria-hidden="true" /> WhatsApp
                </a>
              </div>
            </div>
          </div>
        )}

        {/* Search panel */}
        {isSearchOpen && (
          <div className="fixed inset-0 z-[60] bg-[rgba(26,43,73,0.35)]" onMouseDown={() => setIsSearchOpen(false)}>
            <div
              className="mx-auto mt-0 w-full max-w-[720px] bg-white p-4 shadow-[0_20px_48px_rgba(26,43,73,0.18)] md:mt-6 md:rounded-xl md:p-5"
              onMouseDown={(e) => e.stopPropagation()}
              role="dialog"
              aria-label="Search the site"
            >
              <div className="flex items-center gap-2 rounded-full border border-[#c6cad2] px-4 focus-within:border-[#1a2b49]">
                <Search size={18} aria-hidden="true" className="text-[#1a1a1a]" />
                <input
                  ref={searchInputRef}
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder='Where to? Try "Dwarka", "taxi" or "3 days"'
                  className="h-12 flex-1 bg-transparent text-[16px] text-[#1a1a1a] placeholder:text-[#63687a] outline-none"
                  aria-label="Search"
                />
                <button type="button" onClick={() => setIsSearchOpen(false)} aria-label="Close search" className="cursor-pointer p-1 text-[#63687a]">
                  <X size={18} />
                </button>
              </div>
              <p className="mb-1 mt-4 px-1 text-[12px] font-bold uppercase tracking-[0.08em] text-[#63687a]">
                {query.trim() ? "Results" : "Popular"}
              </p>
              <ul className="max-h-[60vh] overflow-y-auto">
                {results.length ? (
                  results.map((r) => (
                    <li key={r.path}>
                      <Link
                        href={r.path}
                        onClick={closeAll}
                        className="flex items-center justify-between gap-3 rounded-lg px-2 py-2.5 hover:bg-[#f5f3ef]"
                      >
                        <span className="text-[15px] font-semibold text-[#1a1a1a]">{r.label}</span>
                        <span className="shrink-0 text-[12px] font-semibold text-[#63687a]">{r.group}</span>
                      </Link>
                    </li>
                  ))
                ) : (
                  <li className="px-2 py-3 text-[14px] text-[#63687a]">
                    Nothing matched. Try a place, like &quot;Gir&quot; or &quot;Kutch&quot;, or{" "}
                    <button
                      type="button"
                      onClick={() => {
                        closeAll();
                        setIsFormOpen(true);
                      }}
                      className="cursor-pointer font-bold text-[#c24400] underline"
                    >
                      ask a specialist
                    </button>
                    .
                  </li>
                )}
              </ul>
            </div>
          </div>
        )}
      </header>
    </>
  );
}
