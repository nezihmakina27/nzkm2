import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Nezih Makina Yedek Parça | Shıma Seıkı & Stoll",
    short_name: "Nezih Makina",
    description:
      "Nezih Makina yedek parça: Shıma Seıkı ve Stoll triko makineleri için yedek parça, makina ve teknik destek. nezihmakina27.com",
    start_url: "/",
    display: "standalone",
    background_color: "#091e42",
    theme_color: "#0b2659",
    lang: "tr",
    icons: [
      {
        src: "/icon.svg",
        sizes: "any",
        type: "image/svg+xml",
        purpose: "any",
      },
    ],
  };
}
