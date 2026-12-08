"use client";

import dynamic from "next/dynamic";
import { useEffect, useRef, useState } from "react";
import { buttonPrimary, buttonSecondary, inputClass } from "@/app/admin/ui";
import { TabPlayer } from "@/components/TabPlayer";
import { langOf, type Lang } from "@/i18n";
import type { GuitabOptions, GuitabResult } from "@/lib/guitab";
import { encodeScoreFile } from "@/lib/notation-format";
import { contributeText } from "./contribute-i18n";
import { type Published, PublishedNotice } from "./PublishedNotice";
import { ContributionForm } from "./ContributionForm";

// Trình soạn nặng (alphaTab) → chỉ tải khi bấm "Sửa trong trình soạn"
const TabEditor = dynamic(() => import("@/components/editor/TabEditor").then((m) => m.TabEditor), {
  ssr: false,
  loading: () => <p className="text-sm text-muted">{contributeText[langOf(location.pathname)].compose.opening}</p>,
});

const MAX_MB = 100;
const MODEL_IDS = ["E25", "E24", "E19"] as const;
const FINGERINGS = ["model", "auto", "low"] as const;

type Picked = { file: File; url: string };
type Step =
  | { kind: "setup" }
  | { kind: "working"; stage: string; frac: number }
  | { kind: "result"; result: GuitabResult; notation: string; fileName: string }
  | { kind: "edit"; notation: string; tempo: number; fileName: string }
  | { kind: "send"; notation: string; tempo: number; fileName: string };

/**
 * Bản thu guitar → tab nháp (Guitab, chạy hết trên trình duyệt) → nghe thử / tải .gp5 → sửa trong trình soạn → gửi lên site.
 * Model chỉ dùng phi thương mại (CC BY-NC-SA 4.0) — luôn hiện dòng ghi công tác giả.
 */
export function AudioToTab({ lang }: { lang: Lang }) {
  const t = contributeText[lang].audio;
  const inputRef = useRef<HTMLInputElement>(null);
  const [picked, setPicked] = useState<Picked>();
  const [name, setName] = useState("");
  const [options, setOptions] = useState<Omit<GuitabOptions, "name">>({ modelId: "E25", capo: 0, chords: false, fingering: "model" });
  const [step, setStep] = useState<Step>({ kind: "setup" });
  const [error, setError] = useState<string>();
  const [published, setPublished] = useState<Published>();

  // thu hồi link nghe thử khi đổi file / rời trang
  useEffect(() => () => { if (picked) URL.revokeObjectURL(picked.url); }, [picked]);

  function onPick(file: File | undefined) {
    setError(undefined);
    setPublished(undefined);
    if (inputRef.current) inputRef.current.value = "";
    if (!file) return;
    if (!/^(audio|video)\//.test(file.type) && !/\.(mp3|wav|m4a|aac|ogg|oga|opus|flac|webm|mp4|mov)$/i.test(file.name)) {
      return setError(t.wrongType);
    }
    if (file.size > MAX_MB * 1024 * 1024) return setError(t.tooBig(MAX_MB));
    setPicked({ file, url: URL.createObjectURL(file) });
    setName(file.name.replace(/\.[^.]+$/, ""));
    setStep({ kind: "setup" });
  }

  async function run() {
    if (!picked) return;
    setError(undefined);
    setStep({ kind: "working", stage: "read", frac: 0 });
    const { decodeAudio, transcribe } = await import("@/lib/guitab");
    let audio: Float32Array;
    try {
      audio = await decodeAudio(picked.file);
    } catch {
      setStep({ kind: "setup" });
      return setError(t.readFail);
    }
    try {
      const result = await transcribe(audio, { ...options, name: name || picked.file.name }, (p) =>
        setStep({ kind: "working", stage: p.stage, frac: p.frac }),
      );
      setStep({ kind: "result", result, notation: encodeScoreFile(result.gp5, 0), fileName: `${fileBase()}.gp5` });
    } catch (e) {
      console.error("Guitab:", e);
      setStep({ kind: "setup" });
      setError(t.fail(e instanceof Error ? e.message : String(e)));
    }
  }

  function fileBase() {
    return (name || picked?.file.name.replace(/\.[^.]+$/, "") || "tab").replace(/[\\/:*?"<>|]+/g, " ").trim() || "tab";
  }

  function download(gp5: Uint8Array, fileName: string) {
    const url = URL.createObjectURL(new Blob([gp5 as BlobPart], { type: "application/octet-stream" }));
    const a = document.createElement("a");
    a.href = url;
    a.download = fileName;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 10_000);
  }

  const busy = step.kind === "working";
  const showSetup = step.kind === "setup" || step.kind === "working" || step.kind === "result";

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-semibold">{t.heading}</h2>
          <p className="text-sm text-muted">{t.intro}</p>
        </div>
        {showSetup && (
          <>
            <input
              ref={inputRef}
              type="file"
              accept="audio/*,video/*"
              className="sr-only"
              id="contribute-audio-file"
              onChange={(e) => onPick(e.target.files?.[0])}
              disabled={busy}
            />
            <label htmlFor="contribute-audio-file" className={`${picked ? buttonSecondary : buttonPrimary} cursor-pointer`}>
              {picked ? t.pickOther : t.pick}
            </label>
          </>
        )}
      </div>

      {error && (
        <p role="alert" className="rounded-xl border border-red-500/50 bg-red-500/10 px-4 py-3 text-sm font-semibold text-red-300">
          {error}
        </p>
      )}
      {published && <PublishedNotice song={published} lang={lang} />}

      {showSetup && picked && (
        <div className="flex flex-col gap-4 rounded-xl border border-line bg-bg p-4">
          <audio src={picked.url} controls className="w-full" />

          <fieldset className="grid gap-4 sm:grid-cols-2" disabled={busy}>
            <label className="flex flex-col gap-1.5 text-sm sm:col-span-2">
              <span className="font-semibold">{t.name}</span>
              <input value={name} onChange={(e) => setName(e.target.value)} maxLength={120} className={inputClass} />
            </label>

            <label className="flex flex-col gap-1.5 text-sm">
              <span className="font-semibold">{t.model}</span>
              <select
                value={options.modelId}
                onChange={(e) => setOptions({ ...options, modelId: e.target.value })}
                className={inputClass}
              >
                {MODEL_IDS.map((id) => (
                  <option key={id} value={id}>
                    {id} · {t.models[id]}
                  </option>
                ))}
              </select>
            </label>

            <label className="flex flex-col gap-1.5 text-sm">
              <span className="font-semibold">{t.capo}</span>
              <select
                value={options.capo}
                onChange={(e) => setOptions({ ...options, capo: Number(e.target.value) })}
                className={inputClass}
              >
                {Array.from({ length: 13 }, (_, i) => (
                  <option key={i} value={i}>
                    {i === 0 ? t.noCapo : i}
                  </option>
                ))}
              </select>
            </label>

            <div className="flex flex-col gap-1.5 text-sm sm:col-span-2">
              <span className="font-semibold">{t.fingering}</span>
              <div className="flex flex-wrap gap-x-4 gap-y-2">
                {FINGERINGS.map((v) => (
                  <label key={v} className="flex items-center gap-2">
                    <input
                      type="radio"
                      name="audio-fingering"
                      checked={options.fingering === v}
                      onChange={() => setOptions({ ...options, fingering: v })}
                    />
                    {t.fingeringOption[v]}
                  </label>
                ))}
              </div>
            </div>

            <label className="flex items-center gap-2 text-sm sm:col-span-2">
              <input type="checkbox" checked={options.chords} onChange={(e) => setOptions({ ...options, chords: e.target.checked })} />
              {t.chords}
            </label>
          </fieldset>

          <div className="flex flex-wrap items-center gap-3">
            <button type="button" className={buttonPrimary} onClick={run} disabled={busy}>
              {busy ? t.working : step.kind === "result" ? t.again : t.go}
            </button>
            {!busy && step.kind === "setup" && <span className="text-xs text-muted">{t.firstRun}</span>}
          </div>

          {step.kind === "working" && (
            <div role="status" className="flex flex-col gap-2">
              <p className="text-sm font-semibold text-soft">
                {t.stage[step.stage] ?? t.working}
                {step.frac > 0 && ` ${Math.round(step.frac * 100)}%`}
              </p>
              <div className="h-1.5 overflow-hidden rounded-full bg-surface-2">
                <div className="h-full bg-accent transition-[width]" style={{ width: `${Math.round(step.frac * 100)}%` }} />
              </div>
            </div>
          )}
        </div>
      )}

      {step.kind === "result" && (
        <>
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-accent/40 bg-fresh px-4 py-3">
            <p className="text-sm text-accent-ink">{t.done(step.result.notes, step.result.tempo, step.result.seconds)}</p>
            <div className="flex flex-wrap gap-2">
              <button type="button" className={buttonSecondary} onClick={() => download(step.result.gp5, step.fileName)}>
                {t.download}
              </button>
              <button
                type="button"
                className={buttonPrimary}
                onClick={() => setStep({ kind: "edit", notation: step.notation, tempo: step.result.tempo, fileName: step.fileName })}
              >
                {t.edit}
              </button>
            </div>
          </div>
          <TabPlayer key={step.notation.length + step.fileName} notation={step.notation} lang={lang} />
        </>
      )}

      {step.kind === "edit" && (
        <TabEditor
          notation={step.notation}
          title={name}
          grow
          saveLabel={contributeText[lang].compose.done}
          lang={lang}
          onSave={async (notation) => {
            setStep({ kind: "send", notation, tempo: step.tempo, fileName: step.fileName });
            return { ok: true };
          }}
          onClose={() => setStep({ kind: "setup" })}
        />
      )}

      {step.kind === "send" && (
        <>
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-accent/40 bg-fresh px-4 py-3">
            <p className="text-sm text-accent-ink">{t.finished}</p>
            <button type="button" onClick={() => setStep({ ...step, kind: "edit" })} className={buttonSecondary}>
              {t.editMore}
            </button>
          </div>
          <TabPlayer notation={step.notation} lang={lang} />
          <ContributionForm
            notation={step.notation}
            tempo={step.tempo}
            defaultTitle={name}
            cancelLabel={t.discard}
            lang={lang}
            onCancel={() => {
              if (confirm(t.confirmDiscard)) setStep({ kind: "setup" });
            }}
            onSent={(title, slug) => {
              setStep({ kind: "setup" });
              setPicked(undefined);
              setPublished({ title, slug });
            }}
          />
        </>
      )}

      <p className="text-xs text-muted">{t.credit}</p>
    </div>
  );
}
