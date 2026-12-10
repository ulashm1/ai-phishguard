import { ShieldCheck, ShieldAlert, ShieldX } from 'lucide-react';

export function StatusBadge({ status }) {
  switch (status) {
    case 'Phishing':
      return (
        <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-red-500/15 text-red-300 border border-red-500/30">
          <ShieldX size={13} />
          Phishing
        </span>
      );
    case 'Şüpheli':
      return (
        <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-amber-500/15 text-amber-300 border border-amber-500/30">
          <ShieldAlert size={13} />
          Şüpheli
        </span>
      );
    default:
      return (
        <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-500/15 text-emerald-300 border border-emerald-500/30">
          <ShieldCheck size={13} />
          Güvenli
        </span>
      );
  }
}
