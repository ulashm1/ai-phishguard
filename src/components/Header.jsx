import { useRef } from 'react';
import { Shield, Download, Upload, RefreshCw } from 'lucide-react';

export function Header({ stats, onExportCsv, onExportJson, onImportJson, onRescanAll }) {
  const fileInputRef = useRef(null);
  const total = stats.total || 0;
  const phishingPct = total ? Math.round((stats.phishing / total) * 100) : 0;
  const suspiciousPct = total ? Math.round((stats.suspicious / total) * 100) : 0;
  const safePct = total ? Math.max(0, 100 - phishingPct - suspiciousPct) : 0;

  const handleFileChange = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      const parsed = JSON.parse(text);
      onImportJson(parsed);
    } catch {
      onImportJson(null, 'Geçersiz JSON dosyası. Dosya formatını kontrol edin.');
    } finally {
      e.target.value = '';
    }
  };

  return (
    <header className="space-y-5 pb-6 border-b border-slate-800">
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="flex items-start gap-3">
          <div className="p-2.5 rounded-xl bg-cyan-500/10 border border-cyan-500/30 text-cyan-400 shrink-0 mt-0.5">
            <Shield size={26} />
          </div>
          <div>
            <h1 className="text-2xl md:text-3xl font-bold tracking-tight text-slate-100">
              AI PhishGuard <span className="text-cyan-400 font-semibold">— Tehdit Yönetim Paneli</span>
            </h1>
            <p className="text-sm text-slate-400 mt-1">
              Açıklanabilir URL Risk Analizi, Oltalama İstihbaratı ve Güvenlik Kontrol Paneli
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <input
            ref={fileInputRef}
            type="file"
            accept=".json,application/json"
            onChange={handleFileChange}
            className="hidden"
          />
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 transition"
            title="JSON yedek dosyasından tehdit kayıtları içe aktar"
          >
            <Upload size={14} className="text-violet-400" />
            JSON Yükle
          </button>
          <button
            type="button"
            onClick={onRescanAll}
            disabled={total === 0}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium bg-slate-800 hover:bg-slate-700 disabled:opacity-40 text-slate-200 border border-slate-700 transition"
            title="Tüm kayıtları güncel analiz motoruyla yeniden tara"
          >
            <RefreshCw size={14} className="text-cyan-400" />
            Tümünü Tara
          </button>
          <button
            type="button"
            onClick={onExportCsv}
            disabled={total === 0}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium bg-slate-800 hover:bg-slate-700 disabled:opacity-40 text-slate-200 border border-slate-700 transition"
          >
            <Download size={14} className="text-emerald-400" />
            CSV İndir
          </button>
          <button
            type="button"
            onClick={onExportJson}
            disabled={total === 0}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium bg-slate-800 hover:bg-slate-700 disabled:opacity-40 text-slate-200 border border-slate-700 transition"
          >
            <Download size={14} className="text-cyan-400" />
            JSON İndir
          </button>
        </div>
      </div>

      {/* İstatistik Kartları */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <div className="bg-slate-900/80 px-4 py-3 rounded-xl border border-slate-800">
          <div className="text-xs text-slate-400">Toplam Kayıt</div>
          <div className="text-2xl font-bold text-cyan-400 mt-0.5">{stats.total}</div>
        </div>
        <div className="bg-slate-900/80 px-4 py-3 rounded-xl border border-red-500/20">
          <div className="text-xs text-slate-400">Phishing (Yüksek Risk)</div>
          <div className="text-2xl font-bold text-red-400 mt-0.5">{stats.phishing}</div>
        </div>
        <div className="bg-slate-900/80 px-4 py-3 rounded-xl border border-amber-500/20">
          <div className="text-xs text-slate-400">Şüpheli</div>
          <div className="text-2xl font-bold text-amber-400 mt-0.5">{stats.suspicious}</div>
        </div>
        <div className="bg-slate-900/80 px-4 py-3 rounded-xl border border-emerald-500/20">
          <div className="text-xs text-slate-400">Güvenli</div>
          <div className="text-2xl font-bold text-emerald-400 mt-0.5">{stats.safe}</div>
        </div>
      </div>

      {/* Durum Dağılım Çubuğu */}
      {total > 0 && (
        <div className="space-y-1.5">
          <div className="flex justify-between text-[11px] text-slate-400">
            <span>Tehdit Dağılımı</span>
            <span>
              Phishing %{phishingPct} · Şüpheli %{suspiciousPct} · Güvenli %{safePct}
            </span>
          </div>
          <div className="h-2 w-full rounded-full bg-slate-800 overflow-hidden flex">
            {phishingPct > 0 && (
              <div
                style={{ width: `${phishingPct}%` }}
                className="bg-red-500 transition-all duration-300"
                title={`Phishing: %${phishingPct}`}
              />
            )}
            {suspiciousPct > 0 && (
              <div
                style={{ width: `${suspiciousPct}%` }}
                className="bg-amber-400 transition-all duration-300"
                title={`Şüpheli: %${suspiciousPct}`}
              />
            )}
            {safePct > 0 && (
              <div
                style={{ width: `${safePct}%` }}
                className="bg-emerald-500 transition-all duration-300"
                title={`Güvenli: %${safePct}`}
              />
            )}
          </div>
        </div>
      )}
    </header>
  );
}
