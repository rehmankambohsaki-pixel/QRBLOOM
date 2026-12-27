import { Link } from 'react-router-dom';
import { BLOG_POSTS } from '../data/blogPosts';
import { QR_FORMAT_COUNT } from '../data/formatCatalog';

const scrollTop = () => window.scrollTo({ top: 0, behavior: 'smooth' });

export function HtmlSitemapPage() {
  const englishPosts = BLOG_POSTS.filter((p) => p.language !== 'ur-Latn');
  const romanUrduPosts = BLOG_POSTS.filter((p) => p.language === 'ur-Latn');

  return (
    <div className="py-12 sm:py-16">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
        <div className="border-b border-slate-200 dark:border-slate-800 pb-6 space-y-3">
          <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-slate-900 dark:text-slate-50">
            QRBloom HTML Sitemap
          </h1>
          <p className="text-base text-slate-600 dark:text-slate-300 leading-relaxed max-w-3xl">
            Browse every QR code generator studio, ready-made template category, browser utility, trust disclosure page, and editorial tutorial published on QRBloom.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          <section className="p-6 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 space-y-4">
            <h2 className="text-lg font-bold text-slate-900 dark:text-slate-100">
              QR Generators &amp; Tools
            </h2>
            <ul className="space-y-2.5 text-sm text-blue-700 dark:text-blue-400 font-medium">
              <li>
                <Link to="/" onClick={scrollTop} className="hover:underline">
                  Main Browser QR Code Studio &amp; Customizer
                </Link>
              </li>
              <li>
                <Link to="/qr-code-types" onClick={scrollTop} className="hover:underline">
                  All {QR_FORMAT_COUNT} QR Code Types &amp; Generators Hub
                </Link>
              </li>
              <li>
                <Link to="/url-qr-code-generator" onClick={scrollTop} className="hover:underline">
                  Website Link &amp; URL QR Generator
                </Link>
              </li>
              <li>
                <Link to="/text-qr-code-generator" onClick={scrollTop} className="hover:underline">
                  Offline Plain Text QR Generator
                </Link>
              </li>
              <li>
                <Link to="/wifi-qr-code-generator" onClick={scrollTop} className="hover:underline">
                  WiFi Network QR Code Generator
                </Link>
              </li>
              <li>
                <Link to="/whatsapp-qr-code-generator" onClick={scrollTop} className="hover:underline">
                  WhatsApp Chat &amp; Message QR Generator
                </Link>
              </li>
              <li>
                <Link to="/upi-qr-code-generator" onClick={scrollTop} className="hover:underline">
                  UPI Payment Standee QR Generator
                </Link>
              </li>
              <li>
                <Link to="/vcard-qr-code-generator" onClick={scrollTop} className="hover:underline">
                  vCard Digital Business Card Generator
                </Link>
              </li>
              <li>
                <Link to="/email-qr-code-generator" onClick={scrollTop} className="hover:underline">
                  Pre-Filled Email QR Code Generator
                </Link>
              </li>
              <li>
                <Link to="/phone-qr-code-generator" onClick={scrollTop} className="hover:underline">
                  Direct Phone Call Dialer QR Generator
                </Link>
              </li>
              <li>
                <Link to="/sms-qr-code-generator" onClick={scrollTop} className="hover:underline">
                  Pre-Filled SMS Text Message QR Generator
                </Link>
              </li>
              <li>
                <Link to="/location-qr-code-generator" onClick={scrollTop} className="hover:underline">
                  Google Maps GPS Location Pin QR Generator
                </Link>
              </li>
              <li>
                <Link to="/google-review-qr-code-generator" onClick={scrollTop} className="hover:underline">
                  Google Business Review QR Code Generator
                </Link>
              </li>
              <li>
                <Link to="/instagram-qr-code-generator" onClick={scrollTop} className="hover:underline">
                  Instagram Handle &amp; Reel QR Generator
                </Link>
              </li>
              <li>
                <Link to="/youtube-qr-code-generator" onClick={scrollTop} className="hover:underline">
                  YouTube Channel &amp; Video QR Generator
                </Link>
              </li>
              <li>
                <Link to="/app-store-qr-code-generator" onClick={scrollTop} className="hover:underline">
                  Apple App Store &amp; Google Play QR Generator
                </Link>
              </li>
              <li>
                <Link to="/pdf-menu-qr-code-generator" onClick={scrollTop} className="hover:underline">
                  PDF Document &amp; Restaurant Menu QR Generator
                </Link>
              </li>
              <li>
                <Link to="/telegram-qr-code-generator" onClick={scrollTop} className="hover:underline">
                  Telegram Channel &amp; Chat QR Generator
                </Link>
              </li>
              <li>
                <Link to="/zoom-meeting-qr-code-generator" onClick={scrollTop} className="hover:underline">
                  Zoom, Google Meet &amp; Teams QR Generator
                </Link>
              </li>
              <li>
                <Link to="/paypal-qr-code-generator" onClick={scrollTop} className="hover:underline">
                  PayPal.Me Checkout QR Generator
                </Link>
              </li>
              <li>
                <Link to="/crypto-wallet-qr-code-generator" onClick={scrollTop} className="hover:underline">
                  Bitcoin &amp; Crypto Wallet QR Generator
                </Link>
              </li>
              <li>
                <Link to="/event-qr-code-generator" onClick={scrollTop} className="hover:underline">
                  Calendar Event &amp; iCalendar QR Generator
                </Link>
              </li>
              <li>
                <Link to="/social-media-qr-code-generator" onClick={scrollTop} className="hover:underline">
                  Multi-Platform Social Media QR Generator
                </Link>
              </li>
              <li>
                <Link to="/templates" onClick={scrollTop} className="hover:underline">
                  Pre-Designed QR Style Templates
                </Link>
              </li>
              <li>
                <Link to="/tools" onClick={scrollTop} className="hover:underline">
                  QR &amp; Barcode Utilities Directory Hub
                </Link>
              </li>
              <li>
                <Link to="/qr-code-scanner" onClick={scrollTop} className="hover:underline">
                  Browser QR Code Image Scanner (PNG, JPG, WebP, SVG)
                </Link>
              </li>
              <li>
                <Link to="/bulk-qr-code-generator" onClick={scrollTop} className="hover:underline">
                  Bulk QR Code Generator (CSV to ZIP &amp; A4 PDF)
                </Link>
              </li>
              <li>
                <Link to="/barcode-generator" onClick={scrollTop} className="hover:underline">
                  1D Barcode Generator (Code 128, EAN-13, UPC-A, Code 39)
                </Link>
              </li>
              <li>
                <Link to="/utm-link-builder" onClick={scrollTop} className="hover:underline">
                  Analytics UTM Campaign Link Builder
                </Link>
              </li>
              <li>
                <Link to="/qr-code-size-calculator" onClick={scrollTop} className="hover:underline">
                  Print Distance &amp; Minimum QR Size Calculator
                </Link>
              </li>
            </ul>
          </section>

          <section className="p-6 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 space-y-4">
            <h2 className="text-lg font-bold text-slate-900 dark:text-slate-100">
              Company, Help &amp; Trust Pages
            </h2>
            <ul className="space-y-2.5 text-sm text-blue-700 dark:text-blue-400 font-medium">
              <li>
                <Link to="/about" onClick={scrollTop} className="hover:underline">
                  Our Mission &amp; Browser-First Architecture
                </Link>
              </li>
              <li>
                <Link to="/faq" onClick={scrollTop} className="hover:underline">
                  Answers to Common QR &amp; Printing Questions
                </Link>
              </li>
              <li>
                <Link to="/contact" onClick={scrollTop} className="hover:underline">
                  Feedback, Bug Reports &amp; Support Desk
                </Link>
              </li>
              <li>
                <Link to="/privacy-policy" onClick={scrollTop} className="hover:underline">
                  Browser-Local Privacy Policy
                </Link>
              </li>
              <li>
                <Link to="/cookie-policy" onClick={scrollTop} className="hover:underline">
                  Analytics &amp; AdSense Cookie Policy
                </Link>
              </li>
              <li>
                <Link to="/disclaimer" onClick={scrollTop} className="hover:underline">
                  Static QR &amp; Print Verification Disclaimer
                </Link>
              </li>
              <li>
                <Link to="/terms" onClick={scrollTop} className="hover:underline">
                  Commercial License &amp; Terms of Use
                </Link>
              </li>
              <li>
                <Link to="/guides" onClick={scrollTop} className="hover:underline">
                  Real-World QR Playbooks &amp; Print Contrast Lab
                </Link>
              </li>
              <li>
                <Link to="/blog" onClick={scrollTop} className="hover:underline">
                  Complete QRBloom Guides &amp; Tutorials Archive
                </Link>
              </li>
              <li>
                <Link to="/blog/roman-urdu" onClick={scrollTop} className="hover:underline">
                  Roman Urdu QR Tutorials Collection
                </Link>
              </li>
            </ul>
          </section>
        </div>

        <section className="p-6 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 space-y-4">
          <h2 className="text-lg font-bold text-slate-900 dark:text-slate-100">
            Roman Urdu Guides ({romanUrduPosts.length})
          </h2>
          <ul className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm text-blue-700 dark:text-blue-400 font-medium">
            {romanUrduPosts.map((post) => (
              <li key={post.slug}>
                <Link to={`/blog/${post.slug}`} onClick={scrollTop} className="hover:underline">
                  {post.title}
                </Link>
              </li>
            ))}
          </ul>
        </section>

        <section className="p-6 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 space-y-4">
          <h2 className="text-lg font-bold text-slate-900 dark:text-slate-100">
            English Guides &amp; Tutorials ({englishPosts.length})
          </h2>
          <ul className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm text-blue-700 dark:text-blue-400 font-medium">
            {englishPosts.map((post) => (
              <li key={post.slug}>
                <Link to={`/blog/${post.slug}`} onClick={scrollTop} className="hover:underline">
                  {post.title}
                </Link>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </div>
  );
}
