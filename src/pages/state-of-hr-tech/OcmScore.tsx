import Shell, { Breadcrumb, RESEARCH_URL, REPORT_URL, useRunOnce } from "./Shell";
import "./ocm.css";
import ocmHtml from "./ocm.html?raw";
import ocmScript from "./ocm.js.txt?raw";

/* OCM Score self-assessment, served at /state-of-hr-tech/ocm-score: twelve yes/no questions
   scored against the 389 HR leaders in State of HR Tech India 2027.

   Content and behaviour: the web team's handoff in "State of HR Tech/ocm-score/", unchanged,
   via build.mjs (ocm.html / ocm.css scoped under .ocm / ocm.js.txt). The handoff's own
   breadcrumb is replaced by the shared one so it matches the report page. The page title
   (the intro's h1) gets Miller Headline from ocm.css. */
export default function OcmScore() {
  useRunOnce("ocm", ocmScript);
  return (
    <Shell
      title="OCM Score | State of HR Tech India 2027 | HROne"
      description="Twelve yes-or-no questions on how your HR technology is run. See where you stand against 389 HR leaders across India, and what to fix first."
    >
      <main className="ocm">
        <div className="mx-auto max-w-[1200px] px-4 pt-8">
          <Breadcrumb
            trail={[
              { label: "Home", href: "https://www.hrone.cloud/" },
              { label: "Research", href: RESEARCH_URL },
              { label: "State of HR Tech India 2027", href: REPORT_URL },
              { label: "OCM Score" },
            ]}
          />
        </div>
        <div dangerouslySetInnerHTML={{ __html: ocmHtml }} />
      </main>
    </Shell>
  );
}
