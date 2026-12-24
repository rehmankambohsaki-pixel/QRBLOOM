import fs from 'node:fs';
import path from 'node:path';

const distDir = path.resolve(process.cwd(), 'dist');

const FORBIDDEN_PREFIX_RE = /^(?:Page|Tool|Utility|Gallery|Hub|Directory|Guides|Info|Help|Support):\s*/i;
const SKIP_SCHEMES_RE = /^(?:https?:|mailto:|tel:|javascript:|data:|#|\/\/)/i;

function walkDir(dir, files = []) {
  const entries = fs.readdirSync(dir, { withFileTypes: true });
  for (const entry of entries) {
    const fullPath = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      walkDir(fullPath, files);
    } else if (entry.isFile()) {
      files.push(fullPath);
    }
  }
  return files;
}

function normalizeRoutePath(rawPath) {
  let clean = rawPath.split('#')[0].split('?')[0].trim();
  if (!clean.startsWith('/')) return clean;
  try {
    clean = decodeURIComponent(clean);
  } catch {
    // Keep raw path if malformed encoding
  }
  if (clean.length > 1 && clean.endsWith('/')) {
    clean = clean.slice(0, -1);
  }
  return clean;
}

function decodeHtmlEntities(text) {
  return text
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&nbsp;/g, ' ');
}

function stripTags(html) {
  return decodeHtmlEntities(html.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim());
}

function stripScriptsAndStyles(html) {
  return html
    .replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, '')
    .replace(/<style\b[^>]*>[\s\S]*?<\/style>/gi, '');
}

function main() {
  if (!fs.existsSync(distDir)) {
    console.error(`Build check failed: dist directory not found at ${distDir}`);
    process.exit(1);
  }

  const allFiles = walkDir(distDir);
  const htmlFiles = allFiles.filter((file) => file.endsWith('.html'));

  const validRoutes = new Set(['/']);
  const staticPaths = new Set();

  for (const file of allFiles) {
    const rel = path.relative(distDir, file).split(path.sep).join('/');
    staticPaths.add(`/${rel}`);
    if (rel === 'index.html') {
      validRoutes.add('/');
    } else if (rel.endsWith('/index.html')) {
      validRoutes.add(`/${rel.slice(0, -'/index.html'.length)}`);
    } else if (rel.endsWith('.html')) {
      validRoutes.add(`/${rel.slice(0, -'.html'.length)}`);
    }
  }

  const errors = [];
  let internalLinksChecked = 0;
  let localImagesChecked = 0;

  for (const file of htmlFiles) {
    const relFile = path.relative(distDir, file).split(path.sep).join('/');
    const rawHtml = fs.readFileSync(file, 'utf8');
    const visibleHtml = stripScriptsAndStyles(rawHtml);

    // 1. Check SEO tag uniqueness
    const titleMatches = rawHtml.match(/<title\b[^>]*>[\s\S]*?<\/title>/gi) || [];
    if (titleMatches.length !== 1) {
      errors.push(`[SEO] ${relFile}: expected 1 <title>, found ${titleMatches.length}`);
    }

    const descMatches = rawHtml.match(/<meta\b[^>]*\bname=["']description["'][^>]*>/gi) || [];
    if (descMatches.length !== 1) {
      errors.push(`[SEO] ${relFile}: expected 1 meta description, found ${descMatches.length}`);
    }

    const canonicalMatches = rawHtml.match(/<link\b[^>]*\brel=["']canonical["'][^>]*>/gi) || [];
    if (canonicalMatches.length !== 1) {
      errors.push(`[SEO] ${relFile}: expected 1 canonical link, found ${canonicalMatches.length}`);
    }

    const h1Matches = visibleHtml.match(/<h1\b[^>]*>[\s\S]*?<\/h1>/gi) || [];
    if (h1Matches.length !== 1) {
      errors.push(`[SEO] ${relFile}: expected 1 <h1>, found ${h1Matches.length}`);
    }

    // 1b. Check required Open Graph, Twitter Card, and theme-color tags are present and non-empty
    const requiredMeta = [
      ['name', 'theme-color'],
      ['property', 'og:type'],
      ['property', 'og:site_name'],
      ['property', 'og:locale'],
      ['property', 'og:url'],
      ['property', 'og:title'],
      ['property', 'og:description'],
      ['property', 'og:image'],
      ['property', 'og:image:secure_url'],
      ['property', 'og:image:type'],
      ['property', 'og:image:width'],
      ['property', 'og:image:height'],
      ['property', 'og:image:alt'],
      ['name', 'twitter:card'],
      ['name', 'twitter:title'],
      ['name', 'twitter:description'],
      ['name', 'twitter:image'],
      ['name', 'twitter:image:alt'],
    ];
    for (const [attr, key] of requiredMeta) {
      const tagRe = new RegExp(
        `<meta\\b[^>]*\\b${attr}=["']${key.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}["'][^>]*>`,
        'gi'
      );
      const matches = rawHtml.match(tagRe) || [];
      if (matches.length !== 1) {
        errors.push(`[Meta] ${relFile}: expected 1 meta[${attr}="${key}"], found ${matches.length}`);
        continue;
      }
      const contentMatch = matches[0].match(/\bcontent=["']([^"']*)["']/i);
      const content = contentMatch ? contentMatch[1].trim() : '';
      if (!content) {
        errors.push(`[Meta] ${relFile}: empty content in meta[${attr}="${key}"]`);
      } else if (
        (key === 'og:url' || key === 'og:image' || key === 'og:image:secure_url' || key === 'twitter:image') &&
        !content.startsWith('https://')
      ) {
        errors.push(`[Meta] ${relFile}: meta[${attr}="${key}"] must be an absolute https:// URL, got "${content}"`);
      }
    }

    // 2. Check no AdSense ad container elements are pre-rendered
    const adContainers = visibleHtml.match(/<ins\b[^>]*class=["'][^"']*adsbygoogle[^"']*["'][^>]*>/gi) || [];
    if (adContainers.length > 0) {
      errors.push(`[Ads] ${relFile}: found ${adContainers.length} adsbygoogle <ins> container(s)`);
    }

    // 3. Check all anchor tags for broken internal links, duplicate ?lang=roman-urdu, /privacy, and forbidden prefixes
    const anchorRe = /<a\b([^>]*)>([\s\S]*?)<\/a>/gi;
    let anchorMatch;
    while ((anchorMatch = anchorRe.exec(visibleHtml)) !== null) {
      const attrs = anchorMatch[1];
      const innerText = stripTags(anchorMatch[2]);

      if (FORBIDDEN_PREFIX_RE.test(innerText)) {
        errors.push(`[Label] ${relFile}: link label has forbidden prefix: "${innerText}"`);
      }

      const hrefMatch = attrs.match(/\bhref\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'=<>`]+))/i);
      if (!hrefMatch) continue;
      const href = (hrefMatch[1] ?? hrefMatch[2] ?? hrefMatch[3] ?? '').trim();
      if (!href || SKIP_SCHEMES_RE.test(href)) continue;

      if (href.startsWith('/')) {
        internalLinksChecked += 1;
        if (href.includes('?lang=roman-urdu')) {
          errors.push(`[Duplicate URL] ${relFile}: link uses deprecated query URL "${href}"`);
        }

        const normalized = normalizeRoutePath(href);
        if (normalized === '/privacy') {
          errors.push(`[Redirect URL] ${relFile}: link points to "/privacy" instead of "/privacy-policy"`);
        }

        if (!validRoutes.has(normalized) && !staticPaths.has(normalized)) {
          errors.push(`[Broken Link] ${relFile}: "${href}" (resolved "${normalized}") does not exist in dist/`);
        }
      }
    }

    // 4. Check local image assets
    const imgRe = /<img\b[^>]*\bsrc\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'=<>`]+))[^>]*>/gi;
    let imgMatch;
    while ((imgMatch = imgRe.exec(visibleHtml)) !== null) {
      const src = (imgMatch[1] ?? imgMatch[2] ?? imgMatch[3] ?? '').trim();
      if (!src || SKIP_SCHEMES_RE.test(src)) continue;
      if (src.startsWith('/')) {
        localImagesChecked += 1;
        const normalized = normalizeRoutePath(src);
        if (!staticPaths.has(normalized)) {
          errors.push(`[Broken Image] ${relFile}: "${src}" does not exist in dist/`);
        }
      }
    }
  }

  console.log(
    `[check-links] Scanned ${htmlFiles.length} HTML pages, ${internalLinksChecked} internal links, ${localImagesChecked} local images.`
  );

  if (errors.length > 0) {
    console.error(`[check-links] Found ${errors.length} issue(s):`);
    for (const err of errors) {
      console.error(`  - ${err}`);
    }
    process.exit(1);
  }

  console.log('[check-links] All internal links, local images, labels, SEO tags, and ad checks passed.');
}

main();
