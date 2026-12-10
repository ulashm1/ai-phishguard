import { useRef } from 'react';
import {
  Shield,
  Download,
  Upload,
  RefreshCw,
  Activity,
  ShieldX,
  ShieldAlert,
  ShieldCheck
} from 'lucide-react';

export function Header({
  stats,
  activeFilter,
  onSelectFilter,
  onExportCsv,
  onExportJson,
  onImportJson,
  onRescanAll
}) {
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

  const statCards = [
    {
      key: 'ALL',
      label: 'Toplam Kayıt',
      value: stats.total,
      icon: Activity,
      textColor: 'text-cyan-400',
      iconBg: 'bg-cyan-500/10 text-cyan-400',
      border: 'border-slate-800 hover:border-cyan-500/40',
      activeRing: 'ring-1 ring-cyan-500/60 border-cyan-500/50 bg-slate-900'
    },
    {
      key: 'Phishing',
      label: 'Phishing (Yüksek Risk)',
      value: stats.phishing,
      icon: ShieldX,
      textColor: 'text-red-400',
      iconBg: 'bg-red-500/10 text-red-400',
      border: 'border-red-500/20 hover:border-red-500/50',
      activeRing: 'ring-1 ring-red-500/60 border-red-500/60 bg-red-950/20'
    },
    {
      key: 'Şüpheli',
      label: 'Şüpheli',
      value: stats.suspicious,
      icon: ShieldAlert,
      textColor: 'text-amber-400',
      iconBg: 'bg-amber-500/10 text-amber-400',
      border: 'border-amber-500/20 hover:border-amber-500/50',
      activeRing: 'ring-1 ring-amber-400/60 border-amber-400/60 bg-amber-950/20'
    },
    {
      key: 'Güvenli',
      label: 'Güvenli',
      value: stats.safe,
      icon: ShieldCheck,
      textColor: 'text-emerald-400',
      iconBg: 'bg-emerald-500/10 text-emerald-400',
      border: 'border-emerald-500/20 hover:border-emerald-500/50',
      activeRing: 'ring-1 ring-emerald-500/60 border-emerald-500/60 bg-emerald-950/20'
    }
  ];

  return (
    <header className="space-y-5 pb-6 border-b border-slate-800/80 animate-fade-in-up">
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="flex items-start gap-3.5">
          <div className="relative p-2.5 rounded-xl bg-gradient-to-br from-cyan-500/20 to-violet-500/10 border border-cyan-500/30 text-cyan-400 shrink-0 mt-0.5 shadow-lg shadow-cyan-500/10">
            <Shield size={26} />
          </div>
          <div>
            <div className="flex flex-wrap items-center gap-2.5">
              <h1 className="text-2xl md:text-3xl font-bold tracking-tight text-slate-100">
                AI PhishGuard{' '}
                <span className="bg-gradient-to-r from-cyan-400 to-sky-300 bg-clip-text text-transparent font-semibold">
                  — Tehdit Yönetim Paneli
                </span>
              </h1>
              <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-medium bg-emerald-500/10 text-emerald-300 border border-emerald-500/25">
                <span className="relative flex h-2 w-2">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-400" />
                </span>
                SOC Motoru v2
              </span>
            </div>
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
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium bg-slate-900/90 hover:bg-slate-800 active:scale-[0.98] text-slate-200 border border-slate-700/80 transition"
            title="JSON yedek dosyasından tehdit kayıtları içe aktar"
          >
            <Upload size={14} className="text-violet-400" />
            JSON Yükle
          </button>
          <button
            type="button"
            onClick={onRescanAll}
            disabled={total === 0}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium bg-slate-900/90 hover:bg-slate-800 active:scale-[0.98] disabled:opacity-40 text-slate-200 border border-slate-700/80 transition"
            title="Tüm kayıtları güncel analiz motoruyla yeniden tara"
          >
            <RefreshCw size={14} className="text-cyan-400" />
            Tümünü Tara
          </button>
          <button
            type="button"
            onClick={onExportCsv}
            disabled={total === 0}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium bg-slate-900/90 hover:bg-slate-800 active:scale-[0.98] disabled:opacity-40 text-slate-200 border border-slate-700/80 transition"
          >
            <Download size={14} className="text-emerald-400" />
            CSV İndir
          </button>
          <button
            type="button"
            onClick={onExportJson}
            disabled={total === 0}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium bg-slate-900/90 hover:bg-slate-800 active:scale-[0.98] disabled:opacity-40 text-slate-200 border border-slate-700/80 transition"
          >
            <Download size={14} className="text-cyan-400" />
            JSON İndir
          </button>
        </div>
      </div>

      {/* Tıklanabilir İstatistik Kartları */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        {statCards.map((card) => {
          const Icon = card.icon;
          const isActive = activeFilter === card.key;
          return (
            <button
              key={card.key}
              type="button"
              onClick={() => onSelectFilter(card.key)}
              className={`text-left bg-slate-900/75 backdrop-blur-sm px-4 py-3.5 rounded-xl border transition-all duration-200 hover:-translate-y-0.5 hover:shadow-lg ${
                isActive ? card.activeRing : card.border
              }`}
              title={`${card.label} kayıtlarını filtrele`}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs text-slate-400">{card.label}</span>
                <span className={`p-1.5 rounded-lg ${card.iconBg}`}>
                  <Icon size={14} />
                </span>
              </div>
              <div className={`text-2xl font-bold mt-1.5 tabular-nums ${card.textColor}`}>
                {card.value}
              </div>
            </button>
          );
        })}
      </div>

      {/* Durum Dağılım Çubuğu */}
      {total > 0 && (
        <div className="space-y-1.5">
          <div className="flex justify-between text-[11px] text-slate-400">
            <span>Tehdit Dağılımı</span>
            <span className="tabular-nums">
              Phishing %{phishingPct} · Şüpheli %{suspiciousPct} · Güvenli %{safePct}
            </span>
          </div>
          <div className="h-2 w-full rounded-full bg-slate-800/90 overflow-hidden flex p-0.5 gap-0.5">
            {phishingPct > 0 && (
              <div
                style={{ width: `${phishingPct}%` }}
                className="bg-gradient-to-r from-red-500 to-rose-400 rounded-full transition-all duration-500 ease-out"
                title={`Phishing: %${phishingPct}`}
              />
            )}
            {suspiciousPct > 0 && (
              <div
                style={{ width: `${suspiciousPct}%` }}
                className="bg-gradient-to-r from-amber-500 to-amber-300 rounded-full transition-all duration-500 ease-out"
                title={`Şüpheli: %${suspiciousPct}`}
              />
            )}
            {safePct > 0 && (
              <div
                style={{ width: `${safePct}%` }}
                className="bg-gradient-to-r from-emerald-500 to-teal-400 rounded-full transition-all duration-500 ease-out"
                title={`Güvenli: %${safePct}`}
              />
            )}
          </div>
        </div>
      )}
    </header>
  );
}
