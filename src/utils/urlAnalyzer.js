const SUSPICIOUS_TLDS = new Set([
  'xyz', 'top', 'tk', 'ml', 'ga', 'cf', 'gq', 'ru', 'cn',
  'click', 'zip', 'mov', 'work', 'support', 'buzz', 'info', 'loan', 'kim', 'country', 'icu', 'shop'
]);

const URL_SHORTENERS = new Set([
  'bit.ly', 'tinyurl.com', 't.co', 'goo.gl', 'ow.ly',
  'is.gd', 'rb.gy', 'cutt.ly', 'shorturl.at', 'rebrand.ly'
]);

const TRUSTED_ROOT_DOMAINS = new Set([
  'github.com', 'google.com', 'microsoft.com', 'apple.com', 'amazon.com',
  'paypal.com', 'netflix.com', 'linkedin.com', 'wikipedia.org', 'mozilla.org',
  'cloudflare.com', 'netlify.app', 'vercel.app', 'turkiye.gov.tr',
  'garantibbva.com.tr', 'ziraatbank.com.tr', 'isbank.com.tr', 'akbank.com',
  'yapikredi.com.tr', 'ptt.gov.tr', 'trendyol.com', 'hepsiburada.com', 'sahibinden.com'
]);

const PROTECTED_BRANDS = [
  { brand: 'google', official: ['google.com', 'google.com.tr'] },
  { brand: 'apple', official: ['apple.com', 'icloud.com'] },
  { brand: 'microsoft', official: ['microsoft.com', 'live.com', 'office.com'] },
  { brand: 'paypal', official: ['paypal.com'] },
  { brand: 'amazon', official: ['amazon.com', 'amazon.com.tr'] },
  { brand: 'netflix', official: ['netflix.com'] },
  { brand: 'github', official: ['github.com'] },
  { brand: 'garantibbva', official: ['garantibbva.com.tr'] },
  { brand: 'ziraatbank', official: ['ziraatbank.com.tr'] },
  { brand: 'isbank', official: ['isbank.com.tr'] },
  { brand: 'akbank', official: ['akbank.com'] },
  { brand: 'yapikredi', official: ['yapikredi.com.tr'] },
  { brand: 'trendyol', official: ['trendyol.com'] },
  { brand: 'hepsiburada', official: ['hepsiburada.com'] },
  { brand: 'sahibinden', official: ['sahibinden.com'] },
  { brand: 'edevlet', official: ['turkiye.gov.tr'] }
];

const PHISHING_KEYWORDS = [
  'login', 'signin', 'verify', 'secure', 'account', 'update', 'confirm',
  'auth', 'bank', 'wallet', 'password', 'credential', 'billing', 'suspend',
  'paypal', 'apple', 'microsoft', 'amazon', 'google', 'netflix',
  'garanti', 'ziraat', 'isbank', 'akbank', 'edevlet', 'turkiye', 'ptt', 'kargo'
];

const DANGEROUS_EXTENSIONS = [
  '.exe', '.apk', '.scr', '.bat', '.cmd', '.ps1', '.vbs', '.msi', '.iso', '.jar', '.zip'
];

const SENSITIVE_QUERY_KEYS = [
  'password', 'passwd', 'pwd', 'token', 'otp', 'pin', 'cvv', 'card', 'redirect', 'next', 'return_url'
];

const IPV4_REGEX = /^(\d{1,3}\.){3}\d{1,3}$/;

/**
 * İki metin arasındaki Levenshtein düzenleme mesafesini hesaplar (typosquatting tespiti için).
 */
export function levenshteinDistance(a, b) {
  if (a === b) return 0;
  if (!a.length) return b.length;
  if (!b.length) return a.length;

  const prev = Array.from({ length: b.length + 1 }, (_, i) => i);
  const curr = new Array(b.length + 1);

  for (let i = 1; i <= a.length; i += 1) {
    curr[0] = i;
    for (let j = 1; j <= b.length; j += 1) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      curr[j] = Math.min(prev[j] + 1, curr[j - 1] + 1, prev[j - 1] + cost);
    }
    for (let j = 0; j <= b.length; j += 1) {
      prev[j] = curr[j];
    }
  }

  return prev[b.length];
}

/**
 * Metnin Shannon entropisini hesaplar (rastgele/DGA alt alan adlarını yakalamak için).
 */
export function calculateEntropy(str) {
  if (!str || str.length === 0) return 0;
  const freq = {};
  for (const ch of str) {
    freq[ch] = (freq[ch] || 0) + 1;
  }
  let entropy = 0;
  const len = str.length;
  for (const count of Object.values(freq)) {
    const p = count / len;
    entropy -= p * Math.log2(p);
  }
  return Number(entropy.toFixed(2));
}

function normalizeHomoglyphs(str) {
  return str
    .replace(/0/g, 'o')
    .replace(/1/g, 'l')
    .replace(/3/g, 'e')
    .replace(/4/g, 'a')
    .replace(/5/g, 's')
    .replace(/7/g, 't')
    .replace(/rn/g, 'm');
}

function isTrustedDomain(hostname) {
  for (const trusted of TRUSTED_ROOT_DOMAINS) {
    if (hostname === trusted || hostname.endsWith(`.${trusted}`)) {
      return true;
    }
  }
  return false;
}

function detectTyposquatting(hostname) {
  if (isTrustedDomain(hostname)) return null;

  const labels = hostname.split('.').filter(Boolean);
  // TLD hariç tüm domain parçalarını ve tireyle ayrılmış token'ları incele
  const domainCore = labels.slice(0, -1).join('-');
  const tokens = domainCore.split('-').filter((t) => t.length >= 4);

  for (const { brand, official } of PROTECTED_BRANDS) {
    if (official.some((dom) => hostname === dom || hostname.endsWith(`.${dom}`))) {
      continue;
    }

    for (const token of tokens) {
      const normalized = normalizeHomoglyphs(token);
      if (normalized === brand && token !== brand) {
        return { brand, token, type: 'homoglyph' };
      }
      if (token !== brand && Math.abs(token.length - brand.length) <= 1) {
        const dist = levenshteinDistance(token, brand);
        if (dist === 1 && brand.length >= 5) {
          return { brand, token, type: 'typosquat' };
        }
      }
    }
  }

  return null;
}

function buildRecommendations(status, reasons) {
  const recs = [];
  const ids = new Set(reasons.map((r) => r.id));

  if (status === 'Phishing') {
    recs.push('Bu bağlantıya kesinlikle tıklamayın ve herhangi bir kimlik bilgisi paylaşmayın.');
    recs.push('Alan adını kurum güvenlik duvarı / DNS filtresi üzerinden engelleyin.');
  } else if (status === 'Şüpheli') {
    recs.push('Bağlantıyı açmadan önce gönderen kaynağı resmi kanallardan doğrulayın.');
  } else {
    recs.push('Bilinen bir sezgisel tehdit sinyali görülmedi; yine de hassas bilgi girerken sertifikayı kontrol edin.');
  }

  if (ids.has('insecure-http')) {
    recs.push('HTTPS şifrelemesi yok; bu adreste parola veya kart bilgisi girmeyin.');
  }
  if (ids.has('typosquatting') || ids.has('punycode')) {
    recs.push('Marka taklidi (typosquatting/homograph) şüphesi var; resmi alan adını tarayıcıya elle yazın.');
  }
  if (ids.has('dangerous-extension')) {
    recs.push('Doğrudan çalıştırılabilir/arşiv dosyası indiriyor; dosyayı çalıştırmadan sandbox ortamında tarayın.');
  }
  if (ids.has('url-shortener')) {
    recs.push('Kısaltılmış bağlantının gerçek hedefini açmadan önce bir URL çözümleyici ile kontrol edin.');
  }

  return recs;
}

/**
 * Kullanıcı girdisini doğrular ve standart URL formatına getirir.
 */
export function normalizeUrl(rawInput) {
  const trimmed = (rawInput || '').trim();
  if (!trimmed) {
    return { valid: false, error: 'Lütfen bir URL girin.' };
  }

  if (/\s/.test(trimmed)) {
    return { valid: false, error: 'URL boşluk karakteri içeremez.' };
  }

  const candidate = /^[a-zA-Z][a-zA-Z0-9+.-]*:\/\//.test(trimmed)
    ? trimmed
    : `https://${trimmed}`;

  try {
    const parsed = new URL(candidate);
    if (!['http:', 'https:'].includes(parsed.protocol)) {
      return {
        valid: false,
        error: `Desteklenmeyen protokol: ${parsed.protocol} (yalnızca http/https desteklenir).`
      };
    }

    const hostname = parsed.hostname.toLowerCase();
    const isIpv4 = IPV4_REGEX.test(hostname);
    const isIpv6 = hostname.startsWith('[') && hostname.endsWith(']');
    if (!isIpv4 && !isIpv6 && !hostname.includes('.')) {
      return { valid: false, error: 'Geçerli bir alan adı (domain) veya IP adresi girin.' };
    }

    return {
      valid: true,
      normalizedUrl:
        parsed.href.replace(/\/$/, '') === `${parsed.protocol}//${parsed.host}` && !trimmed.endsWith('/')
          ? `${parsed.protocol}//${parsed.host}`
          : parsed.href,
      parsed
    };
  } catch {
    return { valid: false, error: 'Geçersiz URL formatı. Örnek: https://ornek.com/giris' };
  }
}

/**
 * Analistlerin zararlı linklere yanlışlıkla tıklamasını önlemek için URL'yi defang eder.
 */
export function defangUrl(url) {
  if (!url) return '';
  try {
    const parsed = new URL(url);
    const safeProto = parsed.protocol.replace(/^http/i, 'hxxp');
    const safeHost = parsed.host.replace(/\./g, '[.]');
    return `${safeProto}//${safeHost}${parsed.pathname}${parsed.search}${parsed.hash}`;
  } catch {
    return url.replace(/^http/i, 'hxxp').replace(/\./g, '[.]');
  }
}

/**
 * URL'yi çok katmanlı sezgisel (heuristic) kurallarla analiz eder.
 */
export function analyzeUrl(rawInput) {
  const normalized = normalizeUrl(rawInput);
  if (!normalized.valid) {
    return {
      valid: false,
      error: normalized.error,
      score: 0,
      status: 'Güvenli',
      reasons: [],
      recommendations: [],
      metadata: null
    };
  }

  const { parsed, normalizedUrl } = normalized;
  const hostname = parsed.hostname.toLowerCase();
  const pathnameLower = parsed.pathname.toLowerCase();
  const fullPath = `${pathnameLower}${parsed.search.toLowerCase()}`;
  const trusted = isTrustedDomain(hostname);
  const reasons = [];

  const addReason = (id, label, points, severity) => {
    reasons.push({ id, label, points, severity });
  };

  // 1. Protokol kontrolü
  if (parsed.protocol === 'http:') {
    addReason('insecure-http', 'Şifrelenmemiş HTTP protokolü kullanılıyor (HTTPS yok)', 22, 'high');
  }

  // 2. Doğrudan IP adresi kullanımı
  const isIpHost = IPV4_REGEX.test(hostname) || (hostname.startsWith('[') && hostname.endsWith(']'));
  if (isIpHost) {
    addReason('direct-ip', 'Alan adı yerine doğrudan IP adresi kullanılıyor', 35, 'high');
  }

  // 3. Punycode / Homograph saldırısı kontrolü
  if (hostname.includes('xn--')) {
    addReason('punycode', 'Punycode (xn--) tespit edildi — olası homograph/benzer karakter taklidi', 30, 'high');
  }

  // 4. URL içinde kimlik bilgisi (@) kullanımı
  if (parsed.username || parsed.password || normalizedUrl.includes('@')) {
    addReason('at-symbol', 'URL içinde "@" kimlik yönlendirme yapısı bulunuyor', 28, 'high');
  }

  // 5. URL kısaltıcı servis kontrolü
  if (URL_SHORTENERS.has(hostname)) {
    addReason('url-shortener', `URL kısaltma servisi (${hostname}) hedefi gizliyor olabilir`, 22, 'medium');
  }

  // 6. Marka taklidi / Typosquatting (Levenshtein & Homoglyph)
  const typo = !isIpHost ? detectTyposquatting(hostname) : null;
  if (typo) {
    addReason(
      'typosquatting',
      `Marka taklidi şüphesi: "${typo.token}" ifadesi "${typo.brand}" markasını taklit ediyor`,
      34,
      'high'
    );
  }

  // 7. Şüpheli TLD kontrolü
  const hostParts = hostname.split('.').filter(Boolean);
  const tld = !isIpHost && hostParts.length > 1 ? hostParts[hostParts.length - 1] : '';
  if (tld && SUSPICIOUS_TLDS.has(tld) && !trusted) {
    addReason('suspicious-tld', `Oltalama kampanyalarında sık kullanılan uzantı (.${tld})`, 18, 'medium');
  }

  // 8. Aşırı alt alan adı (subdomain) derinliği
  if (!isIpHost && !trusted && hostParts.length >= 4) {
    addReason('deep-subdomain', `Çok katmanlı alt alan adı yapısı (${hostParts.length - 2} subdomain)`, 16, 'medium');
  }

  // 9. Alan adında aşırı tire (-) kullanımı
  const hyphenCount = (hostname.match(/-/g) || []).length;
  if (!trusted && hyphenCount >= 3) {
    addReason('excessive-hyphens', `Alan adında olağandışı sayıda tire (-) bulunuyor (${hyphenCount} adet)`, 18, 'medium');
  } else if (!trusted && hyphenCount === 2) {
    addReason('multiple-hyphens', 'Alan adında birden fazla tire (-) bulunuyor', 8, 'low');
  }

  // 10. Standart dışı port kullanımı
  if (parsed.port && !['80', '443'].includes(parsed.port)) {
    addReason('non-standard-port', `Standart dışı port kullanılıyor (:${parsed.port})`, 15, 'medium');
  }

  // 11. Tehlikeli dosya uzantısı kontrolü
  const matchedExt = DANGEROUS_EXTENSIONS.find((ext) => pathnameLower.endsWith(ext));
  if (matchedExt) {
    addReason(
      'dangerous-extension',
      `URL doğrudan çalıştırılabilir/arşiv dosyasına (${matchedExt}) işaret ediyor`,
      26,
      'high'
    );
  }

  // 12. Hassas sorgu parametreleri veya açık yönlendirme (open redirect)
  const queryKeys = Array.from(parsed.searchParams.keys()).map((k) => k.toLowerCase());
  const matchedQueryKeys = queryKeys.filter((k) => SENSITIVE_QUERY_KEYS.includes(k));
  const hasExternalRedirect = Array.from(parsed.searchParams.values()).some((v) =>
    /^https?:\/\//i.test(v)
  );

  if (hasExternalRedirect && !trusted) {
    addReason('open-redirect', 'Sorgu parametresi içinde başka bir URL yönlendirmesi bulunuyor', 18, 'medium');
  } else if (matchedQueryKeys.length > 0 && !trusted) {
    addReason(
      'sensitive-query',
      `Sorgu parametrelerinde hassas alanlar tespit edildi (${matchedQueryKeys.slice(0, 3).join(', ')})`,
      12,
      'low'
    );
  }

  // 13. Oltalama / marka taklidi anahtar kelimeleri (bilinen güvenilir domainlerde yanlış pozitifi önle)
  if (!trusted) {
    const hostMatches = PHISHING_KEYWORDS.filter((kw) => hostname.includes(kw));
    const pathMatches = PHISHING_KEYWORDS.filter((kw) => !hostMatches.includes(kw) && fullPath.includes(kw));

    if (hostMatches.length >= 2) {
      addReason(
        'host-keywords-multi',
        `Alan adında birden fazla hassas/marka anahtar kelimesi (${hostMatches.slice(0, 4).join(', ')})`,
        28,
        'high'
      );
    } else if (hostMatches.length === 1) {
      addReason(
        'host-keyword',
        `Alan adında hassas anahtar kelime tespit edildi (${hostMatches[0]})`,
        12,
        'low'
      );
    }

    if (pathMatches.length > 0) {
      addReason(
        'path-keywords',
        `URL yolunda kimlik doğrulama/hesap kelimesi (${pathMatches.slice(0, 3).join(', ')})`,
        10,
        'low'
      );
    }
  }

  // 14. Yüksek Shannon entropisi (DGA / rastgele oluşturulmuş alan adı tespiti)
  const hostCore = isIpHost ? '' : hostParts.slice(0, -1).join('');
  const entropy = calculateEntropy(hostCore);
  if (!isIpHost && !trusted && hostCore.length >= 12 && entropy >= 3.85) {
    addReason(
      'high-entropy',
      `Alan adında yüksek rastgelelik/entropi tespit edildi (${entropy} bit — olası DGA/otomatik domain)`,
      18,
      'medium'
    );
  }

  // 15. Olağandışı URL uzunluğu
  if (!trusted && normalizedUrl.length > 100) {
    addReason('very-long-url', `URL çok uzun (${normalizedUrl.length} karakter) — gizleme girişimi olabilir`, 15, 'medium');
  } else if (!trusted && normalizedUrl.length > 70) {
    addReason('long-url', `URL ortalamanın üzerinde uzun (${normalizedUrl.length} karakter)`, 8, 'low');
  }

  const rawScore = reasons.reduce((sum, item) => sum + item.points, 5);
  const score = Math.min(Math.max(rawScore, 5), 99);

  let status = 'Güvenli';
  if (score >= 70) status = 'Phishing';
  else if (score >= 40) status = 'Şüpheli';

  const recommendations = buildRecommendations(status, reasons);

  return {
    valid: true,
    normalizedUrl,
    score,
    status,
    reasons,
    recommendations,
    metadata: {
      protocol: parsed.protocol.replace(':', '').toUpperCase(),
      hostname,
      tld: tld || (isIpHost ? 'IP' : '-'),
      path: `${parsed.pathname}${parsed.search}` || '/',
      length: normalizedUrl.length,
      entropy,
      trusted
    }
  };
}
