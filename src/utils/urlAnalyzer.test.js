import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  normalizeUrl,
  defangUrl,
  analyzeUrl,
  levenshteinDistance,
  calculateEntropy
} from './urlAnalyzer.js';

describe('normalizeUrl', () => {
  it('protokolsüz geçerli alan adlarına https:// ekler', () => {
    const res = normalizeUrl('github.com');
    assert.equal(res.valid, true);
    assert.equal(res.normalizedUrl, 'https://github.com');
  });

  it('boşluk veya geçersiz protokol içeren girdileri reddeder', () => {
    assert.equal(normalizeUrl('https://evil .com').valid, false);
    assert.equal(normalizeUrl('javascript:alert(1)').valid, false);
    assert.equal(normalizeUrl('localhost').valid, false);
  });
});

describe('defangUrl', () => {
  it('HTTP/HTTPS şemasını ve noktaları güvenli hale getirir', () => {
    assert.equal(
      defangUrl('https://phish-bank.xyz/login'),
      'hxxps://phish-bank[.]xyz/login'
    );
    assert.equal(
      defangUrl('http://192.168.1.1/admin'),
      'hxxp://192[.]168[.]1[.]1/admin'
    );
  });
});

describe('yardımcı algoritmalar', () => {
  it('Levenshtein mesafesini doğru hesaplar', () => {
    assert.equal(levenshteinDistance('paypal', 'paypa1'), 1);
    assert.equal(levenshteinDistance('google', 'google'), 0);
  });

  it('Shannon entropisini yüksek rastgelelikte yüksek döndürür', () => {
    assert.ok(calculateEntropy('a8f9k2m1x7q3z4b6') > calculateEntropy('aaaaaaaaaaaa'));
  });
});

describe('analyzeUrl', () => {
  it('bilinen güvenilir alan adlarında yanlış pozitif üretmez', () => {
    const res = analyzeUrl('https://github.com/login?return_to=%2Fsettings');
    assert.equal(res.valid, true);
    assert.equal(res.status, 'Güvenli');
    assert.equal(res.metadata.trusted, true);
    assert.ok(res.score < 20);
  });

  it('doğrudan IP ve HTTP kullanımını yüksek risk olarak işaretler', () => {
    const res = analyzeUrl('http://192.168.1.1/update-firmware-now');
    assert.equal(res.valid, true);
    assert.ok(res.score >= 70);
    assert.equal(res.status, 'Phishing');
    assert.ok(res.reasons.some((r) => r.id === 'direct-ip'));
    assert.ok(res.reasons.some((r) => r.id === 'insecure-http'));
  });

  it('marka taklidi (typosquatting) ve şüpheli TLD kombinasyonunu yakalar', () => {
    const res = analyzeUrl('https://paypa1-verify.xyz/account/login');
    assert.equal(res.valid, true);
    assert.equal(res.status, 'Phishing');
    assert.ok(res.reasons.some((r) => r.id === 'typosquatting'));
    assert.ok(res.reasons.some((r) => r.id === 'suspicious-tld'));
  });

  it('Punycode ve çalıştırılabilir dosya indirme sinyallerini yakalar', () => {
    const res = analyzeUrl('https://xn--pple-43d.com/update.exe');
    assert.equal(res.valid, true);
    assert.ok(res.reasons.some((r) => r.id === 'punycode'));
    assert.ok(res.reasons.some((r) => r.id === 'dangerous-extension'));
    assert.ok(res.recommendations.length > 0);
  });
});
