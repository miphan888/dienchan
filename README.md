# Diện Chẩn — Sổ tay huyệt & phác đồ Bùi Quốc Châu

> Bản chạy trực tuyến: https://miphan888.github.io/dienchan/

Ứng dụng web tra cứu **Diện Chẩn – Điều khiển Liệu pháp** (GS.TSKH Bùi Quốc Châu) bằng tiếng Việt: bản đồ huyệt trên mặt, tìm kiếm huyệt vị và tra cứu cách chữa trị theo tên bệnh. Chạy trực tiếp trong trình duyệt, không cần máy chủ, không cần cài đặt — dữ liệu nằm sẵn trong thư mục `data/`.

## Tính năng

- **Bản đồ huyệt tương tác (SVG)**
  - Hai hình: **mặt chính diện** (183 huyệt) và **mặt bên / vùng tai** (38 huyệt), tổng **221 huyệt có toạ độ**; thêm 18 huyệt có tên trong bảng phân loại (chưa có toạ độ công khai).
  - Vị trí vẽ theo lưới toạ độ của bảng tìm huyệt: 12 tuyến ngang **0–XII** chia đều, tuyến dọc **O, A, B, C, D, E, G, H, K, L, M, N** (theo mốc giải phẫu).
  - Chạm vào điểm để xem huyệt (số, mô tả, toạ độ, vùng, số phác đồ liên quan); phóng to, kéo, chạm đúp để soi; bật **lưới toạ độ**, **hiện số huyệt**, **đảo bên phải/trái** (mặc định bên phải người bệnh ở bên trái hình).
  - **Làm nổi một bộ huyệt** (từ phác đồ, bảng phân loại hoặc tìm kiếm): các huyệt khác mờ đi, huyệt trong bộ hiện số trên bản đồ.
- **Tìm kiếm thông minh, không dấu**
  - Gõ số huyệt (`127`), tên bệnh (`mat ngu`), triệu chứng, bộ phận cơ thể, tác dụng… — chịu được thiếu dấu và gõ thiếu ký tự cuối.
  - Kết quả gom nhóm: Huyệt · Phác đồ · Bảng phân loại · Kỹ thuật · Cơ sở · Đồ hình.
- **Tra cứu cách chữa trị theo tên** — 146 phác đồ gộp từ nhiều nguồn:
  - Phác đồ đặc hiệu (GS.TSKH Bùi Quốc Châu) — nhiều bộ huyệt a/b/c kèm người ghi nhận.
  - 52 phác đồ Diện Chẩn thường dùng.
  - Chữa bệnh theo vần A–D.
  - Bộ huyệt theo tác dụng (23) và theo triệu chứng cảm giác (14).
  - 7 bài giảng chi tiết: Mất ngủ, Nhức đầu, Cảm mạo, Đau dạ dày, Tăng huyết áp, Kiết lỵ, Yếu sinh lý.
  - Mỗi phác đồ có chip huyệt bấm được, nút **xem trên bản đồ** và lưu ý kèm theo.
- **Huyệt vị** — danh sách 239 huyệt, lọc theo vùng trên mặt, tìm theo số/mô tả/bộ phận.
- **Trang huyệt** — sơ đồ mini định vị huyệt trên mặt, toạ độ, mô tả, **cách xác định** (que dò theo mốc giải phẫu), huyệt mốc, thuộc bảng phân loại nào (★ huyệt chính), các phác đồ dùng huyệt đó.
- **Bảng phân loại huyệt** — theo bộ phận cơ thể (68 mục), tác dụng, triệu chứng cảm giác.
- **Kỹ thuật & thủ pháp** — thủ pháp chính/phụ, bốn bước khám bệnh, mười cách điều trị & thập nhị huyền công, 32 giản thuật, kỹ thuật Tung Hoành Ngang Dọc, 8 nguyên tắc điều trị không dùng huyệt.
- **Cơ sở & đồ hình** — Diện Chẩn là gì, 5 phương pháp & 5 cách chữa, 8 thuyết, đồ hình phản chiếu nội tạng / ngoại vi, danh mục 32 đồ hình, 6 vùng phản chiếu hệ bạch huyết.
- Giao diện tiếng Việt, **sáng/tối**, tối ưu điện thoại (thanh tab dưới), trên máy tính hiển thị trong khung điện thoại căn giữa. Có PWA (thêm vào MH chính, chạy offline).

## Cách dùng

1. Tải toàn bộ thư mục về máy (hoặc mở bản đã phát hành trên GitHub Pages).
2. Mở `index.html` bằng trình duyệt, hoặc phục vụ thư mục bằng bất kỳ web server tĩnh nào — ứng dụng không cần máy chủ.
3. Trên iPhone/iPad: mở bằng Safari → **Chia sẻ** → **Thêm vào MH chính** để chạy toàn màn hình như ứng dụng.

Đường dẫn nhanh (hash):

| Đường dẫn | Trang |
|---|---|
| `#/` | Bản đồ huyệt |
| `#/huyet`, `#/huyet/127` | Danh sách huyệt / trang huyệt |
| `#/phac-do`, `#/phac-do/mat-ngu` | Danh sách phác đồ / phác đồ |
| `#/bai-giang/mat-ngu` | Bài giảng chi tiết |
| `#/ky-thuat`, `#/ky-thuat/thu-phap` | Kỹ thuật & thủ pháp |
| `#/co-so`, `#/phan-loai`, `#/do-hinh`, `#/nguon` | Cơ sở, bảng phân loại, đồ hình, nguồn |

## Dữ liệu

| Tệp | Nội dung |
|---|---|
| `data/points.js` | 221 huyệt có toạ độ (221 + 18 huyệt chỉ có trong bảng phân loại), mô tả, cách xác định, huyệt mốc, vùng, toạ độ SVG |
| `data/classify.js` | Bảng phân loại: 8 nhóm / 68 mục theo bộ phận, 23 tác dụng, 14 cảm giác (kèm đánh dấu huyệt chính) |
| `data/conditions.js` | 146 phác đồ/bộ huyệt gộp theo tên bệnh, từ nhiều nguồn |
| `data/articles.js` | 7 bài giảng chi tiết (các đoạn văn gốc + bộ huyệt chính) |
| `data/content.js` | 6 trang kỹ thuật & thủ pháp |
| `data/diagrams.js` | 4 trang đồ hình phản chiếu |
| `data/guides.js` | Diện Chẩn là gì, 5 phương pháp, 8 thuyết |
| `data/uses.js` | Chỉ mục ngược: huyệt → các phác đồ dùng huyệt đó |
| `data/meta.js` | Số liệu tổng hợp, danh sách vùng, định nghĩa lưới toạ độ |
| `face.js` | Hình vẽ SVG mặt chính diện / mặt bên |
| `app.css`, `app.js`, `index.html` | Giao diện, định tuyến, bản đồ, tìm kiếm (JavaScript thuần, không thư viện ngoài) |
| `manifest.webmanifest`, `sw.js`, `icons/` | PWA: thêm vào MH chính, cache offline |

Toạ độ trên bản đồ là **sơ đồ theo tuyến ngang × tuyến dọc** của bảng tìm huyệt (12 tuyến ngang chia đều; tuyến dọc theo mốc giải phẫu mắt, đuôi mắt, gò má…). Dùng để định hướng; khi tìm huyệt thực tế hãy dùng que dò theo phần “Cách xác định” của từng huyệt.

## Dựng lại dữ liệu

Các script trong `tools/` chạy từ thư mục gốc của dự án (Python 3, cần `beautifulsoup4`):

```bash
python tools/fetch_sources.py     # tải các trang bài giảng công khai -> sources/
python tools/build_data.py        # phân tích sources/ -> data/*.js
python tools/make_icons.py        # tạo lại icon PWA (cần pillow)
```

`build_data.py` gộp các phác đồ trùng tên (có bảng bí danh trong script), đánh dấu huyệt chính (in đậm/gạch chân trong bảng gốc), tính vị trí SVG theo lưới toạ độ và kiểm tra va chạm nhãn. Muốn thêm phác đồ hoặc sửa tên gộp: sửa `ALIAS`/`RELATED` rồi chạy lại.

## Nguồn dữ liệu

Dữ liệu được tổng hợp từ nguồn công khai **dienchanviet.com** — các bài giảng *Diện Chẩn Điều khiển Liệu pháp* của GS.TSKH Bùi Quốc Châu (do Vũ Văn Hội tổng hợp) và bài *52 phác đồ Diện Chẩn thường dùng*:

- Bảng tìm huyệt Diện Chẩn trên mặt — Sách Thực hành Diện Chẩn Điều khiển Liệu pháp, Phần 02
- Bảng phân loại huyệt Diện Chẩn — Bài giảng, Phần 17
- Giới thiệu một số phác đồ Diện Chẩn đặc hiệu — Phần 21
- Diện Chẩn chữa bệnh theo vần A–D
- Bài giảng: Diện Chẩn là gì (Phần 01), Bốn bước khám bệnh (Phần 5), Cảm mạo (Phần 7), Mất ngủ & Nhức đầu (Phần 8), Tăng huyết áp (Phần 10), Đau dạ dày (Phần 12), Kiết lỵ (Phần 13), Yếu sinh lý (Phần 15)
- Các thủ pháp trong Diện Chẩn (Phần 02), Các kỹ thuật điều trị, Tổng quát 32 giản thuật, 8 nguyên tắc điều trị không dùng huyệt, 5 phương pháp – 5 nguyên tắc
- Đồ hình phản chiếu nội tạng, ngoại vi; 6 vùng phản chiếu hệ bạch huyết (dienchanviet.com)
- Kỹ thuật Tung Hoành Ngang Dọc, danh mục 32 đồ hình (dienchanviet.vn)

## Miễn trừ

Thông tin chỉ phục vụ tra cứu, học tập và tham khảo — không phải chỉ định y khoa và không thay thế việc khám, chẩn đoán, điều trị của bác sĩ. Không tự chữa bệnh nặng hay cấp cứu bằng phương pháp này. Thận trọng với người già, trẻ nhỏ, phụ nữ có thai; tránh tác động mạnh lên vùng tổn thương, nhiễm trùng.
