import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";

export async function GET() {
  const baseUrl = (process.env.NEXT_PUBLIC_SITE_URL || "https://nezihmakina27.com").replace(/\/+$/, "");
  return NextResponse.json(
    {
      ok: true,
      service: "Nezih Makina API",
      version: "v1",
      baseUrl,
      timestamp: new Date().toISOString(),
      auth: "Header: X-API-Key: <API_ANAHTARI> veya Authorization: Bearer <API_ANAHTARI>",
      endpoints: {
        health: `${baseUrl}/api/v1/health`,
        products: `${baseUrl}/api/v1/products`,
        productDetail: `${baseUrl}/api/v1/products/{id-veya-sku}`,
        stock: `${baseUrl}/api/v1/stock`,
        settings: `${baseUrl}/api/v1/settings`,
        all: `${baseUrl}/api/v1/all`,
      },
    },
    { headers: { "Cache-Control": "no-store" } }
  );
}
