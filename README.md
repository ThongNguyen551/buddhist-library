# Thư viện Phật học
React + Vite. Trang tra cứu công khai, không có chức năng ghi dữ liệu.

## Chạy local
```bash
npm install
npm run dev
```
Mở URL localhost mà Vite in ra. `npm run build` tạo thư mục `dist`.

## Nguồn Excel
Thay `public/books.xlsx` bằng file Excel thật. Sheet `Books` được ưu tiên, nếu không có sẽ đọc sheet đầu tiên. Hàng đầu là tên cột tiếng Việt như file mẫu. Hình ảnh là URL HTTPS, hyperlink Excel hoặc công thức IMAGE("URL"). Chỉ đưa dữ liệu được phép công khai vào file. Khi dùng Excel tĩnh trên Vercel, thay file rồi commit/push để deploy lại.

## Đồng bộ Google Sheets (khuyến nghị)
API đọc trực tiếp getFormulas() để trích URL từ cột Hình ảnh có công thức IMAGE("URL"). Không cần thêm cột, không cần ID folder ảnh, không sửa app nhập liệu.
1. Tạo **Apps Script riêng**, không sửa app nhập liệu hiện có. Dán `apps-script/Catalog.gs`.
2. Thay `YOUR_SPREADSHEET_ID` và `YOUR_SHEET_NAME` bằng giá trị thật.
3. Deploy > New deployment > Web app > Execute as Me > Who has access: Anyone (nếu chính sách tài khoản cho phép).
4. Mở URL /exec kiểm tra JSON. Copy `.env.example` thành `.env.local`, đặt `VITE_CATALOG_API` bằng URL đó. Khởi động lại Vite. Trên Vercel đặt biến tương tự trong Environment Variables rồi redeploy.
5. Website tải lại khi mở trang, mỗi 5 phút hoặc khi nhấn Làm mới. Nếu trình duyệt chặn CORS, cần proxy cùng origin trên hosting; bản này chưa có proxy. Không đưa khóa bí mật vào biến VITE_.
6. Ảnh Drive cần quyền xem công khai; nếu không tải được sẽ hiện bìa thay thế.

## GitHub
```bash
git init
git add .
git commit -m "Initial public library catalogue"
git branch -M main
git remote add origin https://github.com/YOUR_USERNAME/buddhist-library.git
git push -u origin main
```
Tạo repository rỗng trước. Vercel: Import repository, framework Vite, build `npm run build`, output `dist`.

## Giới hạn
File Excel đi kèm chỉ là dữ liệu mẫu trích từ danh mục đã cung cấp; thay bằng file thật để có toàn bộ danh mục. Không xác nhận số bản còn/mượn. Nút nhập liệu chỉ là liên kết, không phải cơ chế xác thực. Bảo vệ app nhập liệu bằng quyền truy cập riêng. ID nên cố định và duy nhất. Chưa có quản trị, mượn trả, xác thực. Giao diện EN dịch nhãn chính, giữ nguyên dữ liệu sách.
# buddhist-library
