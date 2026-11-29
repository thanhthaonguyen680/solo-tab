// Đọc tab từ PDF Guitar Pro đời cũ (Guitar Pro 5/6, xuất qua Qt) — khi không nhận ra được ký hiệu trường độ.
//
// Các bản này dàn nốt trong ô gần như TUYẾN TÍNH theo thời gian: một móc kép luôn chiếm cùng một khoảng ngang
// (trong cùng một dòng). Vì vậy thời điểm vang của mỗi cột số trên tab = khoảng cách tới cột đầu ô / độ rộng
// một móc kép. Mỗi nốt kéo dài tới nốt vang kế tiếp (tab fingerstyle để let ring nên bass vẫn ngân).
import type { CharItem, Fill, Segment } from "./geometry.ts";
import type { TabBeat, TabNote } from "./parse.ts";

export type SpacingToken = {
  /** tâm ngang của số */
  x: number;
  right: number;
  y: number;
  string: number;
  fret: number | null;
  dead: boolean;
  harmonic: boolean;
  tie: boolean;
  /** số in nhỏ = nốt hoa mỹ */
  small: boolean;
};

const near = (a: number, b: number, tol: number) => Math.abs(a - b) <= tol;
const TOKEN = /^(\()?(<)?(\d{1,2}|X|x)(>)?(\))?$/;

/**
 * Ghép từng ký tự trên khuông tab thành các số (vd. "1","0" sát nhau → 10; "<","1","2",">" → hoà âm 12).
 * Hai chữ số sát nhau mà ghép lại > 24 (vd. "42"), hoặc số 0 dính số sau (vd. "010" = 0 rồi 10) là các nốt riêng
 * in sít nhau.
 */
export function tabTokensFromChars(
  chars: CharItem[],
  lines: number[],
  left: number,
  right: number,
  /** tâm ngang các đầu nốt trên khuông nhạc — để tách các số in dính nhau ở nhóm nốt rất ngắn */
  headXs: number[] = [],
): SpacingToken[] {
  const headAt = (x: number) => headXs.find((h) => Math.abs(h - x) <= 1.2);
  const top = lines[0];
  const bottom = lines[lines.length - 1];
  // Một số PDF in mỗi số hai lần chồng khít lên nhau (làm đậm) → bỏ bản trùng, kẻo "1" + "1" thành phím 11
  const seen = new Set<string>();
  const inStaff = chars
    .filter((c) => c.x >= left && c.x <= right && c.y >= top - 2 && c.y <= bottom + 6)
    .filter((c) => {
      const key = `${c.ch}|${c.x.toFixed(1)}|${c.y.toFixed(1)}`;
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    })
    .sort((a, b) => a.y - b.y || a.x - b.x);
  const groups: CharItem[][] = [];
  for (const c of inStaff) {
    const last = groups[groups.length - 1];
    const prev = last?.[last.length - 1];
    const touching = prev && near(prev.y, c.y, 0.3) && near(prev.size, c.size, 0.1) && c.x - (prev.x + prev.w) < 0.5;
    // "0(10)": nốt 0 rồi nốt luyến (10) in sít nhau — hai nốt riêng
    const opensAfterDigit = touching && /^\d$/.test(prev.ch) && c.ch === "(";
    // Móc tư / móc ba in sít nhau ("0","1","0"): mỗi chữ số thẳng cột với một đầu nốt riêng → là các nốt riêng.
    // Số hai chữ số ("10") chỉ có một đầu nốt ở giữa hai chữ số.
    const hPrev = prev ? headAt(prev.x + prev.w / 2) : undefined;
    const hCur = headAt(c.x + c.w / 2);
    const ownHeads = hPrev !== undefined && hCur !== undefined && Math.abs(hPrev - hCur) > 2.5;
    if (touching && !opensAfterDigit && !ownHeads) {
      const digits = [...last, c].map((k) => k.ch).join("").replace(/[^\d]/g, "");
      const twoDigits = /^\d$/.test(prev.ch) && /^\d$/.test(c.ch);
      // Không có phím "01", "010": số 0 đứng trước một chữ số khác là nốt riêng
      const leadingZero = twoDigits && last.map((k) => k.ch).join("").replace(/[^\d]/g, "") === "0";
      if (!(twoDigits && (Number(digits) > 24 || digits.length > 2 || leadingZero))) {
        last.push(c);
        continue;
      }
    }
    groups.push([c]);
  }
  const sizes = groups.map((g) => g[0].size).sort((a, b) => a - b);
  const normal = sizes[Math.floor(sizes.length / 2)] ?? 0;
  const out: SpacingToken[] = [];
  for (const g of groups) {
    const str = g.map((c) => c.ch).join("");
    const m = str.match(TOKEN);
    if (!m) continue;
    const x0 = g[0].x;
    const x1 = g[g.length - 1].x + g[g.length - 1].w;
    const mid = g[0].y - g[0].size * 0.35;
    let string = 1;
    let best = Infinity;
    lines.forEach((ly, i) => {
      if (Math.abs(ly - mid) < best) {
        best = Math.abs(ly - mid);
        string = i + 1;
      }
    });
    if (best > 3) continue;
    const dead = /x/i.test(m[3]);
    out.push({
      x: (x0 + x1) / 2,
      right: x1,
      y: lines[string - 1],
      string,
      fret: dead ? null : Number(m[3]),
      dead,
      harmonic: Boolean(m[2] && m[4]),
      tie: Boolean(m[1] && m[5]),
      small: g[0].size < normal * 0.88,
    });
  }
  return out;
}

/** Trường độ tính bằng phách đen → nốt ghi được, kể cả liên ba (tuplet 3) */
const VALUES: { q: number; dur: number; dots: number; tuplet?: 3 }[] = [
  { q: 4, dur: 1, dots: 0 },
  { q: 3, dur: 2, dots: 1 },
  { q: 2, dur: 2, dots: 0 },
  { q: 1.5, dur: 4, dots: 1 },
  { q: 4 / 3, dur: 2, dots: 0, tuplet: 3 },
  { q: 1, dur: 4, dots: 0 },
  { q: 0.75, dur: 8, dots: 1 },
  { q: 2 / 3, dur: 4, dots: 0, tuplet: 3 },
  { q: 0.5, dur: 8, dots: 0 },
  { q: 0.375, dur: 16, dots: 1 },
  { q: 1 / 3, dur: 8, dots: 0, tuplet: 3 },
  { q: 0.25, dur: 16, dots: 0 },
  { q: 1 / 6, dur: 16, dots: 0, tuplet: 3 },
  { q: 0.125, dur: 32, dots: 0 },
  { q: 1 / 12, dur: 32, dots: 0, tuplet: 3 },
];
export function splitQuarters(q: number) {
  const parts: (typeof VALUES)[number][] = [];
  let left = q;
  while (left > 1 / 24) {
    const v = VALUES.find((v) => v.q <= left + 1e-6);
    if (!v) break;
    parts.push(v);
    left -= v.q;
  }
  return parts;
}

/**
 * Làm tròn vị trí (đơn vị móc kép) về lưới: số nguyên, nửa móc kép (móc ba), hoặc 1/3 (liên ba).
 * Liên ba chỉ nhận khi cả phách có ít nhất một nốt rơi rõ vào vị trí 1/3 — tránh nhầm móc ba thành liên ba.
 */
export function snapPositions(raw: number[], tupletBeats?: Set<number>): number[] {
  const third = (p: number) => Math.round(p * 3) / 3;
  const isThird = (p: number) =>
    Math.abs(p - Math.round(p)) > 0.2 && Math.abs(p - third(p)) <= 0.12 && Math.abs(p - Math.round(p * 2) / 2) > 0.1;
  // Biết chắc phách nào có liên ba (từ số "3" in trên sheet) thì dùng luôn; không thì đoán theo vị trí nốt
  const tripletBeats = tupletBeats ?? new Set(raw.filter(isThird).map((p) => Math.floor(third(p) / 4)));
  return raw.map((p) => {
    if (Math.abs(p - Math.round(p)) <= 0.2) return Math.round(p);
    if (tripletBeats.has(Math.floor(p / 4))) return third(p);
    const half = Math.round(p * 2) / 2;
    return Math.abs(p - half) <= 0.25 ? half : Math.round(p);
  });
}

/**
 * Dựng các beat của một ô từ vị trí ngang của các số trên tab.
 * `x0`, `x1`: mép trong của hai vạch nhịp; `quarters`: số phách đen của ô (mặc định 4/4).
 */
export function beatsFromSpacing(
  tokens: SpacingToken[],
  bar: { x0: number; x1: number },
  slides: Segment[],
  quarters = 4,
  /** vị trí ngang các số "3" của dấu liên ba in trên khuông nhạc */
  tuplets: number[] = [],
  /** ký hiệu nốt trên khuông nhạc (nếu đọc được) — dùng cho ô thưa nốt */
  notation?: LegacyNotation,
): { beats: TabBeat[]; length: number; warnings: string[] } {
  const warnings: string[] = [];
  const main = tokens.filter((t) => !t.small).sort((a, b) => a.x - b.x);
  if (!main.length) return { beats: [{ dur: 1, dots: 0, rest: true, notes: [], arpeggio: false }], length: 4, warnings };

  // Gom số cùng cột (hợp âm)
  const cols: { x: number; tokens: SpacingToken[] }[] = [];
  for (const t of main) {
    const c = cols[cols.length - 1];
    if (c && t.x - c.x < 2.5 && !c.tokens.some((k) => k.string === t.string)) c.tokens.push(t);
    else cols.push({ x: t.x, tokens: [t] });
  }
  // Nốt đầu ô đứng ở phách 1; mép phải: tâm của "nốt kế tiếp" nằm cách vạch nhịp ~3 điểm
  const start = cols[0].x;
  const end = bar.x1 - 3.25;
  const sixteenths = quarters * 4;
  const unit = (end - start) / sixteenths;
  if (unit <= 0) return { beats: [{ dur: 1, dots: 0, rest: true, notes: [], arpeggio: false }], length: 4, warnings: ["ô quá hẹp"] };
  // Mép phải ô chỉ ước lượng được → độ rộng móc kép có thể lệch vài %, dồn lại cuối ô thành lệch gần nửa móc kép.
  // Chỉnh lại tỉ lệ sao cho nhiều nốt rơi đúng vạch móc kép nhất (ưu tiên tỉ lệ gần 1).
  const rawPos = cols.map((c) => (c.x - start) / unit);
  // Phách có dấu liên ba (số "3" in ở giữa nhóm): vị trí trong phách đó có thể rơi vào 1/3 móc kép
  const tupletBeats = new Set(tuplets.filter((x) => x > bar.x0 && x < bar.x1).map((x) => Math.floor((x - start) / unit / 4)));
  const tupletHint = tupletBeats.size > 0;
  const offGrid = (p: number) =>
    Math.min(
      Math.abs(p - Math.round(p)),
      Math.abs(p - Math.round(p * 2) / 2) + 0.05, // móc ba
      tupletBeats.has(Math.floor(p / 4)) ? Math.abs(p - Math.round(p * 3) / 3) : Infinity,
    );
  let scale = 1;
  let bestErr = Infinity;
  for (let s = 0.94; s <= 1.0601; s += 0.002) {
    const err = rawPos.reduce((sum, p) => sum + offGrid(p * s) ** 2, 0) + Math.abs(s - 1);
    if (err < bestErr - 1e-9) {
      bestErr = err;
      scale = s;
    }
  }
  let pos = snapPositions(rawPos.map((p) => p * scale), tupletHint ? tupletBeats : undefined);
  // Ô thưa nốt: Guitar Pro 5/6 giãn đều các nốt cho đủ dòng nên khoảng cách không còn tỉ lệ với trường độ.
  // Nếu đọc được trường độ in trên khuông nhạc và chúng cộng lại vừa khít ô thì dùng chúng.
  if (notation && !tupletHint) {
    const durs = cols.map((c) => notatedSixteenths(notation, c.x));
    if (durs.every((d) => d !== null)) {
      const np = [0];
      for (const d of durs.slice(0, -1)) np.push(np[np.length - 1] + d!);
      const fits = np[np.length - 1] + durs[durs.length - 1]! === sixteenths;
      const close = np.every((p, i) => Math.abs(p - rawPos[i] * scale) <= 1.3);
      if (fits && close) pos = np;
    }
  }
  // Hai cột rơi cùng một vị trí → gộp
  const events: { t: number; x: number; tokens: SpacingToken[] }[] = [];
  cols.forEach((c, i) => {
    const t = Math.min(pos[i], sixteenths - 0.5);
    const e = events[events.length - 1];
    if (e && Math.abs(e.t - t) < 1e-6) e.tokens.push(...c.tokens.filter((k) => !e.tokens.some((m) => m.string === k.string)));
    else if (e && t < e.t) {
      warnings.push("thứ tự nốt không khớp khoảng cách — đã ghép vào nốt trước");
      e.tokens.push(...c.tokens.filter((k) => !e.tokens.some((m) => m.string === k.string)));
    } else events.push({ t, x: c.x, tokens: [...c.tokens] });
  });

  const toNote = (t: SpacingToken): TabNote => ({
    string: t.string,
    fret: t.fret,
    dead: t.dead,
    tie: t.tie,
    harmonic: t.harmonic,
    slide: slides.some((s) => near(Math.min(s.x0, s.x1), t.right, 3) && near((s.y0 + s.y1) / 2, t.y, 4)),
  });
  const graces = tokens.filter((t) => t.small);
  const beats: TabBeat[] = [];
  events.forEach((e, i) => {
    const prevX = i ? events[i - 1].x : -Infinity;
    for (const g of graces.filter((g) => g.x < e.x && g.x > prevX).sort((a, b) => a.x - b.x)) {
      beats.push({ dur: 16, dots: 0, rest: false, notes: [toNote(g)], arpeggio: false, grace: true });
    }
    const next = i + 1 < events.length ? events[i + 1].t : sixteenths;
    const notes = e.tokens.map(toNote).sort((a, b) => a.string - b.string);
    splitQuarters((next - e.t) / 4).forEach((p, k) =>
      beats.push({
        dur: p.dur,
        dots: p.dots,
        ...(p.tuplet ? { tuplet: p.tuplet } : {}),
        rest: false,
        notes: k === 0 ? notes : notes.map((n) => ({ ...n, tie: true, slide: false })),
        arpeggio: false,
      }),
    );
  });
  return { beats, length: quarters, warnings };
}

/**
 * Số chỉ nhịp của PDF Guitar Pro đời cũ: mỗi chữ số là một hình tô (~4,8 × 9 điểm), tử số ở nửa trên khuông
 * nhạc, mẫu số ở nửa dưới; ký hiệu "C" là 4/4. Nhận chữ số theo số điểm của hình (đo trên PDF Guitar Pro 6).
 * Trả về `null` nếu đầu ô không có số chỉ nhịp; `"unknown"` nếu có nhưng không nhận ra chữ số.
 */
const LEGACY_DIGIT: Record<number, number> = { 43: 4, 126: 2 };
export function readLegacyTimeSig(fills: Fill[], std: { lines: number[] }, barX0: number): [number, number] | "unknown" | null {
  const top = std.lines[0];
  const mid = std.lines[2];
  const bottom = std.lines[std.lines.length - 1];
  // Ký hiệu "C" (common time = 4/4): một hình ~5,4 × 9 (32 điểm) nằm giữa khuông nhạc
  const common = fills.some(
    (f) =>
      f.n === 32 &&
      near(f.x1 - f.x0, 5.4, 0.4) &&
      near(f.y1 - f.y0, 9, 0.4) &&
      f.x0 >= barX0 - 1 &&
      f.x0 <= barX0 + 45 &&
      near((f.y0 + f.y1) / 2, mid, 2),
  );
  if (common) return [4, 4];
  const seen = new Set<string>();
  const digits = fills.filter((f) => {
    const w = f.x1 - f.x0;
    const h = f.y1 - f.y0;
    if (!near(h, 9, 0.4) || !near(w, 4.8, 0.5) || f.x0 < barX0 - 1 || f.x0 > barX0 + 45) return false;
    if (f.y0 < top - 1.5 || f.y1 > bottom + 1.5) return false;
    const key = `${f.x0.toFixed(1)},${f.y0.toFixed(1)}`;
    if (seen.has(key)) return false; // vẽ hai lần
    seen.add(key);
    return true;
  });
  if (!digits.length) return null;
  const read = (list: Fill[]) => {
    const ds = list.sort((a, b) => a.x0 - b.x0).map((f) => LEGACY_DIGIT[f.n]);
    return ds.length && ds.every((d) => d !== undefined) ? Number(ds.join("")) : null;
  };
  const num = read(digits.filter((f) => (f.y0 + f.y1) / 2 < mid));
  const den = read(digits.filter((f) => (f.y0 + f.y1) / 2 > mid));
  return num && den ? [num, den] : "unknown";
}

/**
 * Ký hiệu nốt của PDF Guitar Pro 5/6 (vẽ bằng đường cong Bézier — khung bao tính theo điểm điều khiển nên rộng
 * hơn hình thật): đầu nốt đen ~11,9 × 5,3 (7 điểm), đầu nốt trắng ~7,1 × 5,5 (74 điểm), đuôi móc đơn
 * ~5,5 × 13,6 (42 điểm), chấm dôi ~2,1 × 2,1, đuôi nốt là hình mảnh, gạch nối tô bằng lệnh riêng.
 */
export type LegacyNotation = { heads: (Fill & { open: boolean; cx: number })[]; stems: Fill[]; beams: Fill[]; flags: Fill[]; dots: Fill[] };
export function legacyNotation(fills: Fill[], top: number, bottom: number, beamOp: number): LegacyNotation {
  const seen = new Set<string>();
  const out: LegacyNotation = { heads: [], stems: [], beams: [], flags: [], dots: [] };
  for (const f of fills) {
    if (f.y0 < top || f.y1 > bottom) continue;
    const key = `${f.x0.toFixed(2)},${f.y0.toFixed(2)},${f.x1.toFixed(2)},${f.n}`;
    if (seen.has(key)) continue;
    seen.add(key);
    const w = f.x1 - f.x0;
    const h = f.y1 - f.y0;
    if (f.n === 7 && w >= 11 && w <= 12.8 && h >= 4.8 && h <= 5.8) out.heads.push({ ...f, open: false, cx: (f.x0 + f.x1) / 2 });
    else if (f.n === 74 && w >= 6.6 && w <= 7.6 && h >= 5 && h <= 6) out.heads.push({ ...f, open: true, cx: (f.x0 + f.x1) / 2 });
    else if (w < 0.8 && h > 6) out.stems.push(f);
    else if (f.op === beamOp && w > 3) out.beams.push(f);
    else if (f.n === 42 && w >= 5 && w <= 6 && h >= 12.5 && h <= 14.5) out.flags.push(f);
    else if (f.n === 13 && w >= 1.5 && w <= 2.5 && h >= 1.5 && h <= 2.5) out.dots.push(f);
  }
  return out;
}

/**
 * Trường độ ngắn nhất (đơn vị móc kép) trong các nốt in trên khuông nhạc thẳng cột với vị trí `x` của số trên tab.
 * `null` nếu không thấy đầu nốt nào.
 */
export function notatedSixteenths(n: LegacyNotation, x: number): number | null {
  const heads = n.heads.filter((h) => Math.abs(h.cx - x) < 4.5);
  if (!heads.length) return null;
  let best: number | null = null;
  for (const h of heads) {
    const stem = n.stems.find((s) => s.x0 >= h.cx - 4.5 && s.x1 <= h.cx + 4.5 && s.y1 >= h.y0 - 1 && s.y0 <= h.y1 + 1);
    let d: number;
    if (h.open) d = stem ? 8 : 16;
    else if (!stem) d = 4;
    else {
      const sx = (stem.x0 + stem.x1) / 2;
      const far = stem.y0 < h.y0 - 1 ? stem.y0 : stem.y1; // đầu xa của đuôi nốt (gạch nối / đuôi móc nằm ở đó)
      const beams = new Set(
        n.beams.filter((b) => sx >= b.x0 - 0.7 && sx <= b.x1 + 0.7 && Math.abs((b.y0 + b.y1) / 2 - far) < 12).map((b) => `${b.x0.toFixed(1)},${b.y0.toFixed(1)}`),
      ).size;
      const flags = n.flags.filter((f) => Math.abs(f.x0 - sx) < 1.5 && f.y1 >= Math.min(far, h.y0) - 2 && f.y0 <= Math.max(far, h.y1) + 2).length;
      const k = Math.max(beams, flags ? 1 : 0);
      d = [4, 2, 1, 0.5][Math.min(k, 3)];
    }
    if (n.dots.some((dot) => dot.x0 > h.cx + 2 && dot.x0 < h.cx + 9 && dot.y0 >= h.y0 - 3 && dot.y1 <= h.y1 + 3)) d *= 1.5;
    if (best === null || d < best) best = d;
  }
  return best;
}
