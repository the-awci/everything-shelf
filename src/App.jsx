import { useEffect, useMemo, useRef, useState } from 'react';
import {
  INITIAL_ITEMS,
  MEDIA_TYPES,
  PLATFORM_SUGGESTIONS,
  STATUSES,
  STORAGE_KEY,
} from './data/initialData';

const TYPE_LIST = Object.values(MEDIA_TYPES);
const STATUS_LIST = Object.values(STATUSES);
const RATINGS = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];

function createId() {
  if (
    typeof crypto !== 'undefined' &&
    typeof crypto.randomUUID === 'function'
  ) {
    return crypto.randomUUID();
  }
  return `item-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

function toNonNegativeInt(value) {
  const num = Number.parseInt(value, 10);
  if (!Number.isFinite(num) || num < 0) return 0;
  return num;
}

function normalizeItem(raw) {
  if (!raw || typeof raw !== 'object') return null;
  const title = typeof raw.title === 'string' ? raw.title.trim() : '';
  if (!title) return null;

  const type = MEDIA_TYPES[raw.type] ? raw.type : 'film';
  const status = STATUSES[raw.status] ? raw.status : 'planned';
  const parsedRating = Number.parseInt(raw.rating, 10);
  const rating =
    Number.isFinite(parsedRating) && parsedRating >= 1 && parsedRating <= 10
      ? parsedRating
      : null;

  const total = toNonNegativeInt(raw.total);
  const rawProgress = toNonNegativeInt(raw.progress);
  const progress = total > 0 ? Math.min(rawProgress, total) : rawProgress;

  return {
    id:
      typeof raw.id === 'string' && raw.id.trim() ? raw.id.trim() : createId(),
    title,
    type,
    status,
    rating,
    platform: typeof raw.platform === 'string' ? raw.platform.trim() : '',
    progress,
    total,
    favorite: Boolean(raw.favorite),
    note: typeof raw.note === 'string' ? raw.note.trim() : '',
    updatedAt:
      typeof raw.updatedAt === 'string' &&
      !Number.isNaN(Date.parse(raw.updatedAt))
        ? raw.updatedAt
        : new Date().toISOString(),
  };
}

function loadItems() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved === null) return INITIAL_ITEMS;
    const parsed = JSON.parse(saved);
    if (!Array.isArray(parsed)) return INITIAL_ITEMS;
    return parsed.map(normalizeItem).filter(Boolean);
  } catch {
    return INITIAL_ITEMS;
  }
}

function formatDate(iso) {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return '';
  return new Intl.DateTimeFormat('tr-TR', {
    day: 'numeric',
    month: 'short',
  }).format(date);
}

function createEmptyForm(defaultType = 'film', defaultStatus = 'planned') {
  return {
    id: null,
    title: '',
    type: defaultType,
    status: defaultStatus,
    rating: null,
    platform: '',
    progress: '',
    total: '',
    favorite: false,
    note: '',
  };
}

function getNextStatus(status) {
  if (status === 'planned') return { next: 'ongoing', label: 'Başla' };
  if (status === 'ongoing') return { next: 'done', label: 'Bitir' };
  return { next: 'planned', label: "Plan'a Al" };
}

/* Sade çizgisel SVG ikonlar */
function SearchIcon() {
  return (
    <svg
      width="17"
      height="17"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <circle cx="11" cy="11" r="7" />
      <line x1="20" y1="20" x2="16.2" y2="16.2" />
    </svg>
  );
}

function CloseIcon({ size = 18 }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.4"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <line x1="18" y1="6" x2="6" y2="18" />
      <line x1="6" y1="6" x2="18" y2="18" />
    </svg>
  );
}

function HeartIcon({ filled = false, size = 17 }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill={filled ? 'currentColor' : 'none'}
      stroke="currentColor"
      strokeWidth="2.2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
    </svg>
  );
}

function StarIcon({ size = 13 }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden="true"
    >
      <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
    </svg>
  );
}

function EditIcon() {
  return (
    <svg
      width="16"
      height="16"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M12 20h9" />
      <path d="M16.5 3.5a2.12 2.12 0 1 1 3 3L7 19l-4 1 1-4Z" />
    </svg>
  );
}

function ShelfIcon() {
  return (
    <svg
      width="20"
      height="20"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.1"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <rect x="3" y="4" width="4" height="13" rx="1" />
      <rect x="9" y="2" width="5" height="15" rx="1" />
      <rect x="16" y="6" width="5" height="11" rx="1" />
      <line x1="2" y1="20" x2="22" y2="20" />
    </svg>
  );
}

function StatsIcon() {
  return (
    <svg
      width="20"
      height="20"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.1"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <line x1="6" y1="20" x2="6" y2="12" />
      <line x1="12" y1="20" x2="12" y2="6" />
      <line x1="18" y1="20" x2="18" y2="15" />
    </svg>
  );
}

function PlusIcon({ size = 26 }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.6"
      strokeLinecap="round"
      aria-hidden="true"
    >
      <line x1="12" y1="5" x2="12" y2="19" />
      <line x1="5" y1="12" x2="19" y2="12" />
    </svg>
  );
}

function DownloadIcon() {
  return (
    <svg
      width="17"
      height="17"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
      <polyline points="7 10 12 15 17 10" />
      <line x1="12" y1="15" x2="12" y2="3" />
    </svg>
  );
}

function UploadIcon() {
  return (
    <svg
      width="17"
      height="17"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
      <polyline points="17 8 12 3 7 8" />
      <line x1="12" y1="3" x2="12" y2="15" />
    </svg>
  );
}

export default function App() {
  const [items, setItems] = useState(loadItems);
  const [view, setView] = useState('shelf');
  const [typeFilter, setTypeFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [search, setSearch] = useState('');
  const [sortBy, setSortBy] = useState('updated');
  const [favOnly, setFavOnly] = useState(false);

  const [sheetOpen, setSheetOpen] = useState(false);
  const [form, setForm] = useState(() => createEmptyForm());
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [confirmClearAll, setConfirmClearAll] = useState(false);
  const [toast, setToast] = useState('');

  const fileInputRef = useRef(null);
  const toastTimerRef = useRef(null);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    } catch {
      // Depolama doluysa veya erişim yoksa sessizce geç
    }
  }, [items]);

  useEffect(() => {
    if (sheetOpen) {
      document.body.classList.add('sheet-open');
    } else {
      document.body.classList.remove('sheet-open');
    }
    return () => document.body.classList.remove('sheet-open');
  }, [sheetOpen]);

  useEffect(() => {
    if (!sheetOpen) return undefined;
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        setSheetOpen(false);
        setConfirmDelete(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [sheetOpen]);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    };
  }, []);

  const showToast = (message) => {
    setToast(message);
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    toastTimerRef.current = setTimeout(() => setToast(''), 2400);
  };

  const normalizedSearch = search.trim().toLocaleLowerCase('tr-TR');

  // Arama + favori filtresinden geçen kayıtlar (tür çipleri için)
  const searchAndFavItems = useMemo(() => {
    return items.filter((item) => {
      if (favOnly && !item.favorite) return false;
      if (!normalizedSearch) return true;
      const haystack =
        `${item.title} ${item.platform} ${item.note}`.toLocaleLowerCase(
          'tr-TR'
        );
      return haystack.includes(normalizedSearch);
    });
  }, [items, favOnly, normalizedSearch]);

  const typeCounts = useMemo(() => {
    const counts = {
      all: searchAndFavItems.length,
      film: 0,
      series: 0,
      game: 0,
    };
    for (const item of searchAndFavItems) {
      if (counts[item.type] !== undefined) counts[item.type] += 1;
    }
    return counts;
  }, [searchAndFavItems]);

  // Tür filtresinden de geçenler (durum sekmelerinin sayıları birebir tutsun diye)
  const scopedItems = useMemo(() => {
    if (typeFilter === 'all') return searchAndFavItems;
    return searchAndFavItems.filter((item) => item.type === typeFilter);
  }, [searchAndFavItems, typeFilter]);

  const statusCounts = useMemo(() => {
    const counts = { all: scopedItems.length, planned: 0, ongoing: 0, done: 0 };
    for (const item of scopedItems) {
      if (counts[item.status] !== undefined) counts[item.status] += 1;
    }
    return counts;
  }, [scopedItems]);

  const filteredItems = useMemo(() => {
    const list =
      statusFilter === 'all'
        ? scopedItems
        : scopedItems.filter((item) => item.status === statusFilter);

    return [...list].sort((a, b) => {
      if (sortBy === 'rating') {
        const ra = a.rating ?? -1;
        const rb = b.rating ?? -1;
        if (rb !== ra) return rb - ra;
      } else if (sortBy === 'title') {
        return a.title.localeCompare(b.title, 'tr');
      } else if (sortBy === 'progress') {
        const pa = a.total > 0 ? a.progress / a.total : -1;
        const pb = b.total > 0 ? b.progress / b.total : -1;
        if (pb !== pa) return pb - pa;
      }
      return Date.parse(b.updatedAt) - Date.parse(a.updatedAt);
    });
  }, [scopedItems, statusFilter, sortBy]);

  const stats = useMemo(() => {
    const total = items.length;
    const done = items.filter((item) => item.status === 'done').length;
    const ongoing = items.filter((item) => item.status === 'ongoing').length;
    const favorites = items.filter((item) => item.favorite).length;
    const rated = items.filter((item) => item.rating !== null);
    const avgRating =
      rated.length > 0
        ? (
            rated.reduce((sum, item) => sum + item.rating, 0) / rated.length
          ).toFixed(1)
        : '—';

    const byType = TYPE_LIST.map((meta) => {
      const subset = items.filter((item) => item.type === meta.id);
      const finished = subset.filter((item) => item.status === 'done').length;
      return {
        ...meta,
        count: subset.length,
        finished,
        pct: total > 0 ? Math.round((subset.length / total) * 100) : 0,
      };
    });

    const topRated = [...rated]
      .sort((a, b) => {
        if (b.rating !== a.rating) return b.rating - a.rating;
        return Date.parse(b.updatedAt) - Date.parse(a.updatedAt);
      })
      .slice(0, 5);

    return { total, done, ongoing, favorites, avgRating, byType, topRated };
  }, [items]);

  const hasActiveFilters =
    typeFilter !== 'all' ||
    statusFilter !== 'all' ||
    Boolean(normalizedSearch) ||
    favOnly;

  const resetFilters = () => {
    setTypeFilter('all');
    setStatusFilter('all');
    setSearch('');
    setFavOnly(false);
  };

  const openAddSheet = () => {
    const defaultType = typeFilter !== 'all' ? typeFilter : 'film';
    const defaultStatus = statusFilter !== 'all' ? statusFilter : 'planned';
    setForm(createEmptyForm(defaultType, defaultStatus));
    setConfirmDelete(false);
    setSheetOpen(true);
  };

  const openEditSheet = (item) => {
    setForm({
      id: item.id,
      title: item.title,
      type: item.type,
      status: item.status,
      rating: item.rating,
      platform: item.platform,
      progress: item.progress > 0 ? String(item.progress) : '',
      total: item.total > 0 ? String(item.total) : '',
      favorite: item.favorite,
      note: item.note,
    });
    setConfirmDelete(false);
    setSheetOpen(true);
  };

  const closeSheet = () => {
    setSheetOpen(false);
    setConfirmDelete(false);
  };

  const handleSave = (event) => {
    event.preventDefault();
    const trimmedTitle = form.title.trim();
    if (!trimmedTitle) {
      showToast('Lütfen bir başlık yaz.');
      return;
    }

    const totalNum = toNonNegativeInt(form.total);
    const rawProgress = toNonNegativeInt(form.progress);
    const progressNum =
      totalNum > 0 ? Math.min(rawProgress, totalNum) : rawProgress;
    const now = new Date().toISOString();

    const record = {
      id: form.id || createId(),
      title: trimmedTitle,
      type: MEDIA_TYPES[form.type] ? form.type : 'film',
      status: STATUSES[form.status] ? form.status : 'planned',
      rating: form.rating,
      platform: form.platform.trim(),
      progress: progressNum,
      total: totalNum,
      favorite: form.favorite,
      note: form.note.trim(),
      updatedAt: now,
    };

    if (form.id) {
      setItems((prev) =>
        prev.map((item) => (item.id === form.id ? record : item))
      );
      showToast('Kayıt güncellendi.');
    } else {
      setItems((prev) => [record, ...prev]);
      showToast('Rafa eklendi.');
    }

    closeSheet();
  };

  const handleDelete = () => {
    if (!confirmDelete) {
      setConfirmDelete(true);
      return;
    }
    setItems((prev) => prev.filter((item) => item.id !== form.id));
    closeSheet();
    showToast('Kayıt silindi.');
  };

  const toggleFavorite = (id) => {
    setItems((prev) =>
      prev.map((item) =>
        item.id === id
          ? {
              ...item,
              favorite: !item.favorite,
              updatedAt: new Date().toISOString(),
            }
          : item
      )
    );
  };

  const cycleStatus = (item) => {
    const { next } = getNextStatus(item.status);
    const nextProgress =
      next === 'done' && item.total > 0 ? item.total : item.progress;
    setItems((prev) =>
      prev.map((entry) =>
        entry.id === item.id
          ? {
              ...entry,
              status: next,
              progress: nextProgress,
              updatedAt: new Date().toISOString(),
            }
          : entry
      )
    );
    showToast(`${STATUSES[next].label} rafına taşındı.`);
  };

  const stepProgress = (item, delta) => {
    const nextProgress =
      item.total > 0
        ? Math.min(item.total, Math.max(0, item.progress + delta))
        : Math.max(0, item.progress + delta);

    if (nextProgress === item.progress) return;

    let nextStatus = item.status;
    let message = '';

    if (
      item.total > 0 &&
      nextProgress === item.total &&
      item.status !== 'done'
    ) {
      nextStatus = 'done';
      message = 'Tebrikler! Bitti rafına taşındı.';
    } else if (nextProgress > 0 && item.status === 'planned') {
      nextStatus = 'ongoing';
      message = 'Devam Ediyor rafına taşındı.';
    }

    setItems((prev) =>
      prev.map((entry) =>
        entry.id === item.id
          ? {
              ...entry,
              progress: nextProgress,
              status: nextStatus,
              updatedAt: new Date().toISOString(),
            }
          : entry
      )
    );

    if (message) showToast(message);
  };

  const handleExport = () => {
    const blob = new Blob([JSON.stringify(items, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    const dateStamp = new Date().toISOString().slice(0, 10);
    link.href = url;
    link.download = `everything-shelf-yedek-${dateStamp}.json`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
    showToast('JSON yedeği indirildi.');
  };

  const handleImportFile = async (event) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;

    try {
      const text = await file.text();
      const parsed = JSON.parse(text);
      if (!Array.isArray(parsed)) {
        showToast('Geçersiz yedek dosyası.');
        return;
      }
      const cleaned = parsed.map(normalizeItem).filter(Boolean);
      setItems(cleaned);
      setConfirmClearAll(false);
      showToast(`${cleaned.length} kayıt yüklendi.`);
    } catch {
      showToast('Dosya okunamadı. Geçerli bir JSON seç.');
    }
  };

  const handleRestoreSamples = () => {
    setItems(INITIAL_ITEMS);
    setConfirmClearAll(false);
    showToast('Örnek raf geri yüklendi.');
  };

  const handleClearAll = () => {
    if (!confirmClearAll) {
      setConfirmClearAll(true);
      return;
    }
    setItems([]);
    setConfirmClearAll(false);
    showToast('Tüm liste temizlendi.');
  };

  const activeUnit = MEDIA_TYPES[form.type]?.unit || 'birim';

  return (
    <div className="app-shell">
      <header className="app-header">
        <div className="brand">
          <img src="./icon.svg" alt="" className="brand-icon" />
          <div className="brand-text">
            <h1 className="brand-title">Continuing with Everything?</h1>
            <p className="brand-subtitle">
              {items.length} kayıt · {stats.ongoing} devam · {stats.done} bitti
            </p>
          </div>
        </div>

        <div className="header-actions">
          <button
            type="button"
            className={`icon-btn ${favOnly ? 'is-active' : ''}`}
            onClick={() => {
              setFavOnly((prev) => !prev);
              setView('shelf');
            }}
            aria-label={
              favOnly ? 'Tüm kayıtları göster' : 'Sadece favorileri göster'
            }
            aria-pressed={favOnly}
            title={favOnly ? 'Favori filtresini kaldır' : 'Sadece favoriler'}
          >
            <HeartIcon filled={favOnly} size={18} />
          </button>
        </div>
      </header>

      <main className="main-content">
        {view === 'shelf' ? (
          <>
            <div className="search-row">
              <div className="search-box">
                <span className="search-icon">
                  <SearchIcon />
                </span>
                <input
                  type="search"
                  className="search-input"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Film, dizi, oyun veya not ara..."
                  aria-label="Rafta ara"
                />
                {search && (
                  <button
                    type="button"
                    className="search-clear"
                    onClick={() => setSearch('')}
                    aria-label="Aramayı temizle"
                  >
                    <CloseIcon size={14} />
                  </button>
                )}
              </div>

              <select
                className="sort-select"
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                aria-label="Sıralama ölçütü"
              >
                <option value="updated">Son Eklenen</option>
                <option value="rating">En Yüksek Puan</option>
                <option value="progress">İlerleme</option>
                <option value="title">A–Z</option>
              </select>
            </div>

            <div
              className="type-filters"
              role="group"
              aria-label="Kategori filtresi"
            >
              <button
                type="button"
                className={`chip ${typeFilter === 'all' ? 'is-active' : ''}`}
                onClick={() => setTypeFilter('all')}
              >
                <span>Tümü</span>
                <span className="chip-count">{typeCounts.all}</span>
              </button>

              {TYPE_LIST.map((type) => (
                <button
                  key={type.id}
                  type="button"
                  className={`chip ${
                    typeFilter === type.id ? 'is-active' : ''
                  }`}
                  style={{ '--chip-color': type.color }}
                  onClick={() => setTypeFilter(type.id)}
                >
                  <span className="chip-dot" />
                  <span>{type.plural}</span>
                  <span className="chip-count">{typeCounts[type.id]}</span>
                </button>
              ))}
            </div>

            <div
              className="status-tabs"
              role="tablist"
              aria-label="Durum sekmeleri"
            >
              <button
                type="button"
                role="tab"
                aria-selected={statusFilter === 'all'}
                className={`status-tab ${
                  statusFilter === 'all' ? 'is-active' : ''
                }`}
                onClick={() => setStatusFilter('all')}
              >
                <span>Hepsi</span>
                <span className="tab-count">{statusCounts.all}</span>
              </button>

              {STATUS_LIST.map((status) => (
                <button
                  key={status.id}
                  type="button"
                  role="tab"
                  aria-selected={statusFilter === status.id}
                  className={`status-tab ${
                    statusFilter === status.id ? 'is-active' : ''
                  }`}
                  onClick={() => setStatusFilter(status.id)}
                >
                  <span>{status.short}</span>
                  <span className="tab-count">{statusCounts[status.id]}</span>
                </button>
              ))}
            </div>

            <div className="shelf-bar">
              <span>
                {filteredItems.length} içerik gösteriliyor
                {favOnly ? ' · favoriler' : ''}
              </span>
              {hasActiveFilters && (
                <button
                  type="button"
                  className="text-link-btn"
                  onClick={resetFilters}
                >
                  Filtreleri temizle
                </button>
              )}
            </div>

            {filteredItems.length === 0 ? (
              <section className="empty-state">
                <div className="empty-icon">
                  <ShelfIcon />
                </div>
                <h2 className="empty-title">
                  {items.length === 0
                    ? 'Rafın henüz boş'
                    : 'Bu filtreye uyan kayıt yok'}
                </h2>
                <p className="empty-text">
                  {items.length === 0
                    ? 'Alttaki kırmızı + butonuna basarak ilk film, dizi veya oyununu ekleyebilirsin.'
                    : 'Arama kelimesini değiştirebilir veya filtreleri temizleyip tüm rafı görebilirsin.'}
                </p>
                {items.length === 0 ? (
                  <button
                    type="button"
                    className="btn-primary"
                    onClick={openAddSheet}
                  >
                    <PlusIcon size={18} />
                    İlk Kaydı Ekle
                  </button>
                ) : (
                  <button
                    type="button"
                    className="btn-secondary"
                    onClick={resetFilters}
                  >
                    Tümünü Göster
                  </button>
                )}
              </section>
            ) : (
              <section className="card-list" aria-label="Raf listesi">
                {filteredItems.map((item) => {
                  const typeMeta = MEDIA_TYPES[item.type];
                  const statusMeta = STATUSES[item.status];
                  const nextAction = getNextStatus(item.status);
                  const hasProgress = item.total > 0 || item.progress > 0;
                  const pct =
                    item.total > 0
                      ? Math.min(
                          100,
                          Math.round((item.progress / item.total) * 100)
                        )
                      : 0;

                  return (
                    <article
                      key={item.id}
                      className="media-card"
                      style={{
                        '--accent': typeMeta.color,
                        '--accent-ink': typeMeta.ink,
                      }}
                    >
                      <div className="card-spine" />
                      <div className="card-body">
                        <div className="card-top">
                          <span className="type-badge">{typeMeta.label}</span>
                          {item.platform && (
                            <span className="platform-tag">
                              {item.platform}
                            </span>
                          )}
                          <span className="card-top-spacer" />
                          <button
                            type="button"
                            className={`card-icon-btn ${
                              item.favorite ? 'is-fav' : ''
                            }`}
                            onClick={() => toggleFavorite(item.id)}
                            aria-label={
                              item.favorite
                                ? 'Favoriden çıkar'
                                : 'Favoriye ekle'
                            }
                            aria-pressed={item.favorite}
                          >
                            <HeartIcon filled={item.favorite} size={15} />
                          </button>
                          <button
                            type="button"
                            className="card-icon-btn"
                            onClick={() => openEditSheet(item)}
                            aria-label={`${item.title} kaydını düzenle`}
                          >
                            <EditIcon />
                          </button>
                        </div>

                        <h2 className="card-title">{item.title}</h2>

                        <div className="card-meta-row">
                          <span className={`status-pill status-${item.status}`}>
                            {statusMeta.label}
                          </span>
                          {item.rating !== null ? (
                            <span className="rating-badge">
                              <StarIcon />
                              <span>{item.rating}/10</span>
                            </span>
                          ) : (
                            <span className="rating-empty">Puanlanmadı</span>
                          )}
                        </div>

                        {hasProgress && (
                          <div className="card-progress">
                            <div className="progress-header">
                              <span className="progress-label">
                                {item.total > 0
                                  ? `${item.progress} / ${item.total} ${typeMeta.unit} (%${pct})`
                                  : `${item.progress} ${typeMeta.unit}`}
                              </span>
                              <div className="progress-controls">
                                <button
                                  type="button"
                                  className="step-btn"
                                  onClick={() => stepProgress(item, -1)}
                                  disabled={item.progress <= 0}
                                  aria-label="İlerlemeyi bir azalt"
                                >
                                  −
                                </button>
                                <button
                                  type="button"
                                  className="step-btn"
                                  onClick={() => stepProgress(item, 1)}
                                  disabled={
                                    item.total > 0 &&
                                    item.progress >= item.total
                                  }
                                  aria-label="İlerlemeyi bir artır"
                                >
                                  +
                                </button>
                              </div>
                            </div>
                            {item.total > 0 && (
                              <div className="progress-track">
                                <div
                                  className="progress-fill"
                                  style={{ width: `${pct}%` }}
                                />
                              </div>
                            )}
                          </div>
                        )}

                        {item.note && <p className="card-note">{item.note}</p>}

                        <div className="card-footer">
                          <span className="card-date">
                            Güncellendi: {formatDate(item.updatedAt)}
                          </span>
                          <button
                            type="button"
                            className="quick-status-btn"
                            onClick={() => cycleStatus(item)}
                          >
                            {nextAction.label} →
                          </button>
                        </div>
                      </div>
                    </article>
                  );
                })}
              </section>
            )}
          </>
        ) : (
          <section
            className="stats-view"
            aria-label="İstatistikler ve yedekleme"
          >
            <div className="hero-grid">
              <div className="stat-tile">
                <span className="stat-value">{stats.total}</span>
                <span className="stat-label">Toplam İçerik</span>
              </div>
              <div className="stat-tile is-red">
                <span className="stat-value">{stats.done}</span>
                <span className="stat-label">Biten</span>
              </div>
              <div className="stat-tile is-gold">
                <span className="stat-value">{stats.ongoing}</span>
                <span className="stat-label">Devam Eden</span>
              </div>
              <div className="stat-tile">
                <span className="stat-value">{stats.avgRating}</span>
                <span className="stat-label">Ortalama Puan</span>
              </div>
            </div>

            <div className="stats-card">
              <h2 className="section-heading">Kategori Dağılımı</h2>
              <div className="breakdown-list">
                {stats.byType.map((entry) => (
                  <div key={entry.id} className="breakdown-row">
                    <div className="breakdown-head">
                      <span className="breakdown-name">
                        <span
                          className="chip-dot"
                          style={{ background: entry.color }}
                        />
                        {entry.plural}
                      </span>
                      <span className="breakdown-count">
                        {entry.count} kayıt · {entry.finished} bitti
                      </span>
                    </div>
                    <div className="breakdown-track">
                      <div
                        className="breakdown-fill"
                        style={{
                          width: `${entry.pct}%`,
                          background: entry.color,
                        }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="stats-card">
              <h2 className="section-heading">En Yüksek Puanlılar</h2>
              {stats.topRated.length === 0 ? (
                <p className="backup-desc">
                  Henüz puanlanmış kayıt yok. Bir içeriği düzenleyip 1–10 arası
                  puan verdiğinde burada görünecek.
                </p>
              ) : (
                <div className="mini-list">
                  {stats.topRated.map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      className="mini-item"
                      onClick={() => openEditSheet(item)}
                    >
                      <div className="mini-item-info">
                        <span className="mini-item-title">{item.title}</span>
                        <span className="mini-item-sub">
                          {MEDIA_TYPES[item.type].label}
                          {item.platform ? ` · ${item.platform}` : ''} ·{' '}
                          {STATUSES[item.status].label}
                        </span>
                      </div>
                      <span className="rating-badge">
                        <StarIcon />
                        <span>{item.rating}/10</span>
                      </span>
                    </button>
                  ))}
                </div>
              )}
            </div>

            <div className="stats-card">
              <h2 className="section-heading">Yedekleme ve Veri</h2>
              <p className="backup-desc">
                Tüm listen bu cihazda çevrimdışı saklanır. Telefon değiştirirken
                kaybetmemek için JSON yedeği indirip geri yükleyebilirsin.
              </p>
              <div className="backup-actions">
                <button
                  type="button"
                  className="btn-gold"
                  onClick={handleExport}
                >
                  <DownloadIcon />
                  Dışa Aktar
                </button>
                <button
                  type="button"
                  className="btn-secondary"
                  onClick={() => fileInputRef.current?.click()}
                >
                  <UploadIcon />
                  İçe Aktar
                </button>
              </div>
              <input
                ref={fileInputRef}
                type="file"
                accept="application/json,.json"
                className="hidden-input"
                onChange={handleImportFile}
              />

              <div className="backup-actions">
                <button
                  type="button"
                  className="btn-secondary"
                  onClick={handleRestoreSamples}
                >
                  Örnekleri Yükle
                </button>
                <button
                  type="button"
                  className="btn-danger"
                  onClick={handleClearAll}
                >
                  {confirmClearAll ? 'Emin misin? Sil' : 'Tümünü Temizle'}
                </button>
              </div>
            </div>
          </section>
        )}
      </main>

      <nav className="bottom-nav" aria-label="Ana menü">
        <button
          type="button"
          className={`nav-btn ${view === 'shelf' ? 'is-active' : ''}`}
          onClick={() => setView('shelf')}
        >
          <ShelfIcon />
          <span>Raf</span>
        </button>

        <button
          type="button"
          className="nav-add-btn"
          onClick={openAddSheet}
          aria-label="Yeni içerik ekle"
        >
          <PlusIcon />
        </button>

        <button
          type="button"
          className={`nav-btn ${view === 'stats' ? 'is-active' : ''}`}
          onClick={() => {
            setConfirmClearAll(false);
            setView('stats');
          }}
        >
          <StatsIcon />
          <span>Özet</span>
        </button>
      </nav>

      {sheetOpen && (
        <div
          className="sheet-backdrop"
          onClick={closeSheet}
          role="presentation"
        >
          <div
            className="sheet"
            role="dialog"
            aria-modal="true"
            aria-labelledby="sheet-heading"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="sheet-handle" />
            <div className="sheet-header">
              <h2 id="sheet-heading" className="sheet-title">
                {form.id ? 'Kaydı Düzenle' : 'Yeni Kayıt Ekle'}
              </h2>
              <button
                type="button"
                className="icon-btn"
                onClick={closeSheet}
                aria-label="Paneli kapat"
              >
                <CloseIcon />
              </button>
            </div>

            <form id="entry-form" className="sheet-body" onSubmit={handleSave}>
              <div className="field">
                <label htmlFor="entry-title" className="field-label">
                  Başlık *
                </label>
                <input
                  id="entry-title"
                  type="text"
                  className="text-input"
                  value={form.title}
                  onChange={(e) =>
                    setForm((prev) => ({ ...prev, title: e.target.value }))
                  }
                  placeholder="Örn: Inception, Severance, Hades..."
                  autoFocus
                  required
                />
              </div>

              <div className="field">
                <span className="field-label">Tür</span>
                <div className="choice-row">
                  {TYPE_LIST.map((type) => (
                    <button
                      key={type.id}
                      type="button"
                      className={`choice-btn ${
                        form.type === type.id ? 'is-active' : ''
                      }`}
                      style={{
                        '--choice-bg': type.color,
                        '--choice-ink': type.ink,
                      }}
                      onClick={() =>
                        setForm((prev) => ({ ...prev, type: type.id }))
                      }
                    >
                      {type.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="field">
                <span className="field-label">Durum</span>
                <div className="choice-row">
                  {STATUS_LIST.map((status) => (
                    <button
                      key={status.id}
                      type="button"
                      className={`choice-btn ${
                        form.status === status.id ? 'is-active' : ''
                      }`}
                      style={{
                        '--choice-bg': '#FBBD0D',
                        '--choice-ink': '#2D2C2E',
                      }}
                      onClick={() =>
                        setForm((prev) => ({ ...prev, status: status.id }))
                      }
                    >
                      {status.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="field">
                <label htmlFor="entry-platform" className="field-label">
                  Platform (isteğe bağlı)
                </label>
                <input
                  id="entry-platform"
                  type="text"
                  className="text-input"
                  value={form.platform}
                  onChange={(e) =>
                    setForm((prev) => ({ ...prev, platform: e.target.value }))
                  }
                  placeholder="Netflix, Steam / PC, Sinema..."
                />
                <div className="platform-chips">
                  {PLATFORM_SUGGESTIONS.map((name) => (
                    <button
                      key={name}
                      type="button"
                      className={`mini-chip ${
                        form.platform === name ? 'is-active' : ''
                      }`}
                      onClick={() =>
                        setForm((prev) => ({
                          ...prev,
                          platform: prev.platform === name ? '' : name,
                        }))
                      }
                    >
                      {name}
                    </button>
                  ))}
                </div>
              </div>

              <div className="two-col">
                <div className="field">
                  <label htmlFor="entry-progress" className="field-label">
                    İlerleme ({activeUnit})
                  </label>
                  <input
                    id="entry-progress"
                    type="number"
                    min="0"
                    inputMode="numeric"
                    className="text-input"
                    value={form.progress}
                    onChange={(e) =>
                      setForm((prev) => ({ ...prev, progress: e.target.value }))
                    }
                    placeholder="0"
                  />
                </div>
                <div className="field">
                  <label htmlFor="entry-total" className="field-label">
                    Toplam ({activeUnit})
                  </label>
                  <input
                    id="entry-total"
                    type="number"
                    min="0"
                    inputMode="numeric"
                    className="text-input"
                    value={form.total}
                    onChange={(e) =>
                      setForm((prev) => ({ ...prev, total: e.target.value }))
                    }
                    placeholder="0"
                  />
                </div>
              </div>

              <div className="field">
                <div className="field-label">
                  <span>Puan (1–10)</span>
                  {form.rating !== null && (
                    <button
                      type="button"
                      className="text-link-btn"
                      onClick={() =>
                        setForm((prev) => ({ ...prev, rating: null }))
                      }
                    >
                      Puanı kaldır
                    </button>
                  )}
                </div>
                <div className="rating-picker">
                  {RATINGS.map((num) => (
                    <button
                      key={num}
                      type="button"
                      className={`rate-btn ${
                        form.rating === num ? 'is-active' : ''
                      }`}
                      onClick={() =>
                        setForm((prev) => ({
                          ...prev,
                          rating: prev.rating === num ? null : num,
                        }))
                      }
                    >
                      {num}
                    </button>
                  ))}
                </div>
              </div>

              <button
                type="button"
                className={`fav-toggle-btn ${form.favorite ? 'is-active' : ''}`}
                onClick={() =>
                  setForm((prev) => ({ ...prev, favorite: !prev.favorite }))
                }
                aria-pressed={form.favorite}
              >
                <HeartIcon filled={form.favorite} size={17} />
                <span>{form.favorite ? 'Favorilerde' : 'Favorilere Ekle'}</span>
              </button>

              <div className="field">
                <label htmlFor="entry-note" className="field-label">
                  Kısa Not (isteğe bağlı)
                </label>
                <textarea
                  id="entry-note"
                  className="textarea-input"
                  value={form.note}
                  onChange={(e) =>
                    setForm((prev) => ({ ...prev, note: e.target.value }))
                  }
                  placeholder="Ne düşündün, nerede kaldın, kim önerdi?"
                />
              </div>
            </form>

            <div className="sheet-footer">
              {form.id && (
                <button
                  type="button"
                  className="btn-danger"
                  onClick={handleDelete}
                >
                  {confirmDelete ? 'Onayla: Sil' : 'Sil'}
                </button>
              )}
              <button type="submit" form="entry-form" className="btn-primary">
                {form.id ? 'Değişiklikleri Kaydet' : 'Rafa Ekle'}
              </button>
            </div>
          </div>
        </div>
      )}

      {toast && (
        <div className="toast" role="status" aria-live="polite">
          {toast}
        </div>
      )}
    </div>
  );
}
