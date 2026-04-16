import ThankYouContent from "@/components/success/ThankYouContent";

export default async function ThankYouPage({ params }) {
  const { locale } = await params;
  return <ThankYouContent locale={locale} />;
}
