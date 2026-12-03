import TunersPage from "@/components/tuners/TunersPage";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata("pl", "stroiciele");

export default function Page() {
  return <TunersPage language="PL" />;
}
