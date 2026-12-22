import CookieConsent from "@/components/CookieConsent";
import MediaGuard from "@/components/MediaGuard";
import type { SeoLocale } from "@/lib/seo";
import "@/app/globals.css";

// Wspólny szkielet dokumentu. Każda wersja językowa ma własny
// layout główny, dzięki czemu <html lang> odpowiada językowi strony.
// Statystyki Vercel ładuje CookieConsent, dopiero po zgodzie.
export default function RootShell({
  lang,
  children,
}: {
  lang: SeoLocale;
  children: React.ReactNode;
}) {
  return (
    <html lang={lang}>
      <body>
        {children}
        <MediaGuard />
        <CookieConsent />
      </body>
    </html>
  );
}
