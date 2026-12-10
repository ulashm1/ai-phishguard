import { Search, ArrowUpDown, LayoutList, LayoutGrid } from 'lucide-react';

const FILTER_OPTIONS = [
  { key: 'ALL', label: 'Tümü' },
  { key: 'Phishing', label: 'Phishing' },
  { key: 'Şüpheli', label: 'Şüpheli' },
  { key: 'Güvenli', label: 'Güvenli' }
];

export function FilterBar({
  search,
  onSearchChange,
  searchInputRef,
  filter,
  onFilterChange,
  sortBy,
  onSortChange,
  viewMode,
  onViewModeChange,
  visibleCount,
  counts
}) {
  return (
    <div className="space-y-2.5 animate-fade-in-up">
      <div className="flex flex-col lg:flex-row gap-3 justify-between items-stretch lg:items-center">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3 top-2.5 text-slate-500" size={17} />
          <input
            ref={searchInputRef}
            type="text"
            placeholder="URL, kural veya açıklamalarda ara..."
            value={search}
            onChange={(e) => onSearchChange(e.target.value)}
            className="w-full bg-slate-900/90 border border-slate-800 rounded-lg pl-10 pr-10 py-2 text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:border-cyan-500 focus:ring-1 focus:ring-cyan-500/30 transition"
          />
          <kbd
            className="hidden sm:inline-block absolute right-2.5 top-2 px-1.5 py-0.5 text-[10px] font-mono text-slate-500 bg-slate-950 border border-slate-800 rounded"
            title="Aramaya odaklanmak için / tuşuna basın"
          >
            /
          </kbd>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="flex flex-wrap gap-1.5">
            {FILTER_OPTIONS.map(({ key, label }) => {
              const count =
                key === 'ALL'
                  ? counts.total
                  : key === 'Phishing'
                  ? counts.phishing
                  : key === 'Şüpheli'
                  ? counts.suspicious
                  : counts.safe;

              return (
                <button
                  key={key}
                  type="button"
                  onClick={() => onFilterChange(key)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium transition inline-flex items-center gap-1.5 ${
                    filter === key
                      ? 'bg-cyan-600 text-white shadow-lg shadow-cyan-600/20'
                      : 'bg-slate-900/90 text-slate-400 hover:bg-slate-800 border border-slate-800'
                  }`}
                >
                  <span>{label}</span>
                  <span
                    className={`px-1.5 py-0.2 rounded text-[10px] tabular-nums ${
                      filter === key ? 'bg-cyan-700 text-cyan-100' : 'bg-slate-800 text-slate-400'
                    }`}
                  >
                    {count}
                  </span>
                </button>
              );
            })}
          </div>

          <div className="flex items-center gap-1.5 bg-slate-900/90 border border-slate-800 rounded-lg px-2.5 py-1.5">
            <ArrowUpDown size={13} className="text-slate-400" />
            <select
              aria-label="Sıralama ölçütü"
              value={sortBy}
              onChange={(e) => onSortChange(e.target.value)}
              className="bg-transparent text-xs text-slate-300 focus:outline-none cursor-pointer"
            >
              <option value="risk-desc" className="bg-slate-900">Risk: Yüksek → Düşük</option>
              <option value="risk-asc" className="bg-slate-900">Risk: Düşük → Yüksek</option>
              <option value="date-desc" className="bg-slate-900">Tarih: Yeni → Eski</option>
              <option value="url-asc" className="bg-slate-900">URL: A → Z</option>
            </select>
          </div>

          {/* Tablo / Kart Görünüm Anahtarı */}
          <div
            className="inline-flex items-center bg-slate-900/90 border border-slate-800 rounded-lg p-0.5"
            role="group"
            aria-label="Görünüm modu"
          >
            <button
              type="button"
              onClick={() => onViewModeChange('table')}
              className={`p-1.5 rounded-md transition ${
                viewMode === 'table'
                  ? 'bg-cyan-600 text-white shadow-sm'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
              title="Tablo görünümü"
              aria-label="Tablo görünümü"
            >
              <LayoutList size={14} />
            </button>
            <button
              type="button"
              onClick={() => onViewModeChange('cards')}
              className={`p-1.5 rounded-md transition ${
                viewMode === 'cards'
                  ? 'bg-cyan-600 text-white shadow-sm'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
              title="Kart görünümü"
              aria-label="Kart görünümü"
            >
              <LayoutGrid size={14} />
            </button>
          </div>
        </div>
      </div>

      <div className="flex items-center justify-between text-[11px] text-slate-500 px-0.5">
        <span className="tabular-nums">
          Gösterilen: <strong className="text-slate-300">{visibleCount}</strong> / {counts.total} kayıt
        </span>
        <span className="hidden sm:inline">
          Detaylı AI raporu için herhangi bir URL&apos;ye tıklayın
        </span>
      </div>
    </div>
  );
}
