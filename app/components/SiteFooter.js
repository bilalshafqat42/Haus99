import Image from "next/image";
import { HausenLogo, RefineLogo, isSvg } from "./Logos";
import ManageCookies from "./cookies/ManageCookies";
import HausLogo from "./HausLogo";

// "#" or empty: a page that does not exist yet (set it in the panel to make it a link)
export const isRealLink = (href) => typeof href === "string" && href.trim() !== "" && href.trim() !== "#";

/*
 * The footer, shared by the main page and the legal pages. On a page other
 * than the main one, pass base="/" so in-page links (#residences) lead back
 * to the main page (/#residences).
 *
 * Bottom row, two columns: the DLD advertising permit QR code with the permit
 * and RERA numbers on the left, the copyright on the right. The QR code is the
 * one DLD (Trakheesi) issued with the permit (public/brand, or uploaded in
 * the panel): it is never generated here, as only DLD's own code verifies
 * the permit. A number not set yet is left out.
 */
export default function SiteFooter({ site, footer, developers, base = "", showPlaceholder = false }) {
  const href = (h) => (base && typeof h === "string" && h.startsWith("#") ? `${base}${h}` : h);
  const permit = footer.permitNumber?.trim();
  const rera = footer.reraNumber?.trim();

  return (
    <footer className="frame paper footer">
      <div className="container">
        <div className="footer-grid">
          <div>
            <p className="wordmark wordmark-dark">
              <HausLogo />
              <span className="sr-only">HAUS 99</span>
            </p>
            <p className="footer-blurb">{footer.blurb}</p>
          </div>
          <nav aria-label="Explore">
            <p className="eyebrow">Explore</p>
            <ul>
              {footer.explore.map((l, i) => (
                <li key={`${i}-${l.label}`}>
                  <a href={href(l.href)}>{l.label}</a>
                </li>
              ))}
            </ul>
          </nav>
          <div className="footer-contact">
            <p className="eyebrow">Contact</p>
            <ul>
              <li>
                <a href={site.phoneHref}>{site.phoneLabel}</a>
              </li>
              <li>
                <a href={`mailto:${site.email}`}>{site.email}</a>
              </li>
              <li className="footer-address">
                {site.address.split("\n").map((line, i) => (
                  <span key={i}>{line}</span>
                ))}
              </li>
            </ul>
          </div>
          <nav aria-label="Legal">
            <p className="eyebrow">Legal</p>
            <ul>
              {footer.legal.map((l, i) => (
                <li key={`${i}-${l.label}`}>
                  {/* A page not published yet shows as plain text, so it never jumps to the top */}
                  {isRealLink(l.href) ? <a href={href(l.href)}>{l.label}</a> : <span>{l.label}</span>}
                </li>
              ))}
              <li>
                <ManageCookies />
              </li>
            </ul>
          </nav>
        </div>

        <div className="footer-partners">
          <div>
            <span>Developed by</span>
            <HausenLogo src={developers.hausenLogo} width={110} />
          </div>
          <div>
            <span>Powered by</span>
            <RefineLogo src={developers.refineLogo} width={120} />
          </div>
        </div>

        <div className="footer-bottom">
          <div className="footer-permit">
            {footer.qrImage ? (
              <Image
                src={footer.qrImage}
                alt={`DLD advertising permit QR code${permit ? `, permit ${permit}` : ""}`}
                width={88}
                height={88}
                className="footer-qr"
                unoptimized={isSvg(footer.qrImage)}
              />
            ) : showPlaceholder ? (
              <div className="footer-qr footer-qr-empty" aria-hidden="true">
                QR code
              </div>
            ) : null}
            {(permit || rera) && (
              <dl>
                {permit && (
                  <div>
                    <dt>DLD Permit No.</dt>
                    <dd>{permit}</dd>
                  </div>
                )}
                {rera && (
                  <div>
                    <dt>RERA Project No.</dt>
                    <dd>{rera}</dd>
                  </div>
                )}
              </dl>
            )}
          </div>
          <p className="footer-copyright">{footer.copyright}</p>
        </div>
      </div>
    </footer>
  );
}
