import { Link } from 'react-router-dom';
import { Compass, ArrowRight } from 'lucide-react';
import { RoutePath } from '../types/qr';

interface NotFoundPageProps {
  onNavigate?: (route: RoutePath) => void;
}

const scrollTop = () => window.scrollTo({ top: 0, behavior: 'smooth' });

export function NotFoundPage({ onNavigate }: NotFoundPageProps) {
  return (
    <div className="py-16 sm:py-24 px-4">
      <div className="max-w-2xl mx-auto text-center space-y-8">
        <div className="w-16 h-16 rounded-2xl bg-blue-50 dark:bg-blue-950/60 text-blue-600 dark:text-blue-400 flex items-center justify-center mx-auto">
          <Compass className="w-8 h-8" aria-hidden="true" />
        </div>

        <div className="space-y-3">
          <p className="text-xs font-bold uppercase tracking-widest text-blue-600 dark:text-blue-400">
            Error 404
          </p>
          <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-slate-900 dark:text-slate-50">
            Page Not Found (404)
          </h1>
          <p className="text-base text-slate-600 dark:text-slate-300 leading-relaxed max-w-xl mx-auto">
            Sorry, the page you are looking for does not exist or may have been moved. You can head back to the QRBloom generator studio or jump straight to one of our popular tools below.
          </p>
        </div>

        <div className="flex flex-wrap items-center justify-center gap-3">
          <Link
            to="/"
            onClick={() => {
              onNavigate?.('/');
              scrollTop();
            }}
            className="inline-flex items-center gap-2 px-5 py-3 text-sm font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-xl transition-colors"
          >
            <span>Return to QRBloom Homepage</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <nav
          aria-label="Helpful 404 recovery links"
          className="pt-6 border-t border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-center gap-x-6 gap-y-2.5 text-sm font-medium text-blue-700 dark:text-blue-400"
        >
          <Link to="/templates" onClick={scrollTop} className="hover:underline">
            Browse QR Templates
          </Link>
          <Link to="/tools" onClick={scrollTop} className="hover:underline">
            Explore Scanner &amp; Bulk Tools
          </Link>
          <Link to="/blog" onClick={scrollTop} className="hover:underline">
            Browse All QR Tutorials
          </Link>
          <Link to="/faq" onClick={scrollTop} className="hover:underline">
            Open Help Center &amp; FAQ
          </Link>
        </nav>
      </div>
    </div>
  );
}
