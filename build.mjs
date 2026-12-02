// Monta cada página: src/pages/*.html dentro de src/layout.html  ->  ./<página>.html
// Uso: node build.mjs
import { readFileSync, writeFileSync, readdirSync } from 'node:fs';
import { createHash } from 'node:crypto';
// {{v:ruta}} -> huella corta del archivo, para que el navegador pida la versión nueva cuando cambie
const ver = p => createHash('md5').update(readFileSync(p)).digest('hex').slice(0, 8);
const layout = readFileSync('src/layout.html', 'utf8');
const navs = ['inicio', 'servicios', 'proceso', 'estudio', 'contacto'];
const urls = [];
for (const file of readdirSync('src/pages').filter(f => f.endsWith('.html'))) {
  const raw = readFileSync(`src/pages/${file}`, 'utf8');
  const m = raw.match(/^<!--\s*(\{[\s\S]*?\})\s*-->\s*/);
  const meta = m ? JSON.parse(m[1]) : {};
  const content = m ? raw.slice(m[0].length) : raw;
  const url = 'https://focowebstudio.com/' + (file === 'index.html' ? '' : file);
  urls.push(url);
  let html = layout
    .replaceAll('{{url}}', url)
    .replaceAll('{{title}}', meta.title || 'Foco Web Studio')
    .replaceAll('{{description}}', meta.description || '')
    .replaceAll('{{wipe}}', meta.wipe || 'Foco')
    .replaceAll('{{bodyClass}}', meta.bodyClass || '')
    .replace('{{content}}', content.trim())
    .replace(/\{\{v:([^}]+)\}\}/g, (_, p) => ver(p));
  for (const n of navs) html = html.replace(`{{nav_${n}}}`, meta.nav === n ? 'aria-current="page"' : '');
  writeFileSync(file, html);
  console.log('built', file);
}

// Mapa del sitio y robots.txt para los buscadores
const sitemap = [
  '<?xml version="1.0" encoding="UTF-8"?>',
  '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
  ...urls.sort().map(u => `  <url><loc>${u}</loc></url>`),
  '</urlset>',
  '',
];
writeFileSync('sitemap.xml', sitemap.join(`
`));
// Los asistentes de IA y sus buscadores pueden leer la web
const bots = ['OAI-SearchBot', 'ChatGPT-User', 'GPTBot', 'Claude-SearchBot', 'Claude-User', 'ClaudeBot', 'PerplexityBot', 'Perplexity-User', 'Google-Extended', 'Applebot-Extended', '*'];
writeFileSync('robots.txt', `${bots.map(b => `User-agent: ${b}`).join(`
`)}
Allow: /
Disallow: /borradores/

Sitemap: https://focowebstudio.com/sitemap.xml
`);
console.log('built sitemap.xml, robots.txt');
