// Deploy separately from the existing data-entry app.
const SPREADSHEET_ID = '1kQ5orHGmWqilPwhkwlDGQeJeXKFiOr3egFVvsFUgcWY';
const SHEET_NAME = 'Danh mục sách';
const PUBLIC_COLUMNS = ['ID','Hình ảnh','Tên sách','Tác giả','Dịch giả','Soạn giả','Chủ biên','Biên tập','Chú giải','Hiệu đính','Giảng giải','Hiệu khảo','Hợp tuyển','Phân loại sách','Kệ','Năm xuất bản','Nhà xuất bản','Ngôn ngữ','Mã sách','Giới thiệu','Từ khóa','Hiển thị'];
function extractImageUrl(formula) {
  const match = String(formula || '').match(/^\s*=?\s*IMAGE\s*\(\s*"([^"]+)"/i);
  return match ? match[1].replace(/&amp;/g, '&') : '';
}
function getThumbnailUrl(url) {
  url = String(url || '').trim().replace(/&amp;/g, '&');
  if (!/^https:\/\//i.test(url)) return '';
  const id = /^https:\/\/drive\.google\.com\//i.test(url) && url.match(/(?:[?&]id=|\/file\/d\/)([\w-]+)/);
  return id ? 'https://drive.google.com/thumbnail?id=' + id[1] + '&sz=w600' : url;
}
function doGet() {
  try {
    const sheet = SpreadsheetApp.openById(SPREADSHEET_ID).getSheetByName(SHEET_NAME);
    if (!sheet) throw new Error('Sheet not found');
    const range = sheet.getDataRange();
    const values = range.getDisplayValues();
    const formulas = range.getFormulas();
    const rich = range.getRichTextValues();
    const headers = values[0].map(h => h.trim());
    if (!headers.includes('Tên sách')) throw new Error('Missing title column');
    const books = values.slice(1).map((row,i) => {
      const book = {};
      headers.forEach((h,j) => {
        if (!PUBLIC_COLUMNS.includes(h)) return;
        book[h] = h === 'Hình ảnh' ? getThumbnailUrl(extractImageUrl(formulas[i+1][j]) || rich[i+1][j]?.getLinkUrl() || row[j]) : row[j];
      });
      return book;
    }).filter(b => b['Tên sách']?.trim() && !['không','khong','false','0','no'].includes(String(b['Hiển thị']||'').trim().toLowerCase()));
    return jsonResponse({success:true,total:books.length,updated_at:new Date().toISOString(),books});
  } catch(error) {
    console.error(error);
    return jsonResponse({success:false,error:'Không thể đọc danh mục sách. Kiểm tra ID, tên sheet và quyền truy cập.'});
  }
}
function jsonResponse(data) {
  return ContentService.createTextOutput(JSON.stringify(data)).setMimeType(ContentService.MimeType.JSON);
}
