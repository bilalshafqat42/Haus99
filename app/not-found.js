import Image from "next/image";
import Header from "./components/Header";
import SiteFooter from "./components/SiteFooter";
import { getSiteContent } from "./panel/content-api";
import { isStagingSite } from "./staging";

export const metadata = { title: "Page not found | HAUS 99" };

// The HAUS 99 404: the site's header and footer around a short way back in
export default async function NotFound() {
  const { site, nav, footer, developers } = await getSiteContent();
  const links = [...nav.map((l) => ({ ...l, href: l.href.startsWith("#") ? `/${l.href}` : l.href })), { label: "Register interest", href: "/#register" }];
  return (
    <>
      <Header nav={nav} base="/" solid />
      <main id="main" tabIndex={-1} className="not-found">
        <div className="not-found-inner">
          <Image src="/brand/monogram.png" alt="" width={44} height={41} className="monogram" />
          <p className="eyebrow">Error 404</p>
          <h1 className="display h2">This page could not be found</h1>
          <p className="body">The link may be out of date. Everything about HAUS 99 is on the main page.</p>
          {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
          <a href="/" className="btn btn-dark">
            Back to HAUS 99
          </a>
          <nav aria-label="Popular sections" className="not-found-links">
            {links.map((l) => (
              <a key={l.href} href={l.href}>
                {l.label}
              </a>
            ))}
          </nav>
        </div>
      </main>
      <SiteFooter site={site} footer={footer} developers={developers} base="/" showPlaceholder={isStagingSite()} />
    </>
  );
}
