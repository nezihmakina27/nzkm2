import { BrandCatalog } from "@/components/brand-catalog";

export const dynamic = "force-dynamic";

export default async function StollPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const sp = await searchParams;
  return <BrandCatalog brandKey="stoll" sp={sp} />;
}
