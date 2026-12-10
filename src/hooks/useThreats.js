import { useState, useEffect, useCallback } from 'react';
import { analyzeUrl } from '../utils/urlAnalyzer';

const STORAGE_KEY = 'ai_phishguard_threats';

const SEED_ITEMS = [
  {
    id: 'seed-1',
    url: 'https://secure-login-bank-verify-auth.com/login?id=99283',
    notes: 'Sahte banka arayüzü taklidi.',
    date: '2026-08-20'
  },
  {
    id: 'seed-2',
    url: 'https://github.com',
    notes: 'Resmi geliştirici platformu.',
    date: '2026-08-19'
  },
  {
    id: 'seed-3',
    url: 'http://192.168.1.1/update-firmware-now',
    notes: 'Doğrudan IP kullanımı ve HTTP protokolü.',
    date: '2026-08-18'
  },
  {
    id: 'seed-4',
    url: 'https://paypa1-verify.xyz/account/login',
    notes: 'Typosquatting (paypa1) ve şüpheli TLD.',
    date: '2026-08-21'
  }
];

function hydrateItem(item) {
  const analysis = analyzeUrl(item.url);
  if (!analysis.valid) {
    return {
      ...item,
      reasons: Array.isArray(item.reasons) ? item.reasons : [],
      recommendations: Array.isArray(item.recommendations) ? item.recommendations : [],
      metadata: item.metadata || null
    };
  }

  return {
    id: item.id,
    url: analysis.normalizedUrl,
    riskScore: analysis.score,
    status: analysis.status,
    reasons: analysis.reasons,
    recommendations: analysis.recommendations,
    metadata: analysis.metadata,
    notes: item.notes || 'Otomatik analiz tamamlandı.',
    date: item.date || new Date().toISOString().split('T')[0]
  };
}

function loadInitialThreats() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      const parsed = JSON.parse(saved);
      if (Array.isArray(parsed)) {
        return parsed.map((item) =>
          Array.isArray(item.reasons) && Array.isArray(item.recommendations) && item.metadata?.entropy !== undefined
            ? item
            : hydrateItem(item)
        );
      }
    }
  } catch {
    // Bozuk localStorage verisi durumunda varsayılan kayıtlarla güvenli başlangıç
  }
  return SEED_ITEMS.map(hydrateItem);
}

function createId() {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

export function useThreats() {
  const [threats, setThreats] = useState(loadInitialThreats);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(threats));
    } catch {
      // Depolama kotası aşımı veya gizli sekme kısıtlamasını sessizce yönet
    }
  }, [threats]);

  const addThreat = useCallback(
    (rawUrl, notes = '') => {
      const analysis = analyzeUrl(rawUrl);
      if (!analysis.valid) {
        return { ok: false, error: analysis.error };
      }

      const duplicate = threats.some(
        (item) => item.url.toLowerCase() === analysis.normalizedUrl.toLowerCase()
      );
      if (duplicate) {
        return { ok: false, error: 'Bu URL zaten tehdit listesinde kayıtlı.' };
      }

      const newThreat = {
        id: createId(),
        url: analysis.normalizedUrl,
        riskScore: analysis.score,
        status: analysis.status,
        reasons: analysis.reasons,
        recommendations: analysis.recommendations,
        metadata: analysis.metadata,
        notes: notes.trim() || 'Otomatik sezgisel tarama tamamlandı.',
        date: new Date().toISOString().split('T')[0]
      };

      setThreats((prev) => [newThreat, ...prev]);
      return { ok: true, threat: newThreat };
    },
    [threats]
  );

  const updateThreat = useCallback(
    (id, rawUrl, notes = '') => {
      const analysis = analyzeUrl(rawUrl);
      if (!analysis.valid) {
        return { ok: false, error: analysis.error };
      }

      const duplicate = threats.some(
        (item) =>
          item.id !== id && item.url.toLowerCase() === analysis.normalizedUrl.toLowerCase()
      );
      if (duplicate) {
        return { ok: false, error: 'Bu URL başka bir kayıtta zaten mevcut.' };
      }

      setThreats((prev) =>
        prev.map((item) =>
          item.id === id
            ? {
                ...item,
                url: analysis.normalizedUrl,
                riskScore: analysis.score,
                status: analysis.status,
                reasons: analysis.reasons,
                recommendations: analysis.recommendations,
                metadata: analysis.metadata,
                notes: notes.trim() || item.notes
              }
            : item
        )
      );

      return { ok: true };
    },
    [threats]
  );

  const deleteThreat = useCallback(
    (id) => {
      const targetIndex = threats.findIndex((item) => item.id === id);
      if (targetIndex === -1) return null;
      const removed = threats[targetIndex];
      setThreats((prev) => prev.filter((item) => item.id !== id));
      return { item: removed, index: targetIndex };
    },
    [threats]
  );

  const bulkDeleteThreats = useCallback(
    (ids) => {
      const idSet = new Set(ids);
      const removedEntries = [];
      threats.forEach((item, index) => {
        if (idSet.has(item.id)) {
          removedEntries.push({ item, index });
        }
      });
      if (removedEntries.length === 0) return [];
      setThreats((prev) => prev.filter((item) => !idSet.has(item.id)));
      return removedEntries;
    },
    [threats]
  );

  const restoreThreat = useCallback((item, index = 0) => {
    setThreats((prev) => {
      if (prev.some((existing) => existing.id === item.id)) return prev;
      const copy = [...prev];
      copy.splice(Math.min(index, copy.length), 0, item);
      return copy;
    });
  }, []);

  const restoreMultipleThreats = useCallback((entries) => {
    setThreats((prev) => {
      const existingIds = new Set(prev.map((t) => t.id));
      const copy = [...prev];
      const sorted = [...entries].sort((a, b) => a.index - b.index);
      for (const { item, index } of sorted) {
        if (!existingIds.has(item.id)) {
          copy.splice(Math.min(index, copy.length), 0, item);
          existingIds.add(item.id);
        }
      }
      return copy;
    });
  }, []);

  const rescanThreat = useCallback((id) => {
    const today = new Date().toISOString().split('T')[0];
    setThreats((prev) =>
      prev.map((item) => {
        if (item.id !== id) return item;
        const analysis = analyzeUrl(item.url);
        if (!analysis.valid) return item;
        return {
          ...item,
          url: analysis.normalizedUrl,
          riskScore: analysis.score,
          status: analysis.status,
          reasons: analysis.reasons,
          recommendations: analysis.recommendations,
          metadata: analysis.metadata,
          date: today
        };
      })
    );
  }, []);

  const bulkRescanThreats = useCallback((ids) => {
    const idSet = new Set(ids);
    const today = new Date().toISOString().split('T')[0];
    setThreats((prev) =>
      prev.map((item) => {
        if (!idSet.has(item.id)) return item;
        const analysis = analyzeUrl(item.url);
        if (!analysis.valid) return item;
        return {
          ...item,
          url: analysis.normalizedUrl,
          riskScore: analysis.score,
          status: analysis.status,
          reasons: analysis.reasons,
          recommendations: analysis.recommendations,
          metadata: analysis.metadata,
          date: today
        };
      })
    );
  }, []);

  const rescanAll = useCallback(() => {
    const today = new Date().toISOString().split('T')[0];
    setThreats((prev) =>
      prev.map((item) => {
        const analysis = analyzeUrl(item.url);
        if (!analysis.valid) return item;
        return {
          ...item,
          url: analysis.normalizedUrl,
          riskScore: analysis.score,
          status: analysis.status,
          reasons: analysis.reasons,
          recommendations: analysis.recommendations,
          metadata: analysis.metadata,
          date: today
        };
      })
    );
  }, []);

  const bulkAddThreats = useCallback(
    (rawText) => {
      const lines = rawText
        .split(/\r?\n/)
        .map((line) => line.trim())
        .filter(Boolean);

      if (lines.length === 0) {
        return { added: 0, skipped: 0, invalid: 0 };
      }

      const existingUrls = new Set(threats.map((t) => t.url.toLowerCase()));
      const newItems = [];
      let skipped = 0;
      let invalid = 0;
      const today = new Date().toISOString().split('T')[0];

      for (const line of lines) {
        const analysis = analyzeUrl(line);
        if (!analysis.valid) {
          invalid += 1;
          continue;
        }
        const key = analysis.normalizedUrl.toLowerCase();
        if (existingUrls.has(key)) {
          skipped += 1;
          continue;
        }
        existingUrls.add(key);
        newItems.push({
          id: createId(),
          url: analysis.normalizedUrl,
          riskScore: analysis.score,
          status: analysis.status,
          reasons: analysis.reasons,
          recommendations: analysis.recommendations,
          metadata: analysis.metadata,
          notes: 'Toplu tarama ile eklendi.',
          date: today
        });
      }

      if (newItems.length > 0) {
        setThreats((prev) => [...newItems, ...prev]);
      }

      return { added: newItems.length, skipped, invalid };
    },
    [threats]
  );

  const importThreats = useCallback(
    (records) => {
      if (!Array.isArray(records)) {
        return { ok: false, error: 'JSON dosyası bir kayıt dizisi (array) içermelidir.' };
      }

      const existingUrls = new Set(threats.map((t) => t.url.toLowerCase()));
      const newItems = [];
      let skipped = 0;
      let invalid = 0;
      const today = new Date().toISOString().split('T')[0];

      for (const rec of records) {
        const rawUrl = typeof rec === 'string' ? rec : rec?.url;
        const analysis = analyzeUrl(rawUrl);
        if (!analysis.valid) {
          invalid += 1;
          continue;
        }
        const key = analysis.normalizedUrl.toLowerCase();
        if (existingUrls.has(key)) {
          skipped += 1;
          continue;
        }
        existingUrls.add(key);
        newItems.push({
          id: createId(),
          url: analysis.normalizedUrl,
          riskScore: analysis.score,
          status: analysis.status,
          reasons: analysis.reasons,
          recommendations: analysis.recommendations,
          metadata: analysis.metadata,
          notes: (typeof rec === 'object' && rec?.notes) || 'JSON içe aktarma ile eklendi.',
          date: (typeof rec === 'object' && rec?.date) || today
        });
      }

      if (newItems.length > 0) {
        setThreats((prev) => [...newItems, ...prev]);
      }

      return { ok: true, added: newItems.length, skipped, invalid };
    },
    [threats]
  );

  return {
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
  };
}
