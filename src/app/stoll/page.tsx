import type { Metadata } from "next";
import { BrandCatalog } from "@/components/brand-catalog";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: { absolute: "Stoll Yedek Parça | Nezih Makina - nezihmakina27.com" },
  description:
    "Stoll triko ve örme makineleri için yedek parça. Nezih Makina güvencesiyle Stoll makina parçaları, stoktan hızlı teslimat ve teknik destek. nezihmakina27.com",
  alternates: { canonical: "/stoll" },
  keywords: [
    "Stoll yedek parça",
    "Stoll makina parçası",
    "Stoll triko makinası yedek parça",
    "Stoll yedek parçaları",
    "Nezih Makina",
  ],
  openGraph: {
    title: "Stoll Yedek Parça | Nezih Makina",
    description:
      "Stoll triko makineleri için yedek parça ve teknik destek. Stoktan hızlı teslimat.",
    url: "/stoll",
  },
};

export default async function StollPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const sp = await searchParams;
  return <BrandCatalog brandKey="stoll" sp={sp} />;
}
