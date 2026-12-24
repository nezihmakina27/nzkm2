import { BrandsYedekSection } from "@/components/brands-yedek-section";
import { getSettings } from "@/lib/settings";

export const dynamic = "force-dynamic";

export default async function BrandsYedekPage() {
  const settings = await getSettings();
  return (
    <main>
      <BrandsYedekSection settings={settings} />
    </main>
  );
}
