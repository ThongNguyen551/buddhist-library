
import * as XLSX from 'xlsx';

export const roles = [
  'Tác giả',
  'Dịch giả',
  'Soạn giả',
  'Chủ biên',
  'Biên tập',
  'Chú giải',
  'Hiệu đính',
  'Giảng giải',
  'Hiệu khảo',
  'Hợp tuyển'
];

export const norm = s =>
  String(s ?? '')
    .normalize('NFD')
    .replace(/\p{M}/gu, '')
    .toLowerCase()
    .replace(/đ/g, 'd')
    .trim();

export function parse(rows) {
  return rows
    .map((row, i) => {
      const r = Object.fromEntries(
        Object.entries(row).map(([k, v]) => [
          k.replace(/\u00a0/g, ' ').trim(),
          String(v ?? '').trim()
        ])
      );

      return {
        id: r.ID || `row-${i}`,
        title: r['Tên sách'],

        people: roles
          .map(role => [role, r[role]])
          .filter(([, v]) => v),

        category: r['Phân loại sách'],
        shelf: r['Kệ'],
        year: r['Năm xuất bản'],
        publisher: r['Nhà xuất bản'],
        language: r['Ngôn ngữ'],
        code: r['Mã sách'],
        image: r['Hình ảnh'],
        description: r['Giới thiệu'],
        keywords: r['Từ khóa'],

        visible: ![
          'khong',
          'false',
          '0',
          'no'
        ].includes(norm(r['Hiển thị']))
      };
    })
    .filter(b => b.title && b.visible);
}

export function extractImageUrl(value) {
  return (
    String(value ?? '')
      .match(/^\s*=?\s*IMAGE\s*\(\s*"([^"]+)"/i)?.[1] ||
    String(value ?? '')
  );
}

export function cover(url) {
  if (!url) return '';

  url = extractImageUrl(url);
  url = url.replace(/&amp;/g, '&');

  const id = url.match(
    /(?:[?&]id=|\/file\/d\/)([\w-]+)/
  )?.[1];

  if (id && url.includes('drive.google.com')) {
    return `https://drive.google.com/thumbnail?id=${id}&sz=w500`;
  }

  try {
    const u = new URL(url);
    return u.protocol === 'https:' ? u.href : '';
  } catch {
    return '';
  }
}

export async function load() {
  const api = import.meta.env.VITE_CATALOG_API;
  const path = import.meta.env.VITE_EXCEL_PATH || 'books.xlsx';

  const res = await fetch(
    api || `${import.meta.env.BASE_URL}${path}`,
    { cache: 'no-store' }
  );

  if (!res.ok) {
    throw Error(`HTTP ${res.status}`);
  }

  if (api) {
    const j = await res.json();

    if (j.success === false) {
      throw Error(j.error || 'API error');
    }

    const rows = Array.isArray(j) ? j : j.books;

    if (!Array.isArray(rows)) {
      throw Error('Invalid API response');
    }

    return parse(rows);
  }

  const wb = XLSX.read(
    await res.arrayBuffer(),
    { type: 'array' }
  );

  const sheet =
    wb.Sheets.Books ||
    wb.Sheets[wb.SheetNames[0]];

  const rows = XLSX.utils.sheet_to_json(sheet, {
    defval: '',
    raw: false
  });

  return parse(
    rows.map((r, i) => {
      const range = XLSX.utils.decode_range(sheet['!ref']);

      const col = Object.keys(r).find(
        k => k.trim() === 'Hình ảnh'
      );

      if (col) {
        const headers = XLSX.utils.sheet_to_json(sheet, {
          header: 1
        })[0];

        const c = headers.indexOf(col);

        const cell = sheet[
          XLSX.utils.encode_cell({
            r: r.__rowNum__ ?? (range.s.r + i + 1),
            c: range.s.c + c
          })
        ];

        if (
          cell?.f &&
          /^\s*=?\s*IMAGE\s*\(/i.test(cell.f)
        ) {
          r[col] = extractImageUrl(cell.f);
        } else if (cell?.l?.Target) {
          r[col] = cell.l.Target;
        }
      }

      return r;
    })
  );
}

// Normalize search terms:
// Vietnamese, English, Pāli, punctuation and spaces.
export const searchNorm = s =>
  norm(s)
    .replace(/[^\p{L}\p{N}]+/gu, ' ')
    .trim();

// Build searchable text for each book.
export const searchText = b =>
  searchNorm([
    b.title,
    ...b.people.map(([, v]) => v),
    b.category,
    b.shelf,
    b.publisher,
    b.code,
    b.language,
    b.keywords,
    b.description
  ].join(' '));

// Match every word regardless of word order.
export function matchesSearch(text, query) {
  return searchNorm(query)
    .split(/\s+/)
    .filter(Boolean)
    .every(word => text.includes(word));
}
