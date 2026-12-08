# Guitab (vendored)

Phần chạy trên trình duyệt của **[Guitab](https://github.com/DanieleMorotti/guitab)** — Daniele Morotti — dùng cho
tính năng "Audio → Tab" ở trang Đóng góp (`src/components/contribute/AudioToTab.tsx`).

- Nguồn: `docs/js/`, `docs/assets/dsp.json`, `docs/models.json` của repo gốc, commit `b2537dcd1ad68fa2c1cde35496a353b0a33081d6` (2026-10-31).
- **Code: MIT** — xem `LICENSE` (giữ nguyên, bắt buộc theo giấy phép).
- **Model weights (.onnx): CC BY-NC-SA 4.0** — chỉ dùng phi thương mại, phải ghi công tác giả.
  Nếu site bắt đầu kiếm tiền (quảng cáo, thu phí, donate…) thì phải xem lại / xin phép tác giả.

## Thay đổi so với bản gốc

- `js/worker.js`: bỏ quy tắc "chạy trên localhost thì đọc model từ `models/`". Thay bằng tuỳ chọn `opts.localModels`
  do trang truyền vào, để `next dev` vẫn tải model từ Hugging Face.

## Tự host model (tuỳ chọn)

Tải các file trong `models.json` về `public/guitab/models/`:

```bash
mkdir -p public/guitab/models && cd public/guitab/models
for f in guitab_e25.onnx guitab_e24.onnx guitab_e19.onnx chord_model.onnx beat_this_small0_int8.onnx; do
  curl -L -O "https://huggingface.co/danmor/guitab/resolve/main/$f"
done
```

rồi đặt `NEXT_PUBLIC_GUITAB_LOCAL_MODELS=1`. Lưu ý giới hạn dung lượng file khi deploy (E19 nặng 84 MB).

## Cập nhật từ repo gốc

Chép lại các file trên từ commit mới, giữ lại thay đổi ở `worker.js`, cập nhật commit ở đầu file này.
