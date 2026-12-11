import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  BLOG_SEO_ENTRIES,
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

function renderSegmentsHtml(segments) {
  return segments
    .map((seg) =>
      typeof seg === 'string'
        ? escapeHtml(seg)
        : `<a href="${escapeHtml(seg.to)}" class="text-blue-700 underline font-medium">${escapeHtml(seg.label)}</a>`
    )
    .join('');
}

function renderBulletItemHtml(bullet) {
  return Array.isArray(bullet) ? renderSegmentsHtml(bullet) : escapeHtml(bullet);
}

function renderBlogArticleFallbackHtml(slug) {
  const post = BLOG_SEO_ENTRIES.find((p) => p.slug === slug);
  if (!post) return '';

  const parts = [];

  parts.push(
    `<p class="text-xs text-slate-600 dark:text-slate-400">By ${escapeHtml(
      post.author || 'QRBloom Team'
    )} · Published ${escapeHtml(post.publishedDate)} · Updated ${escapeHtml(
      post.updatedDate || post.publishedDate
    )} · ${escapeHtml(post.readTime)}</p>`
  );

  if (Array.isArray(post.keyTakeaways) && post.keyTakeaways.length > 0) {
    const items = post.keyTakeaways.map((k) => `<li>${escapeHtml(k)}</li>`).join('\n');
    parts.push(
      `<aside aria-label="Key takeaways" class="p-4 border border-slate-200 rounded-xl space-y-2">
        <h2 class="text-lg font-bold">Key takeaways</h2>
        <ul class="list-disc pl-5 space-y-1">${items}</ul>
      </aside>`
    );
  }

  if (Array.isArray(post.sections) && post.sections.length > 0) {
    const tocItems = post.sections
      .filter((s) => Boolean(s.id))
      .map((s) => ({ id: s.id, heading: s.heading }));
    if (post.conclusion) {
      tocItems.push({ id: 'conclusion', heading: post.conclusion.heading });
    }
    if (Array.isArray(post.faqs) && post.faqs.length > 0) {
      tocItems.push({ id: 'faq', heading: 'Frequently asked questions' });
    }

    if (tocItems.length > 0) {
      const tocList = tocItems
        .map(
          (item) =>
            `<li><a href="#${escapeHtml(item.id)}" class="text-blue-700 underline">${escapeHtml(
              item.heading
            )}</a></li>`
        )
        .join('\n');
      parts.push(
        `<nav aria-label="Table of contents" class="p-4 border border-slate-200 rounded-xl space-y-2">
          <h2 class="text-base font-bold">Table of contents</h2>
          <ol class="list-decimal pl-5 space-y-1">${tocList}</ol>
        </nav>`
      );
    }

    for (const sec of post.sections) {
      const secHtml = [];
      secHtml.push(
        `<h2 class="text-xl font-bold text-slate-900 dark:text-slate-100">${escapeHtml(
          sec.heading
        )}</h2>`
      );
      if (Array.isArray(sec.paragraphs)) {
        for (const p of sec.paragraphs) {
          secHtml.push(`<p>${escapeHtml(p)}</p>`);
        }
      }
      if (Array.isArray(sec.segments)) {
        for (const segLine of sec.segments) {
          secHtml.push(`<p>${renderSegmentsHtml(segLine)}</p>`);
        }
      }
      if (Array.isArray(sec.steps) && sec.steps.length > 0) {
        const stepLis = sec.steps.map((st) => `<li>${escapeHtml(st)}</li>`).join('\n');
        secHtml.push(`<ol class="list-decimal pl-5 space-y-1">${stepLis}</ol>`);
      }
      if (Array.isArray(sec.segmentsAfterSteps)) {
        for (const segLine of sec.segmentsAfterSteps) {
          secHtml.push(`<p>${renderSegmentsHtml(segLine)}</p>`);
        }
      }
      if (Array.isArray(sec.bullets) && sec.bullets.length > 0) {
        const bulletLis = sec.bullets
          .map((b) => `<li>${renderBulletItemHtml(b)}</li>`)
          .join('\n');
        secHtml.push(`<ul class="list-disc pl-5 space-y-1">${bulletLis}</ul>`);
      }
      if (Array.isArray(sec.segmentsAfterBullets)) {
        for (const segLine of sec.segmentsAfterBullets) {
          secHtml.push(`<p>${renderSegmentsHtml(segLine)}</p>`);
        }
      }
      if (Array.isArray(sec.subsections)) {
        for (const sub of sec.subsections) {
          secHtml.push(`<h3 class="text-lg font-bold">${escapeHtml(sub.heading)}</h3>`);
          if (Array.isArray(sub.segments)) {
            for (const segLine of sub.segments) {
              secHtml.push(`<p>${renderSegmentsHtml(segLine)}</p>`);
            }
          }
          if (Array.isArray(sub.bullets) && sub.bullets.length > 0) {
            const subLis = sub.bullets
              .map((b) => `<li>${renderBulletItemHtml(b)}</li>`)
              .join('\n');
            secHtml.push(`<ul class="list-disc pl-5 space-y-1">${subLis}</ul>`);
          }
        }
      }

      const idAttr = sec.id ? ` id="${escapeHtml(sec.id)}"` : '';
      parts.push(`<section${idAttr} class="space-y-3">${secHtml.join('\n')}</section>`);
    }
  }

  if (post.conclusion) {
    const concParas = post.conclusion.segments
      .map((segLine) => `<p>${renderSegmentsHtml(segLine)}</p>`)
      .join('\n');
    parts.push(
      `<section id="conclusion" class="space-y-2">
        <h2 class="text-xl font-bold">${escapeHtml(post.conclusion.heading)}</h2>
        ${concParas}
      </section>`
    );
  }

  if (post.cta) {
    parts.push(
      `<section class="p-4 border border-blue-200 rounded-xl space-y-2">
        <h2 class="text-lg font-bold">${escapeHtml(post.cta.heading)}</h2>
        <p>${escapeHtml(post.cta.description)}</p>
        <a href="${escapeHtml(post.cta.to)}" class="text-blue-700 underline font-semibold">${escapeHtml(
          post.cta.buttonLabel
        )}</a>
      </section>`
    );
  }

  if (Array.isArray(post.faqs) && post.faqs.length > 0) {
    const faqHtml = post.faqs
      .map(
        (f) => `<div class="space-y-1">
          <h3 class="text-base font-bold">${escapeHtml(f.q)}</h3>
          <p>${escapeHtml(f.a)}</p>
        </div>`
      )
      .join('\n');
    parts.push(
      `<section id="faq" class="space-y-3">
        <h2 class="text-xl font-bold">Frequently asked questions</h2>
        ${faqHtml}
      </section>`
    );
  }

  if (Array.isArray(post.relatedSlugs) && post.relatedSlugs.length > 0) {
    const relatedItems = post.relatedSlugs
      .map((relSlug) => BLOG_SEO_ENTRIES.find((item) => item.slug === relSlug))
      .filter(Boolean)
      .map(
        (rel) =>
          `<li><a href="/blog/${escapeHtml(rel.slug)}" class="text-blue-700 underline font-medium">${escapeHtml(
            rel.title
          )}</a></li>`
      )
      .join('\n');
    if (relatedItems) {
      parts.push(
        `<section aria-label="Related articles" class="space-y-2 pt-2">
          <h2 class="text-lg font-bold">Related articles</h2>
          <ul class="list-disc pl-5 space-y-1">${relatedItems}</ul>
        </section>`
      );
    }
  }

  return `<article class="pt-4 border-t border-slate-200 dark:border-slate-800 space-y-5 text-slate-700 dark:text-slate-300 text-sm sm:text-base leading-relaxed">\n${parts.join(
    '\n'
  )}\n</article>`;
}

function renderBlogIndexFallbackHtml() {
  const listItems = BLOG_SEO_ENTRIES.map(
    (post) => `<li class="space-y-1">
      <h2 class="text-lg font-bold"><a href="/blog/${escapeHtml(
        post.slug
      )}" class="text-blue-700 underline">${escapeHtml(post.title)}</a></h2>
      <p class="text-xs text-slate-500">${escapeHtml(post.category)} · ${escapeHtml(
        post.publishedDate
      )} · ${escapeHtml(post.readTime)}</p>
      <p class="text-sm">${escapeHtml(post.excerpt)}</p>
    </li>`
  ).join('\n');
  return `<section aria-label="All QRBloom guides" class="pt-4 border-t border-slate-200 dark:border-slate-800 space-y-4">
    <ul class="space-y-4">${listItems}</ul>
  </section>`;
}

function renderFallbackHtml(page, canonicalUrl) {
  const navLinksHtml = FALLBACK_NAV_LINKS.map(
    (item) => `          <a href="${escapeHtml(item.href)}">${escapeHtml(item.label)}</a>`
  ).join('\n');

  let extraSection = '';
  if (page.path === '/') {
    extraSection = HOME_SEO_GUIDE_HTML;
  } else if (page.path === '/blog') {
    extraSection = `\n${renderBlogIndexFallbackHtml()}`;
  } else if (page.articleSlug) {
    extraSection = `\n${renderBlogArticleFallbackHtml(page.articleSlug)}`;
  }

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
        </nav>${extraSection}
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

  const robots =
    page.robots || 'index, follow, max-snippet:-1, max-image-preview:large, max-video-preview:-1';

  let html = templateHtml;

  html = replaceTag(
    html,
    /<title[^>]*>[\s\S]*?<\/title>/,
    `<title data-rh="true">${escapedTitle}</title>`,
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
    /<meta[^>]*name=["']robots["'][^>]*>/,
    `<meta data-rh="true" name="robots" content="${escapeHtml(robots)}" />`,
    'meta[name="robots"]',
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
