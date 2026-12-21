import { BrandCatalog } from "@/components/brand-catalog";

export const dynamic = "force-dynamic";

export default async function ShimaPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const sp = await searchParams;
  return <BrandCatalog brandKey="shima" sp={sp} />;
}
