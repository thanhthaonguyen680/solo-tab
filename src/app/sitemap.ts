import type { MetadataRoute } from "next";
import { site } from "@/config/site";
import { paths, type Lang } from "@/i18n";
import { getSongs } from "@/lib/songs";

/** Trang có cả bản tiếng Việt và tiếng Anh → một mục cho mỗi ngôn ngữ, kèm đường dẫn bản kia (hreflang) */
function both(path: (lang: Lang) => string, extra: Omit<MetadataRoute.Sitemap[number], "url"> = {}): MetadataRoute.Sitemap {
  const languages = { vi: site.url + path("vi"), en: site.url + path("en") };
  return (["vi", "en"] as const).map((lang) => ({ url: languages[lang], alternates: { languages }, ...extra }));
}

/** /sitemap.xml — giúp Google tìm và cập nhật các trang bài */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const songs = await getSongs();
  const latest = songs[0]?.addedAt; // bài mới nhất lên đầu
  return [
    ...both(paths.home, { lastModified: latest, changeFrequency: "weekly", priority: 1 }),
    ...both(paths.library, { lastModified: latest, changeFrequency: "weekly", priority: 0.9 }),
    ...songs.flatMap((s) =>
      both((lang) => paths.song(lang, s.slug), { lastModified: s.addedAt, changeFrequency: "monthly", priority: 0.8 }),
    ),
    ...both(paths.contribute, { changeFrequency: "yearly", priority: 0.3 }),
  ];
}
