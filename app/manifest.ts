import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Coffioli — Make Your Coffee",
    short_name: "Coffioli",
    description: "Create your own coffee, from the first bean to the final cup.",
    start_url: "/",
    display: "standalone",
    background_color: "#f4eee4",
    theme_color: "#f4eee4",
    icons: [
      { src: "/icons/coffee-192.png", sizes: "192x192", type: "image/png" },
      { src: "/icons/coffee-512.png", sizes: "512x512", type: "image/png" },
    ],
  };
}
