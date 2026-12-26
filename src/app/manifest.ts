import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "TomStore",
    short_name: "TomStore",
    description: "Laptops, printers, PCs and electronics in Bishkek",
    start_url: "/",
    display: "standalone",
    background_color: "#070316",
    theme_color: "#0a051d",
    icons: [
      {
        src: "/favicon.ico",
        sizes: "any",
        type: "image/x-icon",
      },
    ],
  };
}
