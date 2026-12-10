/**
 * Netlify Serverless Function: /.netlify/functions/analyze-url
 * GEMINI_API_KEY ortam değişkeni tanımlıysa Gemini API ile URL için
 * Türkçe siber güvenlik uzman özeti ve risk değerlendirmesi üretir.
 */
export async function handler(event) {
  if (event.httpMethod !== 'POST') {
    return {
      statusCode: 405,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ error: 'Yalnızca POST istekleri desteklenir.' })
    };
  }

  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return {
      statusCode: 503,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        fallback: true,
        error: 'Sunucuda GEMINI_API_KEY tanımlı değil; yerel derin analiz kullanılacak.'
      })
    };
  }

  let payload;
  try {
    payload = JSON.parse(event.body || '{}');
  } catch {
    return {
      statusCode: 400,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ error: 'Geçersiz JSON gövdesi.' })
    };
  }

  const { url, riskScore, status, reasons = [] } = payload;
  if (!url || typeof url !== 'string') {
    return {
      statusCode: 400,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ error: 'Analiz için geçerli bir URL gereklidir.' })
    };
  }

  const prompt = [
    'Sen deneyimli bir siber güvenlik (SOC) analistisin. Aşağıdaki URL ve sezgisel tarama bulgularını değerlendir.',
    `URL: ${url}`,
    `Sezgisel Risk Skoru: ${riskScore}/100 (${status})`,
    `Tetiklenen Sinyaller: ${reasons.length ? reasons.map((r) => r.label).join('; ') : 'Yok'}`,
    'Yanıtını SADECE geçerli JSON olarak ver ve şu şemaya uy:',
    '{"verdict": "kısa Türkçe karar", "summary": "2-3 cümlelik Türkçe teknik açıklama", "recommendations": ["aksiyon 1", "aksiyon 2"]}'
  ].join('\n');

  try {
    const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${encodeURIComponent(apiKey)}`;
    const response = await fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: [{ parts: [{ text: prompt }] }],
        generationConfig: {
          temperature: 0.2,
          responseMimeType: 'application/json'
        }
      })
    });

    if (!response.ok) {
      return {
        statusCode: 502,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          fallback: true,
          error: `Gemini API hatası (HTTP ${response.status})`
        })
      };
    }

    const data = await response.json();
    const rawText = data?.candidates?.[0]?.content?.parts?.[0]?.text || '';
    const parsed = JSON.parse(rawText);

    return {
      statusCode: 200,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        source: 'gemini',
        verdict: parsed.verdict || status,
        summary: parsed.summary || 'AI analizi tamamlandı.',
        recommendations: Array.isArray(parsed.recommendations) ? parsed.recommendations : []
      })
    };
  } catch {
    return {
      statusCode: 500,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        fallback: true,
        error: 'AI servisine ulaşılamadı; yerel derin analiz kullanılacak.'
      })
    };
  }
}
