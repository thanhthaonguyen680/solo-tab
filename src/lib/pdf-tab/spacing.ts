// Đọc tab từ PDF Guitar Pro đời cũ (Guitar Pro 5/6, xuất qua Qt) — khi không nhận ra được ký hiệu trường độ.
//
// Các bản này dàn nốt trong ô gần như TUYẾN TÍNH theo thời gian: một móc kép luôn chiếm cùng một khoảng ngang
// (trong cùng một dòng). Vì vậy thời điểm vang của mỗi cột số trên tab = khoảng cách tới cột đầu ô / độ rộng
// một móc kép. Mỗi nốt kéo dài tới nốt vang kế tiếp (tab fingerstyle để let ring nên bass vẫn ngân).
import type { CharItem, Segment } from "./geometry.ts";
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
 * Hai chữ số sát nhau mà ghép lại > 24 (vd. "42") là hai nốt riêng in sít nhau, không phải phím 42.
 */
export function tabTokensFromChars(chars: CharItem[], lines: number[], left: number, right: number): SpacingToken[] {
  const top = lines[0];
  const bottom = lines[lines.length - 1];
  const inStaff = chars
    .filter((c) => c.x >= left && c.x <= right && c.y >= top - 2 && c.y <= bottom + 6)
    .sort((a, b) => a.y - b.y || a.x - b.x);
  const groups: CharItem[][] = [];
  for (const c of inStaff) {
    const last = groups[groups.length - 1];
    const prev = last?.[last.length - 1];
    const touching = prev && near(prev.y, c.y, 0.3) && near(prev.size, c.size, 0.1) && c.x - (prev.x + prev.w) < 0.5;
    if (touching) {
      const digits = [...last, c].map((k) => k.ch).join("").replace(/[^\d]/g, "");
      const twoDigits = /^\d$/.test(prev.ch) && /^\d$/.test(c.ch);
      if (!(twoDigits && Number(digits) > 24)) {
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
export function snapPositions(raw: number[]): number[] {
  const third = (p: number) => Math.round(p * 3) / 3;
  const isThird = (p: number) => Math.abs(p - Math.round(p)) > 0.2 && Math.abs(p - third(p)) <= 0.12 && Math.abs(p - Math.round(p * 2) / 2) > 0.1;
  const tripletBeats = new Set(raw.filter(isThird).map((p) => Math.floor(third(p) / 4)));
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
  let scale = 1;
  let bestErr = Infinity;
  for (let s = 0.94; s <= 1.0601; s += 0.002) {
    const err = rawPos.reduce((sum, p) => sum + Math.abs(p * s - Math.round(p * s)), 0) + Math.abs(s - 1) * 0.5;
    if (err < bestErr - 1e-9) {
      bestErr = err;
      scale = s;
    }
  }
  const pos = snapPositions(rawPos.map((p) => p * scale));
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
