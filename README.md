# Diện Chẩn — Sổ tay huyệt & phác đồ Bùi Quốc Châu

> Bản chạy trực tuyến: https://miphan888.github.io/dienchan/

Ứng dụng web tra cứu **Diện Chẩn – Điều khiển Liệu pháp** (GS.TSKH Bùi Quốc Châu) bằng tiếng Việt: bản đồ huyệt trên mặt, tìm kiếm huyệt vị, **phác đồ điều trị theo tên bệnh (kể cả phác đồ chi tiết từng bước)** và **các đồ hình phản chiếu – đồng ứng tương tác**. Chạy trực tiếp trong trình duyệt, không cần máy chủ, không cần cài đặt — dữ liệu nằm sẵn trong thư mục `data/`.

Giao diện theo phong cách **Team light paper**: nền `#f5f5f7`, thẻ trắng, chữ graphite, màu nhấn đỏ Tesla `#E31937`, thanh trên 56px, bo góc 12px; toàn màn hình trên máy tính, thanh tab dưới trên điện thoại.

## Tính năng

- **Bản đồ huyệt tương tác — trên chính đồ hình của nguồn**
  - Nền bản đồ là **đồ hình huyệt Diện Chẩn chính thức** do **dienchanviet.com** (GS.TSKH Bùi Quốc Châu) công bố: *Đồ hình huyệt Diện Chẩn chính diện* và *trắc diện*, kèm hình tam giác mũi – mắt – miệng in sẵn.
  - **Toạ độ điểm được hiệu chuẩn trực tiếp trên đồ hình** (`tools/calibrate_chart.py`): dựng lưới tuyến ngang 0–XII và tuyến dọc O, A, B, C, D, E, G, H, K, L, M, N theo đúng chỗ in trên hình, rồi **bắt từng điểm về đúng chấm xanh mà đồ hình in cho số huyệt đó** — sai số còn vài pixel, không còn hình vẽ lại.
  - Hai mặt: **chính diện** (183 huyệt) và **trắc diện / vùng tai** (38 huyệt), tổng **221 huyệt có toạ độ**; thêm 18 huyệt có tên trong bảng phân loại.
  - Chạm vào điểm để xem huyệt; phóng to, kéo, chạm đúp để soi; bật **các tuyến ngang – dọc**, **hiện số huyệt**, **đảo bên phải/trái**, và **toàn màn hình** (phím `F`).
  - **Làm nổi một bộ huyệt** (từ phác đồ, bảng phân loại hoặc tìm kiếm): các huyệt khác mờ đi, huyệt trong bộ hiện số trên bản đồ.
- **Tìm kiếm không dấu** — gõ số huyệt (`127`), tên bệnh (`mat ngu`, `trao nguoc`), triệu chứng, bộ phận, tác dụng; kết quả gom nhóm Phác đồ · Huyệt · Bảng phân loại · Kỹ thuật · Cơ sở · Đồ hình.
- **Tra cứu cách chữa trị theo tên** — **187 phác đồ**, gộp từ nhiều nguồn:
  - **66 phác đồ chi tiết từng bước** (57 bệnh): trào ngược dạ dày, tiền tai biến mạch máu não, liệt dây thần kinh số 7, ngất xỉu, zona, táo bón, tiêu chảy, bí tiểu, gai cột sống cổ/lưng, viêm thần kinh khớp vai, đau khớp gối, gai gót chân, sỏi thận, tiểu đường, mỡ máu, đau bụng kinh, u xơ tử cung, viêm họng cấp/hạt, lẹo mắt, ù tai, sái quai hàm, lở miệng… kèm thao tác, thời gian, lưu ý và tên tác giả.
  - Phác đồ đặc hiệu (GS.TSKH Bùi Quốc Châu) — nhiều bộ huyệt a/b/c kèm người ghi nhận.
  - 52 phác đồ Diện Chẩn thường dùng · Chữa bệnh theo vần A–D · Bộ huyệt theo tác dụng (23) và theo cảm giác (14).
  - 7 bài giảng chi tiết: Mất ngủ, Nhức đầu, Cảm mạo, Đau dạ dày, Tăng huyết áp, Kiết lỵ, Yếu sinh lý.
  - Mỗi phác đồ có chip huyệt bấm được, nút **xem trên bản đồ**, **cách thực hiện chung**, **phác đồ liên quan** (dùng chung huyệt).
- **Huyệt vị** — danh sách 239 huyệt, lọc theo vùng trên mặt; trang từng huyệt có sơ đồ mini định vị, toạ độ, mô tả, **cách xác định bằng que dò**, huyệt mốc, bảng phân loại liên quan và các phác đồ dùng huyệt.
- **Đồ hình phản chiếu & đồng ứng (tương tác — 7 đồ hình)**
  - **Đồ hình nội tạng** trên mặt (10 vùng), **ngoại vi Âm – Dương** (hình người đàn bà 15 vùng / đàn ông 17 vùng), **não bộ** (4 vùng), **hệ sinh dục nam & nữ**, **6 vùng phản chiếu hệ bạch huyết**, **danh mục 32 đồ hình**.
  - **Đồ hình đồng ứng bàn tay**: đầu ngón tay ↔ đầu, khớp ngón ↔ khớp vai & khớp gối, bàn tay úp ↔ não bộ, nắm tay giơ ngón cái ↔ trái tim — kèm bảng đối chiếu đồng ứng (sống mũi ↔ sống lưng, cổ tay ↔ cổ họng, hai tai ↔ thận…).
  - Mỗi hình vẽ tay dạng SVG: chạm vào vùng để xem tên cơ quan/bộ phận và mô tả trên mặt.
- **Bảng phân loại huyệt** — theo bộ phận cơ thể (8 nhóm / 68 mục), tác dụng, triệu chứng cảm giác; đánh dấu ★ huyệt chính.
- **Kỹ thuật & thủ pháp** — thủ pháp chính/phụ, bốn bước khám bệnh, mười cách điều trị & thập nhị huyền công, 32 giản thuật, **42 đại giản thuật (2017)**, Tung Hoành Ngang Dọc, 8 nguyên tắc điều trị không dùng huyệt.
- **Cơ sở** — Diện Chẩn là gì, 5 phương pháp & 5 cách chữa, 8 thuyết, Đồng ứng trong Diện Chẩn, nguồn & miễn trừ.
- PWA: thêm vào MH chính, chạy offline.

## Cách dùng

1. Tải toàn bộ thư mục về máy (hoặc mở bản đã phát hành trên GitHub Pages).
2. Mở `index.html` bằng trình duyệt, hoặc phục vụ thư mục bằng bất kỳ web server tĩnh nào — ứng dụng không cần máy chủ.
3. Trên iPhone/iPad: mở bằng Safari → **Chia sẻ** → **Thêm vào MH chính**.

Đường dẫn nhanh (hash):

| Đường dẫn | Trang |
|---|---|
| `#/` | Bản đồ huyệt |
| `#/huyet`, `#/huyet/127` | Danh sách huyệt / trang huyệt |
| `#/phac-do`, `#/phac-do/trao-nguoc-da-day`, `#/phac-do?detail=1` | Phác đồ / phác đồ chi tiết / lọc phác đồ chi tiết |
| `#/do-hinh`, `#/do-hinh/noi-tang`, `#/do-hinh/dong-ung` | Đồ hình tương tác |
| `#/bai-giang/mat-ngu` | Bài giảng chuyên đề |
| `#/ky-thuat`, `#/ky-thuat/gian-thuat-42` | Kỹ thuật & thủ pháp |
| `#/co-so`, `#/co-so/dong-ung`, `#/phan-loai`, `#/nguon` | Cơ sở, đồng ứng, bảng phân loại, nguồn |

## Dữ liệu

| Tệp | Nội dung |
|---|---|
| `data/points.js` | 221 huyệt có toạ độ (+18 huyệt chỉ có trong bảng phân loại), mô tả, cách xác định, huyệt mốc, vùng, toạ độ SVG |
| `data/classify.js` | Bảng phân loại: 8 nhóm / 68 mục theo bộ phận, 23 tác dụng, 14 cảm giác (kèm đánh dấu huyệt chính) |
| `data/conditions.js` | 187 phác đồ/bộ huyệt gộp theo tên bệnh, từ nhiều nguồn |
| `data/detail.js` | 66 phác đồ chi tiết từng bước (bước thao tác, lưu ý, tác giả, nguồn, huyệt được nhắc) |
| `data/articles.js` | 7 bài giảng chuyên đề (đoạn văn gốc + bộ huyệt chính) |
| `data/content.js` | 7 trang kỹ thuật & thủ pháp (gồm 42 đại giản thuật) |
| `data/diagrams.js` | 7 trang đồ hình (bảng mô tả, đối chiếu đồng ứng, 6 vùng bạch huyết) |
| `data/guides.js` | Diện Chẩn là gì, 5 phương pháp, 8 thuyết, Đồng ứng |
| `data/uses.js` | Chỉ mục ngược: huyệt → các phác đồ dùng huyệt đó |
| `data/meta.js` | Số liệu tổng hợp, danh sách vùng, định nghĩa lưới toạ độ |
| `data/chart.js` | Hiệu chuẩn đồ hình nguồn: khổ ảnh, vị trí 13 tuyến ngang + các tuyến dọc, và **toạ độ từng huyệt trên đồ hình** |
| `charts/front.jpg`, `charts/side.jpg` | Đồ hình huyệt chính diện / trắc diện của dienchanviet.com (phóng 2× để phóng to vẫn đọc được số) |
| `chart.js` | Nạp hiệu chuẩn, đổi toạ độ, và **biến đổi (warp) các hình đồ hình cũ lên đồ hình in** |
| `art.js` | Các lớp đồ hình tương tác (vùng phản chiếu, bàn tay đồng ứng) |
| `app.css`, `app.js`, `index.html` | Giao diện, định tuyến, bản đồ, tìm kiếm (JavaScript thuần, không thư viện ngoài) |
| `manifest.webmanifest`, `sw.js`, `icons/` | PWA: thêm vào MH chính, cache offline |

Toạ độ huyệt lấy **trên chính đồ hình của nguồn** (đã bắt về đúng chấm in cho từng số). Các **vùng đồ hình** vẫn là hình minh hoạ theo mô tả trong bài giảng, được chiếu lên đồ hình đó; dùng để định hướng, khi tìm huyệt thực tế hãy dùng que dò theo phần “Cách xác định”.

## Dựng lại dữ liệu

Các script trong `tools/` chạy từ thư mục gốc của dự án (Python 3, cần `beautifulsoup4`):

```bash
python tools/fetch_sources.py     # tải các trang bài giảng chính -> sources/
python tools/fetch_details.py     # tải ~60 bài phác đồ chi tiết + 42 giản thuật -> sources/extra3/
python tools/build_data.py        # phân tích sources/ -> data/*.js
python tools/calibrate_chart.py   # hiệu chuẩn đồ hình nguồn -> data/chart.js (+ ảnh kiểm tra)
python tools/check_data.py        # kiểm tra dữ liệu (id huyệt, phác đồ, bước…)
python tools/make_icons.py        # tạo lại icon PWA (cần pillow)
```

`calibrate_chart.py` dò các tuyến in trên đồ hình, chiếu lưới toạ độ của bảng huyệt lên đó, rồi **bắt từng điểm về chấm xanh gần nhất mà đồ hình in cho số đó** (có bảng `OVERRIDES` cho vài điểm bị mực dính vào đường kẻ); ảnh kiểm tra `sources/charts/_debug_front.png` / `_debug_side.png` cho thấy điểm đỏ phủ lên chấm in.

`build_data.py` gộp các phác đồ trùng tên (`ALIAS`), gán phác đồ chi tiết theo bảng `DETAIL_MAP`, đánh dấu huyệt chính (in đậm/gạch chân trong bảng gốc), tính vị trí SVG theo lưới toạ độ. Muốn thêm phác đồ chi tiết: thêm dòng vào `DETAIL_MAP` rồi chạy lại `fetch_details.py` + `build_data.py`.

## Nguồn dữ liệu

Tổng hợp từ nguồn công khai **dienchanviet.com** — các bài giảng *Diện Chẩn Điều khiển Liệu pháp* của GS.TSKH Bùi Quốc Châu (do Vũ Văn Hội tổng hợp), bài *52 phác đồ Diện Chẩn thường dùng*; và **dienchanviet.vn** — các bài phác đồ chi tiết từng bước theo bệnh (Hoàng Chu, Vũ Văn Hội và các tác giả khác), *42 đại giản thuật*, *Kỹ thuật Tung Hoành Ngang Dọc*, danh mục 32 đồ hình:

- Bảng tìm huyệt Diện Chẩn trên mặt — Sách Thực hành Diện Chẩn Điều khiển Liệu pháp, Phần 02
- Bảng phân loại huyệt Diện Chẩn — Bài giảng, Phần 17
- Giới thiệu một số phác đồ Diện Chẩn đặc hiệu — Phần 21 · Diện Chẩn chữa bệnh theo vần A–D
- Bài giảng: Diện Chẩn là gì (Phần 01), Bốn bước khám bệnh (Phần 5), Cảm mạo (Phần 7), Mất ngủ & Nhức đầu (Phần 8), Tăng huyết áp (Phần 10), Đau dạ dày (Phần 12), Kiết lỵ (Phần 13), Yếu sinh lý (Phần 15)
- Các thủ pháp trong Diện Chẩn (Phần 02), Các kỹ thuật điều trị, Tổng quát 32 giản thuật, 42 đại giản thuật, 8 nguyên tắc điều trị không dùng huyệt, 5 phương pháp – 5 nguyên tắc, Đồng ứng trong Diện Chẩn
- Đồ hình phản chiếu nội tạng, ngoại vi, não bộ, hệ sinh dục; 6 vùng phản chiếu hệ bạch huyết
- **Đồ hình huyệt chính diện & trắc diện** (ảnh nền của bản đồ) — dienchanviet.com, bài *Hệ thống huyệt đạo trên vùng mặt của Diện Chẩn*
- Phác đồ chi tiết theo bệnh trên dienchanviet.vn (ghi rõ tác giả và đường dẫn từng bài trong ứng dụng)

## Miễn trừ

Thông tin chỉ phục vụ tra cứu, học tập và tham khảo — không phải chỉ định y khoa và không thay thế việc khám, chẩn đoán, điều trị của bác sĩ. Không tự chữa bệnh nặng hay cấp cứu bằng phương pháp này. Thận trọng với người già, trẻ nhỏ, phụ nữ có thai; tránh tác động mạnh lên vùng tổn thương, nhiễm trùng.
