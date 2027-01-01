import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Check, Copy, MessageCircle, Send, Share2, ShieldCheck } from 'lucide-react';
import { TranslationDict } from '../utils/i18n';
import { openCookieSettingsModal } from '../utils/cookieConsent';

interface FooterProps {
  supportEmail?: string;
  enableTemplates?: boolean;
  enableTools?: boolean;
  enableBlog?: boolean;
  t: TranslationDict;
}

export function Footer({
  supportEmail = 'info@qrbloom.online',
  enableTemplates = true,
  enableTools = true,
  enableBlog = true,
  t,
}: FooterProps) {
  const [copiedSiteLink, setCopiedSiteLink] = useState(false);
  const scrollToTop = () => window.scrollTo({ top: 0, behavior: 'smooth' });

  const siteUrl = 'https://qrbloom.online/';
  const shareText = 'QRBloom – Free QR Code Generator & Customizer';

  const handleCopySiteLink = async () => {
    try {
      await navigator.clipboard.writeText(siteUrl);
      setCopiedSiteLink(true);
      setTimeout(() => setCopiedSiteLink(false), 1800);
    } catch {
      // Ignore clipboard failures
    }
  };

  return (
    <footer className="bg-slate-50 dark:bg-slate-900/80 border-t border-slate-200 dark:border-slate-800 mt-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-10">
          <div className="md:col-span-4 space-y-3">
            <Link
              to="/"
              onClick={scrollToTop}
              className="inline-flex flex-col items-start gap-2 text-lg font-bold text-slate-900 dark:text-slate-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB] rounded-xl"
            >
              <span className="inline-block rounded-2xl bg-[#050814] p-1 border-2 border-[#2563EB]/85 shadow-sm shadow-blue-900/20">
                <picture>
                  <source srcSet="/logo-v2.webp?v=blue3" type="image/webp" />
                  <img
                    src="/logo-v2.png?v=blue3"
                    alt="QRBloom logo"
                    width={120}
                    height={120}
                    loading="lazy"
                    decoding="async"
                    className="w-[120px] h-[120px] rounded-xl object-contain block"
                  />
                </picture>
              </span>
              <span className="font-display">QRBloom Studio</span>
            </Link>
            <p className="text-sm text-slate-600 dark:text-slate-400 max-w-md leading-relaxed">
              Online QR code &amp; barcode studio with custom dot shapes, eye styles, gradients, templates, center logos, and frames—free to use for personal and print workflows.
            </p>
            <div className="inline-flex items-center gap-2 text-xs font-medium text-emerald-700 dark:text-emerald-400 pt-1">
              <ShieldCheck className="w-4 h-4 shrink-0 text-emerald-600 dark:text-emerald-400" />
              <span>{t.footer.privacyBadge}</span>
            </div>

            <div className="pt-2 space-y-1.5">
              <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 block">
                Share QRBloom
              </span>
              <div className="flex flex-wrap items-center gap-1.5">
                <a
                  href={`https://wa.me/?text=${encodeURIComponent(`${shareText}: ${siteUrl}`)}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Share QRBloom on WhatsApp"
                  className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-medium text-emerald-700 dark:text-emerald-300 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 hover:border-emerald-400 rounded-lg transition-colors"
                >
                  <MessageCircle className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Share on WhatsApp</span>
                </a>
                <a
                  href={`https://t.me/share/url?url=${encodeURIComponent(siteUrl)}&text=${encodeURIComponent(shareText)}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Share QRBloom on Telegram"
                  className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-medium text-blue-700 dark:text-blue-300 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 hover:border-blue-400 rounded-lg transition-colors"
                >
                  <Send className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Share on Telegram</span>
                </a>
                <a
                  href={`https://twitter.com/intent/tweet?url=${encodeURIComponent(siteUrl)}&text=${encodeURIComponent(shareText)}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Share QRBloom on X"
                  className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-medium text-slate-700 dark:text-slate-200 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 hover:border-slate-400 rounded-lg transition-colors"
                >
                  <Share2 className="w-3 h-3" aria-hidden="true" />
                  <span>Share on X</span>
                </a>
                <a
                  href={`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(siteUrl)}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Share QRBloom on Facebook"
                  className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-medium text-blue-700 dark:text-blue-300 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 hover:border-blue-400 rounded-lg transition-colors"
                >
                  <Share2 className="w-3 h-3" aria-hidden="true" />
                  <span>Share on Facebook</span>
                </a>
                <button
                  type="button"
                  onClick={handleCopySiteLink}
                  aria-label="Copy QRBloom website link"
                  className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-medium text-slate-700 dark:text-slate-200 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 hover:border-blue-400 rounded-lg transition-colors cursor-pointer"
                >
                  {copiedSiteLink ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-emerald-600" aria-hidden="true" />
                      <span className="text-emerald-700 dark:text-emerald-400">Copied</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3 h-3" aria-hidden="true" />
                      <span>Copy link</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>

          <div className="md:col-span-3">
            <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100 mb-3">
              QR Generators
            </h3>
            <ul className="space-y-2 text-sm text-slate-600 dark:text-slate-400">
              <li>
                <Link to="/wifi-qr-code-generator" onClick={scrollToTop} className="hover:text-blue-700 dark:hover:text-blue-400 transition-colors">
                  Create a WiFi QR Code
                </Link>
              </li>
              <li>
                <Link to="/whatsapp-qr-code-generator" onClick={scrollToTop} className="hover:text-blue-700 dark:hover:text-blue-400 transition-colors">
                  Create a WhatsApp QR Code
                </Link>
              </li>
              <li>
                <Link to="/upi-qr-code-generator" onClick={scrollToTop} className="hover:text-blue-700 dark:hover:text-blue-400 transition-colors">
                  Create a UPI Payment QR
                </Link>
              </li>
              <li>
                <Link to="/vcard-qr-code-generator" onClick={scrollToTop} className="hover:text-blue-700 dark:hover:text-blue-400 transition-colors">
                  Create a vCard Contact QR
                </Link>
              </li>
              <li>
                <Link to="/url-qr-code-generator" onClick={scrollToTop} className="hover:text-blue-700 dark:hover:text-blue-400 transition-colors">
                  Create a Website URL QR
                </Link>
              </li>
              <li>
                <Link to="/qr-code-types" onClick={scrollToTop} className="hover:text-blue-700 dark:hover:text-blue-400 transition-colors font-semibold text-blue-700 dark:text-blue-400">
                  Explore All QR Types
                </Link>
              </li>
            </ul>
          </div>

          <div className="md:col-span-2">
            <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100 mb-3">
              {t.footer.quickLinks}
            </h3>
            <ul className="space-y-2 text-sm text-slate-600 dark:text-slate-400">
              <li>
                <Link to="/" onClick={scrollToTop} className="hover:text-blue-700 dark:hover:text-blue-400 transition-colors">
                  {t.footer.links.home}
                </Link>
              </li>
              {enableTemplates && (
                <li>
                  <Link to="/templates" onClick={scrollToTop} className="hover:text-blue-700 dark:hover:text-blue-400 transition-colors">
                    {t.footer.links.templates}
                  </Link>
                </li>
              )}
              {enableTools && (
                <>
                  <li>
                    <Link to="/tools" onClick={scrollToTop} className="hover:text-blue-700 dark:hover:text-blue-400 transition-colors">
                      {t.footer.links.tools}
                    </Link>
                  </li>
                  <li>
                    <Link to="/utm-link-builder" onClick={scrollToTop} className="hover:text-blue-700 dark:hover:text-blue-400 transition-colors">
                      Campaign UTM Link Builder
                    </Link>
                  </li>
                  <li>
                    <Link to="/qr-code-size-calculator" onClick={scrollToTop} className="hover:text-blue-700 dark:hover:text-blue-400 transition-colors">
                      Print QR Size Calculator
                    </Link>
                  </li>
                </>
              )}
              {enableBlog && (
                <>
                  <li>
                    <Link to="/guides" onClick={scrollToTop} className="hover:text-blue-700 dark:hover:text-blue-400 transition-colors">
                      Use-Case Guides &amp; Print Lab
                    </Link>
                  </li>
                  <li>
                    <Link to="/blog" onClick={scrollToTop} className="hover:text-blue-700 dark:hover:text-blue-400 transition-colors">
                      {t.footer.links.blog}
                    </Link>
                  </li>
                  <li>
                    <Link to="/blog/roman-urdu" onClick={scrollToTop} className="hover:text-blue-700 dark:hover:text-blue-400 transition-colors">
                      Roman Urdu Guides
                    </Link>
                  </li>
                </>
              )}
              <li>
                <Link to="/pricing" onClick={scrollToTop} className="hover:text-blue-700 dark:hover:text-blue-400 transition-colors">
                  Pricing &amp; Plans
                </Link>
              </li>
              <li>
                <Link to="/about" onClick={scrollToTop} className="hover:text-blue-700 dark:hover:text-blue-400 transition-colors">
                  {t.footer.links.about}
                </Link>
              </li>
              <li>
                <Link to="/faq" onClick={scrollToTop} className="hover:text-blue-700 dark:hover:text-blue-400 transition-colors">
                  {t.footer.links.faq}
                </Link>
              </li>
            </ul>
          </div>

          <div className="md:col-span-3">
            <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100 mb-3">
              {t.footer.legalSupport}
            </h3>
            <ul className="space-y-2 text-sm text-slate-600 dark:text-slate-400">
              <li>
                <Link to="/privacy-policy" onClick={scrollToTop} className="hover:text-blue-700 dark:hover:text-blue-400 transition-colors">
                  Privacy Policy
                </Link>
              </li>
              <li>
                <Link to="/cookie-policy" onClick={scrollToTop} className="hover:text-blue-700 dark:hover:text-blue-400 transition-colors">
                  Cookie Policy
                </Link>
              </li>
              <li>
                <button
                  type="button"
                  onClick={openCookieSettingsModal}
                  className="hover:text-blue-700 dark:hover:text-blue-400 transition-colors text-left cursor-pointer"
                >
                  Cookie Settings
                </button>
              </li>
              <li>
                <Link to="/disclaimer" onClick={scrollToTop} className="hover:text-blue-700 dark:hover:text-blue-400 transition-colors">
                  Website Disclaimer
                </Link>
              </li>
              <li>
                <Link to="/terms" onClick={scrollToTop} className="hover:text-blue-700 dark:hover:text-blue-400 transition-colors">
                  Terms and Conditions
                </Link>
              </li>
              <li>
                <Link to="/refund-policy" onClick={scrollToTop} className="hover:text-blue-700 dark:hover:text-blue-400 transition-colors">
                  Refund &amp; Cancellation Policy
                </Link>
              </li>
              <li>
                <Link to="/site-map" onClick={scrollToTop} className="hover:text-blue-700 dark:hover:text-blue-400 transition-colors">
                  HTML Sitemap
                </Link>
              </li>
              <li>
                <Link to="/contact" onClick={scrollToTop} className="hover:text-blue-700 dark:hover:text-blue-400 transition-colors">
                  Contact Support
                </Link>
              </li>
              <li>
                <a href={`mailto:${supportEmail}`} className="hover:text-blue-700 dark:hover:text-blue-400 transition-colors">
                  {supportEmail}
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 pt-6 border-t border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500 dark:text-slate-400">
          <p>&copy; {new Date().getFullYear()} QRBloom. {t.footer.copyright}</p>
          <p>{t.footer.staticNote}</p>
        </div>
      </div>
    </footer>
  );
}
