import { useState, useMemo, useRef, useCallback, useEffect } from 'react';
import { useThreats } from './hooks/useThreats';
import { exportThreatsAsCsv, exportThreatsAsJson } from './utils/exportUtils';
import { Header } from './components/Header';
import { ThreatForm } from './components/ThreatForm';
import { FilterBar } from './components/FilterBar';
import { ThreatTable } from './components/ThreatTable';
import { ThreatDetailModal } from './components/ThreatDetailModal';
import { Toast } from './components/Toast';

export default function App() {
  const {
    threats,
    addThreat,
    updateThreat,
    deleteThreat,
    bulkDeleteThreats,
    restoreThreat,
    restoreMultipleThreats,
    rescanThreat,
    bulkRescanThreats,
    rescanAll,
    bulkAddThreats,
    importThreats
  } = useThreats();

  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('ALL');
  const [sortBy, setSortBy] = useState('risk-desc');
  const [viewMode, setViewMode] = useState('table');

  const [formUrl, setFormUrl] = useState('');
  const [formNotes, setFormNotes] = useState('');
  const [formError, setFormError] = useState('');
  const [editingId, setEditingId] = useState(null);

  const [scanPulseKey, setScanPulseKey] = useState(0);
  const [highlightedId, setHighlightedId] = useState(null);
  const highlightTimerRef = useRef(null);

  const [selectedIds, setSelectedIds] = useState(() => new Set());
  const [selectedThreatId, setSelectedThreatId] = useState(null);
  const [toast, setToast] = useState(null);
  const toastTimerRef = useRef(null);
  const searchInputRef = useRef(null);

  const triggerHighlight = useCallback((id) => {
    if (highlightTimerRef.current) clearTimeout(highlightTimerRef.current);
    setHighlightedId(id);
    highlightTimerRef.current = setTimeout(() => {
      setHighlightedId(null);
    }, 1500);
  }, []);

  const showToast = useCallback((message, onUndo = null) => {
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    setToast({ id: Date.now(), message, onUndo });
    toastTimerRef.current = setTimeout(() => {
      setToast(null);
    }, onUndo ? 6000 : 3200);
  }, []);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
      if (highlightTimerRef.current) clearTimeout(highlightTimerRef.current);
    };
  }, []);

  // '/' klavye kısayolu ile arama kutusuna odaklanma
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (
        e.key === '/' &&
        !e.metaKey &&
        !e.ctrlKey &&
        !e.altKey &&
        !['INPUT', 'TEXTAREA', 'SELECT'].includes(document.activeElement?.tagName)
      ) {
        e.preventDefault();
        searchInputRef.current?.focus();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  const stats = useMemo(() => {
    const phishing = threats.filter((t) => t.status === 'Phishing').length;
    const suspicious = threats.filter((t) => t.status === 'Şüpheli').length;
    const safe = threats.filter((t) => t.status === 'Güvenli').length;
    return { total: threats.length, phishing, suspicious, safe };
  }, [threats]);

  const filteredAndSortedThreats = useMemo(() => {
    const query = search.trim().toLowerCase();

    const filtered = threats.filter((item) => {
      const matchesFilter = filter === 'ALL' || item.status === filter;
      if (!matchesFilter) return false;
      if (!query) return true;

      const reasonMatch = (item.reasons || []).some((r) =>
        r.label.toLowerCase().includes(query)
      );
      return (
        item.url.toLowerCase().includes(query) ||
        item.notes.toLowerCase().includes(query) ||
        reasonMatch
      );
    });

    return [...filtered].sort((a, b) => {
      switch (sortBy) {
        case 'risk-asc':
          return a.riskScore - b.riskScore;
        case 'date-desc':
          return b.date.localeCompare(a.date);
        case 'url-asc':
          return a.url.localeCompare(b.url);
        case 'risk-desc':
        default:
          return b.riskScore - a.riskScore;
      }
    });
  }, [threats, search, filter, sortBy]);

  const selectedThreat = useMemo(
    () => threats.find((item) => item.id === selectedThreatId) || null,
    [threats, selectedThreatId]
  );

  const handleAddOrUpdate = (e) => {
    e.preventDefault();
    setFormError('');

    if (editingId) {
      const targetId = editingId;
      const result = updateThreat(targetId, formUrl, formNotes);
      if (!result.ok) {
        setFormError(result.error);
        return;
      }
      setEditingId(null);
      setFormUrl('');
      setFormNotes('');
      setScanPulseKey((k) => k + 1);
      triggerHighlight(targetId);
      showToast('Tehdit kaydı güncellendi ve yeniden analiz edildi.');
      return;
    }

    const result = addThreat(formUrl, formNotes);
    if (!result.ok) {
      setFormError(result.error);
      return;
    }
    setFormUrl('');
    setFormNotes('');
    setScanPulseKey((k) => k + 1);
    triggerHighlight(result.threat.id);
    showToast(`URL tarandı: %${result.threat.riskScore} (${result.threat.status})`);
  };

  const handleBulkSubmit = (rawText) => {
    const { added, skipped, invalid } = bulkAddThreats(rawText);
    const parts = [`${added} URL eklendi`];
    if (skipped > 0) parts.push(`${skipped} mükerrer atlandı`);
    if (invalid > 0) parts.push(`${invalid} geçersiz satır`);
    if (added > 0) setScanPulseKey((k) => k + 1);
    showToast(`Toplu tarama: ${parts.join(', ')}.`);
  };

  const handleImportJson = (parsed, parseError) => {
    if (parseError) {
      showToast(parseError);
      return;
    }
    const result = importThreats(parsed);
    if (!result.ok) {
      showToast(result.error);
      return;
    }
    const parts = [`${result.added} kayıt içe aktarıldı`];
    if (result.skipped > 0) parts.push(`${result.skipped} mükerrer atlandı`);
    if (result.invalid > 0) parts.push(`${result.invalid} geçersiz`);
    showToast(`JSON Yükleme: ${parts.join(', ')}.`);
  };

  const handleEdit = (item) => {
    setEditingId(item.id);
    setFormUrl(item.url);
    setFormNotes(item.notes);
    setFormError('');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleCancelEdit = () => {
    setEditingId(null);
    setFormUrl('');
    setFormNotes('');
    setFormError('');
  };

  const handleDelete = (id) => {
    const removed = deleteThreat(id);
    if (!removed) return;

    if (editingId === id) handleCancelEdit();
    if (selectedThreatId === id) setSelectedThreatId(null);
    setSelectedIds((prev) => {
      if (!prev.has(id)) return prev;
      const next = new Set(prev);
      next.delete(id);
      return next;
    });

    showToast('Kayıt listeden silindi.', () => {
      restoreThreat(removed.item, removed.index);
    });
  };

  const handleToggleSelect = (id) => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const handleToggleSelectAll = () => {
    const allSelected =
      filteredAndSortedThreats.length > 0 &&
      filteredAndSortedThreats.every((item) => selectedIds.has(item.id));

    if (allSelected) {
      setSelectedIds(new Set());
    } else {
      setSelectedIds(new Set(filteredAndSortedThreats.map((item) => item.id)));
    }
  };

  const handleBulkRescan = () => {
    const ids = Array.from(selectedIds);
    if (ids.length === 0) return;
    bulkRescanThreats(ids);
    setScanPulseKey((k) => k + 1);
    showToast(`${ids.length} seçili kayıt yeniden analiz edildi.`);
    setSelectedIds(new Set());
  };

  const handleBulkDelete = () => {
    const ids = Array.from(selectedIds);
    if (ids.length === 0) return;
    const removedEntries = bulkDeleteThreats(ids);
    if (removedEntries.length === 0) return;

    if (editingId && selectedIds.has(editingId)) handleCancelEdit();
    if (selectedThreatId && selectedIds.has(selectedThreatId)) setSelectedThreatId(null);
    setSelectedIds(new Set());

    showToast(`${removedEntries.length} kayıt silindi.`, () => {
      restoreMultipleThreats(removedEntries);
    });
  };

  const handleRescan = (id) => {
    rescanThreat(id);
    triggerHighlight(id);
    showToast('Kayıt güncel kurallarla yeniden tarandı.');
  };

  const handleRescanAll = () => {
    rescanAll();
    setScanPulseKey((k) => k + 1);
    showToast(`${threats.length} kayıt yeniden analiz edildi.`);
  };

  const handleCopyDefanged = (_safeUrl, failed = false) => {
    showToast(
      failed
        ? 'Panoya kopyalanamadı. Tarayıcı iznini kontrol edin.'
        : 'URL güvenli (defang) formatta panoya kopyalandı.'
    );
  };

  const handleExportCsv = () => {
    exportThreatsAsCsv(filteredAndSortedThreats);
    showToast(`${filteredAndSortedThreats.length} kayıt CSV olarak indirildi.`);
  };

  const handleExportJson = () => {
    exportThreatsAsJson(filteredAndSortedThreats);
    showToast(`${filteredAndSortedThreats.length} kayıt JSON olarak indirildi.`);
  };

  return (
    <div className="min-h-screen text-slate-100 p-4 md:p-8 font-sans">
      <div className="max-w-6xl mx-auto space-y-6">
        <Header
          stats={stats}
          activeFilter={filter}
          onSelectFilter={setFilter}
          onExportCsv={handleExportCsv}
          onExportJson={handleExportJson}
          onImportJson={handleImportJson}
          onRescanAll={handleRescanAll}
        />

        <ThreatForm
          editingId={editingId}
          formUrl={formUrl}
          formNotes={formNotes}
          formError={formError}
          scanPulseKey={scanPulseKey}
          onUrlChange={(val) => {
            setFormUrl(val);
            if (formError) setFormError('');
          }}
          onNotesChange={setFormNotes}
          onSubmit={handleAddOrUpdate}
          onCancelEdit={handleCancelEdit}
          onBulkSubmit={handleBulkSubmit}
        />

        <FilterBar
          search={search}
          onSearchChange={setSearch}
          searchInputRef={searchInputRef}
          filter={filter}
          onFilterChange={setFilter}
          sortBy={sortBy}
          onSortChange={setSortBy}
          viewMode={viewMode}
          onViewModeChange={setViewMode}
          visibleCount={filteredAndSortedThreats.length}
          counts={stats}
        />

        <ThreatTable
          threats={filteredAndSortedThreats}
          viewMode={viewMode}
          highlightedId={highlightedId}
          hasActiveFilters={Boolean(search.trim()) || filter !== 'ALL'}
          onClearFilters={() => {
            setSearch('');
            setFilter('ALL');
          }}
          selectedIds={selectedIds}
          onToggleSelect={handleToggleSelect}
          onToggleSelectAll={handleToggleSelectAll}
          onClearSelection={() => setSelectedIds(new Set())}
          onBulkRescan={handleBulkRescan}
          onBulkDelete={handleBulkDelete}
          onSelectDetail={(item) => setSelectedThreatId(item.id)}
          onEdit={handleEdit}
          onDelete={handleDelete}
          onRescan={handleRescan}
          onCopyDefanged={handleCopyDefanged}
        />

        <footer className="text-center text-xs text-slate-500 pt-4">
          AI PhishGuard © 2026 — Geliştirici: Ulaş Mengütay
        </footer>
      </div>

      <ThreatDetailModal
        key={selectedThreat?.id || 'closed'}
        threat={selectedThreat}
        onClose={() => setSelectedThreatId(null)}
        onCopyDefanged={handleCopyDefanged}
      />

      <Toast toast={toast} onDismiss={() => setToast(null)} />
    </div>
  );
}
