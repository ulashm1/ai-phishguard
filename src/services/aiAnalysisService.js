import { analyzeUrl } from '../utils/urlAnalyzer';

function buildLocalDeepReport(threat) {
  const fresh = analyzeUrl(threat.url);
  const reasons = fresh.valid ? fresh.reasons : threat.reasons || [];
  const meta = fresh.valid ? fresh.metadata : threat.metadata;
  const recommendations = fresh.valid ? fresh.recommendations : [];

  const highCount = reasons.filter((r) => r.severity === 'high').length;
  const medCount = reasons.filter((r) => r.severity === 'medium').length;

  let verdict = 'Düşük Risk — Bilinen Oltalama Sinyali Yok';
  if (threat.riskScore >= 70) {
    verdict = 'Yüksek Olasılıklı Oltalama (Phishing) Tehdidi';
  } else if (threat.riskScore >= 40) {
    verdict = 'Orta Seviye Şüpheli — Manuel Doğrulama Gerekli';
  }

  const summaryParts = [];
  if (meta?.trusted) {
    summaryParts.push(
      `${meta.hostname} bilinen güvenilir kök alan adları listesinde yer alıyor.`
    );
  } else if (reasons.length === 0) {
    summaryParts.push(
      'URL yapısı, protokolü ve alan adı bileşenleri incelendi; belirgin bir oltalama göstergesi bulunmadı.'
    );
  } else {
    summaryParts.push(
      `Toplam ${reasons.length} risk sinyali (${highCount} yüksek, ${medCount} orta öncelikli) tespit edildi.`
    );
    if (meta?.entropy >= 3.85) {
      summaryParts.push(
        `Alan adının Shannon entropisi (${meta.entropy} bit) otomatik üretilmiş/saldırı amaçlı bir domain olabileceğine işaret ediyor.`
      );
    }
    const topSignal = reasons[0]?.label;
    if (topSignal) {
      summaryParts.push(`En kritik bulgu: ${topSignal}.`);
    }
  }

  return {
    source: 'local',
    verdict,
    summary: summaryParts.join(' '),
    recommendations
  };
}

/**
 * Önce Netlify Function (/.netlify/functions/analyze-url) üzerinden Gemini AI analizini dener.
 * Yerel ortamda veya API anahtarı tanımlı değilse gelişmiş yerel SOC analizine düşer.
 */
export async function runDeepAnalysis(threat) {
  try {
    const response = await fetch('/.netlify/functions/analyze-url', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        url: threat.url,
        riskScore: threat.riskScore,
        status: threat.status,
        reasons: threat.reasons || []
      })
    });

    if (response.ok) {
      const contentType = response.headers.get('content-type') || '';
      if (contentType.includes('application/json')) {
        const data = await response.json();
        if (data?.source === 'gemini' && data?.summary) {
          return data;
        }
      }
    }
  } catch {
    // Ağ/yerel geliştirme ortamı durumunda yerel derin analize güvenli geçiş
  }

  return buildLocalDeepReport(threat);
}
