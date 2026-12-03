import TunersPage from "@/components/tuners/TunersPage";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata("fr", "stroiciele");

export default function Page() {
  return <TunersPage language="FR" />;
}
