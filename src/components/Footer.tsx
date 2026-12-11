import { Link } from 'react-router-dom';
import { ShieldCheck } from 'lucide-react';
import { TranslationDict } from '../utils/i18n';

interface FooterProps {
  supportEmail?: string;
  enableTemplates?: boolean;
  enableTools?: boolean;
  enableBlog?: boolean;
  t: TranslationDict;
}

export function Footer({
  supportEmail = 'support@qrbloom.app',
  enableTemplates = true,
  enableTools = true,
  enableBlog = true,
  t,
}: FooterProps) {
  const scrollToTop = () => window.scrollTo({ top: 0, behavior: 'smooth' });

  return (
    <footer className="bg-slate-50 dark:bg-slate-900/80 border-t border-slate-200 dark:border-slate-800 mt-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-10">
          <div className="md:col-span-4 space-y-3">
            <Link
              to="/"
              onClick={scrollToTop}
              className="inline-flex items-center gap-2 text-lg font-bold text-slate-900 dark:text-slate-50"
            >
              <span className="w-6 h-6 rounded-md bg-blue-600 inline-flex items-center justify-center text-white text-xs font-extrabold">
                Q
              </span>
              <span className="font-display">QRBloom</span>
            </Link>
            <p className="text-sm text-slate-600 dark:text-slate-400 max-w-md leading-relaxed">
              Free online QR code &amp; barcode studio with custom dot shapes, eye styles, gradients, templates, center logos, and frames. Built for speed, print quality, and complete privacy.
            </p>
            <div className="inline-flex items-center gap-2 text-xs font-medium text-emerald-700 dark:text-emerald-400 pt-1">
              <ShieldCheck className="w-4 h-4 shrink-0 text-emerald-600 dark:text-emerald-400" />
              <span>{t.footer.privacyBadge}</span>
            </div>
          </div>

          <div className="md:col-span-3">
            <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100 mb-3">
              QR Generators
            </h3>
            <ul className="space-y-2 text-sm text-slate-600 dark:text-slate-400">
              <li>
                <Link to="/wifi-qr-code-generator" onClick={scrollToTop} className="hover:text-blue-700 dark:hover:text-blue-400 transition-colors">
                  WiFi QR Code Generator
                </Link>
              </li>
              <li>
                <Link to="/whatsapp-qr-code-generator" onClick={scrollToTop} className="hover:text-blue-700 dark:hover:text-blue-400 transition-colors">
                  WhatsApp QR Code Generator
                </Link>
              </li>
              <li>
                <Link to="/upi-qr-code-generator" onClick={scrollToTop} className="hover:text-blue-700 dark:hover:text-blue-400 transition-colors">
                  UPI QR Code Generator
                </Link>
              </li>
              <li>
                <Link to="/vcard-qr-code-generator" onClick={scrollToTop} className="hover:text-blue-700 dark:hover:text-blue-400 transition-colors">
                  vCard QR Code Generator
                </Link>
              </li>
              <li>
                <Link to="/url-qr-code-generator" onClick={scrollToTop} className="hover:text-blue-700 dark:hover:text-blue-400 transition-colors">
                  URL QR Code Generator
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
                  {t.nav.home}
                </Link>
              </li>
              {enableTemplates && (
                <li>
                  <Link to="/templates" onClick={scrollToTop} className="hover:text-blue-700 dark:hover:text-blue-400 transition-colors">
                    {t.nav.templates}
                  </Link>
                </li>
              )}
              {enableTools && (
                <>
                  <li>
                    <Link to="/tools" onClick={scrollToTop} className="hover:text-blue-700 dark:hover:text-blue-400 transition-colors">
                      {t.nav.tools}
                    </Link>
                  </li>
                  <li>
                    <Link to="/utm-link-builder" onClick={scrollToTop} className="hover:text-blue-700 dark:hover:text-blue-400 transition-colors">
                      UTM Link Builder
                    </Link>
                  </li>
                  <li>
                    <Link to="/qr-code-size-calculator" onClick={scrollToTop} className="hover:text-blue-700 dark:hover:text-blue-400 transition-colors">
                      QR Size Calculator
                    </Link>
                  </li>
                </>
              )}
              {enableBlog && (
                <li>
                  <Link to="/blog" onClick={scrollToTop} className="hover:text-blue-700 dark:hover:text-blue-400 transition-colors">
                    {t.nav.blog}
                  </Link>
                </li>
              )}
              <li>
                <Link to="/about" onClick={scrollToTop} className="hover:text-blue-700 dark:hover:text-blue-400 transition-colors">
                  {t.nav.about}
                </Link>
              </li>
              <li>
                <Link to="/faq" onClick={scrollToTop} className="hover:text-blue-700 dark:hover:text-blue-400 transition-colors">
                  {t.nav.faq}
                </Link>
              </li>
              <li>
                <Link to="/contact" onClick={scrollToTop} className="hover:text-blue-700 dark:hover:text-blue-400 transition-colors">
                  {t.nav.contact}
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
                <Link to="/terms" onClick={scrollToTop} className="hover:text-blue-700 dark:hover:text-blue-400 transition-colors">
                  Terms and Conditions
                </Link>
              </li>
              <li>
                <a href={`mailto:${supportEmail}`} className="hover:text-blue-700 dark:hover:text-blue-400 transition-colors">
                  {supportEmail}
                </a>
              </li>
              <li className="pt-1">
                <Link to="/admin" onClick={scrollToTop} className="text-xs text-slate-500 dark:text-slate-500 hover:text-blue-700 dark:hover:text-blue-400 transition-colors">
                  Admin Portal
                </Link>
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
