function triggerDownload(content, filename, mimeType) {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

export function exportThreatsAsJson(threats) {
  const dateStamp = new Date().toISOString().split('T')[0];
  const payload = JSON.stringify(threats, null, 2);
  triggerDownload(payload, `ai-phishguard-${dateStamp}.json`, 'application/json;charset=utf-8;');
}

function escapeCsvCell(value) {
  const str = String(value ?? '');
  if (/[",\n\r]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

export function exportThreatsAsCsv(threats) {
  const dateStamp = new Date().toISOString().split('T')[0];
  const headers = ['ID', 'URL', 'Risk Skoru', 'Durum', 'Tetiklenen Kurallar', 'Notlar', 'Tarih'];
  const rows = threats.map((item) => [
    item.id,
    item.url,
    item.riskScore,
    item.status,
    (item.reasons || []).map((r) => r.label).join(' | '),
    item.notes,
    item.date
  ]);

  const csvLines = [headers, ...rows].map((row) => row.map(escapeCsvCell).join(','));
  // Excel'in Türkçe karakterleri doğru açması için UTF-8 BOM eklenir
  const csvContent = `\uFEFF${csvLines.join('\r\n')}`;
  triggerDownload(csvContent, `ai-phishguard-${dateStamp}.csv`, 'text/csv;charset=utf-8;');
}
