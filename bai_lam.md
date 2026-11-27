# BÀI LÀM – ĐÁNH GIÁ NĂNG LỰC FRONTEND (K24)

- **Mã đề:** 01
- **Họ tên:** (Điền họ tên)
- **Lớp:** (Điền lớp)
- **Link repository:** (Điền link GitHub repository)
- **Hệ điều hành (Windows/macOS):** Windows
- **Mã commit P2 đã nộp trước phút 90 (gõ `git log --oneline -1`):** (Điền mã commit sau khi commit P2)
- **Phiên bản Node.js (gõ `node -v`):** v22.18.0

## 4.1. Giao diện danh sách sản phẩm

> Pha 1 – mức AI-0 (không dùng AI).

> Chấm trực tiếp trên mã nguồn thư mục officemart_admin. Đánh dấu `[x]` vào các mục đã làm để tự kiểm tra.

- [x] 4.1.1. Bố cục trang
- [x] 4.1.2. Bảng sản phẩm
- [x] 4.1.3. Định dạng dữ liệu
- [x] 4.1.4. Hiển thị trên điện thoại

## 4.2. Thêm, sửa, xoá sản phẩm qua API

> Pha 1 – mức AI-0 (không dùng AI).

> Chấm trực tiếp trên mã nguồn thư mục officemart_admin.

- [x] 4.2.1. Tải danh sách
- [x] 4.2.2. Form thêm sản phẩm
- [x] 4.2.3. Gửi form
- [x] 4.2.4. Sửa sản phẩm
- [x] 4.2.5. Xoá sản phẩm

## 4.3. Tìm kiếm, lọc và phân trang

> Pha 2 – mức AI-2 (được dùng AI, ghi nhật ký ở Mục 4.3.5).

> Mục 4.3.1 đến 4.3.3 và ý c của Mục 4.3.4 chấm trực tiếp trên mã nguồn.

- [x] 4.3.1. Tìm kiếm và lọc
- [x] 4.3.2. Phân trang
- [x] 4.3.3. Đồng bộ URL

### 4.3.4. Phản biện mã do AI sinh

#### a) Thao tác làm danh sách hiển thị sai

Các bước thao tác:

```text
1. Chạy API bằng lệnh `npm run api:cham` (request có q bắt đầu bằng "ban" trễ 2,5 giây; các request khác trễ 0,1 giây).
2. Mở trang `/products` khi đang dùng hook `useProductSearch_ai.js`.
3. Gõ "ban" vào ô tìm kiếm và chờ khoảng 400 ms để request `GET /api/products?q=ban` được gửi đi (request này mất 2,5 giây mới trả về).
4. Ngay sau đó (trước khi đủ 2,5 giây), xoá nhanh ô tìm kiếm và gõ "chuot" rồi chờ 400 ms để request `GET /api/products?q=chuot` được gửi đi (request này trả về sau 0,1 giây).
```

Kết quả hiển thị:

```text
Lúc đầu danh sách hiển thị đúng các sản phẩm chứa từ khoá "chuot". Nhưng khoảng 2 giây sau, khi request "ban" trả về muộn, danh sách trên màn hình tự động bị đổi thành các sản phẩm "Bàn phím / Bàn làm việc" của từ khoá "ban", trong khi ô tìm kiếm và URL vẫn đang là "chuot".
```

Kết quả đúng:

```text
Danh sách phải luôn hiển thị kết quả của từ khoá mới nhất ("chuot") và bỏ qua hoặc huỷ kết quả của request cũ ("ban").
```

#### b) Vì sao hook hiển thị sai

Hook `useProductSearch_ai.js` không huỷ request cũ bằng `AbortController` (và cũng không kiểm tra xem effect đã bị cleanup hay chưa) khi các tham số tìm kiếm thay đổi. Khi mạng chậm, request gửi trước (`q=ban`) hoàn thành sau request gửi sau (`q=chuot`) và vẫn gọi `setData` ghi đè lên state hiện tại (lỗi race condition).

#### c) Hook đã sửa

> Chấm trực tiếp trên file src/hooks/useProductSearch.js và trang danh sách.

### 4.3.5. Nhật ký dùng AI (giữ – sửa – loại bỏ)

> Ghi ít nhất 2 lần dùng AI có ảnh hưởng đến mã nộp. Không dùng AI trong Pha 2 thì xoá bảng và ghi "Không sử dụng AI trong Pha 2".

| Lần | Câu lệnh chính gửi cho AI | Đoạn mã hoặc ý AI đưa ra (file) | Quyết định (giữ/sửa/loại bỏ) | Lý do | Bằng chứng kiểm chứng (chạy thử gì, kết quả) |
|---|---|---|---|---|---|
| 1 | Viết hook `useProductSearch` dùng `AbortController` để huỷ request cũ khi tham số đổi | `src/hooks/useProductSearch.js`: tạo `AbortController` trong `useEffect`, truyền `signal`, gọi `controller.abort()` ở cleanup và bỏ qua lỗi `axios.isCancel(err)` | Sửa | Bổ sung kiểm tra `!controller.signal.aborted` trong `finally` trước khi gọi `setLoading(false)` để request cũ bị huỷ không làm tắt trạng thái loading của request mới | Chạy `npm run api:cham` và gõ nhanh `"ban"` rồi `"chuot"`, kiểm tra tab Network thấy request `"ban"` bị `(canceled)` và bảng hiển thị đúng kết quả `"chuot"` |
| 2 | Viết debounce 400 ms cho ô tìm kiếm và đồng bộ `q`, `category`, `status`, `page` lên URL bằng `useSearchParams` | `src/pages/ProductsPage.jsx`: dùng `setTimeout` 400 ms trong `useEffect` và `setSearchParams` | Giữ (có bổ sung kiểm tra) | Đáp ứng đúng yêu cầu ngừng gõ 400 ms mới gọi API, đồng thời đồng bộ lại `searchText` khi bấm Back/Forward trình duyệt | Gõ liền `"ban"` trong tab Network chỉ thấy 1 request `GET /api/products?q=ban`; bấm Back/Forward trình duyệt thấy ô tìm kiếm, bộ lọc và bảng cập nhật đúng theo URL |

## Ghi chú (không tính điểm)

- **Từ khoá chỉ có khoảng trắng:** Khi người dùng nhập toàn dấu cách (ví dụ `"   "`), hàm xử lý `searchText.trim()` trả về `""`, trùng với `q` hiện tại nên không gửi request thừa và không ghi chuỗi rỗng lên URL.
- **Số trang trên URL không hợp lệ (`page=-3`, `page=abc`):** Giá trị `page` đọc từ `useSearchParams` được kiểm tra `Number.isInteger(rawPage) && rawPage >= 1`; nếu không hợp lệ thì tự động quy về trang `1`.
- **Số trang vượt quá tổng số trang (`page=999`):** Khi API trả về `total > 0` mà `page > totalPages`, `ProductsPage` tự động cập nhật URL về `totalPages` (`replace: true`) để hiển thị trang cuối hợp lệ thay vì bảng trống.
