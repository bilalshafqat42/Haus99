import Image from "next/image";
import AutoRedirect from "./AutoRedirect";
import BrochureLink from "./BrochureLink";
import { getSiteContent } from "../panel/content-api";

export const metadata = {
  title: "Thank you | HAUS 99",
  description: "Thank you for your interest in HAUS 99. A member of the sales team will call you shortly.",
};

/*
 * Where the register form lands once the enquiry is in, so Tag Manager and
 * ads platforms can count a conversion by this address (and by the
 * contact_submit event the form pushes just before).
 */
export default async function ThankYouPage() {
  const { site } = await getSiteContent();
  return (
    <main id="main" className="not-found thanks">
      <AutoRedirect href="/" delay={15000} />
      <div className="not-found-inner">
        <Image src="/brand/monogram.png" alt="" width={44} height={41} className="monogram" />
        <p className="eyebrow">Thank you</p>
        <h1 className="display h2">Your request has been received</h1>
        <p className="body">
          Thank you for your interest in HAUS 99. A member of the sales team will call you shortly.
        </p>
        <BrochureLink href={site.brochureFile} />
        {/* A full load of the main page, as on the Movenpick and Oceara sites */}
        {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
        <a href="/" className="btn btn-dark">
          Back to HAUS 99
        </a>
      </div>
    </main>
  );
}
