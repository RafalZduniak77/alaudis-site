import TunersPage from "@/components/tuners/TunersPage";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata("de", "stroiciele");

export default function Page() {
  return <TunersPage language="DE" />;
}
