import { useEffect, useState } from 'react';
import {
  X,
  Copy,
  ShieldCheck,
  AlertTriangle,
  AlertOctagon,
  Info,
  Sparkles,
  Loader2,
  CheckCircle2
} from 'lucide-react';
import { StatusBadge } from './StatusBadge';
import { defangUrl } from '../utils/urlAnalyzer';
import { runDeepAnalysis } from '../services/aiAnalysisService';

function SeverityIcon({ severity }) {
  if (severity === 'high') return <AlertOctagon size={15} className="text-red-400 shrink-0 mt-0.5" />;
  if (severity === 'medium') return <AlertTriangle size={15} className="text-amber-400 shrink-0 mt-0.5" />;
  return <Info size={15} className="text-cyan-400 shrink-0 mt-0.5" />;
}

function RiskGauge({ score }) {
  const [animatedScore, setAnimatedScore] = useState(0);

  useEffect(() => {
    const frame = requestAnimationFrame(() => {
      setAnimatedScore(score);
    });
    return () => cancelAnimationFrame(frame);
  }, [score]);

  const radius = 34;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (animatedScore / 100) * circumference;

  const strokeColor =
    score >= 70 ? '#f87171' : score >= 40 ? '#fbbf24' : '#34d399';
  const textColor =
    score >= 70 ? 'text-red-400' : score >= 40 ? 'text-amber-400' : 'text-emerald-400';

  return (
    <div className="relative inline-flex items-center justify-center w-24 h-24 shrink-0">
      <svg className="w-24 h-24 -rotate-90" viewBox="0 0 84 84" aria-hidden="true">
        <circle
          cx="42"
          cy="42"
          r={radius}
          fill="none"
          stroke="rgba(30, 41, 59, 0.9)"
          strokeWidth="7"
        />
        <circle
          cx="42"
          cy="42"
          r={radius}
          fill="none"
          stroke={strokeColor}
          strokeWidth="7"
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          style={{
            transition: 'stroke-dashoffset 0.7s cubic-bezier(0.16, 1, 0.3, 1)',
            filter: `drop-shadow(0 0 6px ${strokeColor}55)`
          }}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className={`text-xl font-bold tabular-nums leading-none ${textColor}`}>
          %{score}
        </span>
        <span className="text-[9px] uppercase tracking-wider text-slate-500 mt-1">Risk</span>
      </div>
    </div>
  );
}

export function ThreatDetailModal({ threat, onClose, onCopyDefanged }) {
  const [aiReport, setAiReport] = useState(null);
  const [aiLoading, setAiLoading] = useState(false);

  useEffect(() => {
    if (!threat) return undefined;
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [threat, onClose]);

  if (!threat) return null;

  const safeUrl = defangUrl(threat.url);
  const reasons = threat.reasons || [];
  const recommendations = aiReport?.recommendations?.length
    ? aiReport.recommendations
    : threat.recommendations || [];
  const meta = threat.metadata;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(safeUrl);
      onCopyDefanged(safeUrl);
    } catch {
      onCopyDefanged(safeUrl, true);
    }
  };

  const handleDeepAnalysis = async () => {
    setAiLoading(true);
    try {
      const result = await runDeepAnalysis(threat);
      setAiReport(result);
    } finally {
      setAiLoading(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 backdrop-blur-sm p-4 animate-backdrop-in"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="detail-modal-title"
    >
      <div
        className="w-full max-w-2xl bg-slate-900 border border-slate-700/90 rounded-2xl shadow-2xl overflow-hidden animate-modal-in"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-800 bg-slate-950/70">
          <div className="flex items-center gap-3">
            <h3 id="detail-modal-title" className="text-base font-semibold text-slate-100">
              URL Risk Analiz Raporu
            </h3>
            <StatusBadge status={threat.status} />
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-100 hover:bg-slate-800 transition"
            aria-label="Kapat"
          >
            <X size={18} />
          </button>
        </div>

        <div className="p-6 space-y-5 max-h-[82vh] overflow-y-auto">
          {/* Defanged URL & Animasyonlu Risk Kadranı */}
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 bg-slate-950/75 p-4 rounded-xl border border-slate-800">
            <div className="space-y-1.5 min-w-0 flex-1">
              <div className="text-[11px] uppercase tracking-wider text-slate-400 font-semibold">
                Güvenli Gösterim (Defanged URL)
              </div>
              <div className="font-mono text-xs text-cyan-300 break-all">{safeUrl}</div>
              <div className="flex flex-wrap items-center gap-3 pt-1">
                <button
                  type="button"
                  onClick={handleCopy}
                  className="inline-flex items-center gap-1.5 text-xs text-slate-300 hover:text-cyan-300 transition"
                >
                  <Copy size={13} />
                  Defang URL&apos;yi Kopyala
                </button>
                <button
                  type="button"
                  onClick={handleDeepAnalysis}
                  disabled={aiLoading}
                  className="inline-flex items-center gap-1.5 text-xs font-medium px-2.5 py-1 rounded-md bg-violet-600/20 hover:bg-violet-600/35 active:scale-95 text-violet-300 border border-violet-500/30 disabled:opacity-50 transition"
                >
                  {aiLoading ? (
                    <Loader2 size={13} className="animate-spin" />
                  ) : (
                    <Sparkles size={13} />
                  )}
                  {aiLoading ? 'Analiz Ediliyor...' : 'AI Derin Analiz'}
                </button>
              </div>
            </div>
            <RiskGauge score={threat.riskScore} />
          </div>

          {/* AI Derin Analiz Sonucu */}
          {aiReport && (
            <div className="bg-violet-950/30 border border-violet-500/30 rounded-xl p-4 space-y-2 animate-fade-in-up">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2 text-xs font-semibold text-violet-300">
                  <Sparkles size={14} />
                  <span>{aiReport.verdict}</span>
                </div>
                <span className="text-[10px] uppercase tracking-wider px-2 py-0.5 rounded bg-violet-500/20 text-violet-200">
                  {aiReport.source === 'gemini' ? 'Gemini AI' : 'Yerel SOC Analizi'}
                </span>
              </div>
              <p className="text-xs text-slate-200 leading-relaxed">{aiReport.summary}</p>
            </div>
          )}

          {/* URL Bileşenleri */}
          {meta && (
            <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5 text-xs">
              <div className="bg-slate-950/60 border border-slate-800 rounded-lg p-3">
                <div className="text-slate-500">Protokol</div>
                <div className="font-mono text-slate-200 mt-0.5">{meta.protocol}</div>
              </div>
              <div className="bg-slate-950/60 border border-slate-800 rounded-lg p-3 sm:col-span-2">
                <div className="text-slate-500">Alan Adı / Host</div>
                <div className="font-mono text-slate-200 mt-0.5 truncate" title={meta.hostname}>
                  {meta.hostname}
                </div>
              </div>
              <div className="bg-slate-950/60 border border-slate-800 rounded-lg p-3">
                <div className="text-slate-500">Uzantı (TLD)</div>
                <div className="font-mono text-slate-200 mt-0.5">{meta.tld}</div>
              </div>
              <div className="bg-slate-950/60 border border-slate-800 rounded-lg p-3">
                <div className="text-slate-500">Entropi</div>
                <div className="font-mono text-slate-200 mt-0.5 tabular-nums">
                  {meta.entropy !== undefined ? `${meta.entropy} bit` : '-'}
                </div>
              </div>
            </div>
          )}

          {/* Tetiklenen Risk Kuralları */}
          <div className="space-y-2.5">
            <h4 className="text-xs uppercase tracking-wider font-semibold text-slate-400">
              Tetiklenen Analiz Kuralları ({reasons.length})
            </h4>

            {reasons.length > 0 ? (
              <ul className="space-y-2">
                {reasons.map((reason) => (
                  <li
                    key={reason.id}
                    className="flex items-start justify-between gap-3 bg-slate-950/60 border border-slate-800 rounded-lg px-3.5 py-2.5 text-xs"
                  >
                    <div className="flex items-start gap-2.5 text-slate-200">
                      <SeverityIcon severity={reason.severity} />
                      <span>{reason.label}</span>
                    </div>
                    <span
                      className={`font-mono font-semibold shrink-0 px-2 py-0.5 rounded tabular-nums ${
                        reason.severity === 'high'
                          ? 'bg-red-500/15 text-red-300'
                          : reason.severity === 'medium'
                          ? 'bg-amber-500/15 text-amber-300'
                          : 'bg-cyan-500/15 text-cyan-300'
                      }`}
                    >
                      +{reason.points}
                    </span>
                  </li>
                ))}
              </ul>
            ) : (
              <div className="flex items-center gap-2.5 bg-emerald-500/10 border border-emerald-500/30 rounded-lg px-4 py-3 text-xs text-emerald-300">
                <ShieldCheck size={16} className="shrink-0" />
                <span>
                  {meta?.trusted
                    ? 'Bilinen güvenilir kök alan adı; sezgisel risk sinyali tespit edilmedi.'
                    : 'HTTPS aktif ve sezgisel analiz kurallarında herhangi bir risk sinyali tespit edilmedi.'}
                </span>
              </div>
            )}
          </div>

          {/* Önerilen Güvenlik Aksiyonları */}
          {recommendations.length > 0 && (
            <div className="space-y-2">
              <h4 className="text-xs uppercase tracking-wider font-semibold text-slate-400">
                Önerilen Güvenlik Aksiyonları
              </h4>
              <ul className="space-y-1.5">
                {recommendations.map((rec, idx) => (
                  <li
                    key={idx}
                    className="flex items-start gap-2 text-xs text-slate-300 bg-slate-950/50 border border-slate-800/80 rounded-lg px-3.5 py-2"
                  >
                    <CheckCircle2 size={14} className="text-cyan-400 shrink-0 mt-0.5" />
                    <span>{rec}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Analist Notu */}
          <div className="bg-slate-950/60 border border-slate-800 rounded-lg px-4 py-3 text-xs">
            <span className="text-slate-500 block mb-1">Güvenlik Notu ({threat.date})</span>
            <p className="text-slate-300">{threat.notes}</p>
          </div>
        </div>
      </div>
    </div>
  );
}
