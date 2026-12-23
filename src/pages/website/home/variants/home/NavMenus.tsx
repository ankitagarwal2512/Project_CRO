import { useMemo, type MouseEvent } from "react";
import iconCore from "@/imports/v1/nav/core.svg";
import iconRecruitment from "@/imports/v1/nav/recruitment.svg";
import iconWorkforce from "@/imports/v1/nav/workforce.svg";
import iconAttendance from "@/imports/v1/nav/timeoffice.svg";
import iconPerformance from "@/imports/v1/nav/performance.svg";
import iconEngage from "@/imports/v1/nav/engage.svg";
import iconAsset from "@/imports/v1/nav/projects.svg";
import iconHelpdesk from "@/imports/v1/nav/helpdesk.svg";
import iconInbox from "@/imports/v1/nav/inbox.svg";
import iconEss from "@/imports/v1/nav/myspace.svg";
import { LIVE_MENU_HTML } from "./liveMenuMarkup";
import "./liveMenus.css";

/* The live hrone.cloud mega-menus, unchanged except for the HR Software item icons.

   liveMenuMarkup.ts holds the four desktop menus as hrone.cloud renders them, and
   liveMenus.css is the live header stylesheet, scoped under .hrone-2026. The live site's
   green illustrated icons are swapped for line icons on a soft green tile: the modules
   use the product's own nav icons (the set the dashboard mock uses), and marketplace and
   industries use line icons drawn to the same 16px / 1.33 stroke. */

export type MenuKey = keyof typeof LIVE_MENU_HTML;
export const MENU_KEYS = Object.keys(LIVE_MENU_HTML) as MenuKey[];

/* 24×24 line icons (2px stroke, so 1.33 at the 16px they render at, matching the nav set) */
const line = (body: string) =>
  `data:image/svg+xml,${encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="#000" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${body}</svg>`,
  )}`;

const ICONS: Record<string, string> = {
  "Core HR": iconCore,
  Recruitment: iconRecruitment,
  Workforce: iconWorkforce,
  Attendance: iconAttendance,
  /* rupee, not the product set's dollar: Indian payroll */
  Payroll: line('<path d="M6 3h12"/><path d="M6 8h12"/><path d="m6 13 8.5 8"/><path d="M6 13h3"/><path d="M9 13c6.667 0 6.667-10 0-10"/>'),
  Expense: line(
    '<path d="M4 2v20l2-1 2 1 2-1 2 1 2-1 2 1 2-1 2 1V2l-2 1-2-1-2 1-2-1-2 1-2-1-2 1Z"/><path d="M8 7h8"/><path d="M12 17.5 8 15h1a4 4 0 0 0 0-8"/><path d="M8 11h8"/>',
  ),
  Performance: iconPerformance,
  Engagement: iconEngage,
  Asset: iconAsset,
  Helpdesk: iconHelpdesk,
  "Inbox For HR": iconInbox,
  ESS: iconEss,
  /* the product set has no outsourcing icon (arrows-from-line was a thin, off-meaning
     stand-in), so this one is drawn in the same line style: payroll handed over */
  "Payroll Outsourcing": line(
    '<path d="M11 15h2a2 2 0 1 0 0-4h-3c-.6 0-1.1.2-1.4.6L3 17"/><path d="m7 21 1.6-1.4c.3-.4.8-.6 1.4-.6h4c1.1 0 2.1-.4 2.8-1.2l4.6-4.4a2 2 0 0 0-2.75-2.91l-4.2 3.9"/><path d="m2 16 6 6"/><circle cx="16" cy="9" r="2.9"/><circle cx="6" cy="5" r="3"/>',
  ),
  /* teams.svg is already Workforce's icon; a new joiner reads as person + plus */
  Onboarding: line('<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M19 8v6"/><path d="M22 11h-6"/>'),
  Integrations: line('<path d="M12 22v-5"/><path d="M9 8V2"/><path d="M15 8V2"/><path d="M18 8v5a4 4 0 0 1-4 4h-4a4 4 0 0 1-4-4V8Z"/>'),
  "Mobile App": line('<rect width="14" height="20" x="5" y="2" rx="2"/><path d="M12 18h.01"/>'),
  "Case Studies": line('<path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"/><path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"/>'),
  Healthcare: line(
    '<path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"/><path d="M3.22 12H9.5l.5-1 2 4.5 2-7 1.5 3.5h5.27"/>',
  ),
  ITES: line('<rect width="20" height="14" x="2" y="3" rx="2"/><path d="M8 21h8"/><path d="M12 17v4"/>'),
  Finance: line('<path d="M3 22h18"/><path d="M6 18v-7"/><path d="M10 18v-7"/><path d="M14 18v-7"/><path d="M18 18v-7"/><path d="m12 2 8 5H4Z"/>'),
  Retail: line('<path d="M3 9 4.5 3h15L21 9"/><path d="M3 9h18v1.5a3 3 0 0 1-6 0 3 3 0 0 1-6 0 3 3 0 0 1-6 0Z"/><path d="M5 12.5V21h14v-8.5"/><path d="M10 21v-5h4v5"/>'),
  Manufacturing: line(
    '<path d="M2 20a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V8l-7 5V8l-7 5V4a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2Z"/><path d="M17 18h1"/><path d="M12 18h1"/><path d="M7 18h1"/>',
  ),
  Logistics: line(
    '<path d="M14 18V6a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2v11a1 1 0 0 0 1 1h2"/><path d="M15 18H9"/><path d="M19 18h2a1 1 0 0 0 1-1v-3.65a1 1 0 0 0-.22-.624l-3.48-4.35A1 1 0 0 0 17.52 8H14"/><circle cx="17" cy="18" r="2"/><circle cx="7" cy="18" r="2"/>',
  ),
};

/* HR AI Agents menu: the agents (no icons on the live site, so the two columns didn't
   match) and the AI Microsite links (two-tone coral pictures on the live site, which
   came out as a mix of solid blobs and hairlines through one colour) */
Object.assign(ICONS, {
  "Employee AI Agent": line('<path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/>'),
  "HR AI Agent": line(
    '<rect width="8" height="4" x="8" y="2" rx="1"/><path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2"/><path d="M12 11h4"/><path d="M12 16h4"/><path d="M8 11h.01"/><path d="M8 16h.01"/>',
  ),
  "Recruiter AI Agent": line('<circle cx="10" cy="7" r="4"/><path d="M10.3 15H7a4 4 0 0 0-4 4v2"/><circle cx="17" cy="17" r="3"/><path d="m21 21-1.9-1.9"/>'),
  Other: line(
    '<path d="M9.937 15.5A2 2 0 0 0 8.5 14.063l-6.135-1.582a.5.5 0 0 1 0-.962L8.5 9.936A2 2 0 0 0 9.937 8.5l1.582-6.135a.5.5 0 0 1 .963 0L14.063 8.5A2 2 0 0 0 15.5 9.937l6.135 1.581a.5.5 0 0 1 0 .964L15.5 14.063a2 2 0 0 0-1.437 1.437l-1.582 6.135a.5.5 0 0 1-.963 0z"/>',
  ),
  "Prompt Library": line('<path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/><path d="M13 8H7"/><path d="M17 12H7"/>'),
  Playbooks: line('<path d="M10 2v8l3-3 3 3V2"/><path d="M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H19a1 1 0 0 1 1 1v18a1 1 0 0 1-1 1H6.5a1 1 0 0 1 0-5H20"/>'),
  "Weekly Cards": line('<rect width="18" height="18" x="3" y="4" rx="2"/><path d="M16 2v4"/><path d="M8 2v4"/><path d="M3 10h18"/>'),
  Podcasts: line('<path d="M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3Z"/><path d="M19 10v2a7 7 0 0 1-14 0v-2"/><path d="M12 19v3"/>'),
  "AI Glossary": line('<path d="M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H19a1 1 0 0 1 1 1v18a1 1 0 0 1-1 1H6.5a1 1 0 0 1 0-5H20"/><path d="m8 13 4-7 4 7"/><path d="M9.1 11h5.7"/>'),
  "View All": line('<path d="M7 7h10v10"/><path d="M7 17 17 7"/>'),
});

function tile(label: string) {
  const src = ICONS[label];
  if (!src) throw new Error(`NavMenus: no icon for "${label}"`);
  /* Vite inlines small SVGs as data URLs that keep their ' and " characters, which would
     end the url('…') and the style attribute early, so both are percent-encoded */
  const safe = src.replace(/'/g, "%27").replace(/"/g, "%22");
  return `<span class="hn-ico" aria-hidden="true" style="--ico:url('${safe}')"></span>`;
}

function withIcons(html: string) {
  return html.replace(/\{\{ICON:([^}]+)\}\}/g, (_, label: string) => tile(label));
}

/* hrone.cloud's resources sidebar: hovering or clicking a tab shows its panel
   (header-2026.js does this with jQuery on the live site) */
function onResourcesTab(e: MouseEvent<HTMLDivElement>) {
  const tab = (e.target as HTMLElement).closest<HTMLElement>(".resources-sidebar .tab-item[data-tab]");
  if (!tab || tab.classList.contains("active")) return;
  const menu = tab.closest(".mega-resources");
  if (!menu) return;
  menu.querySelectorAll(".resources-sidebar .tab-item").forEach((t) => t.classList.toggle("active", t === tab));
  menu.querySelectorAll(".resources-content .tab-panel").forEach((p) => p.classList.toggle("active", p.id === tab.dataset.tab));
}

/* All four menus stay mounted so they fade in and out the way the live ones do (the CSS
   transitions on .is-open). The nav mounts this only on first intent, which keeps the
   menus' ~3.7 MB of images off the initial page load, as the live site does. */
export function LiveMegaMenus({ open }: { open: MenuKey | null }) {
  const html = useMemo(() => {
    const out = {} as Record<MenuKey, string>;
    for (const k of MENU_KEYS) {
      let h: string = LIVE_MENU_HTML[k];
      if (k === "software") h = withIcons(h);
      if (k === "ai")
        h = h
          .replace(/<img[^>]*src="\/website\/home\/nav-menu\/ai-microsite-icon-\d+\.svg"[^>]*alt="([^"]+)"[^>]*>/g, (_, label: string) => tile(label))
          .replace(/(<a[^>]*class="ai-link"[^>]*>)([^<]+)<\/a>/g, (_, open: string, label: string) => `${open}${tile(label.trim())}<span>${label}</span></a>`);
      out[k] = h;
    }
    return out;
  }, []);

  return (
    /* a zero-height anchor under the nav bar: each .hrone-mega-menu is absolute at its
       top: 100%, so the panels hang from the nav's bottom edge across the full width.
       min-height is reset inline because the live stylesheet gives .hrone-2026 100%. */
    <div
      className="hrone-2026 hidden lg:block"
      style={{ position: "absolute", left: 0, right: 0, top: "100%", height: 0, minHeight: 0 }}
      onMouseOver={onResourcesTab}
      onClick={onResourcesTab}
    >
      {MENU_KEYS.map((k) => (
        <div key={k} className={`hrone-nav-item${open === k ? " is-open" : ""}`} inert={open !== k} dangerouslySetInnerHTML={{ __html: html[k] }} />
      ))}
    </div>
  );
}
