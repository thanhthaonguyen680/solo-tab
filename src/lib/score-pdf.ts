/**
 * Xuất bài (file Guitar Pro / MusicXML, hoặc tab đọc từ PDF / tự soạn) ra PDF ngay trên trình duyệt.
 *
 * alphaTab vẽ bản nhạc lên canvas trong một khung ẩn (khổ giấy A4, nền trắng chữ đen), rồi từng dòng nhạc được
 * xếp vào các trang A4 bằng jsPDF — dòng nào không đủ chỗ thì sang trang mới, không bị cắt ngang.
 */
import type { Lang } from "@/i18n";
import { decodeNotation } from "@/lib/notation-format";

export type PdfStaves = "score-tab" | "tab";

export type ScorePdfOptions = {
  /** Tên bài / tác giả in ở đầu trang 1 */
  title: string;
  artist: string;
  staves: PdfStaves;
  lang: Lang;
};

/** Khổ A4 (mm) và lề trang */
const PAGE = { w: 210, h: 297, margin: 12, footer: 8 };
/** Bề rộng khung vẽ (px CSS) — tương ứng phần chữ trong trang A4, đủ rộng cho ~4 ô nhịp mỗi dòng */
const LAYOUT_WIDTH = 820;
/** Độ nét: số điểm ảnh canvas trên mỗi px CSS (~220 dpi trên giấy) */
const SHARPNESS = 3;
const RENDER_TIMEOUT_MS = 60_000;

const FOOTER = { vi: (p: number, n: number) => `Trang ${p}/${n}`, en: (p: number, n: number) => `Page ${p}/${n}` } satisfies Record<
  Lang,
  unknown
>;

/** Vẽ bản nhạc → các dòng nhạc (canvas) theo thứ tự từ trên xuống */
async function renderRows(notation: string, opts: ScorePdfOptions): Promise<HTMLCanvasElement[]> {
  const alphaTab = await import("@coderline/alphatab");
  const host = document.createElement("div");
  host.setAttribute("aria-hidden", "true");
  Object.assign(host.style, {
    position: "fixed",
    left: "-20000px",
    top: "0",
    width: `${LAYOUT_WIDTH}px`,
    background: "#fff",
    pointerEvents: "none",
  });
  document.body.appendChild(host);

  // alphaTab lấy độ nét canvas theo màn hình; tăng tạm lúc vẽ để bản in không bị nhoè
  // (thuộc tính nội bộ, không có trong file khai báo kiểu của alphaTab)
  const env = alphaTab.Environment as unknown as { highDpiFactor: number };
  const prevDpi = env.highDpiFactor;
  env.highDpiFactor = SHARPNESS;
  let api: InstanceType<typeof alphaTab.AlphaTabApi> | null = null;
  try {
    api = new alphaTab.AlphaTabApi(host, {
      core: {
        fontDirectory: "/alphatab/font/",
        scriptFile: "/alphatab/alphaTab.mjs",
        engine: "html5",
        enableLazyLoading: false, // vẽ hết mọi dòng, kể cả phần không nằm trong màn hình
        useWorkers: false,
      },
      display: {
        layoutMode: alphaTab.LayoutMode.Page,
        staveProfile: opts.staves === "tab" ? alphaTab.StaveProfile.Tab : alphaTab.StaveProfile.ScoreTab,
        scale: 1,
        resources: {
          mainGlyphColor: "#000000",
          secondaryGlyphColor: "#555555",
          scoreInfoColor: "#000000",
          staffLineColor: "#9a9a9a",
          barSeparatorColor: "#222222",
          barNumberColor: "#c0392b",
        },
      },
      // Tên bài do mình tự in ở đầu trang (alphaTab không luôn in, và để chữ tiếng Việt hiển thị chắc chắn đúng)
      notation: {
        // Chỉ in tab: vẫn vẽ đuôi nốt dưới số để biết trường độ
        rhythmMode: opts.staves === "tab" ? alphaTab.TabRhythmMode.ShowWithBars : alphaTab.TabRhythmMode.Automatic,
        elements: new Map(
          (["ScoreTitle", "ScoreSubTitle", "ScoreArtist", "ScoreAlbum", "ScoreWords", "ScoreMusic", "ScoreWordsAndMusic", "ScoreCopyright"] as const).map(
            (k) => [alphaTab.NotationElement[k], false],
          ),
        ),
      },
      player: { playerMode: alphaTab.PlayerMode.Disabled },
    });
    const done = new Promise<void>((resolve, reject) => {
      const timer = setTimeout(() => reject(new Error("render timeout")), RENDER_TIMEOUT_MS);
      api!.postRenderFinished.on(() => {
        clearTimeout(timer);
        resolve();
      });
      api!.error.on((e) => {
        clearTimeout(timer);
        reject(e);
      });
    });
    const data = decodeNotation(notation);
    if (data.kind === "file") api.load(data.bytes, [data.track]);
    else api.tex(data.tex);
    await done;

    const top = host.getBoundingClientRect().top;
    return [...host.querySelectorAll("canvas")]
      .filter((c) => c.width > 0 && c.height > 0)
      .map((c) => ({ c, y: c.getBoundingClientRect().top - top, x: c.getBoundingClientRect().left }))
      .sort((a, b) => a.y - b.y || a.x - b.x)
      .map(({ c }) => {
        // Chép ra canvas riêng: khung alphaTab sắp bị xoá
        const copy = document.createElement("canvas");
        copy.width = c.width;
        copy.height = c.height;
        copy.getContext("2d")!.drawImage(c, 0, 0);
        return copy;
      });
  } finally {
    env.highDpiFactor = prevDpi;
    api?.destroy();
    host.remove();
  }
}

/** Dòng tiêu đề đầu trang 1 (vẽ bằng font của trình duyệt nên dấu tiếng Việt luôn đúng) */
function headerRow(title: string, artist: string): HTMLCanvasElement | null {
  if (!title && !artist) return null;
  const k = SHARPNESS;
  const c = document.createElement("canvas");
  c.width = LAYOUT_WIDTH * k;
  c.height = (artist ? 78 : 52) * k;
  const ctx = c.getContext("2d")!;
  ctx.fillStyle = "#fff";
  ctx.fillRect(0, 0, c.width, c.height);
  ctx.fillStyle = "#000";
  ctx.textAlign = "center";
  ctx.textBaseline = "top";
  const family = getComputedStyle(document.body).fontFamily || "sans-serif";
  ctx.font = `700 ${28 * k}px ${family}`;
  ctx.fillText(title, c.width / 2, 8 * k, c.width - 20 * k);
  if (artist) {
    ctx.fillStyle = "#444";
    ctx.font = `400 ${15 * k}px ${family}`;
    ctx.fillText(artist, c.width / 2, 48 * k, c.width - 20 * k);
  }
  return c;
}

/** Phần trắng thừa dưới đáy một dòng (px canvas) — cắt bớt cho các dòng xếp sát nhau hơn */
function contentHeight(c: HTMLCanvasElement) {
  const ctx = c.getContext("2d")!;
  const { data } = ctx.getImageData(0, 0, c.width, c.height);
  for (let y = c.height - 1; y >= 0; y--) {
    for (let x = 0; x < c.width; x += 2) {
      const i = (y * c.width + x) * 4;
      if (data[i + 3] > 20 && (data[i] < 235 || data[i + 1] < 235 || data[i + 2] < 235)) return Math.min(c.height, y + 8 * SHARPNESS);
    }
  }
  return 0;
}

/** Tạo file PDF (Blob) từ phần nhạc của bài (file Guitar Pro / MusicXML đã mã hoá, hoặc alphaTex) */
export async function scoreToPdf(notation: string, opts: ScorePdfOptions): Promise<Blob> {
  const rows = await renderRows(notation, opts);
  if (!rows.length) throw new Error("empty render");
  const header = headerRow(opts.title.trim(), opts.artist.trim());
  if (header) rows.unshift(header);
  const { jsPDF } = await import("jspdf");
  const pdf = new jsPDF({ unit: "mm", format: "a4", compress: true });
  const contentW = PAGE.w - PAGE.margin * 2;
  const bottom = PAGE.h - PAGE.margin - PAGE.footer;
  const mmPerPx = contentW / (LAYOUT_WIDTH * SHARPNESS);
  let y = PAGE.margin;

  for (const row of rows) {
    const used = contentHeight(row);
    if (!used) continue;
    let from = 0;
    while (from < used) {
      // Dòng cao hơn cả trang (hiếm) thì mới phải cắt
      const room = Math.floor((bottom - y) / mmPerPx);
      const slice = Math.min(used - from, Math.max(room, 0));
      if (slice < used - from && (y > PAGE.margin || slice <= 0)) {
        pdf.addPage();
        y = PAGE.margin;
        continue;
      }
      const piece = document.createElement("canvas");
      piece.width = row.width;
      piece.height = slice;
      const ctx = piece.getContext("2d")!;
      ctx.fillStyle = "#fff";
      ctx.fillRect(0, 0, piece.width, piece.height);
      ctx.drawImage(row, 0, from, row.width, slice, 0, 0, row.width, slice);
      const h = slice * mmPerPx;
      pdf.addImage(piece, "PNG", PAGE.margin, y, row.width * mmPerPx, h, undefined, "FAST");
      y += h;
      from += slice;
    }
  }

  const pages = pdf.getNumberOfPages();
  for (let p = 1; p <= pages; p++) {
    pdf.setPage(p);
    pdf.setFontSize(8);
    pdf.setTextColor(120);
    pdf.text("solotab.site", PAGE.margin, PAGE.h - PAGE.margin + 2);
    pdf.text(FOOTER[opts.lang](p, pages), PAGE.w - PAGE.margin, PAGE.h - PAGE.margin + 2, { align: "right" });
  }
  return pdf.output("blob");
}
