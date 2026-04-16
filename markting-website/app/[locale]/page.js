import HomePage from "@/components/home/HomePage";

export default async function Page({ params }) {
  const { locale } = await params;
  return <HomePage locale={locale} />;
}
