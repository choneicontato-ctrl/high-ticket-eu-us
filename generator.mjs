import fs from 'node:fs';
import path from 'node:path';

const sites = JSON.parse(fs.readFileSync(path.join(process.cwd(), 'sites.json'), 'utf8'));
const INDEXNOW_KEY = '4f8a2c9e1b7d3a6f5e0c8d2a9b4e7f1c';
const ADSENSE_ID = 'ca-pub-9496112845527598';
const GSC_META = 'ykKJG_ia--MXlgVjE9WdEIVYh3yw3YnrN5ENlqCPX0E';
const BING_META = '088DE7E39F115B8D192E6809D85F0D91';
const PINTEREST_META = 'a6828acd65335c6022b7104037225c99';
const today = new Date().toISOString().split('T')[0];

const esc = (s = '') =>
  String(s)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');

for (const site of sites) {
  const siteUrl = `https://${site.slug}.pages.dev`;
  const outDir = path.join(process.cwd(), 'dist', site.slug);
  fs.mkdirSync(outDir, { recursive: true });

  const dataFile = path.join(process.cwd(), 'data', `${site.slug}.json`);
  const articles = fs.existsSync(dataFile) ? JSON.parse(fs.readFileSync(dataFile, 'utf8')) : [];

  const css = `:root{--p:${site.color};--bg:#f8fafc;--sf:#fff;--tx:#0f172a;--mu:#475569;--bd:#e2e8f0;--ease:cubic-bezier(0.165,0.84,0.44,1)}
@view-transition{navigation:auto}html{scroll-behavior:smooth}*{box-sizing:border-box}
body{margin:0;font-family:'Inter',system-ui,sans-serif;background:var(--bg);color:var(--tx);line-height:1.65;-webkit-font-smoothing:antialiased}
#ux-read-bar{position:fixed;top:0;left:0;width:100%;height:3px;background:linear-gradient(90deg,var(--p),#f59e0b);transform-origin:0 50%;transform:scaleX(0);will-change:transform;z-index:9999;pointer-events:none}
.container{max-width:1100px;margin:0 auto;padding:0 20px}
.hdr{background:#0f172a;color:#fff;border-bottom:3px solid var(--p);position:sticky;top:0;z-index:50}
.hdr-in{display:flex;justify-content:space-between;align-items:center;padding:14px 20px;gap:12px;flex-wrap:wrap}
.brand{font-weight:800;font-size:1.25rem;color:#fff;text-decoration:none}
.nav{display:flex;gap:16px;flex-wrap:wrap}.nav a{color:#e2e8f0;text-decoration:none;font-weight:600;font-size:.9rem}.nav a:hover{color:#fbbf24}
.hero{background:linear-gradient(135deg,#0f172a,var(--p));color:#fff;border-radius:14px;padding:28px;margin:22px 0}
.grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(265px,1fr));gap:18px;margin:18px 0}
.card{background:var(--sf);border:1px solid var(--bd);border-radius:12px;padding:18px;margin:16px 0;transition:transform .2s var(--ease)}
.prod-card{background:var(--sf);border:1px solid var(--bd);border-radius:12px;overflow:hidden;display:flex;flex-direction:column;justify-content:space-between;transition:transform .2s var(--ease)}
.prod-card:hover{transform:translateY(-2px);box-shadow:0 8px 20px rgba(15,23,42,.08)}
.prod-img{width:100%;height:190px;object-fit:contain;background:#f8fafc;padding:12px}
.prod-body{padding:16px;display:flex;flex-direction:column;gap:8px;flex:1}
.btn{display:inline-block;background:var(--p);color:#fff;padding:10px 15px;border-radius:8px;text-decoration:none;font-weight:700;font-size:.88rem;text-align:center;transition:transform .18s var(--ease)}
.btn:active{transform:scale(0.98)}
.btn-acc{background:#f59e0b;color:#0f172a}
table{width:100%;border-collapse:collapse;font-size:.92rem}th,td{padding:10px 12px;border-bottom:1px solid var(--bd);text-align:left}th{background:#f1f5f9}
.ftr{background:#0f172a;color:#cbd5e1;margin-top:40px;padding:24px 0;font-size:.88rem}`;

  fs.writeFileSync(path.join(outDir, 'styles.css'), css);

  const layout = (title, desc, canon, body, extra = '') => `<!DOCTYPE html>
<html lang="${site.lang}">
<head>
  <meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1">
  <title>${esc(title)}</title><meta name="description" content="${esc(desc)}">
  <meta name="robots" content="index, follow, max-snippet:-1, max-image-preview:large">
  <meta name="google-site-verification" content="${GSC_META}"><meta name="msvalidate.01" content="${BING_META}"><meta name="p:domain_verify" content="${PINTEREST_META}">
  <link rel="canonical" href="${siteUrl}${canon}">
  <link rel="icon" type="image/svg+xml" href="/favicon.svg">
  <link rel="shortcut icon" href="/favicon.svg">
  <link rel="stylesheet" href="/styles.css">
  <script type="speculationrules">{"prefetch":[{"where":{"href_matches":"/*"},"eagerness":"moderate"}]}</script>
  ${extra}
  <script async src="https://www.googletagmanager.com/gtag/js?id=${site.ga4Id}"></script>
  <script>window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}gtag('js',new Date());gtag('config','${site.ga4Id}');</script>
</head>
<body>
  <div id="ux-read-bar" aria-hidden="true"></div>
  <header class="hdr"><div class="container hdr-in">
    <a class="brand" href="/">${esc(site.name)}</a>
    <nav class="nav"><a href="/">Accueil</a><a href="/#catalogue">Guides (${site.products.length})</a><a href="/#articles">Articles</a><a href="/about">À propos</a></nav>
  </div></header>
  <main class="container">${(() => {
    const sp = path.join(process.cwd(), 'calendario-sazonal.json');
    if (!fs.existsSync(sp)) return '';
    const list = JSON.parse(fs.readFileSync(sp, 'utf8').replace(/^\uFEFF/, ''));
    const md = new Date().toISOString().slice(5, 10);
    const ev = list.find((x) => x.start <= x.end ? (md >= x.start && md <= x.end) : (md >= x.start || md <= x.end));
    if (!ev || !Array.isArray(ev.products) || !ev.products.length) return '';
    return `<section style="margin:14px 0 10px;padding:14px 16px;border-radius:8px;background:var(--p);color:#fff;"><strong style="font-size:.76rem;letter-spacing:.04em;color:#fde047;">📅 ${esc(ev.badge)}</strong><div class="grid" style="margin-top:10px;">${ev.products.map((p) => `<article class="prod-card"><img class="prod-img" src="${esc(p.foto)}" alt="${esc(p.titulo)}" loading="lazy"><div class="prod-body"><small style="color:var(--p);font-weight:700;">${esc(p.categoria)}</small><h3 style="margin:0;font-size:.95rem;">${esc(p.titulo)}</h3><a class="btn btn-acc" style="margin-top:auto;" href="${esc(p.link)}" rel="nofollow sponsored noopener" target="_blank">${esc(ev.cta || 'View Offer')} &rarr;</a></div></article>`).join('')}</div></section>`;
  })()}${body}</main>
  <footer class="ftr"><div class="container">
    <strong>${esc(site.name)}</strong> — ${esc(site.tagline)}<br>
    <small>Transparence : liens affiliés Digistore24 sans coût supplémentaire. <a href="/about" style="color:#fbbf24;">À propos</a> · <a href="/privacy" style="color:#fbbf24;">Confidentialité</a> · <a href="/contact" style="color:#fbbf24;">Contact</a></small>
  </div></footer>
  <script>(function(){var rb=document.getElementById('ux-read-bar'),tk=false;window.addEventListener('scroll',function(){if(!tk){tk=true;requestAnimationFrame(function(){var sy=scrollY||0,mx=Math.max(1,document.documentElement.scrollHeight-innerHeight);if(rb)rb.style.transform='scaleX('+Math.min(1,sy/mx).toFixed(4)+')';tk=false;});}},{passive:true});})();</script>
</body></html>`;

  const homeHtml = `
    <section class="hero">
      <h1 style="margin:0 0 8px;">${esc(site.name)} — Comparatifs &amp; Guides (${new Date().getFullYear()})</h1>
      <p style="margin:0;color:#e2e8f0;max-width:65ch;">${esc(site.tagline)}</p>
    </section>
    <section class="card">
      <h2 style="margin-top:0;">Tableau Comparatif Rapide</h2>
      <div style="overflow-x:auto;"><table><thead><tr><th>Programme / Guide</th><th>Catégorie</th><th>Format</th><th>Public</th><th>Action</th></tr></thead><tbody>
        ${site.products.map((p) => `<tr><td><a href="/${p.slug}" style="font-weight:700;color:var(--p);text-decoration:none;">${esc(p.name)}</a></td><td>${esc(p.category)}</td><td>${esc(p.format)}</td><td>${esc(p.audience)}</td><td><a class="btn" style="padding:6px 12px;font-size:.82rem;" href="${esc(p.promolink)}" rel="nofollow sponsored noopener" target="_blank">Site officiel &rarr;</a></td></tr>`).join('')}
      </tbody></table></div>
    </section>
    <section id="catalogue">
      <h2>Tous les Guides (${site.products.length})</h2>
      <div class="grid">
        ${site.products.map((p) => `<article class="prod-card"><img class="prod-img" src="${esc(p.image)}" alt="${esc(p.name)}" loading="lazy"><div class="prod-body"><small style="color:var(--p);font-weight:700;">${esc(p.category)}</small><h3 style="margin:0;font-size:1.03rem;">${esc(p.name)}</h3><p style="margin:0;font-size:.88rem;color:var(--mu);">${esc(p.summary)}</p><div style="display:flex;gap:8px;margin-top:auto;padding-top:10px;"><a class="btn" style="flex:1;" href="/${p.slug}">Analyse</a><a class="btn btn-acc" style="flex:1;" href="${esc(p.promolink)}" rel="nofollow sponsored noopener" target="_blank">Officiel &rarr;</a></div></div></article>`).join('')}
      </div>
    </section>
    <section class="card" id="articles"><h2 style="margin-top:0;">Articles Pratiques</h2><ul>${articles.map((a) => `<li><a href="/${a.slug}">${esc(a.title)}</a> <small>(${esc(a.publishedAt)})</small></li>`).join('')}</ul></section>
    <section class="card">
      <h2 style="margin-top:0;">Méthodologie Éditoriale &amp; Critères de Sélection (${new Date().getFullYear()})</h2>
      <p>${esc(site.name)} analyse des programmes numériques, guides pratiques et solutions bien-être ou maison disponibles en Europe. Chaque fiche résume le format, le public visé et les points essentiels à vérifier avant commande sur le site officiel du vendeur.</p>
      <ul>
        <li><strong>Transparence totale :</strong> aucun prix fixe ni note inventée ; les conditions, devises (EUR/GBP) et disponibilités régionales sont consultées directement chez l'éditeur officiel.</li>
        <li><strong>Vérification avant achat :</strong> contrôlez la langue de livraison ou d'accès, les modalités d'assistance client et la politique de garantie affichées sur la page officielle.</li>
        <li><strong>Indépendance :</strong> liens affiliés signalés clairement sans coût supplémentaire pour le lecteur.</li>
      </ul>
    </section>
  `;

  fs.writeFileSync(path.join(outDir, 'index.html'), layout(`${site.name} — Guides & Comparatifs (${new Date().getFullYear()})`, site.tagline, '/', homeHtml));

  const urls = ['/', '/about', '/privacy', '/contact'];
  for (const p of site.products) {
    urls.push(`/${p.slug}`);
    const schema = `<script type="application/ld+json">${JSON.stringify([
      { '@context': 'https://schema.org', '@type': 'Product', name: p.name, description: p.summary, image: p.image, category: p.category },
      { '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: [{ '@type': 'ListItem', position: 1, name: 'Accueil', item: `${siteUrl}/` }, { '@type': 'ListItem', position: 2, name: p.name, item: `${siteUrl}/${p.slug}` }] },
    ])}</script>`;
    const related = site.products.filter((x) => x.slug !== p.slug).slice(0, 3);
    const body = `<p style="margin-top:16px;"><a href="/">&larr; Retour à ${esc(site.name)}</a></p><article class="card"><small style="color:var(--p);font-weight:700;">${esc(p.category)} &bull; ${esc(p.format)}</small><h1>${esc(p.name)}</h1><img src="${esc(p.image)}" alt="${esc(p.name)}" style="max-width:300px;width:100%;border-radius:10px;background:#f8fafc;padding:10px;"><p>${esc(p.summary)}</p><p><strong>Public recommandé :</strong> ${esc(p.audience)}</p><h2>Points à vérifier avant de commander</h2><ul><li><strong>Format et accès :</strong> ${esc(p.format)} — vérifiez les conditions complètes directement sur la page officielle du vendeur.</li><li><strong>Disponibilité régionale :</strong> consultez les délais, moyens de paiement locaux et garanties affichés sur le site officiel.</li><li><strong>Transparence :</strong> guide éditorial indépendant sans promesse de résultat ; lien affilié sans coût supplémentaire.</li></ul><p><a class="btn btn-acc" href="${esc(p.promolink)}" rel="nofollow sponsored noopener" target="_blank">Accéder à la page officielle &rarr;</a></p>${related.length ? `<h2>Autres guides dans la même thématique</h2><ul>${related.map((r) => `<li><a href="/${r.slug}">${esc(r.name)}</a></li>`).join('')}</ul>` : ''}</article>`;
    fs.writeFileSync(path.join(outDir, `${p.slug}.html`), layout(`${p.name} | ${site.name}`, p.summary, `/${p.slug}`, body, schema));
  }

  for (const a of articles) {
    urls.push(`/${a.slug}`);
    fs.writeFileSync(path.join(outDir, `${a.slug}.html`), layout(`${a.title} | ${site.name}`, a.description, `/${a.slug}`, `<p style="margin-top:16px;"><a href="/">&larr; Retour</a></p><article class="card"><h1>${esc(a.title)}</h1><p><small>${esc(a.publishedAt)}</small></p>${a.html}</article>`));
  }

  for (const sp of [
    { s: 'about', t: `À propos | ${site.name}`, b: `<h1>À propos de ${esc(site.name)}</h1><p>${esc(site.tagline)}</p>` },
    { s: 'privacy', t: `Confidentialité | ${site.name}`, b: `<h1>Confidentialité</h1><p>Nous utilisons Google Analytics 4 (${site.ga4Id}) de manière agrégée.</p>` },
    { s: 'contact', t: `Contact | ${site.name}`, b: `<h1>Contact</h1><p>chonei.contato@gmail.com</p>` },
  ]) {
    fs.writeFileSync(path.join(outDir, `${sp.s}.html`), layout(sp.t, sp.t, `/${sp.s}`, `<article class="card">${sp.b}</article>`));
  }

  fs.writeFileSync(path.join(outDir, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.map((u) => `  <url><loc>${siteUrl}${u}</loc><lastmod>${today}</lastmod></url>`).join('\n')}\n</urlset>\n`);
  fs.writeFileSync(path.join(outDir, 'robots.txt'), `User-agent: *\nAllow: /\nSitemap: ${siteUrl}/sitemap.xml\n`);
{ const _nc=[['#39FF14','#00F5FF'],['#00F5FF','#FF10F0'],['#FF10F0','#FFE600'],['#FFE600','#39FF14'],['#FF5E00','#FFE600'],['#00FF9D','#00F5FF']][Math.abs(site.slug.length)%6]; const _lb=((site.name||'EU').replace(/[^A-Za-z]/g,'').slice(0,2).toUpperCase()||'EU'); fs.writeFileSync(path.join(outDir,'favicon.svg'), `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="${_nc[0]}"/><stop offset="100%" stop-color="${_nc[1]}"/></linearGradient></defs><rect width="64" height="64" rx="14" fill="#09090B"/><rect x="3" y="3" width="58" height="58" rx="11" fill="none" stroke="url(#g)" stroke-width="4"/><text x="32" y="42" text-anchor="middle" font-family="Arial,sans-serif" font-weight="900" font-size="28" fill="url(#g)">${_lb}</text></svg>\n`); }
  fs.writeFileSync(path.join(outDir, `${INDEXNOW_KEY}.txt`), `${INDEXNOW_KEY}\n`);
  fs.writeFileSync(path.join(outDir, 'ads.txt'), `google.com, ${ADSENSE_ID.replace(/^ca-/, '')}, DIRECT, f08c47fec0942fa0\n`);
  fs.writeFileSync(path.join(outDir, 'rss.xml'), `<?xml version="1.0" encoding="UTF-8"?>\n<rss version="2.0"><channel><title>${esc(site.name)}</title><link>${siteUrl}/</link><description>${esc(site.tagline)}</description><language>fr</language></channel></rss>\n`);
  console.log(`Generated ${site.slug} (${urls.length} URLs)`);
}
