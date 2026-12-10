import { useState, useMemo } from 'react';
import { Plus, Edit3, ListPlus, AlertCircle, Sparkles, Zap } from 'lucide-react';
import { analyzeUrl } from '../utils/urlAnalyzer';
import { StatusBadge } from './StatusBadge';

const QUICK_SAMPLES = [
  {
    label: 'Typosquatting',
    url: 'https://g00gle-account-verify.xyz/signin',
    note: 'Sahte Google hesap doğrulama sayfası'
  },
  {
    label: 'Punycode + .exe',
    url: 'https://xn--pple-43d.com/security-update.exe',
    note: 'Homograph alan adı ve çalıştırılabilir dosya'
  },
  {
    label: 'Kısa Link',
    url: 'http://bit.ly/3xKargoTakip',
    note: 'HTTP kısa link yönlendirmesi'
  },
  {
    label: 'Güvenli',
    url: 'https://www.turkiye.gov.tr',
    note: 'Resmi kamu portalı'
  }
];

export function ThreatForm({
  editingId,
  formUrl,
  formNotes,
  formError,
  scanPulseKey,
  onUrlChange,
  onNotesChange,
  onSubmit,
  onCancelEdit,
  onBulkSubmit
}) {
  const [bulkMode, setBulkMode] = useState(false);
  const [bulkText, setBulkText] = useState('');

  const isBulkActive = bulkMode && !editingId;

  const livePreview = useMemo(() => {
    const trimmed = formUrl.trim();
    if (!trimmed || trimmed.length < 4 || !trimmed.includes('.')) return null;
    const result = analyzeUrl(trimmed);
    return result.valid ? result : null;
  }, [formUrl]);

  const handleBulkFormSubmit = (e) => {
    e.preventDefault();
    if (!bulkText.trim()) return;
    onBulkSubmit(bulkText);
    setBulkText('');
    setBulkMode(false);
  };

  const applySample = (sample) => {
    onUrlChange(sample.url);
    onNotesChange(sample.note);
  };

  return (
    <section className="relative overflow-hidden bg-slate-900/75 backdrop-blur-sm p-5 md:p-6 rounded-xl border border-slate-800 shadow-xl animate-fade-in-up">
      {/* Tarama Işık Efekti (Scan Sweep) */}
      {scanPulseKey > 0 && (
        <div
          key={scanPulseKey}
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 left-0 w-1/2 bg-gradient-to-r from-transparent via-cyan-400/15 to-transparent animate-scan-sweep"
        />
      )}

      <div className="relative flex flex-wrap items-center justify-between gap-3 mb-4">
        <h2 className="text-base md:text-lg font-semibold text-slate-100 flex items-center gap-2">
          {editingId ? (
            <Edit3 className="text-amber-400" size={19} />
          ) : isBulkActive ? (
            <ListPlus className="text-cyan-400" size={19} />
          ) : (
            <Plus className="text-cyan-400" size={19} />
          )}
          {editingId
            ? 'Tehdit Kaydını Güncelle'
            : isBulkActive
            ? 'Toplu URL Tarama (Her satıra bir URL)'
            : 'Yeni URL Tara ve Listeye Ekle'}
        </h2>

        {!editingId && (
          <button
            type="button"
            onClick={() => setBulkMode((prev) => !prev)}
            className="text-xs font-medium px-3 py-1.5 rounded-lg border border-slate-700 bg-slate-800/90 hover:bg-slate-700 active:scale-[0.98] text-slate-300 transition"
          >
            {isBulkActive ? 'Tekli Taramaya Dön' : 'Toplu Tarama Modu'}
          </button>
        )}
      </div>

      {isBulkActive ? (
        <form onSubmit={handleBulkFormSubmit} className="relative space-y-3 animate-fade-in-up">
          <textarea
            rows={4}
            value={bulkText}
            onChange={(e) => setBulkText(e.target.value)}
            placeholder={`https://secure-bank-verify.xyz/login\nhttp://185.12.44.10/auth\nhttps://github.com`}
            className="w-full bg-slate-950/90 border border-slate-700 rounded-lg px-3.5 py-2.5 text-sm font-mono text-slate-100 placeholder-slate-500 focus:outline-none focus:border-cyan-500 focus:ring-1 focus:ring-cyan-500/40 transition"
            required
          />
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => {
                setBulkMode(false);
                setBulkText('');
              }}
              className="px-4 py-2 rounded-lg text-sm bg-slate-800 hover:bg-slate-700 text-slate-300 transition"
            >
              İptal
            </button>
            <button
              type="submit"
              className="px-4 py-2 rounded-lg text-sm font-semibold bg-cyan-600 hover:bg-cyan-500 active:scale-[0.98] text-white shadow-lg shadow-cyan-600/20 transition"
            >
              Hepsini Tara &amp; Ekle
            </button>
          </div>
        </form>
      ) : (
        <form onSubmit={onSubmit} className="relative space-y-3">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
            <div className="md:col-span-6">
              <label htmlFor="threat-url" className="block text-xs font-medium text-slate-300 mb-1.5">
                Web Sitesi / URL
              </label>
              <input
                id="threat-url"
                type="text"
                placeholder="https://example.com/login"
                value={formUrl}
                onChange={(e) => onUrlChange(e.target.value)}
                required
                className={`w-full bg-slate-950/90 border rounded-lg px-3.5 py-2 text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:ring-1 transition ${
                  formError
                    ? 'border-red-500/70 focus:border-red-400 focus:ring-red-500/40'
                    : 'border-slate-700 focus:border-cyan-500 focus:ring-cyan-500/40'
                }`}
              />
            </div>

            <div className="md:col-span-4">
              <label htmlFor="threat-notes" className="block text-xs font-medium text-slate-300 mb-1.5">
                Açıklama / Güvenlik Notu
              </label>
              <input
                id="threat-notes"
                type="text"
                placeholder="örn: Şüpheli SMS yönlendirmesi"
                value={formNotes}
                onChange={(e) => onNotesChange(e.target.value)}
                className="w-full bg-slate-950/90 border border-slate-700 rounded-lg px-3.5 py-2 text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:border-cyan-500 focus:ring-1 focus:ring-cyan-500/40 transition"
              />
            </div>

            <div className="md:col-span-2 flex items-end gap-2">
              <button
                type="submit"
                className={`w-full py-2 px-4 rounded-lg font-semibold text-sm active:scale-[0.98] transition flex items-center justify-center gap-1.5 shadow-lg ${
                  editingId
                    ? 'bg-amber-600 hover:bg-amber-500 text-white shadow-amber-600/20'
                    : 'bg-cyan-600 hover:bg-cyan-500 text-white shadow-cyan-600/20'
                }`}
              >
                {editingId ? 'Güncelle' : 'Tara & Ekle'}
              </button>
              {editingId && (
                <button
                  type="button"
                  onClick={onCancelEdit}
                  className="bg-slate-800 hover:bg-slate-700 text-slate-300 px-3 py-2 rounded-lg text-sm border border-slate-700 transition"
                >
                  İptal
                </button>
              )}
            </div>
          </div>

          {/* Hızlı Test Örnekleri */}
          {!editingId && (
            <div className="flex flex-wrap items-center gap-1.5 pt-0.5 text-[11px]">
              <span className="inline-flex items-center gap-1 text-slate-500 mr-1">
                <Zap size={12} className="text-cyan-400" />
                Hızlı dene:
              </span>
              {QUICK_SAMPLES.map((sample) => (
                <button
                  key={sample.label}
                  type="button"
                  onClick={() => applySample(sample)}
                  className="px-2.5 py-1 rounded-md bg-slate-950/80 hover:bg-slate-800 text-slate-300 hover:text-cyan-300 border border-slate-800 hover:border-cyan-500/40 transition"
                >
                  {sample.label}
                </button>
              ))}
            </div>
          )}

          {/* Canlı Risk Ön İzleme */}
          {livePreview && !formError && (
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs bg-slate-950/80 border border-slate-800 rounded-lg px-3.5 py-2 animate-fade-in-up">
              <div className="flex items-center gap-2 text-slate-300">
                <Sparkles size={14} className="text-cyan-400 shrink-0" />
                <span className="text-slate-400">Anlık Ön İzleme:</span>
                <StatusBadge status={livePreview.status} />
                <span className="font-mono font-semibold text-slate-200 tabular-nums">
                  %{livePreview.score}
                </span>
              </div>
              <span className="text-slate-400 truncate max-w-md">
                {livePreview.reasons.length > 0
                  ? `${livePreview.reasons.length} sinyal — ${livePreview.reasons[0].label}`
                  : livePreview.metadata?.trusted
                  ? 'Bilinen güvenilir alan adı'
                  : 'Risk sinyali tespit edilmedi'}
              </span>
            </div>
          )}

          {formError && (
            <div className="flex items-center gap-2 text-xs text-red-300 bg-red-500/10 border border-red-500/30 rounded-lg px-3 py-2 animate-fade-in-up">
              <AlertCircle size={14} className="shrink-0" />
              <span>{formError}</span>
            </div>
          )}
        </form>
      )}
    </section>
  );
}
