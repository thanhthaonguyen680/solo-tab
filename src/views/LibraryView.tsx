import type { Metadata } from "next";
import { SongList } from "@/components/SongList";
import { alternates, dict, paths, type Lang } from "@/i18n";
import { getSongs } from "@/lib/songs";

export function libraryMetadata(lang: Lang): Metadata {
  const t = dict[lang].library;
  return {
    title: t.title,
    description: t.description,
    alternates: alternates(lang, paths.library("vi"), paths.library("en")),
  };
}

/** Trang danh sách: mọi bài trên site, chọn cách sắp xếp, 20 bài mỗi lần */
export async function LibraryView({ lang }: { lang: Lang }) {
  const t = dict[lang];
  const all = await getSongs();
  return (
    <section className="mx-auto w-full max-w-5xl px-4 py-12">
      <p className="eyebrow">{t.library.eyebrow}</p>
      <h1 className="mt-3 text-3xl sm:text-4xl">{t.library.title}</h1>
      <p className="mt-2 text-muted">{t.songs(all.length)}</p>
      <SongList songs={all} lang={lang} />
    </section>
  );
}
