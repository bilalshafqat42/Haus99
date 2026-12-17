import LegalPage from "../components/LegalPage";
import { getSiteContent } from "../panel/content-api";

export const metadata = {
  title: "Privacy Policy | HAUS 99",
  description: "How Refine collects, uses and protects personal information through the HAUS 99 website.",
  alternates: { canonical: "/privacy" },
};

export default async function PrivacyPage() {
  const { site, nav, footer, developers, privacy } = await getSiteContent();
  return <LegalPage page={privacy} site={site} nav={nav} footer={footer} developers={developers} />;
}
