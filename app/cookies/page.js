import LegalPage from "../components/LegalPage";
import { getSiteContent } from "../panel/content-api";

export const metadata = {
  title: "Cookie Policy | HAUS 99",
  description: "How the HAUS 99 website uses cookies, and how to change your choice.",
  alternates: { canonical: "/cookies" },
};

export default async function CookiesPage() {
  const { site, nav, footer, developers, cookies } = await getSiteContent();
  return <LegalPage page={cookies} site={site} nav={nav} footer={footer} developers={developers} />;
}
