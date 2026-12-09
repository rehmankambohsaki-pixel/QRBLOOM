import { ShieldCheck } from 'lucide-react';
import { RoutePath } from '../types/qr';
import { TranslationDict } from '../utils/i18n';

interface FooterProps {
  onNavigate: (route: RoutePath) => void;
  supportEmail?: string;
  enableTemplates?: boolean;
  enableTools?: boolean;
  enableBlog?: boolean;
  t: TranslationDict;
}

export function Footer({
  onNavigate,
  supportEmail = 'support@qrbloom.app',
  enableTemplates = true,
  enableTools = true,
  enableBlog = true,
  t,
}: FooterProps) {
  const handleNav = (e: React.MouseEvent, route: RoutePath) => {
    e.preventDefault();
    onNavigate(route);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <footer className="bg-slate-50 dark:bg-slate-900/80 border-t border-slate-200 dark:border-slate-800 mt-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-10">
          <div className="md:col-span-2 space-y-3">
            <a
              href="/"
              onClick={(e) => handleNav(e, '/')}
              className="inline-flex items-center gap-2 text-lg font-bold text-slate-900 dark:text-slate-50"
            >
              <span className="w-6 h-6 rounded-md bg-blue-600 inline-flex items-center justify-center text-white text-xs font-extrabold">
                Q
              </span>
              <span className="font-display">QRBloom</span>
            </a>
            <p className="text-sm text-slate-600 dark:text-slate-400 max-w-md leading-relaxed">
              Free online QR code &amp; barcode studio with custom dot shapes, eye styles, gradients, templates, center logos, and frames. Built for speed, print quality, and complete privacy.
            </p>
            <div className="inline-flex items-center gap-2 text-xs font-medium text-emerald-700 dark:text-emerald-400 pt-1">
              <ShieldCheck className="w-4 h-4 shrink-0 text-emerald-600 dark:text-emerald-400" />
              <span>{t.footer.privacyBadge}</span>
            </div>
          </div>

          <div>
            <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100 mb-3">
              {t.footer.quickLinks}
            </h3>
            <ul className="space-y-2 text-sm text-slate-600 dark:text-slate-400">
              <li>
                <a href="/" onClick={(e) => handleNav(e, '/')} className="hover:text-blue-700 dark:hover:text-blue-400 transition-colors">
                  {t.nav.home}
                </a>
              </li>
              {enableTemplates && (
                <li>
                  <a href="/templates" onClick={(e) => handleNav(e, '/templates')} className="hover:text-blue-700 dark:hover:text-blue-400 transition-colors">
                    {t.nav.templates}
                  </a>
                </li>
              )}
              {enableTools && (
                <li>
                  <a href="/tools" onClick={(e) => handleNav(e, '/tools')} className="hover:text-blue-700 dark:hover:text-blue-400 transition-colors">
                    {t.nav.tools}
                  </a>
                </li>
              )}
              {enableBlog && (
                <li>
                  <a href="/blog" onClick={(e) => handleNav(e, '/blog')} className="hover:text-blue-700 dark:hover:text-blue-400 transition-colors">
                    {t.nav.blog}
                  </a>
                </li>
              )}
              <li>
                <a href="/about" onClick={(e) => handleNav(e, '/about')} className="hover:text-blue-700 dark:hover:text-blue-400 transition-colors">
                  {t.nav.about}
                </a>
              </li>
              <li>
                <a href="/faq" onClick={(e) => handleNav(e, '/faq')} className="hover:text-blue-700 dark:hover:text-blue-400 transition-colors">
                  {t.nav.faq}
                </a>
              </li>
              <li>
                <a href="/contact" onClick={(e) => handleNav(e, '/contact')} className="hover:text-blue-700 dark:hover:text-blue-400 transition-colors">
                  {t.nav.contact}
                </a>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100 mb-3">
              {t.footer.legalSupport}
            </h3>
            <ul className="space-y-2 text-sm text-slate-600 dark:text-slate-400">
              <li>
                <a href="/privacy" onClick={(e) => handleNav(e, '/privacy')} className="hover:text-blue-700 dark:hover:text-blue-400 transition-colors">
                  Privacy Policy
                </a>
              </li>
              <li>
                <a href="/terms" onClick={(e) => handleNav(e, '/terms')} className="hover:text-blue-700 dark:hover:text-blue-400 transition-colors">
                  Terms and Conditions
                </a>
              </li>
              <li>
                <a href={`mailto:${supportEmail}`} className="hover:text-blue-700 dark:hover:text-blue-400 transition-colors">
                  {supportEmail}
                </a>
              </li>
              <li className="pt-1">
                <a href="/admin" onClick={(e) => handleNav(e, '/admin')} className="text-xs text-slate-500 dark:text-slate-500 hover:text-blue-700 dark:hover:text-blue-400 transition-colors">
                  Admin Portal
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
