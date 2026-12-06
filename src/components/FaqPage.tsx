import { useState } from 'react';
import { ChevronDown } from 'lucide-react';
import { RoutePath } from '../types/qr';

interface FaqPageProps {
  onNavigate: (route: RoutePath) => void;
}

const FAQS: { q: string; a: string }[] = [
  {
    q: 'Are QR codes created on QRBloom really free?',
    a: 'Yes. All QR code types, templates, social media QR icons, barcode formats, dot and corner customizations, gradients, center logo uploads, frame templates, PNG/SVG/PDF downloads, bulk ZIP exports, and image scanning are 100% free with no account required.',
  },
  {
    q: 'Do QRBloom QR codes ever expire?',
    a: 'No. QRBloom generates static QR codes where your URL, WiFi credentials, vCard, event, or text is encoded directly inside the pattern. There is no middleman redirect server, so your QR codes work permanently as long as the destination link remains active.',
  },
  {
    q: 'Is my data stored or sent to a server?',
    a: 'Never. All QR generation, logo embedding, PDF creation, bulk ZIP packaging, QR history storage, and image decoding run locally inside your browser. Your links, passwords, and uploaded files stay on your device.',
  },
  {
    q: 'Should I download PNG, SVG, or PDF?',
    a: 'Choose PNG for websites, social media, slides, and quick sharing (up to 2048px). Choose SVG when sending artwork to a graphic designer or scaling onto large banners and packaging. Choose PDF for ready-to-print flyers and A4 handouts.',
  },
  {
    q: 'Which error correction level should I choose when adding a center logo?',
    a: 'We recommend Q (25%) or H (30%). When you upload a logo or enable a social platform icon, QRBloom automatically upgrades error correction from L or M to Q and clears a safe margin around the center so phone cameras still scan effortlessly.',
  },
  {
    q: 'Can I use custom colors and gradients safely?',
    a: 'Yes, as long as there is strong contrast between the QR modules and the background. Dark foreground colors on light backgrounds scan fastest across all cameras. Avoid placing light yellow or pastel dots on a white background.',
  },
  {
    q: 'How does the Bulk QR Generator work?',
    a: 'Open the Tools page and switch to Bulk QR Generator. Paste one URL or text string per line (or use "Label, Value" to customize filenames), choose your shared color, dot shape, and resolution, then click Download All as ZIP.',
  },
  {
    q: 'What barcode standards are supported on the Tools page?',
    a: 'QRBloom supports Code 128, EAN-13 (with automatic check-digit calculation), UPC-A (with automatic check-digit calculation), and Code 39—each downloadable as crisp PNG or vector SVG.',
  },
  {
    q: 'Can I use QRBloom QR codes for commercial packaging and marketing?',
    a: 'Yes. Every QR code and barcode you generate belongs to you and can be used freely for personal projects, business cards, menus, retail packaging, events, and client deliverables.',
  },
];

export function FaqPage({ onNavigate }: FaqPageProps) {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  return (
    <div className="py-12 sm:py-16">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="mb-10">
          <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-slate-900 dark:text-slate-50 text-balance">
            Frequently Asked Questions
          </h1>
          <p className="mt-3 text-base text-slate-600 dark:text-slate-300 leading-relaxed">
            Everything you need to know about creating, customizing, scanning, and printing QR codes and barcodes with QRBloom.
          </p>
        </div>

        <div className="divide-y divide-slate-200 dark:divide-slate-800 border border-slate-200 dark:border-slate-800 rounded-2xl bg-white dark:bg-slate-900 shadow-sm overflow-hidden">
          {FAQS.map((item, idx) => {
            const isOpen = openIndex === idx;
            return (
              <div key={item.q}>
                <button
                  type="button"
                  aria-expanded={isOpen}
                  onClick={() => setOpenIndex(isOpen ? null : idx)}
                  className="w-full px-6 py-5 flex items-center justify-between gap-4 text-left hover:bg-slate-50/70 dark:hover:bg-slate-800/40 transition-colors cursor-pointer"
                >
                  <span className="text-base font-semibold text-slate-900 dark:text-slate-100">
                    {item.q}
                  </span>
                  <ChevronDown
                    className={`w-5 h-5 text-slate-400 shrink-0 transition-transform duration-150 ${
                      isOpen ? 'rotate-180 text-blue-600 dark:text-blue-400' : ''
                    }`}
                  />
                </button>
                {isOpen && (
                  <div className="px-6 pb-5 text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                    {item.a}
                  </div>
                )}
              </div>
            );
          })}
        </div>

        <div className="mt-8 text-center text-sm text-slate-600 dark:text-slate-400">
          Still have a question?{' '}
          <a
            href="/contact"
            onClick={(e) => {
              e.preventDefault();
              onNavigate('/contact');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            className="font-semibold text-blue-600 dark:text-blue-400 hover:text-blue-800 underline underline-offset-2"
          >
            Contact our support team
          </a>
          .
        </div>
      </div>
    </div>
  );
}
