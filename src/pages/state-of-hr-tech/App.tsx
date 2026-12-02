import { useEffect, useRef, useState } from "react";
import Shell, { Breadcrumb, MILLER, RESEARCH_URL, useRunOnce } from "./Shell";
import "./report.css";
import "./theme.css";
import reportHtml from "./report.html?raw";
import navHtml from "./nav.html?raw";
import reportScript from "./report.js.txt?raw";
import reportSchema from "./report-schema.json";
import { Book } from "@/components/ui/book";
import reportCover from "./assets/report-cover.png";

/* State of HR Tech India 2027, served at /state-of-hr-tech.

   Content: the web team's handoff in "State of HR Tech/state-of-hr-tech-india-2027/",
   unchanged. build.mjs turns it into report.html / report.css (scoped under .rr) /
   report.js.txt; rerun it when those files change. The OCM Score page is OcmScore.tsx.

   Chrome: the site header, breadcrumb and footer used on the other inner pages (Shell.tsx),
   in place of the handoff's own dark report nav.

   Hero: drawn after the printed report's cover (Figma "HR for GenZ Playbook", node 376:7779,
   "Ivory edition"): ivory ground, forest serif title, editorial hairlines, and the report
   itself as a 3D book (components/ui/book.tsx) carrying the final front cover from
   "State of HR Tech/BOOK ASSETS". The cover's grid is the data: one square per respondent,
   389 in all, the 106 who are owned, connected and measured (27%) filled in forest. */

const FOREST = "#0b4a2e";

function Arrow() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <path d="M12 4v12m0 0-5-5m5 5 5-5M5 20h14" />
    </svg>
  );
}

/* The report as a book, the hero's centrepiece, on the hero's own ground.
   - Arrives turned and settles flat (shows it is a book, with depth, before anyone hovers).
   - Floats gently at rest; the contact shadow tightens as it rises.
   - Follows the pointer while it is over the column: opens further to the right, leans
     a little with height, so the page edge and back board come and go with the cursor.
   - Click opens the report form. Reduced motion: flat and still.
   340px wide, centred so the hover growth stays inside the content edges; narrowed to the
   screen on phones (the book takes a pixel width). */
/* First screen on desktop: the site header (122px) and the report bar (64px) sit above the
   hero; the breadcrumb takes 44px plus a 24px gap, and the 49% section's rule sits 64px below
   the hero row. The row fills what is left (100svh - 318px), and the book is sized to fit in
   it with its padding and shadow (60px), at the cover's 893:1263 proportions: 200 to 340px
   wide. Title and the gap above the buttons also scale with height, so on short laptop
   screens (e.g. 1265x631) the text still fits the row and centres against the book. */
const ABOVE_ROW = 318;
const BOOK_CHROME = 60;
const COVER_RATIO = 893 / 1263;

function useBookWidth(max: number, gutter: number) {
  const fit = () => {
    if (typeof window === "undefined") return max;
    const byWidth = Math.min(max, window.innerWidth - gutter);
    if (window.innerWidth < 1024) return byWidth; // stacked layout: width is the limit
    const byHeight = (window.innerHeight - ABOVE_ROW - BOOK_CHROME) * COVER_RATIO;
    return Math.round(Math.max(200, Math.min(byWidth, byHeight)));
  };
  const [w, setW] = useState(fit);
  useEffect(() => {
    const on = () => setW(fit());
    window.addEventListener("resize", on);
    return () => window.removeEventListener("resize", on);
  }, []);
  return w;
}

const REST = 0;
const ARRIVE = -34;

function ReportBook() {
  const width = useBookWidth(340, 64);
  const still = typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const [turn, setTurn] = useState(still ? REST : ARRIVE);
  const [lean, setLean] = useState(0);

  /* arrive turned, then settle */
  useEffect(() => {
    if (still) return;
    const t = window.setTimeout(() => setTurn(REST), 650);
    return () => window.clearTimeout(t);
  }, [still]);

  const follow = (e: React.PointerEvent<HTMLDivElement>) => {
    if (still || e.pointerType !== "mouse") return;
    const r = e.currentTarget.getBoundingClientRect();
    const x = Math.min(1, Math.max(0, (e.clientX - r.left) / r.width));
    const y = Math.min(1, Math.max(0, (e.clientY - r.top) / r.height));
    setTurn(-6 - x * 26); // -6° at the left of the column to -32° at the right
    setLean((0.5 - y) * 8); // ±4°
  };
  const rest = () => {
    setTurn(REST);
    setLean(0);
  };

  return (
    <div className="flex justify-center py-6 lg:py-4" onPointerMove={follow} onPointerLeave={rest}>
      <div className={still ? "relative" : "sohrt-float relative"}>
        <a
          href="#get-report"
          data-open="report"
          data-cta="pdf-hero-book"
          aria-label="Download the full report"
          className="relative z-[1] block rounded-md outline-none focus-visible:ring-2 focus-visible:ring-[#0b4a2e] focus-visible:ring-offset-8 focus-visible:ring-offset-[#fffaf0]"
        >
          <Book cover={reportCover} aspect="893/1263" width={width} depth={18} color="#fffaf0" backColor="#0b4a2e" tilt={turn} hoverTilt={turn} tiltX={lean} />
        </a>
        {/* contact shadow, tightening as the book rises */}
        <span aria-hidden className={`pointer-events-none absolute -bottom-7 left-1/2 h-7 w-[90%] -translate-x-1/2 rounded-[50%] bg-[radial-gradient(closest-side,rgba(11,74,46,.26),transparent)] blur-[3px] ${still ? "" : "sohrt-float-shadow"}`} />
      </div>
    </div>
  );
}

/* the study's particulars, set like a report colophon */
const COLOPHON: [string, string][] = [
  ["Respondents", "389 HR leaders across India"],
  ["Fieldwork", "5 Oct – 19 Nov 2026"],
  ["Lens", "Owned · Connected · Measured"],
  ["Inside", "24 exhibits and 5 moves for 2027"],
];

/* Hero footer, in the cover's editorial manner (type and hairlines, no boxes): the headline
   finding set as type, where 49% and 5% are drawn at sizes that show the gap, and the
   study's particulars as a colophon beside it. */
function HeroNumbers() {
  return (
    <div
      className="sohrt-hero-in mt-14 grid gap-10 border-t pt-8 sm:mt-16 lg:grid-cols-[1.1fr_1fr] lg:gap-20"
      style={{ borderColor: "rgba(11,74,46,.3)", ["--d" as string]: ".32s" }}
    >
      <figure>
        <figcaption className="text-[15px] text-[var(--ink)]">Said their HR tech exceeded expectations</figcaption>
        <div className="mt-5 flex items-end gap-8 sm:gap-12">
          <div>
            <p className="text-[clamp(76px,8.4vw,116px)] font-bold leading-[.8] tracking-[-0.055em]" style={{ color: FOREST }}>49%</p>
            <p className="mt-4 text-[14px] font-semibold leading-[1.35] text-[var(--ink)]">Owned, connected<br />and measured</p>
          </div>
          <div>
            <p className="text-[clamp(34px,3.4vw,46px)] font-bold leading-[.8] tracking-[-0.04em] text-[#8ea597]">5%</p>
            <p className="mt-4 text-[14px] leading-[1.35] text-[var(--muted)]">None of<br />the three</p>
          </div>
        </div>
      </figure>

      <dl className="self-end text-[14px]">
        {COLOPHON.map(([k, v], i) => (
          <div key={k} className={`grid grid-cols-[112px_1fr] gap-4 py-3 ${i ? "border-t border-[#0b4a2e]/12" : "pt-0"}`}>
            <dt className="text-[var(--muted)]">{k}</dt>
            <dd className="text-[var(--ink)]">{v}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}

function Hero() {
  return (
    <section className="relative overflow-hidden bg-[#fffaf0]">
      <style>{`
        .sohrt-hero-in{opacity:0;transform:translateY(14px);animation:sohrt-hero-in .8s cubic-bezier(.22,1,.36,1) forwards;animation-delay:var(--d,0s)}
        @keyframes sohrt-hero-in{to{opacity:1;transform:none}}
        .sohrt-float{animation:sohrt-float 6s ease-in-out infinite}
        .sohrt-float-shadow{animation:sohrt-float-shadow 6s ease-in-out infinite}
        @keyframes sohrt-float{50%{transform:translateY(-10px)}}
        @keyframes sohrt-float-shadow{50%{transform:translateY(10px) scale(.86);opacity:.7}}
        @media (prefers-reduced-motion:reduce){
          .sohrt-hero-in{opacity:1;transform:none;animation:none}
        }
      `}</style>

      <div className="mx-auto max-w-[1200px] px-6 pb-14 pt-6 sm:pb-16">
        <Breadcrumb trail={[{ label: "Home", href: "https://www.hrone.cloud/" }, { label: "Research", href: RESEARCH_URL }, { label: "State of HR Tech India 2027" }]} />

        {/* on desktop the row fills the rest of the first screen (see ABOVE_ROW) */}
        <div className="mt-8 grid items-center gap-12 lg:mt-6 lg:min-h-[calc(100svh-318px)] lg:grid-cols-[1.05fr_1fr] lg:gap-16">
          <div>
            <h1
              id="page-title"
              tabIndex={-1}
              className={`sohrt-hero-in ${MILLER} text-[clamp(40px,min(6.2vw,9.6svh),82px)] font-bold leading-[1] tracking-[-0.02em] outline-none`}
              style={{ color: FOREST, ["--d" as string]: ".08s" }}
            >
              State of HR Tech <span className="whitespace-nowrap">India 2027</span>
            </h1>
            <p className="sohrt-hero-in mt-4 text-[clamp(19px,1.9vw,24px)] font-semibold leading-[1.3] text-[var(--ink)] sm:mt-5" style={{ ["--d" as string]: ".16s" }}>
              Owned. Connected. Measured.
              <span className="block font-normal text-[var(--muted)]">What separates HR tech that works.</span>
            </p>
            <div className="sohrt-hero-in mt-8 flex flex-wrap gap-3 sm:mt-10 lg:mt-[clamp(24px,4.5svh,40px)]" style={{ ["--d" as string]: ".24s" }}>
              <a
                href="#get-report"
                data-open="report"
                data-cta="pdf-hero"
                className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-[var(--coral)] px-6 py-3 text-[15px] font-semibold text-white transition-colors hover:bg-[var(--coral-hover)] sm:w-auto"
              >
                Download the full report <Arrow />
              </a>
              <a
                href="/state-of-hr-tech/ocm-score"
                data-cta="ocm-hero"
                className="inline-flex w-full items-center justify-center rounded-lg border-[1.5px] border-[#0b4a2e] px-6 py-3 text-[15px] font-semibold text-[#0b4a2e] transition-colors hover:bg-[#0b4a2e] hover:text-white sm:w-auto"
              >
                Get your OCM Score
              </a>
            </div>
            {/* proof at the point of decision: cost, contents, source */}
            <p className="sohrt-hero-in mt-4 text-[13.5px] text-[var(--muted)] [text-wrap:pretty]" style={{ ["--d" as string]: ".3s" }}>
              Free report. 24 exhibits from a survey of 389 HR leaders.
            </p>
          </div>

          <div className="sohrt-hero-in" style={{ ["--d" as string]: ".2s" }}>
            <ReportBook />
          </div>
        </div>

        <HeroNumbers />
      </div>
    </section>
  );
}

/* The report's section nav (At a glance · OCM lens · Findings · Five moves · Download the report), from
   the handoff. There it sits on the dark hero; here it is a dark band between the site header
   and the cover hero. Once it scrolls up under the site header it pins to the top and the
   site header hides, as on hrone.cloud (body.rr-nav-fixed, styled by report.css). The link
   for the section being read is marked active. */
const SPY: [string, string][] = [
  ["s01", "#s01"], ["s02", "#s02"],
  ["s03", "#s03"], ["s04", "#s03"], ["s05", "#s03"], ["s06", "#s03"], ["s07", "#s03"], ["s08", "#s03"], ["s09", "#s03"],
  ["s10", "#s10"],
];

function ReportNav() {
  const band = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = band.current;
    if (!el) return;
    const onScroll = () => document.body.classList.toggle("rr-nav-fixed", el.getBoundingClientRect().top <= 0);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });

    const links = new Map([...el.querySelectorAll<HTMLAnchorElement>("ul a")].map((a) => [a.getAttribute("href"), a]));
    const setActive = (href: string | null) => links.forEach((a, h) => a.classList.toggle("active", h === href));
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (!e.isIntersecting) continue;
          setActive(SPY.find(([id]) => id === e.target.id)?.[1] ?? null);
        }
      },
      { rootMargin: "-45% 0px -50% 0px" },
    );
    SPY.forEach(([id]) => {
      const s = document.getElementById(id);
      if (s) io.observe(s);
    });

    return () => {
      window.removeEventListener("scroll", onScroll);
      document.body.classList.remove("rr-nav-fixed");
      io.disconnect();
    };
  }, []);

  return (
    <div ref={band} className="rr rr-navband">
      <style>{`
        /* the band centres the nav vertically; pinned, the nav keeps the same 64px */
        .rr.rr-navband{background:var(--ink);height:64px;display:flex;align-items:center}
        .rr.rr-navband > div{width:100%}
        .rr.rr-navband nav.top{position:relative;width:100%;padding:0}
        body.rr-nav-fixed .rr.rr-navband nav.top{padding:0;height:64px;display:flex;align-items:center}
        body.rr-nav-fixed .rr.rr-navband nav.top > .container_cus{width:100%}
        .rr-navband .nav-inner{align-items:center}
        .rr-navband nav.top ul{align-items:center}
        .rr-navband nav.top ul a{line-height:1}
        /* wordmark on the left, section links grouped with Book a demo on the right */
        .rr-navband .nav-inner{gap:28px}
        .rr-navband nav.top ul{margin-left:auto}
        /* a label, not a control: no mint (mint marks what can be clicked), no pointer, a hairline
           between the two parts */
        .rr-navband .rr-wordmark{display:flex;align-items:center;gap:6px;margin:0;font-size:13px;line-height:1;white-space:nowrap;min-width:0;cursor:default;user-select:none}
        /* the three-test mark, all three filled: the report's whole lens */
        .rr-navband .rr-wordmark .rr-ocm{margin-right:4px}
        .rr-navband .rr-wordmark .rr-ocm .rr-sq.on{background:#fff}
        .rr-navband .rr-wordmark b{color:#fff;font-weight:600;letter-spacing:.01em}
        .rr-navband .rr-wordmark > span:last-child{color:#8FA89D;font-weight:400;overflow:hidden;text-overflow:ellipsis}
        @media (max-width:640px){.rr-navband .rr-wordmark > span:last-child{display:none}}
        /* Book a demo: the site's own CTA (the header's "Get a free trial"), not the handoff's mint pill */
        /* call to action: the report (coral) */
        .rr-navband .rr-navctas{display:flex;align-items:center;gap:10px;flex:none}
        .rr-navband nav.top .btn{border-radius:8px;padding:0 16px;height:36px;display:inline-flex;align-items:center;font-size:14px;font-weight:600;line-height:1;box-shadow:none;transform:none;white-space:nowrap}
        .rr-navband nav.top .btn.rr-nav-report{background:#e9614a;color:#fff;border:0}
        .rr-navband nav.top .btn.rr-nav-report:hover{background:#d9553e;color:#fff;transform:none}
        /* very narrow phones: a smaller button so the label keeps clear of it */
        @media (max-width:380px){.rr-navband nav.top .btn{padding:0 12px;height:34px;font-size:13px}.rr-navband .nav-inner{gap:12px}}

      `}</style>
      <div dangerouslySetInnerHTML={{ __html: navHtml }} />
    </div>
  );
}

function Report() {
  useRunOnce("report", reportScript);
  /* .no-js until the report's script runs, as in the handoff: it turns on the reveal animation */
  return <div className="rr no-js" dangerouslySetInnerHTML={{ __html: reportHtml }} />;
}

export default function StateOfHrTech() {
  return (
    <Shell
      title="State of HR Tech India 2027: Owned. Connected. Measured. | HROne Research"
      description="Insights from 389 HR leaders across India. 79% use spreadsheets as a workaround and only 27% are owned, connected and measured. What separates HR tech that works."
    >
      {/* not <main>: the report brings its own <main id="rr-main"> */}
      <div>
        <ReportNav />
        <Hero />
        <Report />
      </div>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(reportSchema) }} />
    </Shell>
  );
}
