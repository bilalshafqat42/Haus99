import Header from "../components/Header";
import SiteFooter from "../components/SiteFooter";
import { getSiteContent } from "../panel/content-api";
import { isStagingSite } from "../staging";

export const metadata = {
  title: "Privacy policy | HAUS 99",
  description: "How Refine and Hausen Developments collect and use personal information through the HAUS 99 website.",
  alternates: { canonical: "/privacy" },
};

export default async function PrivacyPage() {
  const { site, nav, footer, developers, privacy } = await getSiteContent();

  return (
    <>
      <Header nav={nav} base="/" solid />
      <main id="main" tabIndex={-1} className="legal">
        <article className="container legal-inner">
          <p className="eyebrow">HAUS 99</p>
          <h1 className="display h2">{privacy.title}</h1>
          {privacy.updated && <p className="legal-updated">{privacy.updated}</p>}
          {privacy.intro && <p className="body legal-intro">{privacy.intro}</p>}
          {privacy.sections.map((s, i) => (
            <section key={`${i}-${s.heading}`}>
              {s.heading && <h2 className="legal-heading">{s.heading}</h2>}
              {(s.text || "")
                .split("\n")
                .filter((line) => line.trim())
                .map((line, j) => (
                  <p key={j} className="body">
                    {line}
                  </p>
                ))}
            </section>
          ))}
        </article>
      </main>
      <SiteFooter site={site} footer={footer} developers={developers} base="/" showPlaceholder={isStagingSite()} />
    </>
  );
}
