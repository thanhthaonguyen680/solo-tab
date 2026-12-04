"use client";

import Link from "next/link";
import { useState } from "react";
import { buttonPrimary, buttonSecondary } from "@/components/buttons";
import { paths, type Lang } from "@/i18n";
import type { PdfStaves } from "@/lib/score-pdf";
import { contributeText } from "./contribute-i18n";

export type Published = {
  title: string;
  slug: string;
  artist: string;
  /** Phần nhạc vừa gửi — để người đóng góp tải bản PDF */
  notation: string;
};

/** Báo bài đã lên site + nút mở trang bài + tải bản PDF (quà cho người vừa đóng góp) */
export function PublishedNotice({ song, lang }: { song: Published; lang: Lang }) {
  const t = contributeText[lang];
  const [staves, setStaves] = useState<PdfStaves>("score-tab");
  const [making, setMaking] = useState(false);
  const [made, setMade] = useState<string>();
  const [error, setError] = useState<string>();

  async function download() {
    setError(undefined);
    setMade(undefined);
    setMaking(true);
    try {
      // jsPDF + alphaTab chỉ tải khi bấm nút
      const { scoreToPdf } = await import("@/lib/score-pdf");
      const blob = await scoreToPdf(song.notation, { staves, lang, title: song.title, artist: song.artist });
      const name = `${song.title.replace(/[\\/:*?"<>|]+/g, " ").trim() || "tab"}.pdf`;
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = name;
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 10_000);
      setMade(name);
    } catch (e) {
      console.error("PDF:", e);
      setError(t.pdf.makeFail);
    } finally {
      setMaking(false);
    }
  }

  return (
    <div role="status" className="flex flex-col gap-3 rounded-xl border border-accent/40 bg-fresh px-4 py-3">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm font-semibold text-accent-ink">{t.sent(song.title)}</p>
        <Link href={paths.song(lang, song.slug)} className={buttonPrimary()}>
          {t.view}
        </Link>
      </div>

      <div className="flex flex-col gap-2 border-t border-accent/20 pt-3">
        <p className="text-sm">
          <b>{t.pdf.heading}</b> — <span className="text-muted">{t.pdf.intro}</span>
        </p>
        <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-sm">
          <fieldset className="flex flex-wrap items-center gap-x-4 gap-y-1" disabled={making}>
            <legend className="sr-only">{t.pdf.staves}</legend>
            {(["score-tab", "tab"] as const).map((v) => (
              <label key={v} className="flex items-center gap-2">
                <input type="radio" name={`pdf-staves-${song.slug}`} checked={staves === v} onChange={() => setStaves(v)} />
                {t.pdf.stavesOption[v]}
              </label>
            ))}
          </fieldset>
          <button type="button" className={buttonSecondary()} onClick={download} disabled={making}>
            {making ? t.pdf.making : t.pdf.make}
          </button>
        </div>
        {made && <p className="text-sm text-accent-ink">{t.pdf.made(made)}</p>}
        {error && (
          <p role="alert" className="text-sm font-semibold text-red-300">
            {error}
          </p>
        )}
      </div>
    </div>
  );
}
