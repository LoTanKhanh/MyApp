# Teyvat Lab 7.3

Bản HTML dùng trên thiết bị cá nhân. Mở Genshin-DPS-Lab.html trong trình duyệt mới có JavaScript, WebAssembly, Web Worker và DecompressionStream. Tất cả dữ liệu và chương trình đã nằm trong tệp. Bản xem nhanh tệp đính kèm có thể chặn JavaScript.

## Dùng thử

- Chọn Đội A hoặc B. Chạm vào ảnh để thay nhân vật, chọn vũ khí, cấp tinh luyện, cấp kỹ năng và tổng dòng chính, dòng phụ trên năm món TDV. Không cộng chỉ số do hiệu ứng bộ.
- Bấm Sửa ở điều kiện mô phỏng. Hai bên dùng chung kẻ địch, mỗi bên có số giây riêng. Mỗi mẫu minh họa chạy 20 lần trong 22 giây mỗi lần. Thời gian chờ đến hết vòng cũng nằm trong mẫu số khi tính DPS.
- Chạm đòn để sửa bước. N là đánh thường, C là trọng kích. Có thể thử giữ C của Sandrone trong thời lượng cụ thể hoặc chọn số tia mặc định. Với Vesna, chỉnh số hit Q theo dữ liệu kiểm thử.
- Màn So sánh dùng DPS trung bình của mỗi đội. Chọn một nhân vật để thử từng phương án nâng cấp độc lập.
- Tệp JSON sao lưu đội hình gồm hai đội đang chỉnh và các đội đã lưu. Thao tác nhập thêm bản sao vào danh sách. Cài đặt kẻ địch thuộc phiên tính. Nạp bảng dữ liệu JSON chỉ thay hệ số thiên phú tra cứu trong phiên hiện tại. Mã Go đã biên dịch có bảng riêng.
- Một số trình duyệt giới hạn lưu cục bộ đối với tệp. Xuất JSON để chuyển thiết bị hoặc giữ đội quan trọng.

## Phạm vi

Dữ liệu genshin-db 5.2.18 gồm 128 hồ sơ gốc. Tách 7 hệ của mỗi Nhà Lữ Hành thành mục riêng được 140 hồ sơ, 131 bảng thiên phú và cung mệnh. Bảy hồ sơ chỉ tra cứu gồm Kachina, Lohen, Người Mẫu Nam, Người Mẫu Nữ, Mitya, Nefer và Valeriy. Dữ liệu Trang Bị và Kẻ Địch có phạm vi rộng hơn mô phỏng. Chỉ số ở mức đột phá được lấy phía đã đột phá nếu có.

Bộ gcsim có 130 hồ sơ, cộng 3 mô hình thử nghiệm Anastasya, Danica và Vesna. Mô hình bổ sung thiên về một vòng xoay hợp lệ, đầy năng lượng đầu vòng. Chưa mô phỏng chính xác mọi khung hình, việc tích và tiêu tài nguyên, đòn đặc biệt, khóa hành động, phong ấn, hạt, hồi chiêu, chuyển trạng thái, cung mệnh, ICD, các tầng Polestar và lốc Tinh. Hai vũ khí và hai bộ TDV bổ sung cũng là mô hình thử nghiệm. Không dựa vào chênh lệch nhỏ để kết luận nên roll. Mẫu Vesna đặt Q ba hit theo giả định có thể chỉnh. Không có dữ liệu cá nhân trích từ tài khoản.

Các dòng ICD là thông tin tĩnh trích ở những cấu trúc có tag, nhóm và lượng nguyên tố số rõ ràng. 25 đơn vị gcsim tương ứng 1U trong phần hiển thị. Đòn vật lý, chuyển hóa, điều kiện trong hàm và ghi đè lúc chạy có thể thay đổi kết quả. Nhật ký từng lần chỉ thuộc lượt chạy đầu. Không suy ra số phản ứng bằng cách đếm tất cả các hit. Kháng quái là kháng gốc, chưa mô phỏng AI hoặc khiên theo từng pha.

## Mã nguồn và biên dịch

Teyvat Lab được phân phối theo GNU AGPL v3 hoặc mới hơn cho mã chương trình. Giữ nguyên các thông báo bản quyền kèm theo. Nội dung game và chân dung thuộc HoYoverse.

- Gói chứa mã nguồn cần để xây dựng lại bộ tính tại data/gcsim-main. Bản gcsim được điều chỉnh ngày 25/12/2026 ở cmd/wasm/main.go (seed cố định), internal/characters/dpslab, đăng ký trong pkg/catalog, pkg/core/keys, pkg/shortcut và pkg/simulation, cùng hiệu ứng Tinh ở pkg/reactable. Xem LICENSE và LICENSE-MIT.
- Dữ liệu chuẩn hóa đã kèm trong data/lib.json, kết quả tạo từ chính mô hình trong data/cache.json. Mã trang gồm page.html, ui.js, core.js, run.js và worker.js. Python 3 chạy build.py để đóng gói sau khi đã có data/test.wasm. Mã không cần dịch vụ từ xa khi người dùng mở HTML.
- Để xây dựng lại từ đầu, dùng Go 1.27.0, Node.js 24 và Python 3. Chạy bash rebuild.sh từ thư mục gốc. Trình quản lý mô-đun Go cần có kết nối lần đầu để lấy phụ thuộc khai báo trong go.mod và go.sum. Dùng npm ci --prefix qa --ignore-scripts rồi node qa/unit.cjs để kiểm thử giao diện ở mức DOM. Chạy node qa/engine.cjs để kiểm tra WebAssembly lấy ra từ tệp đã đóng gói. Thử nghiệm tự động không thay thế xác nhận trực quan trên thiết bị.
- Các tệp trong data/ gồm compact.py, check.py, db.cjs, portraits.py và icd.py ghi lại cách tổng hợp dữ liệu. Muốn tái tạo lib.json, giải nén gói npm genshin-db 5.2.18 thành data/package, cài Pillow, chạy lần lượt node db.cjs, python3 portraits.py, python3 compact.py, python3 icd.py trong data/. Cần kết nối để tải ảnh. Tệp lib.json có sẵn giúp bỏ qua bước này.

## Nguồn

- https://github.com/theBowja/genshin-db (MIT) và ảnh biểu tượng nhân vật từ máy chủ HoYoverse.
- https://github.com/genshinsim/gcsim (AGPL v3, kèm thông báo MIT trước đây).
- https://keqingmains.com/misc/stellar/
- https://library.keqingmains.com/characters/cryo/anastasya
- https://library.keqingmains.com/characters/electro/danica
- https://library.keqingmains.com/characters/anemo/vesna
- https://genshin-impact.fandom.com/wiki/Internal_Cooldown/Data
