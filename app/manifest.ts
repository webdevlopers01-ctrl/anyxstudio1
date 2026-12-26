import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    id: "/",
    name: "ANYX Studio",
    short_name: "ANYX",
    description: "ANYX Studio — Gaming, GFX, VFX and creative services.",
    start_url: "/",
    scope: "/",
    display: "standalone",
    background_color: "#070312",
    theme_color: "#070312",
    icons: [
      { src: "/icon.png?v=20261226-purple", sizes: "32x32", type: "image/png", purpose: "any" },
      { src: "/icon.png?v=20261226-purple", sizes: "32x32", type: "image/png", purpose: "maskable" }
    ]
  };
}
