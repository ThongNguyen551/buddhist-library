
import React, { useEffect, useMemo, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { load, norm, cover, searchText, matchesSearch } from './data';
import './style.css';

const EN = {
  'Tác giả': 'Author',
  'Dịch giả': 'Translator',
  'Soạn giả': 'Compiler',
  'Chủ biên': 'Chief editor',
  'Biên tập': 'Editor',
  'Chú giải': 'Commentator',
  'Hiệu đính': 'Reviser',
  'Giảng giải': 'Expositor',
  'Hiệu khảo': 'Textual editor',
  'Hợp tuyển': 'Anthologist'
};

function Cover({ book }) {
  const [bad, setBad] = useState(false);
  const url = cover(book.image);

  useEffect(() => setBad(false), [url]);

  return (
    <div className="cover">
      {url && !bad ? (
        <img
          src={url}
          alt={book.title}
          loading="lazy"
          onError={() => setBad(true)}
        />
      ) : (
        <div className="dummy">{book.title}</div>
      )}
    </div>
  );
}

function App() {
  const [books, B] = useState([]);
  const [error, E] = useState('');
  const [busy, U] = useState(true);
  const [updated, T] = useState(null);
  const [en, L] = useState(false);
  const [q, Q] = useState('');
  const [cat, C] = useState('');
  const [shelf, S] = useState('');
  const [lang, G] = useState('');
  const [person, P] = useState('');
  const [sort, O] = useState('default');
  const [list, V] = useState(false);
  const [page, N] = useState(1);
  const [detail, D] = useState(null);
  const [about, A] = useState(false);

  const t = (a, b) => en ? b : a;

  async function refresh() {
    U(true);
    try {
      B(await load());
      E('');
      T(new Date());
    } catch (e) {
      E(e.message);
    } finally {
      U(false);
    }
  }

  useEffect(() => {
    refresh();
    const timer = setInterval(refresh, 300000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    N(1);
  }, [q, cat, shelf, lang, person, sort]);

  useEffect(() => {
    document.documentElement.lang = en ? 'en' : 'vi';
  }, [en]);

  useEffect(() => {
    const f = e => {
      if (e.key === 'Escape') {
        D(null);
        A(false);
      }
    };
    window.addEventListener('keydown', f);
    return () => window.removeEventListener('keydown', f);
  }, []);

  const unique = a =>
    [...new Set(a.filter(Boolean))]
      .sort((a, b) => a.localeCompare(b, 'vi'));

  const categories = unique(books.map(b => b.category));

  const people = b =>
    b.people.flatMap(([, v]) =>
      v.split(/[,;]/).map(s => s.trim())
    );

  const indexed = useMemo(() =>
    books.map(b => ({
      book: b,
      text: searchText(b)
    })),
    [books]
  );

  const authors = new Set(
    books
      .flatMap(b =>
        b.people
          .filter(([r]) => r === 'Tác giả')
          .flatMap(([, v]) => v.split(';'))
      )
      .map(norm)
      .filter(Boolean)
  );

  const filtered = useMemo(() => {
    let a = indexed
      .filter(x => matchesSearch(x.text, q))
      .map(x => x.book)
      .filter(b =>
        (!cat || b.category === cat) &&
        (!shelf || b.shelf === shelf) &&
        (!lang || b.language === lang) &&
        (!person || people(b).includes(person))
      );

    if (sort === 'az') {
      a.sort((a, b) => a.title.localeCompare(b.title, 'vi'));
    }

    if (sort === 'year') {
      a.sort((a, b) => Number(b.year) - Number(a.year));
    }

    return a;
  }, [indexed, q, cat, shelf, lang, person, sort]);

  const total = Math.max(1, Math.ceil(filtered.length / 12));
  const current = Math.min(page, total);

  const select = (label, value, set, options) => (
    <select
      aria-label={label}
      value={value}
      onChange={e => set(e.target.value)}
    >
      <option value="">{label}</option>
      {options.map(v => (
        <option key={v}>{v}</option>
      ))}
    </select>
  );

  const entry =
    import.meta.env.VITE_ENTRY_URL ||
    'https://script.google.com/macros/s/AKfycbyDKaJQLS0SieuhjwPDcG0FK__OE0AyEJ-SmmtSZpXhqg_jPzZGsbsZOmOh86fbLgwO7Q/exec';

  return (
    <>
      <header>
        <div className="nav">
          <a className="brand" href="./">
            <span className="logo">✳</span>
            <span>
              Thư viện tịnh xá Pháp Huệ - Bình Tân
              <small>Buddhist Library</small>
            </span>
          </a>

          <div>
            <button onClick={() => A(true)}>
              {t('Giới thiệu', 'About')}
            </button>{' '}
            <button onClick={() => L(!en)}>
              {en ? 'VI' : 'EN'}
            </button>
          </div>
        </div>
      </header>

      <main>
        <section className="hero">
          <h1>
            {t(
              'Pháp thí thắng mọi thí',
              'The gift of Dhamma surpasses all gifts'
            )}
          </h1>

          <div className="pali" lang="pi">
            Sabbadānaṃ dhammadānaṃ jināti.
          </div>

          <div className="verse-source">
            {t(
              'Kinh Pháp Cú – Kệ 354',
              'Dhammapada – Verse 354'
            )}
          </div>

          <p>
            {t(
              'Không gian lưu giữ, chia sẻ tri thức và nuôi dưỡng trí tuệ qua từng trang sách.',
              'A space for preserving and sharing knowledge, and cultivating wisdom through every page.'
            )}
          </p>

          <input
            className="search"
            aria-label={t('Tìm sách', 'Search books')}
            placeholder={t(
              'Tìm tên sách, tác giả, dịch giả…',
              'Search titles, authors, translators…'
            )}
            value={q}
            onChange={e => {
              Q(e.target.value);
              N(1);
              C('');
              S('');
              G('');
              P('');
            }}
            onKeyDown={e => {
              if (
                e.key === 'Enter' &&
                !e.nativeEvent.isComposing
              ) {
                document
                  .getElementById('results')
                  ?.scrollIntoView({
                    behavior: 'smooth',
                    block: 'start'
                  });
              }
            }}
          />

          <div className="search-feedback" aria-live="polite">
            {q.trim()
              ? `${filtered.length} ${t(
                  'kết quả tìm kiếm',
                  'search results'
                )}`
              : ''}
          </div>

          <div className="stats">
            <span>
              <b>{books.length}</b>
              {t('Số sách', 'Books')}
            </span>
            <span>
              <b>{categories.length}</b>
              {t('Loại sách', 'Categories')}
            </span>
            <span>
              <b>{authors.size}</b>
              {t('Tác giả', 'Authors')}
            </span>
          </div>
        </section>

        <div className="chips">
          {['', ...categories].map(c => (
            <button
              key={c}
              className={cat === c ? 'active' : ''}
              onClick={() => C(c)}
            >
              {c || t('Tất cả', 'All')}{' '}
              ({c
                ? books.filter(b => b.category === c).length
                : books.length})
            </button>
          ))}
        </div>

        <div className="filters">
          {select(
            t('Người đóng góp', 'Contributors'),
            person,
            P,
            unique(books.flatMap(people))
          )}

          {select(
            t('Tất cả kệ', 'All shelves'),
            shelf,
            S,
            unique(books.map(b => b.shelf))
          )}

          {select(
            t('Ngôn ngữ', 'Language'),
            lang,
            G,
            unique(books.map(b => b.language))
          )}

          <select
            aria-label="Sort"
            value={sort}
            onChange={e => O(e.target.value)}
          >
            <option value="default">
              {t('Thứ tự danh mục', 'Catalogue order')}
            </option>
            <option value="az">A–Z</option>
            <option value="year">
              {t('Năm mới nhất', 'Newest year')}
            </option>
          </select>

          <button
            onClick={() => {
              Q('');
              C('');
              S('');
              G('');
              P('');
              O('default');
            }}
          >
            {t('Xóa bộ lọc', 'Reset')}
          </button>
        </div>

        <div className="toolbar" id="results">
          <strong>
            {filtered.length} {t('kết quả', 'results')}
          </strong>

          <div>
            <button
              className={!list ? 'active' : ''}
              onClick={() => V(false)}
            >
              ▦ {t('Lưới', 'Grid')}
            </button>{' '}

            <button
              className={list ? 'active' : ''}
              onClick={() => V(true)}
            >
              ☰ {t('Danh sách', 'List')}
            </button>
          </div>
        </div>

        {error && (
          <p role="alert">
            {t(
              'Không tải được dữ liệu',
              'Could not load data'
            )}: {error}{' '}
            <button onClick={refresh}>
              {t('Thử lại', 'Retry')}
            </button>
          </p>
        )}

        {busy && !books.length && (
          <p>{t('Đang tải…', 'Loading…')}</p>
        )}

        <div className={'grid ' + (list ? 'list' : '')}>
          {filtered
            .slice((current - 1) * 12, current * 12)
            .map((b, i) => (
              <button
                className="book"
                key={b.id + '-' + b.title + '-' + b.image + '-' + i}
                onClick={() => D(b)}
              >
                <Cover book={b} />

                <div className="info">
                  <small className="tag">{b.category}</small>
                  <h2>{b.title}</h2>

                  {b.people.map(([r, v]) => (
                    <small key={r}>
                      {en ? EN[r] : r}: {v}
                    </small>
                  ))}

                  <div className="bottom">
                    <strong>
                      {b.shelf
                        ? `${t('Kệ', 'Shelf')} ${b.shelf}`
                        : t('Chưa rõ kệ', 'Shelf unknown')}
                    </strong>
                    <span>{b.year || b.language}</span>
                  </div>
                </div>
              </button>
            ))}
        </div>

        {!busy && !error && !filtered.length && (
          <p>
            {t('Không tìm thấy sách.', 'No matching books.')}
          </p>
        )}

        <div className="pages">
          <button
            disabled={current === 1}
            onClick={() => N(current - 1)}
          >
            ‹
          </button>

          <span>{current} / {total}</span>

          <button
            disabled={current === total}
            onClick={() => N(current + 1)}
          >
            ›
          </button>
        </div>
      </main>

      <footer>
        <span>
          {updated
            ? t('Đã tải: ', 'Loaded: ') +
              updated.toLocaleString()
            : ''}
        </span>{' '}

        <button onClick={refresh}>
          {t('Làm mới', 'Refresh')}
        </button>

        <details>
          <summary>
            {t('Quản trị thư viện', 'Administration')}
          </summary>
          <a href={entry} target="_blank" rel="noreferrer">
            {t('Mở trang nhập liệu', 'Open data entry')}
          </a>
        </details>
      </footer>

      {(detail || about) && (
        <div
          className="overlay"
          onClick={() => {
            D(null);
            A(false);
          }}
        >
          <section
            role="dialog"
            aria-modal="true"
            aria-label={detail?.title || 'About'}
            className="modal"
            onClick={e => e.stopPropagation()}
          >
            <button
              className="close"
              onClick={() => {
                D(null);
                A(false);
              }}
              aria-label="Close"
            >
              ×
            </button>

            {detail ? (
              <>
                <div className="detail">
                  <Cover book={detail} />

                  <div>
                    <h2>{detail.title}</h2>

                    {detail.people.map(([r, v]) => (
                      <p key={r}>
                        <b>{en ? EN[r] : r}:</b> {v}
                      </p>
                    ))}
                  </div>
                </div>

                <dl>
                  {[
                    [t('Phân loại', 'Category'), detail.category],
                    [t('Kệ', 'Shelf'), detail.shelf],
                    [t('Ngôn ngữ', 'Language'), detail.language],
                    [t('Năm xuất bản', 'Year'), detail.year],
                    [t('Nhà xuất bản', 'Publisher'), detail.publisher],
                    [t('Mã sách', 'Code'), detail.code]
                  ]
                    .filter(([, v]) => v)
                    .map(([k, v]) => (
                      <React.Fragment key={k}>
                        <dt>{k}</dt>
                        <dd>{v}</dd>
                      </React.Fragment>
                    ))}
                </dl>

                <p>{detail.description}</p>

                <p className="notice">
                  {t(
                    'Vui lòng liên hệ người quản lý để biết tình trạng sách và mượn sách.',
                    'Contact the librarian for availability and borrowing.'
                  )}
                </p>
              </>
            ) : (
              <>
                <h2>
                  {t('Giới thiệu thư viện', 'About the library')}
                </h2>
                <p>
                  {t(
                    'Không gian tra cứu tài liệu Phật học phục vụ học tập và nghiên cứu.',
                    'A catalogue for Buddhist study and research.'
                  )}
                </p>
              </>
            )}
          </section>
        </div>
      )}
    </>
  );
}

createRoot(document.getElementById('root')).render(<App />);
