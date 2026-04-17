import fs from "fs";
import path from "path";
import Footer from "./Footer";

/**
 * Server component that reads the locale-specific footer data
 * and renders the Footer client component.
 * Included in the root layout so every page gets a footer.
 */
export default function SiteFooter({ locale }) {
  try {
    const fileName = locale === "ar" ? "data.ar.json" : "data.json";
    const filePath = path.join(process.cwd(), "data", fileName);
    const raw = fs.readFileSync(filePath, "utf8");
    const data = JSON.parse(raw);
    return <Footer footer={data.footer} />;
  } catch {
    return null;
  }
}
