import SignupWizard from "@/components/signup/SignupWizard";
import Link from "next/link";

function localePath(locale, path) {
  return `/${locale}${path}`;
}

export const metadata = {
  title: "Get Started — EELU-HOTEL",
  description: "Set up your hotel on EELU-HOTEL. No credit card required for your 14-day free trial.",
};

export default async function SignupPage({ params }) {
  const { locale } = await params;

  return (
    <div className="flex min-h-screen flex-col bg-gray-50">
      {/* Minimal header */}
      <header className="flex items-center justify-between border-b border-gray-200 bg-white px-6 py-4">
        <Link
          href={localePath(locale, "/")}
          className="text-lg font-bold tracking-tight text-gray-900 hover:text-primary transition-colors"
        >
          EELU-HOTEL
        </Link>
        <p className="text-sm text-gray-500">
          Already have an account?{" "}
          <Link
            href={localePath(locale, "/login")}
            className="font-medium text-primary hover:underline"
          >
            Log in
          </Link>
        </p>
      </header>

      {/* Wizard */}
      <main className="flex flex-1 items-start justify-center px-4 py-12 sm:items-center">
        <SignupWizard />
      </main>

      {/* Trust footer */}
      <footer className="py-4 text-center text-xs text-gray-400">
        No credit card required · Cancel anytime · 14-day free trial
      </footer>
    </div>
  );
}
