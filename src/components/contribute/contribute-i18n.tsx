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
    audio: { label: "Audio → Tab", hint: "Thu âm → tab nháp (AI)" },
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
  audio: {
    heading: "Chuyển audio thành tab",
    intro: (
      <>
        Chọn <B>bản thu guitar độc tấu</B> (mp3, wav, m4a, video…) để AI chép ra <B>tab nháp</B>. Kết quả cần chỉnh lại bằng tai — sửa ngay
        trong trình soạn rồi gửi, hoặc tải file .gp5 về. Audio được xử lý ngay trên máy bạn, không gửi lên server.
      </>
    ),
    pick: "Chọn file audio",
    pickOther: "Chọn file khác",
    wrongType: "Chọn file audio hoặc video (mp3, wav, m4a, ogg, mp4…).",
    tooBig: (mb: number) => `File quá lớn (tối đa ${mb} MB) — cắt ngắn đoạn cần chép rồi thử lại nhé.`,
    name: "Tên bài",
    model: "Model",
    models: {
      E25: "Cân bằng (20 MB) — tốt nhất với bản thu điện thoại",
      E24: "Nhẹ, nhanh (9 MB)",
      E19: "Lớn (84 MB) — máy mạnh",
    } as Record<string, string>,
    capo: "Capo",
    noCapo: "Không",
    fingering: "Thế bấm",
    fingeringOption: { model: "Như người chơi", auto: "Gọn gàng", low: "Ưu tiên thế thấp" },
    chords: "Ghi tên hợp âm (gợi ý, đúng khoảng 3/4)",
    firstRun: "Lần đầu dùng cần tải model (vài chục MB) — những lần sau trình duyệt giữ sẵn.",
    go: "Chép tab",
    working: "Đang chép tab…",
    stage: {
      read: "Đang đọc audio…",
      download: "Đang tải model…",
      load: "Đang nạp model…",
      features: "Đang phân tích âm thanh…",
      model: "Đang nhận nốt…",
      beats: "Đang tìm nhịp…",
      chords: "Đang tìm hợp âm…",
    } as Record<string, string>,
    readFail: "Không đọc được file audio này. Thử đổi sang mp3 hoặc wav nhé.",
    fail: (msg: string) => `Không chép được tab: ${msg}`,
    done: (notes: number, tempo: number, seconds: number) =>
      `🎸 Xong trong ${seconds} giây · ${notes} nốt · ♩ = ${tempo}. Đây là bản nháp — nghe thử và sửa những chỗ chưa đúng nhé.`,
    edit: "Sửa trong trình soạn",
    download: "Tải file .gp5",
    again: "Chép lại với tuỳ chọn khác",
    finished: "🎸 Tab đã sửa xong. Nghe lại lần cuối, điền thông tin bài rồi gửi.",
    editMore: "← Sửa tiếp",
    discard: "Bỏ tab này",
    confirmDiscard: "Bỏ tab vừa chép?",
    credit: (
      <>
        Chép tab bằng{" "}
        <a href="https://github.com/DanieleMorotti/guitab" target="_blank" rel="noopener" className="underline hover:text-text">
          Guitab
        </a>{" "}
        của Daniele Morotti — code theo giấy phép MIT, model theo{" "}
        <a href="https://creativecommons.org/licenses/by-nc-sa/4.0/" target="_blank" rel="noopener" className="underline hover:text-text">
          CC BY-NC-SA 4.0
        </a>
        .
      </>
    ),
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
    audio: { label: "Audio → Tab", hint: "Recording → draft tab (AI)" },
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
  audio: {
    heading: "Turn a recording into a tab",
    intro: (
      <>
        Pick a <B>solo guitar recording</B> (mp3, wav, m4a, video…) and the AI writes out a <B>draft tab</B>. Expect to fix it by ear — edit
        it right in the editor and send it, or download the .gp5 file. The audio is processed on your device and never uploaded.
      </>
    ),
    pick: "Choose an audio file",
    pickOther: "Choose another file",
    wrongType: "Choose an audio or video file (mp3, wav, m4a, ogg, mp4…).",
    tooBig: (mb) => `That file is too big (max ${mb} MB) — trim it to the part you need and try again.`,
    name: "Song title",
    model: "Model",
    models: {
      E25: "Balanced (20 MB) — best on phone recordings",
      E24: "Light and fast (9 MB)",
      E19: "Large (84 MB) — for fast computers",
    },
    capo: "Capo",
    noCapo: "None",
    fingering: "Fingering",
    fingeringOption: { model: "As played", auto: "Tidy", low: "Low position" },
    chords: "Chord names (suggestions, about 3 in 4 right)",
    firstRun: "The first run downloads the model (a few dozen MB) — after that your browser keeps it.",
    go: "Transcribe",
    working: "Transcribing…",
    stage: {
      read: "Reading the audio…",
      download: "Downloading the model…",
      load: "Loading the model…",
      features: "Analysing the sound…",
      model: "Finding the notes…",
      beats: "Finding the beat…",
      chords: "Finding the chords…",
    },
    readFail: "Couldn't read this audio file. Try converting it to mp3 or wav.",
    fail: (msg) => `Couldn't transcribe: ${msg}`,
    done: (notes, tempo, seconds) =>
      `🎸 Done in ${seconds} s · ${notes} ${notes === 1 ? "note" : "notes"} · ♩ = ${tempo}. This is a draft — have a listen and fix what's off.`,
    edit: "Edit in the editor",
    download: "Download .gp5",
    again: "Try other settings",
    finished: "🎸 Your tab is ready. Have one last listen, fill in the details and send it.",
    editMore: "← Keep editing",
    discard: "Discard this tab",
    confirmDiscard: "Discard this transcribed tab?",
    credit: (
      <>
        Transcribed with{" "}
        <a href="https://github.com/DanieleMorotti/guitab" target="_blank" rel="noopener" className="underline hover:text-text">
          Guitab
        </a>{" "}
        by Daniele Morotti — code under the MIT licence, model under{" "}
        <a href="https://creativecommons.org/licenses/by-nc-sa/4.0/" target="_blank" rel="noopener" className="underline hover:text-text">
          CC BY-NC-SA 4.0
        </a>
        .
      </>
    ),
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
