import { useState } from 'react';
import { Edit3, Trash2, RefreshCw, Copy, Check, Info, X } from 'lucide-react';
import { StatusBadge } from './StatusBadge';
import { defangUrl } from '../utils/urlAnalyzer';

function getScoreColors(score) {
  if (score >= 70) return { text: 'text-red-400', bar: 'bg-red-500' };
  if (score >= 40) return { text: 'text-amber-400', bar: 'bg-amber-400' };
  return { text: 'text-emerald-400', bar: 'bg-emerald-500' };
}

export function ThreatTable({
  threats,
  hasActiveFilters,
  onClearFilters,
  selectedIds,
  onToggleSelect,
  onToggleSelectAll,
  onClearSelection,
  onBulkRescan,
  onBulkDelete,
  onSelectDetail,
  onEdit,
  onDelete,
  onRescan,
  onCopyDefanged
}) {
  const [copiedId, setCopiedId] = useState(null);

  const allVisibleSelected =
    threats.length > 0 && threats.every((item) => selectedIds.has(item.id));

  const handleCopy = async (item) => {
    const safeText = defangUrl(item.url);
    try {
      await navigator.clipboard.writeText(safeText);
      setCopiedId(item.id);
      onCopyDefanged(safeText);
      setTimeout(() => {
        setCopiedId((current) => (current === item.id ? null : current));
      }, 1800);
    } catch {
      onCopyDefanged(safeText, true);
    }
  };

  return (
    <div className="space-y-2.5">
      {/* Çoklu Seçim Aksiyon Çubuğu */}
      {selectedIds.size > 0 && (
        <div className="flex flex-wrap items-center justify-between gap-3 bg-cyan-950/40 border border-cyan-500/30 rounded-xl px-4 py-2.5 text-xs">
          <span className="font-medium text-cyan-200">
            {selectedIds.size} kayıt seçildi
          </span>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={onBulkRescan}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-cyan-300 border border-cyan-500/30 transition"
            >
              <RefreshCw size={13} />
              Seçilenleri Tara
            </button>
            <button
              type="button"
              onClick={onBulkDelete}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-red-600/20 hover:bg-red-600/30 text-red-300 border border-red-500/30 transition"
            >
              <Trash2 size={13} />
              Seçilenleri Sil
            </button>
            <button
              type="button"
              onClick={onClearSelection}
              className="p-1.5 rounded-lg text-slate-400 hover:text-slate-100 hover:bg-slate-800 transition"
              title="Seçimi temizle"
            >
              <X size={14} />
            </button>
          </div>
        </div>
      )}

      <div className="bg-slate-900/80 rounded-xl border border-slate-800 overflow-hidden shadow-xl">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm text-slate-300">
            <thead className="bg-slate-950/70 text-[11px] uppercase tracking-wider font-semibold text-slate-400 border-b border-slate-800">
              <tr>
                <th className="pl-4 pr-2 py-3.5 w-10">
                  <input
                    type="checkbox"
                    aria-label="Tüm görünen kayıtları seç"
                    checked={allVisibleSelected}
                    onChange={onToggleSelectAll}
                    disabled={threats.length === 0}
                    className="rounded border-slate-600 bg-slate-900 text-cyan-500 focus:ring-cyan-500 cursor-pointer"
                  />
                </th>
                <th className="px-4 py-3.5">Hedef URL</th>
                <th className="px-4 py-3.5">Risk Skoru</th>
                <th className="px-4 py-3.5">Durum</th>
                <th className="px-4 py-3.5">Bulgular</th>
                <th className="px-4 py-3.5">Açıklama</th>
                <th className="px-4 py-3.5">Tarih</th>
                <th className="px-4 py-3.5 text-right">İşlemler</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/80">
              {threats.length > 0 ? (
                threats.map((item) => {
                  const colors = getScoreColors(item.riskScore);
                  const reasonCount = item.reasons?.length || 0;
                  const isSelected = selectedIds.has(item.id);

                  return (
                    <tr
                      key={item.id}
                      className={`transition ${
                        isSelected ? 'bg-cyan-950/25' : 'hover:bg-slate-800/40'
                      }`}
                    >
                      <td className="pl-4 pr-2 py-4">
                        <input
                          type="checkbox"
                          aria-label={`${item.url} kaydını seç`}
                          checked={isSelected}
                          onChange={() => onToggleSelect(item.id)}
                          className="rounded border-slate-600 bg-slate-900 text-cyan-500 focus:ring-cyan-500 cursor-pointer"
                        />
                      </td>

                      <td className="px-4 py-4 font-mono text-xs text-slate-200 break-all max-w-xs">
                        <button
                          type="button"
                          onClick={() => onSelectDetail(item)}
                          className="text-left hover:text-cyan-400 transition underline-offset-4 hover:underline"
                          title="Detaylı risk analizini görüntüle"
                        >
                          {item.url}
                        </button>
                      </td>

                      <td className="px-4 py-4 min-w-[110px]">
                        <div className="space-y-1.5">
                          <span className={`font-bold text-xs ${colors.text}`}>%{item.riskScore}</span>
                          <div className="h-1.5 w-20 rounded-full bg-slate-800 overflow-hidden">
                            <div
                              style={{ width: `${item.riskScore}%` }}
                              className={`h-full rounded-full ${colors.bar} transition-all duration-300`}
                            />
                          </div>
                        </div>
                      </td>

                      <td className="px-4 py-4 whitespace-nowrap">
                        <StatusBadge status={item.status} />
                      </td>

                      <td className="px-4 py-4 whitespace-nowrap">
                        <button
                          type="button"
                          onClick={() => onSelectDetail(item)}
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-xs bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700 transition"
                          title="Tetiklenen kuralları ve AI analizini incele"
                        >
                          <Info size={13} className="text-cyan-400" />
                          {reasonCount > 0 ? `${reasonCount} sinyal` : 'Temiz'}
                        </button>
                      </td>

                      <td className="px-4 py-4 text-slate-400 text-xs max-w-[200px] truncate" title={item.notes}>
                        {item.notes}
                      </td>

                      <td className="px-4 py-4 text-slate-500 text-xs whitespace-nowrap">{item.date}</td>

                      <td className="px-4 py-4 text-right whitespace-nowrap">
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => handleCopy(item)}
                            className="p-1.5 bg-slate-800 hover:bg-cyan-600/25 text-slate-300 hover:text-cyan-300 rounded-md border border-slate-700/80 transition"
                            title="Güvenli (defang) URL kopyala"
                          >
                            {copiedId === item.id ? (
                              <Check size={14} className="text-emerald-400" />
                            ) : (
                              <Copy size={14} />
                            )}
                          </button>
                          <button
                            type="button"
                            onClick={() => onRescan(item.id)}
                            className="p-1.5 bg-slate-800 hover:bg-cyan-600/25 text-cyan-400 rounded-md border border-slate-700/80 transition"
                            title="Yeniden tara"
                          >
                            <RefreshCw size={14} />
                          </button>
                          <button
                            type="button"
                            onClick={() => onEdit(item)}
                            className="p-1.5 bg-slate-800 hover:bg-amber-600/25 text-amber-400 rounded-md border border-slate-700/80 transition"
                            title="Düzenle"
                          >
                            <Edit3 size={14} />
                          </button>
                          <button
                            type="button"
                            onClick={() => onDelete(item.id)}
                            className="p-1.5 bg-slate-800 hover:bg-red-600/25 text-red-400 rounded-md border border-slate-700/80 transition"
                            title="Sil"
                          >
                            <Trash2 size={14} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              ) : (
                <tr>
                  <td colSpan="8" className="px-6 py-10 text-center text-slate-500 text-sm space-y-3">
                    <div>
                      Kayıt bulunamadı. Yeni bir URL ekleyin veya arama filtrenizi temizleyin.
                    </div>
                    {hasActiveFilters && (
                      <button
                        type="button"
                        onClick={onClearFilters}
                        className="px-3.5 py-1.5 rounded-lg text-xs font-medium bg-slate-800 hover:bg-slate-700 text-cyan-300 border border-slate-700 transition"
                      >
                        Filtreleri Temizle
                      </button>
                    )}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
