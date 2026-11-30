/** Chữ trên trang đóng góp (/dong-gop, /en/contribute) */
import type { Lang } from "@/i18n";

const B = ({ children }: { children: React.ReactNode }) => <b className="text-soft">{children}</b>;

const vi = {
  metaTitle: "Đóng góp tab",
  metaDescription:
    "Cùng góp những bản soạn guitar fingerstyle hay cho cộng đồng: tải file Guitar Pro / PDF lên hoặc tự soạn tab ngay trên trình duyệt.",
  eyebrow: "Đóng góp",
  title: ["Gửi tab ", "của bạn"] as [string, string],
  lead: "Cùng góp những bản soạn hay cho cộng đồng guitar fingerstyle nhé! Có sẵn file thì tải lên, chưa có thì cứ thoải mái soạn ngay tại đây. Gửi xong là bài lên site ngay.",
  sent: (title: string) => `✓ Đã đăng “${title}” lên site.`,
  view: "Xem bài →",
  tabs: {
    region: "Gửi bài",
    list: "Cách đóng góp",
    file: { label: "Tải file lên", hint: "Guitar Pro, PDF, MusicXML" },
    compose: { label: "Tự soạn tab", hint: "Soạn thoải mái ngay tại đây" },
    pdf: { label: "Đổi sang PDF", hint: "Guitar Pro → PDF để in" },
  },
  pdf: {
    heading: "Đổi file Guitar Pro sang PDF",
    intro: (
      <>
        Chọn <B>file Guitar Pro</B> (.gp, .gp5, .gpx…) hoặc MusicXML để tải về bản <B>PDF khổ A4</B> — in ra tập hay gửi cho bạn bè. File
        được xử lý ngay trên máy bạn, không gửi lên server.
      </>
    ),
    pick: "Chọn file Guitar Pro",
    pickOther: "Chọn file khác",
    wrongType: (exts: string) => `Chọn file Guitar Pro / MusicXML (${exts}).`,
    readFail: "Không đọc được file.",
    reading: (name: string) => `Đang đọc “${name}”…`,
    info: (bars: number, tempo: number) => `${bars} ô nhịp · ♩ = ${tempo}`,
    track: "Track cần in:",
    notes: (n: number) => `${n} nốt`,
    staves: "Nội dung in",
    stavesOption: { "score-tab": "Khuông nhạc + Tab", tab: "Chỉ Tab" },
    make: "Tạo PDF",
    making: "Đang tạo PDF…",
    made: (name: string) => `✓ Đã tải về “${name}”.`,
    makeFail: "Không tạo được PDF từ file này. Thử lại hoặc chọn track khác nhé.",
  },
  upload: {
    heading: "Tải file lên",
    intro: (
      <>
        <B>File Guitar Pro</B> (.gp, .gp5, .gpx…) / MusicXML, hoặc <B>PDF xuất từ Guitar Pro</B>. Hệ thống tự dựng phần nhạc phát được —
        nghe thử rồi gửi.
      </>
    ),
    pick: "Chọn file PDF / Guitar Pro",
    pickOther: "Chọn file khác",
    wrongType: (exts: string) => `Chọn file PDF hoặc file Guitar Pro / MusicXML (${exts}).`,
    readFail: "Không đọc được file.",
    reading: (name: string) => `Đang đọc “${name}”…`,
    built: (name: string, bars: number) => (
      <>
        🎸 Đã dựng phần nhạc từ <b>{name}</b>: {bars} ô nhịp. Bấm phát để nghe thử.
      </>
    ),
    oddBars: (bars: string) => `Có thể đọc chưa chuẩn ở ô ${bars} — nghe thử trước khi đăng nhé.`,
    track: "Track hiển thị:",
    notes: (n: number) => `${n} nốt`,
  },
  compose: {
    heading: "Tự soạn tab",
    intro:
      "Không có file Guitar Pro? Tạo khung tab trống rồi bấm vào từng chỗ để điền số phím, đổi trường độ, thêm luyến / ngân, nghe thử ngay — xong thì gửi.",
    open: "Mở trình soạn",
    opening: "Đang mở trình soạn…",
    done: "Xong, gửi bài →",
    finished: "🎸 Tab đã soạn xong. Nghe lại lần cuối, điền thông tin bài rồi gửi.",
    editMore: "← Sửa tiếp",
    discard: "Bỏ tab này",
    confirmDiscard: "Bỏ tab vừa soạn?",
  },
  form: {
    region: "Thông tin bài",
    title: "Tên bài *",
    artist: "Ca sĩ / tác giả bài hát",
    name: "Người đóng góp",
    nameHint: "Tên hoặc biệt danh của bạn — hiện trên bản nhạc khi bài được đăng. Để trống nếu muốn ẩn danh.",
    namePlaceholder: "VD: Minh Anh",
    level: "Độ khó",
    rights: (
      <>
        <b>Tôi tự soạn tab này</b> (hoặc được người soạn cho phép đăng). Tab có thể bị gỡ nếu chủ sở hữu bản quyền yêu cầu.
      </>
    ),
    submit: "Gửi đóng góp",
    sending: "Đang gửi…",
    cancel: "Huỷ",
    network: "Không gửi được — kiểm tra mạng rồi thử lại.",
  },
};

export type ContributeText = typeof vi;

const en: ContributeText = {
  metaTitle: "Contribute a tab",
  metaDescription:
    "Share great fingerstyle guitar arrangements with the community: upload a Guitar Pro / PDF file or compose a tab right in your browser.",
  eyebrow: "Contribute",
  title: ["Share ", "your tab"],
  lead: "Share your favourite arrangements with the fingerstyle guitar community! Got a file? Upload it. No file yet? Compose away right here. Once you submit, your tab goes live right away.",
  sent: (title) => `✓ “${title}” is now live on the site.`,
  view: "View tab →",
  tabs: {
    region: "Submit a tab",
    list: "Ways to contribute",
    file: { label: "Upload a file", hint: "Guitar Pro, PDF, MusicXML" },
    compose: { label: "Compose a tab", hint: "Write it right here" },
    pdf: { label: "Convert to PDF", hint: "Guitar Pro → printable PDF" },
  },
  pdf: {
    heading: "Convert a Guitar Pro file to PDF",
    intro: (
      <>
        Pick a <B>Guitar Pro file</B> (.gp, .gp5, .gpx…) or MusicXML to download an <B>A4 PDF</B> — print it for practice or share it. The
        file is processed on your device and never uploaded.
      </>
    ),
    pick: "Choose a Guitar Pro file",
    pickOther: "Choose another file",
    wrongType: (exts: string) => `Choose a Guitar Pro / MusicXML file (${exts}).`,
    readFail: "Couldn't read the file.",
    reading: (name: string) => `Reading “${name}”…`,
    info: (bars: number, tempo: number) => `${bars} bars · ♩ = ${tempo}`,
    track: "Track to print:",
    notes: (n: number) => `${n} notes`,
    staves: "Print",
    stavesOption: { "score-tab": "Notation + Tab", tab: "Tab only" },
    make: "Create PDF",
    making: "Creating PDF…",
    made: (name: string) => `✓ Downloaded “${name}”.`,
    makeFail: "Couldn't create a PDF from this file. Try again or pick another track.",
  },
  upload: {
    heading: "Upload a file",
    intro: (
      <>
        A <B>Guitar Pro file</B> (.gp, .gp5, .gpx…) / MusicXML, or a <B>PDF exported from Guitar Pro</B>. We turn it into a playable tab —
        have a listen, then send it.
      </>
    ),
    pick: "Choose a PDF / Guitar Pro file",
    pickOther: "Choose another file",
    wrongType: (exts) => `Choose a PDF or a Guitar Pro / MusicXML file (${exts}).`,
    readFail: "Couldn't read the file.",
    reading: (name) => `Reading “${name}”…`,
    built: (name, bars) => (
      <>
        🎸 Built a playable tab from <b>{name}</b>: {bars} {bars === 1 ? "bar" : "bars"}. Press play to listen.
      </>
    ),
    oddBars: (bars) => `Bars ${bars} may not have been read perfectly — have a listen before you publish.`,
    track: "Track to show:",
    notes: (n) => `${n} ${n === 1 ? "note" : "notes"}`,
  },
  compose: {
    heading: "Compose a tab",
    intro:
      "No Guitar Pro file? Start a blank tab, then click anywhere to enter fret numbers, change note lengths, add slides and let-rings, and listen as you go — send it when you're done.",
    open: "Open the editor",
    opening: "Opening the editor…",
    done: "Done, submit →",
    finished: "🎸 Your tab is ready. Have one last listen, fill in the details and send it.",
    editMore: "← Keep editing",
    discard: "Discard this tab",
    confirmDiscard: "Discard the tab you just composed?",
  },
  form: {
    region: "Song details",
    title: "Song title *",
    artist: "Artist / songwriter",
    name: "Contributor",
    nameHint: "Your name or nickname — shown on the sheet once the tab is published. Leave blank to stay anonymous.",
    namePlaceholder: "e.g. Alex Nguyen",
    level: "Level",
    rights: (
      <>
        <b>I arranged this tab myself</b> (or have the arranger&apos;s permission to post it). Tabs may be removed at the copyright
        owner&apos;s request.
      </>
    ),
    submit: "Submit",
    sending: "Sending…",
    cancel: "Cancel",
    network: "Couldn't send — check your connection and try again.",
  },
};

export const contributeText: Record<Lang, ContributeText> = { vi, en };
