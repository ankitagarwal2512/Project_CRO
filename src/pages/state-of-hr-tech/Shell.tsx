import { useEffect, type ReactNode } from "react";
import { NavBar, TopStripe } from "../salary-calculator/Chrome";
import HomeFooter from "../salary-calculator/HomeFooter";
import BackToTop from "../salary-calculator/BackToTop";
import millerHeadline from "./fonts/MillerHeadline-SemiBold.otf";

/* What the State of HR Tech pages share: the site header and footer, the inner-page
   breadcrumb, the page title/description, and the Miller Headline face for main headings.

   "Miller Headline Bd" is the name hrone.cloud uses and is taken from the visitor's machine
   when installed; otherwise the bundled Miller Headline SemiBold ("Miller Headline Web") is
   used (no upright Bold file was available to bundle). */
export const MILLER = "font-['Miller_Headline_Bd','Miller_Headline_Web',Georgia,serif]";

export const RESEARCH_URL = "https://www.hrone.cloud/research/";
export const REPORT_URL = "/state-of-hr-tech";

export type Crumb = { label: string; href?: string };

export function Breadcrumb({ trail }: { trail: Crumb[] }) {
  return (
    <nav aria-label="Breadcrumb" className="text-[13px] text-[var(--muted)]">
      <ol className="flex flex-wrap items-center gap-1.5">
        {trail.map((c, i) => (
          <li key={c.label} className="flex items-center gap-1.5">
            {i > 0 && <span aria-hidden>›</span>}
            {c.href ? (
              <a href={c.href} className="hover:text-[var(--green)]">{c.label}</a>
            ) : (
              <span aria-current="page" className="text-[var(--ink)]">{c.label}</span>
            )}
          </li>
        ))}
      </ol>
    </nav>
  );
}

/* the handoff's scripts expect a static page: run each once, after its HTML is in the DOM
   (the guard keeps StrictMode's second mount from binding every listener twice) */
const ran = new Set<string>();
export function useRunOnce(key: string, code: string) {
  useEffect(() => {
    if (ran.has(key)) return;
    ran.add(key);
    new Function(code)();
  }, [key, code]);
}

export default function Shell({ title, description, children }: { title: string; description: string; children: ReactNode }) {
  useEffect(() => {
    document.title = title;
    let meta = document.querySelector<HTMLMetaElement>('meta[name="description"]');
    if (!meta) {
      meta = document.createElement("meta");
      meta.name = "description";
      document.head.appendChild(meta);
    }
    meta.content = description;
  }, [title, description]);

  return (
    <div className="min-h-full">
      <style>{`@font-face{font-family:"Miller Headline Web";src:url(${millerHeadline}) format("opentype");font-weight:600 800;font-style:normal;font-display:swap}`}</style>
      {/* main-header-container: the class hrone.cloud's header has, which the report's CSS hides
          while its section nav is pinned (body.rr-nav-fixed) */}
      <header className="main-header-container sticky top-0 z-50">
        <TopStripe />
        <NavBar />
      </header>

      {children}

      <div id="site-footer">
        <HomeFooter />
      </div>
      <BackToTop focusId="page-title" footerId="site-footer" />
    </div>
  );
}
