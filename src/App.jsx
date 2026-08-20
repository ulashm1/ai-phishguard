import React, { useState, useEffect } from 'react';
import { ShieldCheck, ShieldAlert, ShieldX, Plus, Trash2, Edit3, Search, RefreshCw, ExternalLink } from 'lucide-react';

const INITIAL_DATA = [
  { id: '1', url: 'https://secure-login-bank-verify-auth.com/login?id=99283', riskScore: 92, status: 'Phishing', notes: 'Sahte banka arayüzü taklidi.', date: '2026-08-20' },
  { id: '2', url: 'https://github.com', riskScore: 5, status: 'Güvenli', notes: 'Resmi geliştirici platformu.', date: '2026-08-19' },
  { id: '3', url: 'http://192.168.1.1/update-firmware-now', riskScore: 78, status: 'Şüpheli', notes: 'Doğrudan IP kullanımı ve HTTP protokolü.', date: '2026-08-18' }
];

export default function App() {
  const [threats, setThreats] = useState(() => {
    const saved = localStorage.getItem('ai_phishguard_threats');
    return saved ? JSON.parse(saved) : INITIAL_DATA;
  });

  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('ALL');
  const [formUrl, setFormUrl] = useState('');
  const [formNotes, setFormNotes] = useState('');
  const [editingId, setEditingId] = useState(null);

  useEffect(() => {
    localStorage.setItem('ai_phishguard_threats', JSON.stringify(threats));
  }, [threats]);

  // Kural Tabanlı Yapay Zeka Risk Analizi Simülasyonu
  const analyzeRisk = (url) => {
    let score = 10;
    if (url.length > 50) score += 30;
    if (!url.startsWith('https://')) score += 25;
    if (url.includes('@') || url.includes('-') || url.includes('=')) score += 20;
    if (/\d{1,3}\.\d{1,3}\.\d{1,3}\.\d{1,3}/.test(url)) score += 35;

    score = Math.min(score, 99);
    let status = 'Güvenli';
    if (score >= 70) status = 'Phishing';
    else if (score >= 40) status = 'Şüpheli';

    return { score, status };
  };

  const handleAddOrUpdate = (e) => {
    e.preventDefault();
    if (!formUrl.trim()) return;

    if (editingId) {
      // GÜNCELLEME (Update)
      setThreats(threats.map(item => {
        if (item.id === editingId) {
          const { score, status } = analyzeRisk(formUrl);
          return { ...item, url: formUrl, notes: formNotes, riskScore: score, status };
        }
        return item;
      }));
      setEditingId(null);
    } else {
      // EKLEME (Create)
      const { score, status } = analyzeRisk(formUrl);
      const newThreat = {
        id: Date.now().toString(),
        url: formUrl,
        riskScore: score,
        status,
        notes: formNotes || 'Otomatik AI taraması tamamlandı.',
        date: new Date().toISOString().split('T')[0]
      };
      setThreats([newThreat, ...threats]);
    }
    setFormUrl('');
    setFormNotes('');
  };

  const handleEdit = (item) => {
    setEditingId(item.id);
    setFormUrl(item.url);
    setFormNotes(item.notes);
  };

  const handleDelete = (id) => {
    // SİLME (Delete)
    setThreats(threats.filter(item => item.id !== id));
  };

  // LİSTELEME & FİLTRELEME (Read)
  const filteredThreats = threats.filter(item => {
    const matchesSearch = item.url.toLowerCase().includes(search.toLowerCase()) || 
                          item.notes.toLowerCase().includes(search.toLowerCase());
    const matchesFilter = filter === 'ALL' || item.status === filter;
    return matchesSearch && matchesFilter;
  });

  const getStatusBadge = (status) => {
    switch (status) {
      case 'Phishing':
        return <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-red-100 text-red-800"><ShieldX size={14} /> Phishing</span>;
      case 'Şüpheli':
        return <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-amber-100 text-amber-800"><ShieldAlert size={14} /> Şüpheli</span>;
      default:
        return <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-100 text-emerald-800"><ShieldCheck size={14} /> Güvenli</span>;
    }
  };

  return (
    <div className="min-h-screen bg-slate-900 text-slate-100 p-4 md:p-8 font-sans">
      <div className="max-w-6xl mx-auto space-y-6">
        
        {/* Üst Başlık & İstatistikler */}
        <header className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 border-b border-slate-800">
          <div>
            <h1 className="text-2xl md:text-3xl font-bold text-cyan-400">
              AI PhishGuard — Tehdit Yönetim Paneli
            </h1>
            <p className="text-sm text-slate-400 mt-1">
              Modern Web & Yapay Zeka Tehdit İstihbaratı ve CRUD Kontrol Paneli
            </p>
          </div>
          <div className="flex gap-3">
            <div className="bg-slate-800 px-4 py-2 rounded-lg border border-slate-700 text-center">
              <div className="text-xs text-slate-400">Toplam Kayıt</div>
              <div className="text-lg font-bold text-cyan-400">{threats.length}</div>
            </div>
            <div className="bg-slate-800 px-4 py-2 rounded-lg border border-slate-700 text-center">
              <div className="text-xs text-slate-400">Tehdit/Phishing</div>
              <div className="text-lg font-bold text-red-400">{threats.filter(t => t.status === 'Phishing').length}</div>
            </div>
          </div>
        </header>

        {/* Ekleme / Güncelleme Formu (Create / Update) */}
        <div className="bg-slate-800/80 p-6 rounded-xl border border-slate-700 backdrop-blur-sm shadow-xl">
          <h2 className="text-lg font-semibold mb-4 text-slate-200 flex items-center gap-2">
            {editingId ? <Edit3 className="text-amber-400" size={20} /> : <Plus className="text-cyan-400" size={20} />}
            {editingId ? 'Tehdit Kaydını Güncelle' : 'Yeni URL Tara ve Listeye Ekle'}
          </h2>
          <form onSubmit={handleAddOrUpdate} className="grid grid-cols-1 md:grid-cols-12 gap-4">
            <div className="md:col-span-6">
              <label className="block text-xs font-medium text-slate-300 mb-1">Web Sitesi / URL</label>
              <input
                type="text"
                placeholder="https://example.com/login"
                value={formUrl}
                onChange={(e) => setFormUrl(e.target.value)}
                required
                className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3.5 py-2 text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:border-cyan-500"
              />
            </div>
            <div className="md:col-span-4">
              <label className="block text-xs font-medium text-slate-300 mb-1">Açıklama / Güvenlik Notu</label>
              <input
                type="text"
                placeholder="örn: Şüpheli SMS yönlendirmesi"
                value={formNotes}
                onChange={(e) => setFormNotes(e.target.value)}
                className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3.5 py-2 text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:border-cyan-500"
              />
            </div>
            <div className="md:col-span-2 flex items-end gap-2">
              <button
                type="submit"
                className={`w-full py-2 px-4 rounded-lg font-semibold text-sm transition flex items-center justify-center gap-1.5 ${
                  editingId ? 'bg-amber-600 hover:bg-amber-500 text-white' : 'bg-cyan-600 hover:bg-cyan-500 text-white'
                }`}
              >
                {editingId ? 'Güncelle' : 'Tara & Ekle'}
              </button>
              {editingId && (
                <button
                  type="button"
                  onClick={() => { setEditingId(null); setFormUrl(''); setFormNotes(''); }}
                  className="bg-slate-700 hover:bg-slate-600 text-slate-300 px-3 py-2 rounded-lg text-sm"
                >
                  İptal
                </button>
              )}
            </div>
          </form>
        </div>

        {/* Filtre ve Arama Çubuğu */}
        <div className="flex flex-col md:flex-row gap-3 justify-between items-stretch md:items-center">
          <div className="relative flex-1 max-w-md">
            <Search className="absolute left-3 top-2.5 text-slate-500" size={18} />
            <input
              type="text"
              placeholder="URL veya açıklamalarda ara..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full bg-slate-800 border border-slate-700 rounded-lg pl-10 pr-4 py-2 text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:border-cyan-500"
            />
          </div>
          <div className="flex gap-2">
            {['ALL', 'Phishing', 'Şüpheli', 'Güvenli'].map((item) => (
              <button
                key={item}
                onClick={() => setFilter(item)}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium transition ${
                  filter === item 
                    ? 'bg-cyan-600 text-white shadow-lg shadow-cyan-600/30' 
                    : 'bg-slate-800 text-slate-400 hover:bg-slate-700 border border-slate-700'
                }`}
              >
                {item === 'ALL' ? 'Tümü' : item}
              </button>
            ))}
          </div>
        </div>

        {/* Tablo / Liste Görünümü (Read & Delete & Edit) */}
        <div className="bg-slate-800/80 rounded-xl border border-slate-700 overflow-hidden shadow-xl">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm text-slate-300">
              <thead className="bg-slate-900/60 text-xs uppercase font-semibold text-slate-400 border-b border-slate-700">
                <tr>
                  <th className="px-6 py-3.5">Hedef URL</th>
                  <th className="px-6 py-3.5">AI Risk Skoru</th>
                  <th className="px-6 py-3.5">Durum</th>
                  <th className="px-6 py-3.5">Açıklama</th>
                  <th className="px-6 py-3.5">Tarih</th>
                  <th className="px-6 py-3.5 text-right">İşlemler</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-700/60">
                {filteredThreats.length > 0 ? (
                  filteredThreats.map((item) => (
                    <tr key={item.id} className="hover:bg-slate-700/30 transition">
                      <td className="px-6 py-4 font-mono text-xs text-slate-200 break-all max-w-xs">
                        <div className="flex items-center gap-1.5">
                          {item.url}
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-2">
                          <span className={`font-bold ${item.riskScore >= 70 ? 'text-red-400' : item.riskScore >= 40 ? 'text-amber-400' : 'text-emerald-400'}`}>
                            %{item.riskScore}
                          </span>
                        </div>
                      </td>
                      <td className="px-6 py-4">{getStatusBadge(item.status)}</td>
                      <td className="px-6 py-4 text-slate-400 text-xs">{item.notes}</td>
                      <td className="px-6 py-4 text-slate-500 text-xs">{item.date}</td>
                      <td className="px-6 py-4 text-right space-x-2">
                        <button
                          onClick={() => handleEdit(item)}
                          className="p-1.5 bg-slate-700/60 hover:bg-amber-600/30 text-amber-400 rounded-md transition"
                          title="Düzenle"
                        >
                          <Edit3 size={15} />
                        </button>
                        <button
                          onClick={() => handleDelete(item.id)}
                          className="p-1.5 bg-slate-700/60 hover:bg-red-600/30 text-red-400 rounded-md transition"
                          title="Sil"
                        >
                          <Trash2 size={15} />
                        </button>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan="6" className="px-6 py-8 text-center text-slate-500">
                      Kayıt bulunamadı. Yeni bir URL ekleyin veya arama filtrenizi temizleyin.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Footer */}
        <footer className="text-center text-xs text-slate-500 pt-4">
          Social Office Yapay Zeka Programı 2. Hafta Projesi • Hazırlayan: Ulaş Mengütay
        </footer>
      </div>
    </div>
  );
}