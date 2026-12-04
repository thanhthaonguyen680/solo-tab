// Ta cứ đi cùng nhau (Outro) — Đen Vâu. Chép từ ảnh sheet (track "jz.guit.", 4/4, capo 1).
// Ô 16–18 lặp y như ô 10–12 (theo người soạn; ảnh gốc ghi ô 16, 18 hơi khác).
// Ảnh có ô 1–18 và ô 25–26; ô 19–24 chưa có nên ô 25–26 gốc được nối liền sau ô 18 (thành ô 19–20).
// Mỗi nốt: [phách trong ô nhịp (1 = đầu ô), dây (1 = e cao … 6 = E trầm), phím, loại]
// Loại: "slide" = luyến trượt tới từ nốt trước trên cùng dây, "slideOutDown" = trượt xuống buông ra,
// "staccato" = nốt ngắt. Dấu lặng: [phách, "rest"].

// A — ô 1, 7 (ô 13 khác ở cuối)
const a = [[1, 5, 0], [1.5, 3, 9], [2, 2, 12], [2.5, 3, 9], [3, 1, 9], [3.5, 5, 0]];
const aFull = [...a, [4, 1, 12], [4.5, 2, 10]];
const aEnd = [...a, [4, 1, 12, "slideOutDown"]]; // ô 2, 8, 14: nốt đen cuối trượt xuống
// F#m — ô 3, 9, 15
const fsm = [[1, 5, 9], [1.5, 4, 11], [2, 2, 10], [2.5, 5, 9], [3, 2, 9], [3.5, 4, 11], [4, 5, 9], [4.5, 1, 9]];
const fsmEnd = [[1, 5, 9], [1.5, 4, 11], [2, 2, 10], [2.5, 5, 9], [3, 2, 9], [3.5, 4, 11], [4, 5, 9, "slideOutDown"]]; // ô 4, 10, 16
// D — ô 5, 11, 17
const d = [[1, 5, 5], [1.5, 4, 7], [2, 2, 5], [2.5, 4, 7], [3, 5, 5], [3.5, 2, 5], [4, 5, 5], [4.5, 4, 7]];
// E — ô 6, 12, 18
const e = [[1, 5, 7], [1.5, 4, 9], [2, 2, 7], [2.5, 4, 9], [3, 5, 7], [3.5, 2, 7], [4, 5, 7], [4.5, 4, 9]];

export default {
  title: "Ta cứ đi cùng nhau - Outro",
  artist: "Đen Vâu",
  bpm: 100,
  capo: 1,
  beatsPerMeasure: 4,
  instrument: "acousticguitarsteel",
  measures: [
    /* 1 */ aFull,
    /* 2 */ aEnd,
    /* 3 */ fsm,
    /* 4 */ fsmEnd,
    /* 5 */ d,
    /* 6 */ e,
    /* 7 */ aFull,
    /* 8 */ aEnd,
    /* 9 */ fsm,
    /* 10 */ fsmEnd,
    /* 11 */ d,
    /* 12 */ e,
    /* 13 */ [...a, [4, 1, 12], [4.5, 1, 14, "slide"]],
    /* 14 */ aEnd,
    /* 15 */ fsm,
    /* 16 */ fsmEnd,
    /* 17 */ d,
    /* 18 */ e,
    /* 19 (ô 25 gốc) */ [[1, 6, 2], [1.5, 5, 4], [2, 1, 2, "staccato"], [2.5, "rest"], [3, 1, 2], [3.5, 2, 5], [4, 2, 2], [4.5, 2, 5]],
    /* 20 (ô 26 gốc) — nốt tròn, luyến trượt từ phím 5 dây 2 */ [[1, 2, 7, "slide"]],
  ],
};
