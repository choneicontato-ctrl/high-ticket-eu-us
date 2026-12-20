import fs from 'node:fs';
import path from 'node:path';

const apiKey = process.env.GEMINI_API_KEY;
if (!apiKey) process.exit(0);

const sites = JSON.parse(fs.readFileSync(path.join(process.cwd(), 'sites.json'), 'utf8'));
// Rotate 1 portal per day so Gemini API is never overloaded
const dayIdx = Math.floor(Date.now() / 86400000) % sites.length;
const site = sites[dayIdx];
const dataFile = path.join(process.cwd(), 'data', `${site.slug}.json`);
const articles = fs.existsSync(dataFile) ? JSON.parse(fs.readFileSync(dataFile, 'utf8')) : [];
const existingTitles = articles.map((a) => a.title);

const RETRYABLE = new Set([429, 500, 502, 503, 504]);
async function fetchGeminiWithRetry(url, options, maxRetries = 4) {
  for (let i = 0; i <= maxRetries; i++) {
    try {
      const r = await fetch(url, options);
      if (r.ok) return r;
      if (!RETRYABLE.has(r.status)) return null;
    } catch {}
    if (i < maxRetries) await new Promise((res) => setTimeout(res, 5000 * (2 ** i)));
  }
  return null;
}

const prompt = `Rédige un article pratique utile en français pour "${site.name}" (${site.tagline}).
Évite ces titres existants: ${existingTitles.slice(-20).join(' | ')}.
Règles: aucun prix inventé, aucune note étoilée inventée.
Réponds UNIQUEMENT en JSON valide: {"slug":"...","title":"...","description":"...","html":"<h2>...</h2><p>...</p>"}`;

const res = await fetchGeminiWithRetry(
  `https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent?key=${apiKey}`,
  {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ contents: [{ parts: [{ text: prompt }] }], generationConfig: { responseMimeType: 'application/json' } }),
  }
);
if (!res) process.exit(0);
try {
  const j = await res.json();
  const p = JSON.parse(j?.candidates?.[0]?.content?.parts?.[0]?.text || '{}');
  const slug = String(p.slug || '').toLowerCase().replace(/[^a-z0-9-]+/g, '-');
  if (!slug || !p.title || !p.html || articles.some((a) => a.slug === slug)) process.exit(0);
  articles.unshift({ slug, title: p.title, description: p.description || p.title, html: p.html, publishedAt: new Date().toISOString().split('T')[0] });
  fs.writeFileSync(dataFile, JSON.stringify(articles, null, 2));
  console.log(`Generated article for ${site.slug}: ${slug}`);
} catch {
  process.exit(0);
}
