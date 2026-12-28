import type { MetadataRoute } from "next";

export const dynamic = "force-static";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Ronak Chavda",
    short_name: "Ronak",
    description: "Ronak Chavda's portfolio: projects, GitHub activity and how to get in touch.",
    start_url: "/",
    display: "browser",
    background_color: "#060709",
    theme_color: "#060709",
    icons: [
      { src: "/icon.png", sizes: "512x512", type: "image/png" },
      { src: "/apple-icon.png", sizes: "180x180", type: "image/png" },
    ],
  };
}
