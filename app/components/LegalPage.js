import Header from "./Header";
import SiteFooter from "./SiteFooter";
import { isStagingSite } from "../staging";

/*
 * A legal page (privacy, cookies): solid header, the text, the footer.
 * Each section's text: one paragraph per line; "- " starts a bullet point
 * and "### " a smaller heading. Consecutive bullets form one list.
 */
function blocks(text = "") {
  const out = [];
  for (const raw of text.split("\n")) {
    const line = raw.trim();
    if (!line) continue;
    if (line.startsWith("- ")) {
      const last = out.at(-1);
      if (last?.type === "list") last.items.push(line.slice(2));
      else out.push({ type: "list", items: [line.slice(2)] });
    } else if (line.startsWith("### ")) out.push({ type: "sub", text: line.slice(4) });
    else out.push({ type: "p", text: line });
  }
  return out;
}

export default function LegalPage({ page, site, nav, footer, developers }) {
  return (
    <>
      <Header nav={nav} base="/" solid />
      <main id="main" tabIndex={-1} className="legal">
        <article className="container legal-inner">
          <p className="eyebrow">HAUS 99</p>
          <h1 className="display h2">{page.title}</h1>
          {page.updated && <p className="legal-updated">{page.updated}</p>}
          {page.intro && <p className="body legal-intro">{page.intro}</p>}
          {page.sections.map((s, i) => (
            <section key={`${i}-${s.heading}`}>
              {s.heading && <h2 className="legal-heading">{s.heading}</h2>}
              {blocks(s.text).map((b, j) =>
                b.type === "list" ? (
                  <ul key={j} className="legal-list">
                    {b.items.map((item, k) => (
                      <li key={k}>{item}</li>
                    ))}
                  </ul>
                ) : b.type === "sub" ? (
                  <h3 key={j} className="legal-sub">
                    {b.text}
                  </h3>
                ) : (
                  <p key={j} className="body">
                    {b.text}
                  </p>
                )
              )}
            </section>
          ))}
        </article>
      </main>
      <SiteFooter site={site} footer={footer} developers={developers} base="/" showPlaceholder={isStagingSite()} />
    </>
  );
}
