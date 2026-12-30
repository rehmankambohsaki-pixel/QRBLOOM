import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  BLOG_SEO_ENTRIES,
  FAQ_SEO_ITEMS,
  FALLBACK_NAV_LINKS,
  HOME_SEO_GUIDE_HTML,
  PRERENDER_ROUTES,
  SITE_URL,
  buildJsonLdForSeoPath,
  getSeoPageForPath,
} from '../src/seoData.js';
import { NEW_QR_LANDING_DATA } from '../src/data/qrTypeLandingData.js';
import { TOOL_PAGES_DATA } from '../src/data/toolPagesData.js';
import {
  BARCODE_FORMAT_COUNT,
  QR_FORMAT_COUNT,
  SUPPORT_EMAIL,
} from '../src/data/formatCatalog.js';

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

  const isRomanUrdu = post.language === 'ur-Latn';
  const keyTakeawaysHeading = isRomanUrdu ? 'Khaas baatein' : 'Key takeaways';
  const tocHeading = isRomanUrdu ? 'Mazmoon ki fehrist' : 'Table of contents';
  const faqHeading = isRomanUrdu
    ? 'Aksar poochay jane wale sawalat'
    : 'Frequently asked questions';
  const relatedHeading = isRomanUrdu ? 'Mutaliq articles' : 'Related articles';

  const parts = [];

  parts.push(
    `<p class="text-xs text-slate-600 dark:text-slate-400">By ${escapeHtml(
      post.author || 'QRBloom Team'
    )}${
      post.languageBadge ? ` · ${escapeHtml(post.languageBadge)}` : ''
    } · Published ${escapeHtml(post.publishedDate)} · Updated ${escapeHtml(
      post.updatedDate || post.publishedDate
    )} · ${escapeHtml(post.readTime)}</p>`
  );

  if (Array.isArray(post.keyTakeaways) && post.keyTakeaways.length > 0) {
    const items = post.keyTakeaways.map((k) => `<li>${escapeHtml(k)}</li>`).join('\n');
    parts.push(
      `<aside aria-label="${escapeHtml(keyTakeawaysHeading)}" class="p-4 border border-slate-200 rounded-xl space-y-2">
        <h2 class="text-lg font-bold">${escapeHtml(keyTakeawaysHeading)}</h2>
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
      tocItems.push({ id: 'faq', heading: faqHeading });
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
        `<nav aria-label="${escapeHtml(tocHeading)}" class="p-4 border border-slate-200 rounded-xl space-y-2">
          <h2 class="text-base font-bold">${escapeHtml(tocHeading)}</h2>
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
        <h2 class="text-xl font-bold">${escapeHtml(faqHeading)}</h2>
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
        `<section aria-label="${escapeHtml(relatedHeading)}" class="space-y-2 pt-2">
          <h2 class="text-lg font-bold">${escapeHtml(relatedHeading)}</h2>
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
      <p class="text-xs text-slate-500">${escapeHtml(post.category)}${
      post.languageBadge ? ` · ${escapeHtml(post.languageBadge)}` : ''
    } · ${escapeHtml(post.publishedDate)} · ${escapeHtml(post.readTime)}</p>
      <p class="text-sm">${escapeHtml(post.excerpt)}</p>
    </li>`
  ).join('\n');
  return `<section aria-label="All QRBloom guides" class="pt-4 border-t border-slate-200 dark:border-slate-800 space-y-4">
    <ul class="space-y-4">${listItems}</ul>
  </section>`;
}

function renderRomanUrduBlogIndexFallbackHtml() {
  const romanPosts = BLOG_SEO_ENTRIES.filter((p) => p.language === 'ur-Latn');
  const listItems = romanPosts
    .map(
      (post) => `<li class="space-y-1">
      <h2 class="text-lg font-bold"><a href="/blog/${escapeHtml(
        post.slug
      )}" class="text-blue-700 underline">${escapeHtml(post.title)}</a></h2>
      <p class="text-xs text-slate-500">${escapeHtml(post.category)}${
        post.languageBadge ? ` · ${escapeHtml(post.languageBadge)}` : ''
      } · ${escapeHtml(post.publishedDate)} · ${escapeHtml(post.readTime)}</p>
      <p class="text-sm">${escapeHtml(post.excerpt)}</p>
    </li>`
    )
    .join('\n');
  return `<section aria-label="Roman Urdu QRBloom guides" class="pt-4 border-t border-slate-200 dark:border-slate-800 space-y-4">
    <p class="text-sm"><a href="/blog" class="text-blue-700 underline font-medium">Browse all English and Roman Urdu guides</a></p>
    <ul class="space-y-4">${listItems}</ul>
  </section>`;
}

function renderAboutFallbackHtml() {
  return `<section aria-label="About QRBloom Details" class="pt-4 border-t border-slate-200 dark:border-slate-800 space-y-4 text-slate-700 dark:text-slate-300 text-sm sm:text-base leading-relaxed">
    <p>QRBloom is an independent, browser-first QR code and barcode studio built for small businesses, creators, educators, shops, and everyday users. We started QRBloom after seeing people locked out of printed menus, flyers, and posters when free-trial dynamic links expired behind paywalls.</p>
    <h2 class="text-xl font-bold text-slate-900 dark:text-slate-100">Why QRBloom Was Built &amp; What Makes It Different</h2>
    <p>Every matrix calculation, scannability contrast check, SVG vector path, high-resolution PNG up to 4000px, printable A4 PDF, CSV bulk ZIP archive, and image QR scan executes locally inside your browser. Sensitive WiFi passwords, personal phone numbers, vCards, and UPI Virtual Payment Addresses never leave your device.</p>
    <h2 class="text-xl font-bold text-slate-900 dark:text-slate-100">Why people can trust QRBloom</h2>
    <ul class="list-disc pl-5 space-y-1.5">
      <li>${QR_FORMAT_COUNT} QR formats</li>
      <li>${BARCODE_FORMAT_COUNT} barcode formats</li>
      <li>No signup, no watermark</li>
      <li>Runs in your browser: your data is not uploaded or stored</li>
      <li>PNG, SVG, and PDF downloads</li>
      <li>Static QR codes that never expire</li>
    </ul>
    <h2 class="text-xl font-bold text-slate-900 dark:text-slate-100">Editorial &amp; Print-Testing Methodology</h2>
    <p>Every tutorial, size benchmark, and customization preset published on QRBloom is validated by the QRBloom Print &amp; Standards Desk against ISO/IEC 18004 geometry, WCAG luminance contrast thresholds (minimum 4.5:1, recommended 7:1+ for matte packaging), and Reed–Solomon error correction tolerances across native iOS and Android camera apps. Read our <a href="/guides" class="text-blue-700 underline font-medium">Real-World QR Playbooks &amp; Print Benchmarks</a>.</p>
    <p>Questions? Email <a href="mailto:${escapeHtml(SUPPORT_EMAIL)}" class="text-blue-700 underline font-medium">${escapeHtml(SUPPORT_EMAIL)}</a>. For full details on browser-local processing, analytics, and cookies, read our <a href="/privacy-policy" class="text-blue-700 underline font-medium">Privacy Policy</a>.</p>
    <h2 class="text-xl font-bold text-slate-900 dark:text-slate-100">Contact QRBloom Team</h2>
    <p>Questions or feedback? Reach us via <a href="mailto:${escapeHtml(SUPPORT_EMAIL)}" class="text-blue-700 underline font-medium">Write to ${escapeHtml(SUPPORT_EMAIL)}</a> or visit the <a href="/contact" class="text-blue-700 underline font-medium">Contact Form</a>.</p>
  </section>`;
}

function renderGuidesFallbackHtml() {
  return `<article class="pt-6 border-t border-slate-200 dark:border-slate-800 space-y-6 text-slate-700 dark:text-slate-300 text-sm sm:text-base leading-relaxed">
    <p class="text-xs text-slate-500">QRBloom Print &amp; Standards Desk · Tested on iOS &amp; Android Cameras · Updated December 2026</p>
    <section class="space-y-2">
      <h2 class="text-xl font-bold text-slate-900 dark:text-slate-100">1. Restaurant Table Menus &amp; Allergen Print Sizing</h2>
      <p>Keep table tents at least 2.8 cm wide on matte 300gsm stock with 4-module quiet zones and Level Q error correction to prevent dining-room glare from slowing down camera focus. Open the <a href="/pdf-menu-qr-code-generator" class="text-blue-700 underline font-medium">PDF / Menu QR Studio</a>.</p>
    </section>
    <section class="space-y-2">
      <h2 class="text-xl font-bold text-slate-900 dark:text-slate-100">2. Small Business Guest WiFi Security &amp; Router Framing</h2>
      <p>Publish an isolated Guest SSID (WPA2/WPA3) on a framed 3.2 cm sign using client-side browser generation so passwords stay off third-party servers. Open the <a href="/wifi-qr-code-generator" class="text-blue-700 underline font-medium">WiFi QR Studio</a>.</p>
    </section>
    <section class="space-y-2">
      <h2 class="text-xl font-bold text-slate-900 dark:text-slate-100">3. Retail Packaging, Care Guides &amp; 1D/2D Hybrid Labels</h2>
      <p>Pair EAN-13 or UPC-A retail checkout barcodes with compact Level-H vector SVG QR codes for care manuals and WhatsApp warranty support. Visit our <a href="/barcode-generator" class="text-blue-700 underline font-medium">1D Barcode Studio</a>.</p>
    </section>
    <section class="space-y-2">
      <h2 class="text-xl font-bold text-slate-900 dark:text-slate-100">4. Event Check-In, Offline Schedules &amp; Poster Distance Rules</h2>
      <p>Follow the 10:1 camera distance rule—at least 10 cm for 1-meter hallway posters and 25 cm for 2.5-meter lobby banners—and check proofs with the <a href="/qr-code-size-calculator" class="text-blue-700 underline font-medium">Print Size Calculator</a>.</p>
    </section>
    <section class="space-y-2">
      <h2 class="text-xl font-bold text-slate-900 dark:text-slate-100">5. Print Contrast, Center Logos &amp; Camera Compatibility Lab</h2>
      <p>Maintain ≥ 7:1 luminance contrast between dark modules and light cards, limit logos to 16%–22% width, and verify proofs directly inside our <a href="/qr-code-scanner" class="text-blue-700 underline font-medium">Browser Image Scanner</a>.</p>
    </section>
  </article>`;
}

function renderFaqFallbackHtml() {
  const faqHtml = FAQ_SEO_ITEMS.map(
    (item) => `<div class="p-4 rounded-xl border border-slate-200 dark:border-slate-800 space-y-1.5">
      <h2 class="text-base sm:text-lg font-bold text-slate-900 dark:text-slate-100">${escapeHtml(item.q)}</h2>
      <p class="text-sm text-slate-600 dark:text-slate-300">${escapeHtml(item.a)}</p>
    </div>`
  ).join('\n');
  return `<section aria-label="Frequently Asked Questions" class="pt-4 border-t border-slate-200 dark:border-slate-800 space-y-3">
    ${faqHtml}
  </section>`;
}

function renderPrivacyFallbackHtml() {
  return `<section aria-label="Privacy Policy Sections" class="pt-4 border-t border-slate-200 dark:border-slate-800 space-y-4 text-slate-700 dark:text-slate-300 text-sm sm:text-base leading-relaxed">
    <h2 class="text-xl font-bold text-slate-900 dark:text-slate-100">1. Browser-Only QR &amp; Barcode Tools (Zero Server Storage)</h2>
    <p>Every QR code and barcode creation workflow—matrix encoding, logo overlays, PNG/SVG/PDF export, bulk CSV ZIP generation, and image scanning—runs strictly in your browser. QRBloom does not store encoded URLs, WiFi passwords, vCards, or UPI VPAs on our servers.</p>
    <h2 class="text-xl font-bold text-slate-900 dark:text-slate-100">2. QRBloom AI Assistant &amp; Gemini API Processing</h2>
    <p>Opening the optional floating AI Assistant sends zero data. When you submit a question, your message (plus up to 8 recent turns) is sent to /api/assistant and processed by Google&apos;s Gemini API to generate a reply with store: false and no database retention. Do not paste passwords, WiFi keys, API tokens, or sensitive personal data into AI chat.</p>
    <h2 class="text-xl font-bold text-slate-900 dark:text-slate-100">3. Consent-Gated Analytics (GA4 &amp; Microsoft Clarity)</h2>
    <p>Optional analytics scripts stay off unless enabled via Cookie Preferences. With consent, QRBloom loads Google Analytics 4 (G-21ZD47Z89B) and Microsoft Clarity (project ID: zsc4huldey) to measure aggregate usage without collecting private QR contents. Review the <a href="https://tools.google.com/dlpage/gaoptout" target="_blank" rel="noopener noreferrer" class="text-blue-700 underline">Google Analytics Opt-out Add-on</a> and <a href="https://privacy.microsoft.com/en-us/privacystatement" target="_blank" rel="noopener noreferrer" class="text-blue-700 underline">Microsoft Privacy Statement</a>.</p>
    <h2 class="text-xl font-bold text-slate-900 dark:text-slate-100">4. Google AdSense, Cookies &amp; Ad Personalization</h2>
    <p>When advertising features are active and you grant Advertising consent, Google AdSense (ca-pub-7978457689916761) and partners may use cookies to serve ads. Manage consent anytime or opt out via <a href="https://adssettings.google.com/" target="_blank" rel="noopener noreferrer" class="text-blue-700 underline">Google Ads Personalization Settings</a> or our <a href="/cookie-policy" class="text-blue-700 underline">Cookie Policy</a>.</p>
    <h2 class="text-xl font-bold text-slate-900 dark:text-slate-100">5. Support &amp; Privacy Contact</h2>
    <p>Write to <a href="mailto:${escapeHtml(SUPPORT_EMAIL)}" class="text-blue-700 underline">${escapeHtml(SUPPORT_EMAIL)}</a> or use the <a href="/contact" class="text-blue-700 underline">Contact Support Desk</a> with any privacy inquiry.</p>
  </section>`;
}

function renderCookieFallbackHtml() {
  return `<section aria-label="Cookie Policy Sections" class="pt-4 border-t border-slate-200 dark:border-slate-800 space-y-4 text-slate-700 dark:text-slate-300 text-sm sm:text-base leading-relaxed">
    <h2 class="text-xl font-bold text-slate-900 dark:text-slate-100">1. Consent-First Cookies &amp; Essential Storage</h2>
    <p>Non-essential analytics and advertising scripts remain blocked until you grant consent in Cookie Preferences. Essential browser localStorage keeps your cookie consent choice (qrbloom_cookie_consent_v1), theme mode, language, saved QR style presets, and up to 20 local history entries strictly on your device.</p>
    <h2 class="text-xl font-bold text-slate-900 dark:text-slate-100">2. Google Analytics 4 Cookies (Requires Analytics Consent)</h2>
    <p>When allowed, Google Analytics 4 (G-21ZD47Z89B) measures overall site traffic without collecting private QR payloads. Opt out via Cookie Settings, browser settings, or the <a href="https://tools.google.com/dlpage/gaoptout" target="_blank" rel="noopener noreferrer" class="text-blue-700 underline">Google Analytics Opt-out Add-on</a>.</p>
    <h2 class="text-xl font-bold text-slate-900 dark:text-slate-100">3. Microsoft Clarity Cookies (Requires Analytics Consent)</h2>
    <p>When allowed, Microsoft Clarity (project ID: zsc4huldey) sets cookies (_clck, _clsk) for aggregated usability metrics with sensitive inputs masked. Review the <a href="https://privacy.microsoft.com/en-us/privacystatement" target="_blank" rel="noopener noreferrer" class="text-blue-700 underline">Microsoft Privacy Statement</a>.</p>
    <h2 class="text-xl font-bold text-slate-900 dark:text-slate-100">4. Google AdSense &amp; Ad Personalization (Requires Advertising Consent)</h2>
    <p>When ads are active and Advertising consent is granted, Google AdSense (ca-pub-7978457689916761) may use cookies to serve and measure ads. Manage ad personalization via <a href="https://www.google.com/settings/ads" target="_blank" rel="noopener noreferrer" class="text-blue-700 underline">Google Ad Controls</a> or <a href="https://www.aboutads.info/choices/" target="_blank" rel="noopener noreferrer" class="text-blue-700 underline">YourAdChoices Opt-Out Tool</a>.</p>
    <h2 class="text-xl font-bold text-slate-900 dark:text-slate-100">5. Managing Cookies &amp; Contact</h2>
    <p>Update tracking preferences anytime using Cookie Settings, clear cookies in browser privacy controls, read our <a href="/privacy-policy" class="text-blue-700 underline">Privacy Policy</a>, or write to <a href="mailto:${escapeHtml(SUPPORT_EMAIL)}" class="text-blue-700 underline">${escapeHtml(SUPPORT_EMAIL)}</a>.</p>
  </section>`;
}

function renderDisclaimerFallbackHtml() {
  return `<section aria-label="Website Disclaimer Sections" class="pt-4 border-t border-slate-200 dark:border-slate-800 space-y-4 text-slate-700 dark:text-slate-300 text-sm sm:text-base leading-relaxed">
    <h2 class="text-xl font-bold text-slate-900 dark:text-slate-100">1. Static QR Immutability &amp; User Responsibility</h2>
    <p>Static QR codes created on QRBloom encode your data permanently inside the square matrix and cannot be edited remotely after printing. You are solely responsible for verifying destination links, WiFi credentials, and payment addresses.</p>
    <h2 class="text-xl font-bold text-slate-900 dark:text-slate-100">2. Mandatory Print &amp; Scan Verification</h2>
    <p>Always test exported PNG, SVG, and PDF files on multiple smartphones before bulk printing. Use our <a href="/qr-code-size-calculator" class="text-blue-700 underline">Print Size Verification Calculator</a> to verify print scale.</p>
    <h2 class="text-xl font-bold text-slate-900 dark:text-slate-100">3. Limitation of Liability &amp; Contact</h2>
    <p>QRBloom does not verify merchant accounts or process payments for UPI, PayPal, or crypto addresses, and is not responsible for external third-party links or advertisements. Review our <a href="/terms" class="text-blue-700 underline">Full Terms of Service</a> or contact <a href="mailto:${escapeHtml(SUPPORT_EMAIL)}" class="text-blue-700 underline">Legal Inquiries (${escapeHtml(SUPPORT_EMAIL)})</a>.</p>
  </section>`;
}

function renderTermsFallbackHtml() {
  return `<section aria-label="Terms and Conditions Sections" class="pt-4 border-t border-slate-200 dark:border-slate-800 space-y-4 text-slate-700 dark:text-slate-300 text-sm sm:text-base leading-relaxed">
    <h2 class="text-xl font-bold text-slate-900 dark:text-slate-100">1. Free Personal &amp; Commercial License</h2>
    <p>QRBloom grants you a worldwide, royalty-free license to generate, customize, download, print, and distribute static QR codes and 1D barcodes created on our platform for lawful personal, educational, or commercial use with zero watermarks.</p>
    <h2 class="text-xl font-bold text-slate-900 dark:text-slate-100">2. Acceptable Use &amp; Print Verification</h2>
    <p>You retain full ownership and responsibility for the URLs, contact cards, WiFi credentials, and brand logos you encode, and must test-scan exported PNG, SVG, or PDF files before bulk printing.</p>
    <h2 class="text-xl font-bold text-slate-900 dark:text-slate-100">3. Updates &amp; Contact</h2>
    <p>Questions about these Terms and Conditions may be sent to <a href="mailto:${escapeHtml(SUPPORT_EMAIL)}" class="text-blue-700 underline">QRBloom Support (${escapeHtml(SUPPORT_EMAIL)})</a>.</p>
  </section>`;
}

function renderContactFallbackHtml() {
  return `<section aria-label="Contact QRBloom Details" class="pt-4 border-t border-slate-200 dark:border-slate-800 space-y-3 text-slate-700 dark:text-slate-300 text-sm sm:text-base leading-relaxed">
    <h2 class="text-xl font-bold text-slate-900 dark:text-slate-100">Support, Bug Reports &amp; Feedback</h2>
    <p>Email <a href="mailto:${escapeHtml(SUPPORT_EMAIL)}" class="text-blue-700 underline font-semibold">${escapeHtml(SUPPORT_EMAIL)}</a> or use the interactive support &amp; problem reporting form above. Check our <a href="/faq" class="text-blue-700 underline font-medium">FAQ</a> or <a href="/guides" class="text-blue-700 underline font-medium">QR Print Playbooks</a> for quick answers.</p>
    <p class="text-xs text-slate-500 dark:text-slate-400">We usually reply within 2 to 3 days.</p>
  </section>`;
}

function renderHtmlSitemapFallbackHtml() {
  const romanPosts = BLOG_SEO_ENTRIES.filter((p) => p.language === 'ur-Latn');
  const englishPosts = BLOG_SEO_ENTRIES.filter((p) => p.language !== 'ur-Latn');
  const formatList = (posts) =>
    posts
      .map(
        (p) =>
          `<li><a href="/blog/${escapeHtml(p.slug)}" class="text-blue-700 underline">${escapeHtml(
            p.title
          )}</a></li>`
      )
      .join('\n');

  return `<section aria-label="Complete HTML Sitemap" class="pt-4 border-t border-slate-200 dark:border-slate-800 space-y-6 text-sm">
    <div class="space-y-2">
      <h2 class="text-lg font-bold">QR Generators &amp; Tools</h2>
      <ul class="list-disc pl-5 space-y-1">
        <li><a href="/" class="text-blue-700 underline">Main Browser QR Code Studio &amp; Customizer</a></li>
        <li><a href="/qr-code-types" class="text-blue-700 underline">All ${QR_FORMAT_COUNT} QR Code Types &amp; Generators Hub</a></li>
        <li><a href="/url-qr-code-generator" class="text-blue-700 underline">Website Link &amp; URL QR Generator</a></li>
        <li><a href="/text-qr-code-generator" class="text-blue-700 underline">Offline Plain Text QR Generator</a></li>
        <li><a href="/wifi-qr-code-generator" class="text-blue-700 underline">WiFi Network QR Code Generator</a></li>
        <li><a href="/whatsapp-qr-code-generator" class="text-blue-700 underline">WhatsApp Chat &amp; Message QR Generator</a></li>
        <li><a href="/upi-qr-code-generator" class="text-blue-700 underline">UPI Payment Standee QR Generator</a></li>
        <li><a href="/vcard-qr-code-generator" class="text-blue-700 underline">vCard Digital Business Card Generator</a></li>
        <li><a href="/email-qr-code-generator" class="text-blue-700 underline">Pre-Filled Email QR Code Generator</a></li>
        <li><a href="/phone-qr-code-generator" class="text-blue-700 underline">Direct Phone Call Dialer QR Generator</a></li>
        <li><a href="/sms-qr-code-generator" class="text-blue-700 underline">Pre-Filled SMS Text Message QR Generator</a></li>
        <li><a href="/location-qr-code-generator" class="text-blue-700 underline">Google Maps GPS Location Pin QR Generator</a></li>
        <li><a href="/google-review-qr-code-generator" class="text-blue-700 underline">Google Business Review QR Code Generator</a></li>
        <li><a href="/instagram-qr-code-generator" class="text-blue-700 underline">Instagram Handle &amp; Reel QR Generator</a></li>
        <li><a href="/youtube-qr-code-generator" class="text-blue-700 underline">YouTube Channel &amp; Video QR Generator</a></li>
        <li><a href="/app-store-qr-code-generator" class="text-blue-700 underline">Apple App Store &amp; Google Play QR Generator</a></li>
        <li><a href="/pdf-menu-qr-code-generator" class="text-blue-700 underline">PDF Document &amp; Restaurant Menu QR Generator</a></li>
        <li><a href="/telegram-qr-code-generator" class="text-blue-700 underline">Telegram Channel &amp; Chat QR Generator</a></li>
        <li><a href="/zoom-meeting-qr-code-generator" class="text-blue-700 underline">Zoom, Google Meet &amp; Teams QR Generator</a></li>
        <li><a href="/paypal-qr-code-generator" class="text-blue-700 underline">PayPal.Me Checkout QR Generator</a></li>
        <li><a href="/crypto-wallet-qr-code-generator" class="text-blue-700 underline">Bitcoin &amp; Crypto Wallet QR Generator</a></li>
        <li><a href="/event-qr-code-generator" class="text-blue-700 underline">Calendar Event &amp; iCalendar QR Generator</a></li>
        <li><a href="/social-media-qr-code-generator" class="text-blue-700 underline">Multi-Platform Social Media QR Generator</a></li>
        <li><a href="/templates" class="text-blue-700 underline">Pre-Designed QR Style Templates</a></li>
        <li><a href="/tools" class="text-blue-700 underline">QR &amp; Barcode Utilities Directory Hub</a></li>
        <li><a href="/qr-code-scanner" class="text-blue-700 underline">Browser QR Code Image Scanner (PNG, JPG, WebP, SVG)</a></li>
        <li><a href="/bulk-qr-code-generator" class="text-blue-700 underline">Bulk QR Code Generator (CSV to ZIP &amp; A4 PDF)</a></li>
        <li><a href="/barcode-generator" class="text-blue-700 underline">1D Barcode Generator (Code 128, EAN-13, UPC-A, Code 39)</a></li>
        <li><a href="/utm-link-builder" class="text-blue-700 underline">Analytics UTM Campaign Link Builder</a></li>
        <li><a href="/qr-code-size-calculator" class="text-blue-700 underline">Print Distance &amp; Minimum QR Size Calculator</a></li>
      </ul>
    </div>
    <div class="space-y-2">
      <h2 class="text-lg font-bold">Company, Help &amp; Trust Pages</h2>
      <ul class="list-disc pl-5 space-y-1">
        <li><a href="/about" class="text-blue-700 underline">Our Mission &amp; Browser-First Architecture</a></li>
        <li><a href="/faq" class="text-blue-700 underline">Answers to Common QR &amp; Printing Questions</a></li>
        <li><a href="/contact" class="text-blue-700 underline">Feedback, Bug Reports &amp; Support Desk</a></li>
        <li><a href="/privacy-policy" class="text-blue-700 underline">Browser-Local Privacy Policy</a></li>
        <li><a href="/cookie-policy" class="text-blue-700 underline">Analytics &amp; AdSense Cookie Policy</a></li>
        <li><a href="/disclaimer" class="text-blue-700 underline">Static QR &amp; Print Verification Disclaimer</a></li>
        <li><a href="/terms" class="text-blue-700 underline">Commercial License &amp; Terms of Use</a></li>
        <li><a href="/guides" class="text-blue-700 underline">Real-World QR Playbooks &amp; Print Contrast Lab</a></li>
        <li><a href="/blog" class="text-blue-700 underline">Complete QRBloom Guides &amp; Tutorials Archive</a></li>
        <li><a href="/blog/roman-urdu" class="text-blue-700 underline">Roman Urdu QR Tutorials Collection</a></li>
      </ul>
    </div>
    <div class="space-y-2">
      <h2 class="text-lg font-bold">Roman Urdu Guides</h2>
      <ul class="list-disc pl-5 space-y-1">${formatList(romanPosts)}</ul>
    </div>
    <div class="space-y-2">
      <h2 class="text-lg font-bold">English Guides &amp; Tutorials</h2>
      <ul class="list-disc pl-5 space-y-1">${formatList(englishPosts)}</ul>
    </div>
  </section>`;
}

function renderToolDedicatedFallbackHtml(item) {
  const switcherLinks = [
    { path: '/qr-code-scanner', label: 'Scanner' },
    { path: '/bulk-qr-code-generator', label: 'Bulk' },
    { path: '/barcode-generator', label: 'Barcode' },
  ]
    .map(
      (tab) =>
        `<a href="${escapeHtml(tab.path)}"${
          tab.path === item.path ? ' aria-current="page"' : ''
        } class="px-3.5 py-3 text-sm font-semibold whitespace-nowrap shrink-0 border-b-2 ${
          tab.path === item.path
            ? 'border-[#1D4ED8] text-[#1D4ED8]'
            : 'border-transparent text-slate-600'
        }">${escapeHtml(tab.label)}</a>`
    )
    .join('\n      ');

  const stepsHtml = item.howTo.steps.map((st) => `<li>${escapeHtml(st)}</li>`).join('\n');
  const examplesHtml = item.whereToUse.examples
    .map(
      (ex) => `<div class="space-y-1">
        <h3 class="text-base font-bold">${escapeHtml(ex.title)}</h3>
        <p>${escapeHtml(ex.description)}</p>
      </div>`
    )
    .join('\n');
  const tipsHtml = item.tips.items
    .map(
      (tip) => `<div class="space-y-1">
        <h3 class="text-base font-bold">${escapeHtml(tip.title)}</h3>
        <p>${escapeHtml(tip.description)}</p>
      </div>`
    )
    .join('\n');
  const mistakesHtml = item.mistakes.items.map((m) => `<li>${escapeHtml(m)}</li>`).join('\n');
  const faqsHtml = item.faqs
    .map(
      (faq) => `<div class="space-y-1">
        <h3 class="text-base font-bold">${escapeHtml(faq.q)}</h3>
        <p>${escapeHtml(faq.a)}</p>
      </div>`
    )
    .join('\n');
  const relatedHtml = item.relatedLinks
    .map(
      (rel) =>
        `<li><a href="${escapeHtml(rel.to)}" class="text-blue-700 underline font-medium">${escapeHtml(
          rel.label
        )}</a></li>`
    )
    .join('\n');

  return `<div class="space-y-6">
    <nav aria-label="QR and Barcode Tool Navigation" class="flex flex-nowrap overflow-x-auto items-center gap-1 border-b border-slate-200 dark:border-slate-800">
      <a href="/tools" class="px-3 py-3 text-sm font-medium text-slate-600 whitespace-nowrap shrink-0">All Tools</a>
      ${switcherLinks}
    </nav>
    <article class="pt-6 border-t border-slate-200 dark:border-slate-800 space-y-6 text-slate-700 dark:text-slate-300 text-sm sm:text-base leading-relaxed">
      <section class="space-y-3">
        <h2 class="text-xl font-bold text-slate-900 dark:text-slate-100">${escapeHtml(item.howTo.heading)}</h2>
        <p>${escapeHtml(item.howTo.intro)}</p>
        <ol class="list-decimal pl-5 space-y-2">${stepsHtml}</ol>
      </section>
      <section class="space-y-3">
        <h2 class="text-xl font-bold text-slate-900 dark:text-slate-100">${escapeHtml(item.whereToUse.heading)}</h2>
        <p>${escapeHtml(item.whereToUse.intro)}</p>
        ${examplesHtml}
      </section>
      <section class="space-y-3">
        <h2 class="text-xl font-bold text-slate-900 dark:text-slate-100">${escapeHtml(item.tips.heading)}</h2>
        ${tipsHtml}
      </section>
      <section class="space-y-3">
        <h2 class="text-xl font-bold text-slate-900 dark:text-slate-100">${escapeHtml(item.mistakes.heading)}</h2>
        <ul class="list-disc pl-5 space-y-2">${mistakesHtml}</ul>
      </section>
      <section class="space-y-3">
        <h2 class="text-xl font-bold text-slate-900 dark:text-slate-100">Frequently Asked Questions</h2>
        ${faqsHtml}
      </section>
      <section class="space-y-2">
        <h2 class="text-lg font-bold text-slate-900 dark:text-slate-100">Related QR &amp; Barcode Utilities</h2>
        <ul class="list-disc pl-5 space-y-1">${relatedHtml}</ul>
      </section>
    </article>
  </div>`;
}

function renderToolsHubFallbackHtml() {
  const cards = [
    {
      to: '/qr-code-scanner',
      title: 'QR Code Image Scanner',
      desc: 'Decode PNG, JPG, WebP, SVG, or clipboard screenshots locally in your browser with zero file uploads.',
    },
    {
      to: '/bulk-qr-code-generator',
      title: 'Bulk QR Code Generator',
      desc: 'Batch-create up to 200 labeled QR codes from CSV spreadsheets or text lines and export PNG/SVG ZIP archives or A4 PDF sheets.',
    },
    {
      to: '/barcode-generator',
      title: '1D Barcode Generator',
      desc: 'Create laser-ready Code 128, EAN-13, UPC-A, and Code 39 barcodes with automatic check digits and PNG or SVG download.',
    },
    {
      to: '/utm-link-builder',
      title: 'UTM Campaign Link Builder',
      desc: 'Add campaign source, medium, and campaign tags to track offline print QR scans cleanly in Google Analytics.',
    },
    {
      to: '/qr-code-size-calculator',
      title: 'Print QR Size Calculator Tool',
      desc: 'Calculate exact minimum print dimensions in cm, inches, and PNG pixel resolution from camera scan distance.',
    },
  ];
  const cardsHtml = cards
    .map(
      (c) => `<section class="p-5 rounded-2xl border border-slate-200 dark:border-slate-800 space-y-2">
        <h2 class="text-lg font-bold"><a href="${escapeHtml(c.to)}" class="text-blue-700 underline">${escapeHtml(c.title)}</a></h2>
        <p class="text-sm text-slate-600 dark:text-slate-400">${escapeHtml(c.desc)}</p>
      </section>`
    )
    .join('\n');

  return `<section aria-label="QR and Barcode Tools Hub" class="pt-6 border-t border-slate-200 dark:border-slate-800 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
    ${cardsHtml}
  </section>`;
}

function renderNewQrLandingFallbackHtml(item) {
  const stepsHtml = item.howTo.steps.map((st) => `<li>${escapeHtml(st)}</li>`).join('\n');
  const examplesHtml = item.whereToUse.examples
    .map(
      (ex) => `<div class="space-y-1">
        <h3 class="text-base font-bold">${escapeHtml(ex.title)}</h3>
        <p>${escapeHtml(ex.description)}</p>
      </div>`
    )
    .join('\n');
  const tipsHtml = item.tips.items
    .map(
      (tip) => `<div class="space-y-1">
        <h3 class="text-base font-bold">${escapeHtml(tip.title)}</h3>
        <p>${escapeHtml(tip.description)}</p>
      </div>`
    )
    .join('\n');
  const mistakesHtml = item.mistakes.items.map((m) => `<li>${escapeHtml(m)}</li>`).join('\n');
  const faqsHtml = item.faqs
    .map(
      (faq) => `<div class="space-y-1">
        <h3 class="text-base font-bold">${escapeHtml(faq.q)}</h3>
        <p>${escapeHtml(faq.a)}</p>
      </div>`
    )
    .join('\n');
  const relatedHtml = item.relatedLinks
    .map(
      (rel) =>
        `<li><a href="${escapeHtml(rel.to)}" class="text-blue-700 underline font-medium">${escapeHtml(
          rel.label
        )}</a></li>`
    )
    .join('\n');

  return `<article class="pt-6 border-t border-slate-200 dark:border-slate-800 space-y-6 text-slate-700 dark:text-slate-300 text-sm sm:text-base leading-relaxed">
    <section class="space-y-3">
      <h2 class="text-xl font-bold text-slate-900 dark:text-slate-100">${escapeHtml(item.howTo.heading)}</h2>
      <p>${escapeHtml(item.howTo.intro)}</p>
      <ol class="list-decimal pl-5 space-y-2">${stepsHtml}</ol>
    </section>
    <section class="space-y-3">
      <h2 class="text-xl font-bold text-slate-900 dark:text-slate-100">${escapeHtml(item.whereToUse.heading)}</h2>
      <p>${escapeHtml(item.whereToUse.intro)}</p>
      ${examplesHtml}
    </section>
    <section class="space-y-3">
      <h2 class="text-xl font-bold text-slate-900 dark:text-slate-100">${escapeHtml(item.tips.heading)}</h2>
      ${tipsHtml}
    </section>
    <section class="space-y-3">
      <h2 class="text-xl font-bold text-slate-900 dark:text-slate-100">${escapeHtml(item.mistakes.heading)}</h2>
      <ul class="list-disc pl-5 space-y-2">${mistakesHtml}</ul>
    </section>
    <section class="space-y-3">
      <h2 class="text-xl font-bold text-slate-900 dark:text-slate-100">Frequently Asked Questions</h2>
      ${faqsHtml}
    </section>
    <section class="space-y-2">
      <h2 class="text-lg font-bold text-slate-900 dark:text-slate-100">${escapeHtml(item.templatesCta.heading)}</h2>
      <p>${escapeHtml(item.templatesCta.description)}</p>
      <p><a href="${escapeHtml(item.templatesCta.to)}" class="text-blue-700 underline font-semibold">${escapeHtml(item.templatesCta.buttonLabel)}</a></p>
      <p><a href="/blog/${escapeHtml(item.relatedBlog.slug)}" class="text-blue-700 underline font-semibold">${escapeHtml(item.relatedBlog.label)}</a></p>
    </section>
    <section class="space-y-2">
      <h2 class="text-lg font-bold text-slate-900 dark:text-slate-100">Related QR Types</h2>
      <ul class="list-disc pl-5 space-y-1">${relatedHtml}</ul>
    </section>
  </article>`;
}

function renderQrCodeTypesFallbackHtml() {
  const dedicatedLinks = [
    { to: '/url-qr-code-generator', label: 'Open URL QR Guide & Tool' },
    { to: '/text-qr-code-generator', label: 'Open Text QR Guide & Tool' },
    { to: '/wifi-qr-code-generator', label: 'Open WiFi QR Guide & Tool' },
    { to: '/whatsapp-qr-code-generator', label: 'Open WhatsApp QR Guide & Tool' },
    { to: '/upi-qr-code-generator', label: 'Open UPI QR Guide & Tool' },
    { to: '/vcard-qr-code-generator', label: 'Open vCard QR Guide & Tool' },
    { to: '/email-qr-code-generator', label: 'Open Email QR Guide & Tool' },
    { to: '/phone-qr-code-generator', label: 'Open Phone QR Guide & Tool' },
    { to: '/sms-qr-code-generator', label: 'Open SMS QR Guide & Tool' },
    { to: '/location-qr-code-generator', label: 'Open Location QR Guide & Tool' },
    { to: '/google-review-qr-code-generator', label: 'Open Google Review QR Guide & Tool' },
    { to: '/instagram-qr-code-generator', label: 'Open Instagram QR Guide & Tool' },
    { to: '/youtube-qr-code-generator', label: 'Open YouTube QR Guide & Tool' },
    { to: '/app-store-qr-code-generator', label: 'Open App Store QR Guide & Tool' },
    { to: '/pdf-menu-qr-code-generator', label: 'Open PDF & Menu QR Guide & Tool' },
    { to: '/telegram-qr-code-generator', label: 'Open Telegram QR Guide & Tool' },
    { to: '/zoom-meeting-qr-code-generator', label: 'Open Zoom & Meet QR Guide & Tool' },
    { to: '/paypal-qr-code-generator', label: 'Open PayPal QR Guide & Tool' },
    { to: '/crypto-wallet-qr-code-generator', label: 'Open Crypto QR Guide & Tool' },
    { to: '/event-qr-code-generator', label: 'Open Event QR Guide & Tool' },
    { to: '/social-media-qr-code-generator', label: 'Open Social Media QR Guide & Tool' },
  ];
  const socialChannelLinks = [
    { to: '/social-media-qr-code-generator?platform=facebook', label: 'Open Facebook in Social Studio' },
    { to: '/social-media-qr-code-generator?platform=tiktok', label: 'Open TikTok in Social Studio' },
    { to: '/social-media-qr-code-generator?platform=twitter', label: 'Open X Profile in Social Studio' },
    { to: '/social-media-qr-code-generator?platform=linkedin', label: 'Open LinkedIn in Social Studio' },
    { to: '/social-media-qr-code-generator?platform=snapchat', label: 'Open Snapchat in Social Studio' },
  ];

  const renderLis = (arr) =>
    arr
      .map(
        (item) =>
          `<li><a href="${escapeHtml(item.to)}" class="text-blue-700 underline font-medium">${escapeHtml(
            item.label
          )}</a></li>`
      )
      .join('\n');

  return `<section aria-label="All QR Code Types" class="pt-6 border-t border-slate-200 dark:border-slate-800 space-y-6 text-sm sm:text-base">
    <div class="space-y-2">
      <h2 class="text-xl font-bold text-slate-900 dark:text-slate-100">Dedicated QR Generators &amp; Full Guides</h2>
      <ul class="list-disc pl-5 space-y-1.5">${renderLis(dedicatedLinks)}</ul>
    </div>
    <div class="space-y-2">
      <h2 class="text-xl font-bold text-slate-900 dark:text-slate-100">Additional Channels in Social Media Studio</h2>
      <ul class="list-disc pl-5 space-y-1.5">${renderLis(socialChannelLinks)}</ul>
    </div>
  </section>`;
}

function renderFallbackHtml(page, canonicalUrl) {
  const navLinksHtml = FALLBACK_NAV_LINKS.map(
    (item) => `          <a href="${escapeHtml(item.href)}">${escapeHtml(item.label)}</a>`
  ).join('\n');

  const newLandingItem = NEW_QR_LANDING_DATA.find((d) => d.path === page.path);
  const toolItem = TOOL_PAGES_DATA.find((t) => t.path === page.path);

  let extraSection = '';
  if (page.path === '/') {
    extraSection = HOME_SEO_GUIDE_HTML;
  } else if (page.path === '/qr-code-types') {
    extraSection = `\n${renderQrCodeTypesFallbackHtml()}`;
  } else if (page.path === '/tools') {
    extraSection = `\n${renderToolsHubFallbackHtml()}`;
  } else if (toolItem) {
    extraSection = `\n${renderToolDedicatedFallbackHtml(toolItem)}`;
  } else if (newLandingItem) {
    extraSection = `\n${renderNewQrLandingFallbackHtml(newLandingItem)}`;
  } else if (page.path === '/guides') {
    extraSection = `\n${renderGuidesFallbackHtml()}`;
  } else if (page.path === '/blog') {
    extraSection = `\n${renderBlogIndexFallbackHtml()}`;
  } else if (page.path === '/blog/roman-urdu') {
    extraSection = `\n${renderRomanUrduBlogIndexFallbackHtml()}`;
  } else if (page.path === '/about') {
    extraSection = `\n${renderAboutFallbackHtml()}`;
  } else if (page.path === '/faq') {
    extraSection = `\n${renderFaqFallbackHtml()}`;
  } else if (page.path === '/privacy-policy') {
    extraSection = `\n${renderPrivacyFallbackHtml()}`;
  } else if (page.path === '/cookie-policy') {
    extraSection = `\n${renderCookieFallbackHtml()}`;
  } else if (page.path === '/disclaimer') {
    extraSection = `\n${renderDisclaimerFallbackHtml()}`;
  } else if (page.path === '/terms') {
    extraSection = `\n${renderTermsFallbackHtml()}`;
  } else if (page.path === '/contact') {
    extraSection = `\n${renderContactFallbackHtml()}`;
  } else if (page.path === '/site-map') {
    extraSection = `\n${renderHtmlSitemapFallbackHtml()}`;
  } else if (page.articleSlug) {
    extraSection = `\n${renderBlogArticleFallbackHtml(page.articleSlug)}`;
  }

  const shareUrlEncoded = encodeURIComponent(canonicalUrl);
  const shareTitleEncoded = encodeURIComponent(page.title);

  const isHome = page.path === '/';

  const headerAndTopAdHtml = `<header class="qrb-header sticky top-0 z-40 bg-white/95 dark:bg-slate-950/95 border-b border-slate-200 dark:border-slate-800">
          <div class="qrb-container max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4 lg:gap-8">
            <div class="inline-flex items-center gap-2.5 text-xl font-bold tracking-tight text-slate-900 dark:text-slate-50 whitespace-nowrap shrink-0">
              <img
                src="/favicon-v2.svg?v=blue3"
                alt="QRBloom logo"
                width="40"
                height="40"
                decoding="sync"
                fetchpriority="high"
                class="w-10 h-10 rounded-xl bg-[#090B10] border border-[#2563EB]/65 shadow-xs shrink-0"
              />
              <span>QRBloom</span>
            </div>
            <div class="flex items-center gap-2 shrink-0" aria-hidden="true">
              <div class="w-20 h-8 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900"></div>
              <div class="w-9 h-9 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900"></div>
              <div class="lg:hidden w-10 h-10 rounded-lg"></div>
            </div>
          </div>
        </header>`;

  const footerHtml = `<!-- BEGIN AADS AD UNIT 2467698 --><div id="frame" style="width: 100%;margin: auto;position: relative; z-index: 99998;">          <iframe loading="lazy" data-aa='2467698' src='https://acceptable.a-ads.com/2467698/?size=Adaptive'                            style='border:0; padding:0; width:70%; height:auto; min-height:90px; overflow:hidden;display: block;margin: auto'></iframe>          <div style="width: 70%;margin:auto;position: absolute;left: 0;right: 0">            <a target="_blank" rel="noopener noreferrer" style="display:inline-block;font-size: 13px;color: #263238;padding: 4px 10px;background: #F8F8F9;text-decoration: none; border-radius: 0 0 4px 4px;" id="frame-link" href="https://aads.com/campaigns/new/?source_id=2467698&source_type=ad_unit&partner=2467698">Advertise here</a>          </div>        </div><!-- END AADS AD UNIT 2467698 -->
        <footer class="pt-6 border-t border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-4 text-xs text-slate-600 dark:text-slate-400">
          <div class="flex flex-wrap items-center gap-3">
            <span>Share QRBloom:</span>
            <a href="https://wa.me/?text=${shareTitleEncoded}%3A%20${shareUrlEncoded}" target="_blank" rel="noopener noreferrer">Share on WhatsApp</a>
            <a href="https://t.me/share/url?url=${shareUrlEncoded}&amp;text=${shareTitleEncoded}" target="_blank" rel="noopener noreferrer">Share on Telegram</a>
            <a href="https://twitter.com/intent/tweet?url=${shareUrlEncoded}&amp;text=${shareTitleEncoded}" target="_blank" rel="noopener noreferrer">Share on X</a>
            <a href="https://www.facebook.com/sharer/sharer.php?u=${shareUrlEncoded}" target="_blank" rel="noopener noreferrer">Share on Facebook</a>
          </div>
          <div class="flex flex-wrap items-center gap-3">
            <a href="/qr-code-types">Explore All QR Types</a>
            <a href="/blog/roman-urdu">Roman Urdu Guides</a>
            <a href="/privacy-policy">Privacy Policy</a>
            <a href="/cookie-policy">Cookie Policy</a>
            <a href="/disclaimer">Website Disclaimer</a>
            <a href="/terms">Terms and Conditions</a>
            <a href="/site-map">HTML Sitemap</a>
            <a href="/contact">Contact Support</a>
            <a href="mailto:${escapeHtml(SUPPORT_EMAIL)}">${escapeHtml(SUPPORT_EMAIL)}</a>
          </div>
          <!-- BEGIN AADS AD UNIT 2467700 --><div id="frame-footer" style="width: 100%;margin: auto;position: relative; z-index: 99998;">          <iframe loading="lazy" data-aa='2467700' src='https://acceptable.a-ads.com/2467700/?size=Adaptive'                            style='border:0; padding:0; width:70%; height:auto; min-height:90px; overflow:hidden;display: block;margin: auto'></iframe>        </div><!-- END AADS AD UNIT 2467700 -->
        </footer>`;

  if (isHome) {
    return `<!--SEO_FALLBACK_START-->
      <div class="min-h-screen flex flex-col bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100">
        ${headerAndTopAdHtml}
        <main class="flex-1">
          <section class="qrb-hero relative pt-8 pb-7 sm:pt-11 sm:pb-9 bg-gradient-to-b from-blue-50/70 via-white to-white dark:from-slate-900/90 dark:via-slate-950 dark:to-slate-950 border-b border-slate-100/80 dark:border-slate-900">
            <div class="qrb-container max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
              <div class="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
                <div class="max-w-3xl space-y-3">
                  <div class="flex flex-wrap items-center gap-2 text-xs font-medium text-slate-500 dark:text-slate-400">
                    <span class="text-blue-700 dark:text-blue-400 font-semibold">${QR_FORMAT_COUNT} QR Formats</span>
                    <span aria-hidden="true">·</span>
                    <span>PNG up to 4000px, SVG &amp; PDF</span>
                    <span aria-hidden="true">·</span>
                    <span class="text-emerald-700 dark:text-emerald-400 font-semibold">No Login Required</span>
                  </div>
                  <h1 class="qrb-h1 text-3xl sm:text-4xl lg:text-[2.75rem] font-extrabold tracking-tight text-slate-900 dark:text-slate-50 leading-[1.12]">
                    ${escapeHtml(page.h1)}
                  </h1>
                  <p class="text-base sm:text-lg text-slate-600 dark:text-slate-300 leading-relaxed max-w-2xl">
                    Paste any link, WiFi network, social profile, contact card, or menu. Customize dot shapes, corner eyes, gradients, logos, and frames—then export crisp PNG, SVG, or PDF free without signing up.
                  </p>
                </div>
                <div class="flex flex-wrap items-center gap-2.5 shrink-0" aria-hidden="true">
                  <span class="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-semibold text-blue-700 dark:text-blue-300 bg-blue-50 dark:bg-blue-950/70 border border-blue-200 dark:border-blue-800 rounded-xl whitespace-nowrap">
                    Browse Templates
                  </span>
                  <span class="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-semibold text-slate-700 dark:text-slate-200 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl whitespace-nowrap tabular-nums">
                    QR History (0)
                  </span>
                </div>
              </div>
            </div>
          </section>
          <div class="qrb-container max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 pb-10 space-y-8">
            <div class="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start" aria-hidden="true">
              <div class="lg:col-span-7 space-y-6">
                <div class="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 min-h-[340px]"></div>
                <div class="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 min-h-[340px]"></div>
              </div>
              <div class="lg:col-span-5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 min-h-[680px]"></div>
            </div>
            <section aria-label="QRBloom facts and trust" class="rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50/80 dark:bg-slate-900/60 px-5 py-4 sm:px-6 min-h-[208px] sm:min-h-[140px] lg:min-h-[104px] flex flex-col justify-center gap-3 text-xs sm:text-[13px]">
              <ul class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-x-4 gap-y-2.5 font-medium text-slate-700 dark:text-slate-200 list-none m-0 p-0">
                <li>${QR_FORMAT_COUNT} QR formats</li>
                <li>${BARCODE_FORMAT_COUNT} barcode formats</li>
                <li>No signup, no watermark</li>
                <li>Runs in your browser: your data is not uploaded or stored</li>
                <li>PNG, SVG, and PDF downloads</li>
                <li>Static QR codes that never expire</li>
              </ul>
              <p class="m-0 pt-2.5 border-t border-slate-200/80 dark:border-slate-800 text-slate-600 dark:text-slate-300">
                Questions? Email <a href="mailto:${escapeHtml(SUPPORT_EMAIL)}" class="font-semibold text-blue-700 dark:text-blue-400 underline">${escapeHtml(SUPPORT_EMAIL)}</a>
              </p>
            </section>
            <nav aria-label="QRBloom site directory" class="flex flex-wrap gap-x-4 gap-y-2 text-sm font-semibold text-blue-700 dark:text-blue-400">
${navLinksHtml}
            </nav>${extraSection}
            ${footerHtml}
          </div>
        </main>
      </div>
      <!--SEO_FALLBACK_END-->`;
  }

  return `<!--SEO_FALLBACK_START-->
      <div class="min-h-screen flex flex-col bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100">
        ${headerAndTopAdHtml}
        <main class="flex-1 qrb-container max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14 space-y-6">
          <div class="max-w-4xl space-y-4">
            <h1 class="text-3xl sm:text-4xl font-extrabold tracking-tight text-slate-900 dark:text-slate-50 leading-[1.15]">
              ${escapeHtml(page.h1)}
            </h1>
            <p class="text-base sm:text-lg text-slate-600 dark:text-slate-300 leading-relaxed">
              ${escapeHtml(page.intro)}
            </p>
          </div>
          <nav aria-label="QRBloom site directory" class="flex flex-wrap gap-x-4 gap-y-2 text-sm font-semibold text-blue-700 dark:text-blue-400">
${navLinksHtml}
          </nav>${extraSection}
          ${footerHtml}
        </main>
      </div>
      <!--SEO_FALLBACK_END-->`;
}

function generateRouteHtml(templateHtml, route) {
  const page = getSeoPageForPath(route);
  const canonicalUrl = page.path === '/' ? `${SITE_URL}/` : `${SITE_URL}${page.path}`;
  const escapedTitle = escapeHtml(page.title);
  const escapedDesc = escapeHtml(page.description);
  const escapedOgDesc = escapeHtml(page.ogDescription || page.description);
  const escapedTwitterDesc = escapeHtml(
    page.twitterDescription || page.ogDescription || page.description
  );
  const escapedImageAlt = escapeHtml(page.imageAlt || page.title);
  const ogType = page.ogType || 'website';
  const jsonLdString = JSON.stringify(buildJsonLdForSeoPath(route, page));

  const robots =
    page.robots || 'index, follow, max-snippet:-1, max-image-preview:large, max-video-preview:-1';

  let html = templateHtml;

  html = replaceTag(
    html,
    /<title[^>]*>[\s\S]*?<\/title>/,
    `<title>${escapedTitle}</title>`,
    '<title>',
    route
  );

  html = replaceTag(
    html,
    /<meta[^>]*name=["']description["'][^>]*>/,
    `<meta name="description" content="${escapedDesc}" />`,
    'meta[name="description"]',
    route
  );

  html = replaceTag(
    html,
    /<meta[^>]*name=["']robots["'][^>]*>/,
    `<meta name="robots" content="${escapeHtml(robots)}" />`,
    'meta[name="robots"]',
    route
  );

  html = replaceTag(
    html,
    /<link[^>]*rel=["']canonical["'][^>]*>/,
    `<link rel="canonical" href="${escapeHtml(canonicalUrl)}" />`,
    'link[rel="canonical"]',
    route
  );

  html = replaceTag(
    html,
    /<meta[^>]*property=["']og:type["'][^>]*>/,
    `<meta property="og:type" content="${escapeHtml(ogType)}" />`,
    'meta[property="og:type"]',
    route
  );

  html = replaceTag(
    html,
    /<meta[^>]*property=["']og:url["'][^>]*>/,
    `<meta property="og:url" content="${escapeHtml(canonicalUrl)}" />`,
    'meta[property="og:url"]',
    route
  );

  html = replaceTag(
    html,
    /<meta[^>]*property=["']og:title["'][^>]*>/,
    `<meta property="og:title" content="${escapedTitle}" />`,
    'meta[property="og:title"]',
    route
  );

  html = replaceTag(
    html,
    /<meta[^>]*property=["']og:description["'][^>]*>/,
    `<meta property="og:description" content="${escapedOgDesc}" />`,
    'meta[property="og:description"]',
    route
  );

  html = replaceTag(
    html,
    /<meta[^>]*property=["']og:image:alt["'][^>]*>/,
    `<meta property="og:image:alt" content="${escapedImageAlt}" />`,
    'meta[property="og:image:alt"]',
    route
  );

  html = replaceTag(
    html,
    /<meta[^>]*name=["']twitter:title["'][^>]*>/,
    `<meta name="twitter:title" content="${escapedTitle}" />`,
    'meta[name="twitter:title"]',
    route
  );

  html = replaceTag(
    html,
    /<meta[^>]*name=["']twitter:description["'][^>]*>/,
    `<meta name="twitter:description" content="${escapedTwitterDesc}" />`,
    'meta[name="twitter:description"]',
    route
  );

  html = replaceTag(
    html,
    /<meta[^>]*name=["']twitter:image:alt["'][^>]*>/,
    `<meta name="twitter:image:alt" content="${escapedImageAlt}" />`,
    'meta[name="twitter:image:alt"]',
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
