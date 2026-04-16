import LandingPage from "@/components/landing/LandingPage";

export default async function Page({ params }) {
  const { locale } = await params;
  return <LandingPage locale={locale} />;
}
