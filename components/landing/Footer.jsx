import Link from "next/link";

const footerLinks = [
  { label: "Privacy Policy", href: "#privacy" },
  { label: "Terms of Service", href: "#terms" },
  { label: "Security", href: "#security" },
  { label: "Cookie Settings", href: "#cookies" },
];

export default function Footer() {
  return (
    <footer
      id="resources"
      className="border-t border-slate-200 bg-white py-14 text-slate-700"
    >
      <div className="mx-auto flex max-w-7xl flex-col gap-10 px-4 sm:px-6 lg:px-8 lg:flex-row lg:items-center lg:justify-between">
        <p className="text-lg font-semibold text-slate-950">Lumiere PMS</p>
        <div className="flex flex-wrap gap-6 text-sm text-slate-600">
          {footerLinks.map((link) => (
            <Link
              key={link.label}
              href={link.href}
              className="transition hover:text-slate-950"
            >
              {link.label}
            </Link>
          ))}
        </div>
      </div>
      <div className="mx-auto mt-10 max-w-7xl px-4 sm:px-6 lg:px-8">
        <p className="text-xs text-slate-500">
          © 2026 Lumiere Hospitality Systems. All rights reserved.
        </p>
      </div>
    </footer>
  );
}
