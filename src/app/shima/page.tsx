import type { Metadata } from "next";
import { BrandCatalog } from "@/components/brand-catalog";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: { absolute: "Shima Seiki Yedek Parça | Nezih Makina - nezihmakina27.com" },
  description:
    "Shima Seiki triko ve örme makineleri için yedek parça. Nezih Makina güvencesiyle Shima Seiki makina parçaları, stoktan hızlı teslimat ve teknik destek. nezihmakina27.com",
  alternates: { canonical: "/shima" },
  keywords: [
    "Shima Seiki yedek parça",
    "Shima yedek parça",
    "Shima Seiki makina parçası",
    "Shima triko makinası yedek parça",
    "Nezih Makina",
  ],
  openGraph: {
    title: "Shima Seiki Yedek Parça | Nezih Makina",
    description:
      "Shima Seiki triko makineleri için yedek parça ve teknik destek. Stoktan hızlı teslimat.",
    url: "/shima",
  },
};

export default async function ShimaPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const sp = await searchParams;
  return <BrandCatalog brandKey="shima" sp={sp} />;
}
