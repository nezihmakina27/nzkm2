import type { Metadata } from "next";
import { BrandCatalog } from "@/components/brand-catalog";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: { absolute: "Shıma Seıkı Yedek Parça | Nezih Makina - nezihmakina27.com" },
  description:
    "Shıma Seıkı triko ve örme makineleri için yedek parça. Nezih Makina güvencesiyle Shıma Seıkı makina parçaları, stoktan hızlı teslimat ve teknik destek. nezihmakina27.com",
  alternates: { canonical: "/shima" },
  keywords: [
    "Shıma Seıkı yedek parça",
    "Shıma yedek parça",
    "Shıma Seıkı makina parçası",
    "Shıma triko makinası yedek parça",
    "Nezih Makina",
  ],
  openGraph: {
    title: "Shıma Seıkı Yedek Parça | Nezih Makina",
    description:
      "Shıma Seıkı triko makineleri için yedek parça ve teknik destek. Stoktan hızlı teslimat.",
    url: "/shima",
  },
};

export default async function ShimaPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const sp = await searchParams;
  return <BrandCatalog brandKey="shima" sp={sp} />;
}
