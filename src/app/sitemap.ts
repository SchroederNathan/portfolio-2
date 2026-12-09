import type { MetadataRoute } from "next";
import { playgroundItems } from "@/data/playground";

export default function sitemap(): MetadataRoute.Sitemap {
  const playgroundUrls = playgroundItems.map((item) => ({
    url: `https://nathanschroeder.dev/playground/${item.slug}`,
    lastModified: new Date(),
  }));

  return [
    { url: "https://nathanschroeder.dev", lastModified: new Date() },
    { url: "https://nathanschroeder.dev/plain", lastModified: new Date() },
    { url: "https://nathanschroeder.dev/projects", lastModified: new Date() },
    ...playgroundUrls,
  ];
}
