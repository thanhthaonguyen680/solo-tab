"use client";

import { useRef, useState } from "react";
import { buttonPrimary, buttonSecondary, inputClass } from "@/app/admin/ui";
import { isScoreFile, SCORE_FILE_EXTENSIONS } from "@/lib/notation-format";
import type { PdfStaves } from "@/lib/score-pdf";
import { readScoreFile, type ScoreFile } from "@/lib/score-reader";
import type { Lang } from "@/i18n";
import { contributeText } from "./contribute-i18n";

type State =
  | { step: "idle" }
  | { step: "reading"; fileName: string }
  | { step: "ready"; score: ScoreFile; track: number; staves: PdfStaves; making: boolean };

/** Đổi file Guitar Pro / MusicXML sang PDF để in — làm hết trên trình duyệt, không gửi file đi đâu */
export function GpToPdfTab({ lang }: { lang: Lang }) {
  const t = contributeText[lang].pdf;
  const inputRef = useRef<HTMLInputElement>(null);
  const [state, setState] = useState<State>({ step: "idle" });
  const [error, setError] = useState<string>();
  const [madeName, setMadeName] = useState<string>();

  async function onPick(file: File | undefined) {
    setError(undefined);
    setMadeName(undefined);
    if (!file) return;
    if (!isScoreFile(file.name)) return setError(t.wrongType(SCORE_FILE_EXTENSIONS.join(", ")));
    setState({ step: "reading", fileName: file.name });
    try {
      const score = await readScoreFile(file, lang);
      const guitar = score.tracks.find((tr) => tr.notes > 0) ?? score.tracks[0];
      setState({ step: "ready", score, track: guitar.index, staves: "score-tab", making: false });
    } catch (e) {
      setState({ step: "idle" });
      setError(e instanceof Error ? e.message : t.readFail);
    } finally {
      if (inputRef.current) inputRef.current.value = "";
    }
  }

  async function make() {
    if (state.step !== "ready") return;
    setError(undefined);
    setMadeName(undefined);
    setState({ ...state, making: true });
    try {
      const { scoreToPdf } = await import("@/lib/score-pdf");
      const blob = await scoreToPdf(state.score.bytes, {
        track: state.track,
        staves: state.staves,
        lang,
        title: state.score.title,
        artist: state.score.artist,
      });
      const base = (state.score.title || state.score.fileName.replace(/\.[^.]+$/, "")).replace(/[\\/:*?"<>|]+/g, " ").trim();
      const name = `${base || "tab"}.pdf`;
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = name;
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 10_000);
      setMadeName(name);
    } catch (e) {
      console.error("PDF:", e);
      setError(t.makeFail);
    } finally {
      setState((s) => (s.step === "ready" ? { ...s, making: false } : s));
    }
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-semibold">{t.heading}</h2>
          <p className="text-sm text-muted">{t.intro}</p>
        </div>
        <input
          ref={inputRef}
          type="file"
          accept={SCORE_FILE_EXTENSIONS.join(",")}
          className="sr-only"
          id="contribute-pdf-file"
          onChange={(e) => onPick(e.target.files?.[0])}
          disabled={state.step === "reading" || (state.step === "ready" && state.making)}
        />
        <label htmlFor="contribute-pdf-file" className={`${state.step === "ready" ? buttonSecondary : buttonPrimary} cursor-pointer`}>
          {state.step === "ready" ? t.pickOther : t.pick}
        </label>
      </div>

      {error && (
        <p role="alert" className="rounded-xl border border-red-500/50 bg-red-500/10 px-4 py-3 text-sm font-semibold text-red-300">
          {error}
        </p>
      )}
      {state.step === "reading" && (
        <p role="status" className="text-sm font-semibold text-soft">
          {t.reading(state.fileName)}
        </p>
      )}

      {state.step === "ready" && (
        <div className="flex flex-col gap-4 rounded-xl border border-line bg-bg p-4">
          <p className="text-sm">
            <b>{state.score.title || state.score.fileName}</b>
            {state.score.artist && <span className="text-muted"> — {state.score.artist}</span>}
            <span className="block text-muted">{t.info(state.score.bars, state.score.tempo)}</span>
          </p>

          {state.score.tracks.length > 1 && (
            <label className="flex flex-wrap items-center gap-2 text-sm">
              <span className="font-semibold">{t.track}</span>
              <select
                value={state.track}
                onChange={(e) => setState({ ...state, track: Number(e.target.value) })}
                className={`${inputClass} w-auto`}
                disabled={state.making}
              >
                {state.score.tracks.map((tr) => (
                  <option key={tr.index} value={tr.index}>
                    {tr.name} ({t.notes(tr.notes)})
                  </option>
                ))}
              </select>
            </label>
          )}

          <fieldset className="flex flex-wrap items-center gap-x-4 gap-y-2 text-sm" disabled={state.making}>
            <legend className="mb-1 font-semibold">{t.staves}</legend>
            {(["score-tab", "tab"] as const).map((v) => (
              <label key={v} className="flex items-center gap-2">
                <input type="radio" name="pdf-staves" checked={state.staves === v} onChange={() => setState({ ...state, staves: v })} />
                {t.stavesOption[v]}
              </label>
            ))}
          </fieldset>

          <div className="flex flex-wrap items-center gap-3">
            <button type="button" className={buttonPrimary} onClick={make} disabled={state.making}>
              {state.making ? t.making : t.make}
            </button>
            {madeName && (
              <span role="status" className="text-sm text-accent-ink">
                {t.made(madeName)}
              </span>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
