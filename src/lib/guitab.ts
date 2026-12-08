/**
 * Audio → tab Guitar Pro (.gp5) ngay trên trình duyệt, nhờ Guitab (https://github.com/DanieleMorotti/guitab — Daniele Morotti).
 * Code Guitab (MIT) nằm ở public/guitab/ và chạy trong một Web Worker; model (.onnx, CC BY-NC-SA 4.0 — chỉ phi thương mại)
 * tải về lần đầu rồi trình duyệt giữ lại (Cache Storage). Audio không gửi đi đâu.
 *
 * Phần này chỉ là lớp vỏ có kiểu: chọn model, đọc audio, gọi worker, nhận file .gp5.
 */

const BASE = "/guitab/";

export type GuitabModel = {
  id: string;
  label: string;
  url: string;
  mb: number;
  window: number;
  decoding: { onset?: number };
};

type Manifest = {
  tab_models: GuitabModel[];
  beat_model: { id: string; url: string; mb: number; chunk: number; border: number };
  chord_model?: { url: string; mb: number };
};

export type GuitabOptions = {
  /** E25 (mặc định), E24 (nhẹ, nhanh), E19 (nặng) */
  modelId: string;
  capo: number;
  /** Tên bài ghi vào file .gp5 */
  name: string;
  /** Ghi tên hợp âm trên tab (gợi ý, đúng khoảng 3/4) */
  chords: boolean;
  /** "model": giữ thế bấm như người chơi; "auto": gọn gàng; "low": ưu tiên thế thấp */
  fingering: "model" | "auto" | "low";
};

export type GuitabProgress = { stage: string; frac: number; text: string };

export type GuitabResult = {
  gp5: Uint8Array;
  notes: number;
  tempo: number;
  seconds: number;
  backend: "webgpu" | "wasm";
};

let manifestPromise: Promise<Manifest> | null = null;

export function loadGuitabModels(): Promise<Manifest> {
  manifestPromise ??= fetch(`${BASE}models.json`).then((r) => {
    if (!r.ok) throw new Error(`models.json: ${r.status}`);
    return r.json() as Promise<Manifest>;
  });
  manifestPromise.catch(() => (manifestPromise = null));
  return manifestPromise;
}

/** Mọi file audio / video trình duyệt đọc được → mono 22,05 kHz (như ffmpeg -ac 1 -ar 22050) */
export async function decodeAudio(file: Blob): Promise<Float32Array> {
  const ctx = new OfflineAudioContext(1, 1, 22050);
  const buf = await ctx.decodeAudioData(await file.arrayBuffer());
  const out = new Float32Array(buf.length);
  for (let c = 0; c < buf.numberOfChannels; c++) {
    const ch = buf.getChannelData(c);
    for (let i = 0; i < out.length; i++) out[i] += ch[i] / buf.numberOfChannels;
  }
  return out;
}

let worker: Worker | null = null;

/** Chạy toàn bộ quy trình trong worker. Mỗi lần chỉ một bài. */
export async function transcribe(
  audio: Float32Array,
  options: GuitabOptions,
  onProgress?: (p: GuitabProgress) => void,
): Promise<GuitabResult> {
  const manifest = await loadGuitabModels();
  const model = manifest.tab_models.find((m) => m.id === options.modelId) ?? manifest.tab_models[0];
  const opts = {
    model,
    beatModel: manifest.beat_model,
    chordModel: options.chords ? (manifest.chord_model ?? null) : null,
    capo: options.capo,
    tempo: "auto",
    onset: model.decoding.onset ?? 0.6,
    fingering: options.fingering,
    grid: 240,
    name: safeName(options.name),
    localModels: process.env.NEXT_PUBLIC_GUITAB_LOCAL_MODELS === "1",
  };

  worker ??= new Worker(`${BASE}js/worker.js`, { type: "module" });
  const w = worker;
  return new Promise<GuitabResult>((resolve, reject) => {
    w.onmessage = ({ data }) => {
      if (data.type === "progress") onProgress?.(data);
      else if (data.type === "done") resolve(data.result);
      else if (data.type === "error") reject(new Error(data.message));
    };
    w.onerror = (e) => {
      worker = null; // tạo lại worker ở lần sau
      reject(new Error(e.message || "worker failed to start"));
    };
    const base = new URL(BASE, location.href).href;
    w.postMessage({ type: "transcribe", audio, base, opts }, [audio.buffer]);
  });
}

/** Tên bài trong file .gp5: bỏ dấu tiếng Việt và ký tự lạ (Guitab ghi tên bằng ASCII) */
export function safeName(name: string) {
  return (
    name
      .normalize("NFD")
      .replace(/[̀-ͯ]/g, "")
      .replace(/đ/g, "d")
      .replace(/Đ/g, "D")
      .replace(/[^A-Za-z0-9 _-]+/g, " ")
      .replace(/\s+/g, " ")
      .trim()
      .slice(0, 60) || "tab"
  );
}
