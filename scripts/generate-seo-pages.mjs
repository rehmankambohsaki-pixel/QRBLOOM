import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  FALLBACK_NAV_LINKS,
  HOME_SEO_GUIDE_HTML,
  PRERENDER_ROUTES,
  SITE_URL,
  buildJsonLdForSeoPath,
  getSeoPageForPath,
} from '../src/seoData.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, '..');
const DIST_DIR = path.join(ROOT_DIR, 'dist');
const BASE_HTML_PATH = path.join(DIST_DIR, 'index.html');

function escapeHtml(value) {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function replaceTag(html, pattern, replacement, label, route) {
  if (!pattern.test(html)) {
    throw new Error(`[seo-postbuild] Could not find ${label} while building ${route}`);
  }
  return html.replace(pattern, () => replacement);
}

function renderFallbackHtml(page, canonicalUrl) {
  const navLinksHtml = FALLBACK_NAV_LINKS.map(
    (item) => `          <a href="${escapeHtml(item.href)}">${escapeHtml(item.label)}</a>`
  ).join('\n');

  const homeExtra = page.path === '/' ? HOME_SEO_GUIDE_HTML : '';
  const shareUrlEncoded = encodeURIComponent(canonicalUrl);
  const shareTitleEncoded = encodeURIComponent(page.title);

  return `<!--SEO_FALLBACK_START-->
      <main class="max-w-4xl mx-auto px-4 sm:px-6 py-12 space-y-6">
        <h1 class="text-3xl sm:text-4xl font-extrabold tracking-tight text-slate-900 dark:text-slate-50">
          ${escapeHtml(page.h1)}
        </h1>
        <p class="text-base sm:text-lg text-slate-600 dark:text-slate-300 leading-relaxed">
          ${escapeHtml(page.intro)}
        </p>
        <nav aria-label="QRBloom site directory" class="flex flex-wrap gap-x-4 gap-y-2 text-sm font-semibold text-blue-700 dark:text-blue-400">
${navLinksHtml}
        </nav>${homeExtra}
        <footer class="pt-6 border-t border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-4 text-xs text-slate-600 dark:text-slate-400">
          <div class="flex flex-wrap items-center gap-3">
            <span>Share QRBloom:</span>
            <a href="https://wa.me/?text=${shareTitleEncoded}%3A%20${shareUrlEncoded}" target="_blank" rel="noopener noreferrer">WhatsApp</a>
            <a href="https://t.me/share/url?url=${shareUrlEncoded}&amp;text=${shareTitleEncoded}" target="_blank" rel="noopener noreferrer">Telegram</a>
            <a href="https://twitter.com/intent/tweet?url=${shareUrlEncoded}&amp;text=${shareTitleEncoded}" target="_blank" rel="noopener noreferrer">X</a>
            <a href="https://www.facebook.com/sharer/sharer.php?u=${shareUrlEncoded}" target="_blank" rel="noopener noreferrer">Facebook</a>
          </div>
          <div class="flex flex-wrap items-center gap-3">
            <a href="/privacy-policy">Privacy Policy</a>
            <a href="/terms">Terms and Conditions</a>
          </div>
        </footer>
      </main>
      <!--SEO_FALLBACK_END-->`;
}

function generateRouteHtml(templateHtml, route) {
  const page = getSeoPageForPath(route);
  const canonicalUrl = page.path === '/' ? `${SITE_URL}/` : `${SITE_URL}${page.path}`;
  const escapedTitle = escapeHtml(page.title);
  const escapedDesc = escapeHtml(page.description);
  const ogType = page.ogType || 'website';
  const jsonLdString = JSON.stringify(buildJsonLdForSeoPath(route, page));

  let html = templateHtml;

  html = replaceTag(
    html,
    /<title>[\s\S]*?<\/title>/,
    `<title>${escapedTitle}</title>`,
    '<title>',
    route
  );

  html = replaceTag(
    html,
    /<meta[^>]*name=["']description["'][^>]*>/,
    `<meta data-rh="true" name="description" content="${escapedDesc}" />`,
    'meta[name="description"]',
    route
  );

  html = replaceTag(
    html,
    /<link[^>]*rel=["']canonical["'][^>]*>/,
    `<link data-rh="true" rel="canonical" href="${escapeHtml(canonicalUrl)}" />`,
    'link[rel="canonical"]',
    route
  );

  html = replaceTag(
    html,
    /<meta[^>]*property=["']og:type["'][^>]*>/,
    `<meta data-rh="true" property="og:type" content="${escapeHtml(ogType)}" />`,
    'meta[property="og:type"]',
    route
  );

  html = replaceTag(
    html,
    /<meta[^>]*property=["']og:url["'][^>]*>/,
    `<meta data-rh="true" property="og:url" content="${escapeHtml(canonicalUrl)}" />`,
    'meta[property="og:url"]',
    route
  );

  html = replaceTag(
    html,
    /<meta[^>]*property=["']og:title["'][^>]*>/,
    `<meta data-rh="true" property="og:title" content="${escapedTitle}" />`,
    'meta[property="og:title"]',
    route
  );

  html = replaceTag(
    html,
    /<meta[^>]*property=["']og:description["'][^>]*>/,
    `<meta data-rh="true" property="og:description" content="${escapedDesc}" />`,
    'meta[property="og:description"]',
    route
  );

  html = replaceTag(
    html,
    /<meta[^>]*property=["']og:image:alt["'][^>]*>/,
    `<meta data-rh="true" property="og:image:alt" content="${escapedTitle}" />`,
    'meta[property="og:image:alt"]',
    route
  );

  html = replaceTag(
    html,
    /<meta[^>]*name=["']twitter:title["'][^>]*>/,
    `<meta data-rh="true" name="twitter:title" content="${escapedTitle}" />`,
    'meta[name="twitter:title"]',
    route
  );

  html = replaceTag(
    html,
    /<meta[^>]*name=["']twitter:description["'][^>]*>/,
    `<meta data-rh="true" name="twitter:description" content="${escapedDesc}" />`,
    'meta[name="twitter:description"]',
    route
  );

  html = replaceTag(
    html,
    /<script[^>]*id=["']qrbloom-jsonld["'][^>]*>[\s\S]*?<\/script>/,
    `<script data-rh="true" id="qrbloom-jsonld" type="application/ld+json">${jsonLdString}</script>`,
    'script#qrbloom-jsonld',
    route
  );

  const fallbackMarkup = renderFallbackHtml(page, canonicalUrl);
  if (/<!--SEO_FALLBACK_START-->[\s\S]*?<!--SEO_FALLBACK_END-->/.test(html)) {
    html = html.replace(
      /<!--SEO_FALLBACK_START-->[\s\S]*?<!--SEO_FALLBACK_END-->/,
      () => fallbackMarkup
    );
  } else {
    html = replaceTag(
      html,
      /(<div id="root">)[\s\S]*?(<\/div>\s*<script\b)/,
      `$1\n      ${fallbackMarkup}\n    $2`,
      'div#root fallback',
      route
    );
  }

  return html;
}

function main() {
  if (!fs.existsSync(BASE_HTML_PATH)) {
    throw new Error(`[seo-postbuild] Missing ${BASE_HTML_PATH}. Run "vite build" first.`);
  }

  const templateHtml = fs.readFileSync(BASE_HTML_PATH, 'utf8');

  for (const route of PRERENDER_ROUTES) {
    const outputHtml = generateRouteHtml(templateHtml, route);
    const relativeSegments = route.replace(/^\/+/, '');
    const targetPath =
      relativeSegments.length === 0
        ? BASE_HTML_PATH
        : path.join(DIST_DIR, relativeSegments, 'index.html');

    fs.mkdirSync(path.dirname(targetPath), { recursive: true });
    fs.writeFileSync(targetPath, outputHtml, 'utf8');
  }

  console.log(
    `[seo-postbuild] Generated ${PRERENDER_ROUTES.length} static route HTML files in dist/.`
  );
}

main();
