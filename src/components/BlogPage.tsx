import { Fragment, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Check,
  CheckCircle2,
  Copy,
  Globe,
  ListOrdered,
  MessageCircle,
  Send,
  Share2,
} from 'lucide-react';
import { BLOG_POSTS, BlogPost, TextSegment } from '../data/blogPosts';
import { BlogIllustrationData } from '../seoData.js';
import { QRType, RoutePath } from '../types/qr';
import { TranslationDict } from '../utils/i18n';
import { AdBanner } from './AdBanner';
import { NotFoundPage } from './NotFoundPage';

interface BlogPageProps {
  slug: string | null;
  initialLang?: BlogLanguageFilter;
  onNavigate: (route: RoutePath) => void;
  onStartGeneratorWithType: (type: QRType) => void;
  adsenseEnabled?: boolean;
  t: TranslationDict['blogPage'];
}

const BLOG_CATEGORIES = [
  'All',
  'Guides',
  'Tutorials',
  'Comparisons',
  'Print & Design',
] as const;

type BlogLanguageFilter = 'all' | 'en' | 'ur-Latn';

function renderTextSegments(segments: TextSegment[]) {
  return segments.map((seg, index) => {
    if (typeof seg === 'string') {
      return <Fragment key={index}>{seg}</Fragment>;
    }
    return (
      <Link
        key={index}
        to={seg.to}
        onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
        className="text-blue-700 dark:text-blue-400 underline underline-offset-2 font-medium hover:text-blue-800 dark:hover:text-blue-300 transition-colors"
      >
        {seg.label}
      </Link>
    );
  });
}

function ArticleIllustration({ illustration }: { illustration: BlogIllustrationData }) {
  return (
    <figure className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/60 p-4 sm:p-6">
      {illustration.type === 'upi' && (
        <svg
          viewBox="0 0 640 220"
          role="img"
          aria-label={illustration.alt}
          className="w-full h-auto max-h-56"
        >
          <title>{illustration.alt}</title>
          <rect width="640" height="220" rx="16" fill="#f8fafc" />
          <rect x="44" y="28" width="164" height="164" rx="14" fill="#ffffff" stroke="#cbd5e1" strokeWidth="2" />
          <rect x="64" y="46" width="124" height="106" rx="8" fill="#eff6ff" stroke="#2563eb" strokeWidth="2" />
          <rect x="76" y="58" width="24" height="24" rx="4" fill="#0f172a" />
          <rect x="152" y="58" width="24" height="24" rx="4" fill="#0f172a" />
          <rect x="76" y="116" width="24" height="24" rx="4" fill="#0f172a" />
          <rect x="114" y="88" width="24" height="24" rx="4" fill="#10b981" />
          <rect x="114" y="58" width="24" height="14" rx="2" fill="#1e293b" />
          <rect x="148" y="102" width="28" height="38" rx="3" fill="#1e293b" />
          <text x="126" y="175" textAnchor="middle" fontSize="13" fontWeight="700" fill="#1e293b">
            SCAN &amp; PAY (UPI)
          </text>
          <path d="M236 110 H364" stroke="#10b981" strokeWidth="3" strokeDasharray="6 6" />
          <polygon points="364,103 378,110 364,117" fill="#10b981" />
          <rect x="396" y="24" width="200" height="172" rx="18" fill="#ffffff" stroke="#2563eb" strokeWidth="2" />
          <text x="496" y="56" textAnchor="middle" fontSize="12" fontWeight="700" fill="#64748b">
            VERIFIED PAYEE
          </text>
          <text x="496" y="82" textAnchor="middle" fontSize="16" fontWeight="800" fill="#0f172a">
            Sunrise Bakery
          </text>
          <text x="496" y="104" textAnchor="middle" fontSize="12" fill="#475569">
            sunrise@okicici
          </text>
          <rect x="430" y="124" width="132" height="38" rx="10" fill="#10b981" />
          <text x="496" y="148" textAnchor="middle" fontSize="13" fontWeight="700" fill="#ffffff">
            Instant Bank Transfer
          </text>
        </svg>
      )}

      {illustration.type === 'vcard' && (
        <svg
          viewBox="0 0 640 220"
          role="img"
          aria-label={illustration.alt}
          className="w-full h-auto max-h-56"
        >
          <title>{illustration.alt}</title>
          <rect width="640" height="220" rx="16" fill="#f8fafc" />
          <rect x="36" y="34" width="260" height="152" rx="14" fill="#ffffff" stroke="#cbd5e1" strokeWidth="2" />
          <text x="60" y="68" fontSize="16" fontWeight="800" fill="#0f172a">
            Maya Kapoor
          </text>
          <text x="60" y="90" fontSize="12" fontWeight="600" fill="#2563eb">
            Product Architect
          </text>
          <line x1="60" y1="106" x2="174" y2="106" stroke="#e2e8f0" strokeWidth="2" />
          <text x="60" y="130" fontSize="11" fill="#475569">
            +1 555 234 8910
          </text>
          <text x="60" y="150" fontSize="11" fill="#475569">
            maya@studio.example
          </text>
          <rect x="198" y="68" width="76" height="76" rx="8" fill="#eff6ff" stroke="#2563eb" strokeWidth="2" />
          <rect x="206" y="76" width="18" height="18" rx="3" fill="#0f172a" />
          <rect x="248" y="76" width="18" height="18" rx="3" fill="#0f172a" />
          <rect x="206" y="118" width="18" height="18" rx="3" fill="#0f172a" />
          <rect x="232" y="102" width="14" height="14" rx="2" fill="#10b981" />
          <path d="M318 110 H382" stroke="#2563eb" strokeWidth="3" strokeDasharray="6 6" />
          <polygon points="382,103 396,110 382,117" fill="#2563eb" />
          <rect x="414" y="30" width="190" height="160" rx="18" fill="#ffffff" stroke="#10b981" strokeWidth="2" />
          <text x="509" y="62" textAnchor="middle" fontSize="12" fontWeight="700" fill="#10b981">
            VCARD 3.0 OFFLINE
          </text>
          <text x="509" y="90" textAnchor="middle" fontSize="15" fontWeight="800" fill="#0f172a">
            Save Contact
          </text>
          <text x="509" y="112" textAnchor="middle" fontSize="11" fill="#475569">
            Name · Phone · Email · Web
          </text>
          <rect x="444" y="132" width="130" height="34" rx="9" fill="#2563eb" />
          <text x="509" y="153" textAnchor="middle" fontSize="12" fontWeight="700" fill="#ffffff">
            Add to Address Book
          </text>
        </svg>
      )}

      {illustration.type === 'sizing' && (
        <svg
          viewBox="0 0 640 220"
          role="img"
          aria-label={illustration.alt}
          className="w-full h-auto max-h-56"
        >
          <title>{illustration.alt}</title>
          <rect width="640" height="220" rx="16" fill="#f8fafc" />
          <rect x="40" y="28" width="164" height="164" rx="12" fill="#ffffff" stroke="#94a3b8" strokeDasharray="5 4" strokeWidth="2" />
          <rect x="64" y="52" width="116" height="116" rx="6" fill="#ffffff" stroke="#0f172a" strokeWidth="2" />
          <rect x="74" y="62" width="24" height="24" rx="3" fill="#0f172a" />
          <rect x="146" y="62" width="24" height="24" rx="3" fill="#0f172a" />
          <rect x="74" y="134" width="24" height="24" rx="3" fill="#0f172a" />
          <rect x="112" y="100" width="20" height="20" rx="3" fill="#2563eb" />
          <text x="122" y="44" textAnchor="middle" fontSize="10" fontWeight="700" fill="#2563eb">
            4-MODULE QUIET ZONE
          </text>
          <text x="122" y="206" textAnchor="middle" fontSize="11" fontWeight="700" fill="#0f172a">
            Min Print Width &ge; 2 cm
          </text>
          <rect x="242" y="34" width="176" height="152" rx="14" fill="#ffffff" stroke="#cbd5e1" strokeWidth="2" />
          <text x="330" y="68" textAnchor="middle" fontSize="13" fontWeight="800" fill="#0f172a">
            10:1 Distance Rule
          </text>
          <text x="330" y="96" textAnchor="middle" fontSize="12" fill="#334155">
            20 cm scan &rarr; 2 cm QR
          </text>
          <text x="330" y="122" textAnchor="middle" fontSize="12" fill="#334155">
            100 cm scan &rarr; 10 cm QR
          </text>
          <text x="330" y="148" textAnchor="middle" fontSize="12" fill="#334155">
            300 cm scan &rarr; 30 cm QR
          </text>
          <rect x="444" y="34" width="160" height="152" rx="14" fill="#ffffff" stroke="#cbd5e1" strokeWidth="2" />
          <text x="524" y="68" textAnchor="middle" fontSize="13" fontWeight="800" fill="#0f172a">
            Contrast Check
          </text>
          <rect x="466" y="84" width="116" height="36" rx="8" fill="#0f172a" />
          <text x="524" y="106" textAnchor="middle" fontSize="11" fontWeight="700" fill="#ffffff">
            PASS: Dark Ink / White
          </text>
          <rect x="466" y="132" width="116" height="36" rx="8" fill="#fef08a" stroke="#eab308" />
          <text x="524" y="154" textAnchor="middle" fontSize="11" fontWeight="700" fill="#713f12">
            AVOID: Pastel Dots
          </text>
        </svg>
      )}

      {illustration.type === 'static-dynamic' && (
        <svg
          viewBox="0 0 640 220"
          role="img"
          aria-label={illustration.alt}
          className="w-full h-auto max-h-56"
        >
          <title>{illustration.alt}</title>
          <rect width="640" height="220" rx="16" fill="#f8fafc" />
          <rect x="30" y="28" width="275" height="164" rx="14" fill="#ecfdf5" stroke="#10b981" strokeWidth="2" />
          <text x="167" y="58" textAnchor="middle" fontSize="14" fontWeight="800" fill="#065f46">
            STATIC QR CODE (QRBloom)
          </text>
          <rect x="52" y="76" width="90" height="40" rx="8" fill="#ffffff" stroke="#10b981" />
          <text x="97" y="100" textAnchor="middle" fontSize="11" fontWeight="700" fill="#0f172a">
            QR Matrix
          </text>
          <path d="M148 96 H184" stroke="#059669" strokeWidth="2.5" />
          <polygon points="184,91 194,96 184,101" fill="#059669" />
          <rect x="198" y="76" width="88" height="40" rx="8" fill="#ffffff" stroke="#10b981" />
          <text x="242" y="100" textAnchor="middle" fontSize="11" fontWeight="700" fill="#0f172a">
            Direct URL
          </text>
          <text x="167" y="148" textAnchor="middle" fontSize="11" fontWeight="600" fill="#047857">
            Zero Fees · Never Expires · Offline
          </text>
          <text x="167" y="168" textAnchor="middle" fontSize="11" fill="#065f46">
            Content fixed at print time
          </text>

          <rect x="335" y="28" width="275" height="164" rx="14" fill="#eff6ff" stroke="#2563eb" strokeWidth="2" />
          <text x="472" y="58" textAnchor="middle" fontSize="14" fontWeight="800" fill="#1e40af">
            DYNAMIC REDIRECT QR
          </text>
          <rect x="352" y="76" width="70" height="40" rx="8" fill="#ffffff" stroke="#2563eb" />
          <text x="387" y="100" textAnchor="middle" fontSize="10" fontWeight="700" fill="#0f172a">
            Short URL
          </text>
          <path d="M425 96 H440" stroke="#2563eb" strokeWidth="2" />
          <rect x="442" y="76" width="66" height="40" rx="8" fill="#ffffff" stroke="#2563eb" />
          <text x="475" y="100" textAnchor="middle" fontSize="10" fontWeight="700" fill="#1d4ed8">
            SaaS Host
          </text>
          <path d="M511 96 H526" stroke="#2563eb" strokeWidth="2" />
          <rect x="528" y="76" width="68" height="40" rx="8" fill="#ffffff" stroke="#2563eb" />
          <text x="562" y="100" textAnchor="middle" fontSize="10" fontWeight="700" fill="#0f172a">
            Target
          </text>
          <text x="472" y="148" textAnchor="middle" fontSize="11" fontWeight="600" fill="#1d4ed8">
            Editable URL &amp; Scan Counter
          </text>
          <text x="472" y="168" textAnchor="middle" fontSize="11" fill="#1e3a8a">
            Usually needs paid subscription
          </text>
        </svg>
      )}

      {illustration.type === 'social' && (
        <svg
          viewBox="0 0 640 220"
          role="img"
          aria-label={illustration.alt}
          className="w-full h-auto max-h-56"
        >
          <title>{illustration.alt}</title>
          <rect width="640" height="220" rx="16" fill="#f8fafc" />
          <rect x="48" y="28" width="180" height="164" rx="16" fill="#ffffff" stroke="#2563eb" strokeWidth="2" />
          <rect x="80" y="42" width="116" height="112" rx="10" fill="#eff6ff" stroke="#cbd5e1" />
          <rect x="90" y="52" width="22" height="22" rx="4" fill="#0f172a" />
          <rect x="164" y="52" width="22" height="22" rx="4" fill="#0f172a" />
          <rect x="90" y="122" width="22" height="22" rx="4" fill="#0f172a" />
          <circle cx="138" cy="98" r="16" fill="#2563eb" />
          <text x="138" y="102" textAnchor="middle" fontSize="11" fontWeight="800" fill="#ffffff">
            @
          </text>
          <text x="138" y="176" textAnchor="middle" fontSize="12" fontWeight="800" fill="#1e293b">
            FOLLOW @BRAND
          </text>
          <path d="M248 110 H314" stroke="#10b981" strokeWidth="3" strokeDasharray="6 6" />
          <polygon points="314,103 328,110 314,117" fill="#10b981" />
          <rect x="346" y="30" width="250" height="160" rx="16" fill="#ffffff" stroke="#cbd5e1" strokeWidth="2" />
          <text x="471" y="60" textAnchor="middle" fontSize="13" fontWeight="800" fill="#0f172a">
            7 Supported Social Channels
          </text>
          <rect x="366" y="76" width="96" height="28" rx="8" fill="#eff6ff" />
          <text x="414" y="94" textAnchor="middle" fontSize="11" fontWeight="700" fill="#1d4ed8">
            Instagram
          </text>
          <rect x="476" y="76" width="98" height="28" rx="8" fill="#ecfdf5" />
          <text x="525" y="94" textAnchor="middle" fontSize="11" fontWeight="700" fill="#047857">
            YouTube
          </text>
          <rect x="366" y="114" width="96" height="28" rx="8" fill="#f1f5f9" />
          <text x="414" y="132" textAnchor="middle" fontSize="11" fontWeight="700" fill="#334155">
            TikTok · X
          </text>
          <rect x="476" y="114" width="98" height="28" rx="8" fill="#f1f5f9" />
          <text x="525" y="132" textAnchor="middle" fontSize="11" fontWeight="700" fill="#334155">
            LinkedIn · FB
          </text>
          <text x="471" y="170" textAnchor="middle" fontSize="11" fill="#64748b">
            One-click icon badge + SVG/PNG export
          </text>
        </svg>
      )}

      {illustration.type === 'qr-basics' && (
        <svg
          viewBox="0 0 640 220"
          role="img"
          aria-label={illustration.alt}
          className="w-full h-auto max-h-56"
        >
          <title>{illustration.alt}</title>
          <rect width="640" height="220" rx="16" fill="#f8fafc" />
          <rect x="34" y="42" width="176" height="136" rx="14" fill="#ffffff" stroke="#cbd5e1" strokeWidth="2" />
          <text x="122" y="72" textAnchor="middle" fontSize="12" fontWeight="800" fill="#2563eb">
            STEP 1: DATA INPUT
          </text>
          <rect x="52" y="90" width="140" height="32" rx="8" fill="#eff6ff" stroke="#93c5fd" />
          <text x="122" y="110" textAnchor="middle" fontSize="11" fontWeight="600" fill="#1e293b">
            URL · WiFi · WhatsApp
          </text>
          <text x="122" y="150" textAnchor="middle" fontSize="11" fill="#64748b">
            100% Browser Private
          </text>
          <path d="M222 110 H268" stroke="#2563eb" strokeWidth="3" strokeDasharray="6 5" />
          <polygon points="268,103 282,110 268,117" fill="#2563eb" />
          <rect x="292" y="34" width="144" height="152" rx="14" fill="#ffffff" stroke="#2563eb" strokeWidth="2" />
          <rect x="316" y="48" width="96" height="96" rx="8" fill="#eff6ff" stroke="#cbd5e1" />
          <rect x="326" y="58" width="22" height="22" rx="4" fill="#0f172a" />
          <rect x="380" y="58" width="22" height="22" rx="4" fill="#0f172a" />
          <rect x="326" y="112" width="22" height="22" rx="4" fill="#0f172a" />
          <rect x="356" y="88" width="18" height="18" rx="3" fill="#10b981" />
          <text x="364" y="168" textAnchor="middle" fontSize="11" fontWeight="800" fill="#0f172a">
            STEP 2: CUSTOMIZE
          </text>
          <path d="M448 110 H482" stroke="#10b981" strokeWidth="3" strokeDasharray="6 5" />
          <polygon points="482,103 496,110 482,117" fill="#10b981" />
          <rect x="504" y="42" width="106" height="136" rx="14" fill="#ecfdf5" stroke="#10b981" strokeWidth="2" />
          <text x="557" y="74" textAnchor="middle" fontSize="12" fontWeight="800" fill="#065f46">
            EXPORT
          </text>
          <text x="557" y="102" textAnchor="middle" fontSize="12" fontWeight="700" fill="#0f172a">
            PNG 4000px
          </text>
          <text x="557" y="126" textAnchor="middle" fontSize="12" fontWeight="700" fill="#0f172a">
            SVG Vector
          </text>
          <text x="557" y="150" textAnchor="middle" fontSize="12" fontWeight="700" fill="#0f172a">
            A4 PDF
          </text>
        </svg>
      )}

      {illustration.type === 'wifi-scan' && (
        <svg
          viewBox="0 0 640 220"
          role="img"
          aria-label={illustration.alt}
          className="w-full h-auto max-h-56"
        >
          <title>{illustration.alt}</title>
          <rect width="640" height="220" rx="16" fill="#f8fafc" />
          <rect x="44" y="28" width="164" height="164" rx="14" fill="#ffffff" stroke="#cbd5e1" strokeWidth="2" />
          <rect x="64" y="46" width="124" height="106" rx="8" fill="#eff6ff" stroke="#2563eb" strokeWidth="2" />
          <rect x="76" y="58" width="24" height="24" rx="4" fill="#0f172a" />
          <rect x="152" y="58" width="24" height="24" rx="4" fill="#0f172a" />
          <rect x="76" y="116" width="24" height="24" rx="4" fill="#0f172a" />
          <rect x="114" y="88" width="24" height="24" rx="4" fill="#2563eb" />
          <text x="126" y="175" textAnchor="middle" fontSize="12" fontWeight="800" fill="#1e293b">
            SCAN FOR WIFI
          </text>
          <path d="M236 110 H364" stroke="#2563eb" strokeWidth="3" strokeDasharray="6 6" />
          <polygon points="364,103 378,110 364,117" fill="#2563eb" />
          <rect x="396" y="28" width="200" height="164" rx="18" fill="#ffffff" stroke="#10b981" strokeWidth="2" />
          <text x="496" y="60" textAnchor="middle" fontSize="11" fontWeight="700" fill="#64748b">
            WPA / WPA2 GUEST WIFI
          </text>
          <text x="496" y="88" textAnchor="middle" fontSize="16" fontWeight="800" fill="#0f172a">
            Cafe_Guest_5G
          </text>
          <text x="496" y="110" textAnchor="middle" fontSize="11" fill="#475569">
            No manual password typing
          </text>
          <rect x="428" y="128" width="136" height="36" rx="10" fill="#10b981" />
          <text x="496" y="151" textAnchor="middle" fontSize="12" fontWeight="700" fill="#ffffff">
            Join Network in 1 Tap
          </text>
        </svg>
      )}

      {illustration.type === 'whatsapp-chat' && (
        <svg
          viewBox="0 0 640 220"
          role="img"
          aria-label={illustration.alt}
          className="w-full h-auto max-h-56"
        >
          <title>{illustration.alt}</title>
          <rect width="640" height="220" rx="16" fill="#f8fafc" />
          <rect x="44" y="28" width="164" height="164" rx="14" fill="#ffffff" stroke="#10b981" strokeWidth="2" />
          <rect x="64" y="46" width="124" height="106" rx="8" fill="#ecfdf5" stroke="#10b981" strokeWidth="2" />
          <rect x="76" y="58" width="24" height="24" rx="4" fill="#0f172a" />
          <rect x="152" y="58" width="24" height="24" rx="4" fill="#0f172a" />
          <rect x="76" y="116" width="24" height="24" rx="4" fill="#0f172a" />
          <circle cx="126" cy="99" r="14" fill="#10b981" />
          <text x="126" y="103" textAnchor="middle" fontSize="10" fontWeight="800" fill="#ffffff">
            WA
          </text>
          <text x="126" y="175" textAnchor="middle" fontSize="11" fontWeight="800" fill="#065f46">
            CHAT ON WHATSAPP
          </text>
          <path d="M236 110 H352" stroke="#10b981" strokeWidth="3" strokeDasharray="6 6" />
          <polygon points="352,103 366,110 352,117" fill="#10b981" />
          <rect x="384" y="26" width="214" height="168" rx="18" fill="#ffffff" stroke="#cbd5e1" strokeWidth="2" />
          <text x="491" y="56" textAnchor="middle" fontSize="11" fontWeight="800" fill="#047857">
            PRE-FILLED MESSAGE
          </text>
          <rect x="404" y="72" width="174" height="58" rx="10" fill="#ecfdf5" stroke="#a7f3d0" />
          <text x="491" y="96" textAnchor="middle" fontSize="11" fontWeight="600" fill="#0f172a">
            &ldquo;Salam, mujhe rates aur
          </text>
          <text x="491" y="114" textAnchor="middle" fontSize="11" fontWeight="600" fill="#0f172a">
            menu details chahiye.&rdquo;
          </text>
          <rect x="424" y="144" width="134" height="32" rx="8" fill="#10b981" />
          <text x="491" y="164" textAnchor="middle" fontSize="12" fontWeight="700" fill="#ffffff">
            Open Chat Directly
          </text>
        </svg>
      )}

      {illustration.type === 'logo-qr' && (
        <svg
          viewBox="0 0 640 220"
          role="img"
          aria-label={illustration.alt}
          className="w-full h-auto max-h-56"
        >
          <title>{illustration.alt}</title>
          <rect width="640" height="220" rx="16" fill="#f8fafc" />
          <rect x="44" y="28" width="164" height="164" rx="14" fill="#ffffff" stroke="#2563eb" strokeWidth="2" />
          <rect x="64" y="42" width="124" height="124" rx="8" fill="#eff6ff" stroke="#cbd5e1" />
          <rect x="74" y="52" width="24" height="24" rx="4" fill="#0f172a" />
          <rect x="154" y="52" width="24" height="24" rx="4" fill="#0f172a" />
          <rect x="74" y="132" width="24" height="24" rx="4" fill="#0f172a" />
          <rect x="108" y="86" width="36" height="36" rx="8" fill="#ffffff" stroke="#2563eb" strokeWidth="2" />
          <text x="126" y="109" textAnchor="middle" fontSize="12" fontWeight="800" fill="#1d4ed8">
            LOGO
          </text>
          <text x="126" y="182" textAnchor="middle" fontSize="11" fontWeight="700" fill="#1e293b">
            Safe 20% Center Zone
          </text>
          <rect x="242" y="34" width="356" height="152" rx="14" fill="#ffffff" stroke="#cbd5e1" strokeWidth="2" />
          <text x="420" y="64" textAnchor="middle" fontSize="13" fontWeight="800" fill="#0f172a">
            Brand Logo Safety Rules
          </text>
          <text x="420" y="94" textAnchor="middle" fontSize="12" fill="#334155">
            1. Error Correction Level Q (25%) or H (30%)
          </text>
          <text x="420" y="122" textAnchor="middle" fontSize="12" fill="#334155">
            2. Logo Width Between 16% and 24%
          </text>
          <text x="420" y="150" textAnchor="middle" fontSize="12" fill="#047857" fontWeight="700">
            3. White Clearance Padding Around Logo
          </text>
        </svg>
      )}

      <figcaption className="mt-2.5 text-xs text-slate-500 dark:text-slate-400 text-center">
        {illustration.alt}
      </figcaption>
    </figure>
  );
}

export function BlogPage({
  slug,
  initialLang = 'all',
  onNavigate,
  onStartGeneratorWithType,
  adsenseEnabled = true,
  t,
}: BlogPageProps) {
  const [searchParams] = useSearchParams();
  const [category, setCategory] = useState<string>('All');
  const [copiedArticle, setCopiedArticle] = useState(false);

  const langParam = searchParams.get('lang');
  const languageFilter: BlogLanguageFilter =
    initialLang !== 'all'
      ? initialLang
      : langParam === 'roman-urdu'
        ? 'ur-Latn'
        : langParam === 'english'
          ? 'en'
          : 'all';

  const handleLanguageFilterChange = (nextLang: BlogLanguageFilter) => {
    if (nextLang === 'ur-Latn') {
      onNavigate('/blog/roman-urdu');
    } else if (nextLang === 'en') {
      onNavigate('/blog');
    } else {
      onNavigate('/blog');
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const activePost: BlogPost | undefined = slug
    ? BLOG_POSTS.find((p) => p.slug === slug)
    : undefined;

  if (slug && !activePost) {
    return <NotFoundPage onNavigate={onNavigate} />;
  }

  if (activePost) {
    const isRomanUrdu = activePost.language === 'ur-Latn';
    const keyTakeawaysHeading = isRomanUrdu ? 'Khaas baatein' : 'Key takeaways';
    const tocHeading = isRomanUrdu ? 'Mazmoon ki fehrist' : 'Table of contents';
    const faqHeading = isRomanUrdu
      ? 'Aksar poochay jane wale sawalat'
      : 'Frequently asked questions';
    const relatedHeading = isRomanUrdu ? 'Mutaliq articles' : 'Related articles';

    const articleUrl = `https://qrbloom.online/blog/${activePost.slug}`;
    const handleCopyArticleUrl = async () => {
      try {
        await navigator.clipboard.writeText(articleUrl);
        setCopiedArticle(true);
        setTimeout(() => setCopiedArticle(false), 1800);
      } catch {
        // Ignore clipboard failures
      }
    };

    const tocItems = activePost.sections
      .filter((sec) => Boolean(sec.id))
      .map((sec) => ({ id: sec.id as string, label: sec.heading }));

    if (activePost.conclusion) {
      tocItems.push({ id: 'conclusion', label: activePost.conclusion.heading });
    }
    if (activePost.faqs && activePost.faqs.length > 0) {
      tocItems.push({ id: 'faq', label: faqHeading });
    }

    const relatedPosts = (activePost.relatedSlugs || [])
      .map((relSlug) => BLOG_POSTS.find((p) => p.slug === relSlug))
      .filter((p): p is BlogPost => Boolean(p));

    return (
      <article className="py-10 sm:py-14">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
          <button
            type="button"
            onClick={() => {
              onNavigate('/blog');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            className="inline-flex items-center gap-2 text-sm font-semibold text-blue-600 dark:text-blue-400 hover:text-blue-800 dark:hover:text-blue-300 cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>{t.backToBlog}</span>
          </button>

          <header className="space-y-3 border-b border-slate-200 dark:border-slate-800 pb-6">
            <div className="flex flex-wrap items-center gap-x-2 gap-y-1.5 text-xs text-slate-500 dark:text-slate-400">
              <span className="font-semibold text-blue-700 dark:text-blue-400">
                {activePost.category}
              </span>
              {activePost.languageBadge && (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="inline-flex items-center gap-1 text-emerald-700 dark:text-emerald-400 font-semibold">
                    <Globe className="w-3 h-3" aria-hidden="true" />
                    <span>{activePost.languageBadge}</span>
                  </span>
                </>
              )}
              <span aria-hidden="true">·</span>
              <span>By {activePost.author}</span>
              <span aria-hidden="true">·</span>
              <span>Published {activePost.publishedDate}</span>
              {activePost.updatedDate && (
                <>
                  <span aria-hidden="true">·</span>
                  <span>Updated {activePost.updatedDate}</span>
                </>
              )}
              <span aria-hidden="true">·</span>
              <span>{activePost.readTime}</span>
            </div>
            <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-slate-900 dark:text-slate-50 text-balance leading-tight">
              {activePost.title}
            </h1>
            <p className="text-base sm:text-lg text-slate-600 dark:text-slate-300 leading-relaxed">
              {activePost.intro || activePost.excerpt}
            </p>
          </header>

          {activePost.illustration && (
            <ArticleIllustration illustration={activePost.illustration} />
          )}

          {activePost.keyTakeaways && activePost.keyTakeaways.length > 0 && (
            <aside
              aria-label={keyTakeawaysHeading}
              className="rounded-2xl border border-emerald-200 dark:border-emerald-900/60 bg-emerald-50/60 dark:bg-emerald-950/30 p-5 sm:p-6 space-y-3"
            >
              <h2 className="text-base sm:text-lg font-bold text-emerald-950 dark:text-emerald-200 flex items-center gap-2">
                <CheckCircle2 className="w-5 h-5 text-emerald-600 dark:text-emerald-400 shrink-0" />
                <span>{keyTakeawaysHeading}</span>
              </h2>
              <ul className="space-y-2 text-sm sm:text-base text-slate-700 dark:text-slate-300">
                {activePost.keyTakeaways.map((point, idx) => (
                  <li key={idx} className="flex items-start gap-2.5">
                    <span className="mt-2 w-1.5 h-1.5 rounded-full bg-emerald-600 dark:bg-emerald-400 shrink-0" />
                    <span>{point}</span>
                  </li>
                ))}
              </ul>
            </aside>
          )}

          {tocItems.length > 0 && (
            <nav
              aria-label={tocHeading}
              className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/60 p-5 space-y-3"
            >
              <div className="text-sm font-bold text-slate-900 dark:text-slate-100 flex items-center gap-2">
                <ListOrdered className="w-4 h-4 text-blue-600 dark:text-blue-400" />
                <span>{tocHeading}</span>
              </div>
              <ol className="list-decimal pl-5 space-y-1.5 text-sm text-slate-700 dark:text-slate-300">
                {tocItems.map((item) => (
                  <li key={item.id}>
                    <a
                      href={`#${item.id}`}
                      className="text-blue-700 dark:text-blue-400 hover:underline font-medium"
                    >
                      {item.label}
                    </a>
                  </li>
                ))}
              </ol>
            </nav>
          )}

          <div className="space-y-8">
            {activePost.sections.map((sec) => (
              <section
                key={sec.id || sec.heading}
                id={sec.id}
                className="space-y-3.5 scroll-mt-24"
              >
                <h2 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-slate-100">
                  {sec.heading}
                </h2>

                {sec.paragraphs?.map((p, idx) => (
                  <p
                    key={`p-${idx}`}
                    className="text-base text-slate-700 dark:text-slate-300 leading-relaxed"
                  >
                    {p}
                  </p>
                ))}

                {sec.segments?.map((segLine, idx) => (
                  <p
                    key={`seg-${idx}`}
                    className="text-base text-slate-700 dark:text-slate-300 leading-relaxed"
                  >
                    {renderTextSegments(segLine)}
                  </p>
                ))}

                {sec.steps && sec.steps.length > 0 && (
                  <ol className="list-decimal pl-5 space-y-2.5 text-sm sm:text-base text-slate-700 dark:text-slate-300">
                    {sec.steps.map((step, i) => (
                      <li key={i} className="leading-relaxed">
                        {step}
                      </li>
                    ))}
                  </ol>
                )}

                {sec.segmentsAfterSteps?.map((segLine, idx) => (
                  <p
                    key={`sas-${idx}`}
                    className="text-base text-slate-700 dark:text-slate-300 leading-relaxed"
                  >
                    {renderTextSegments(segLine)}
                  </p>
                ))}

                {sec.bullets && sec.bullets.length > 0 && (
                  <ul className="list-disc pl-5 space-y-2 text-sm sm:text-base text-slate-700 dark:text-slate-300">
                    {sec.bullets.map((b, i) => (
                      <li key={i} className="leading-relaxed">
                        {Array.isArray(b) ? renderTextSegments(b) : b}
                      </li>
                    ))}
                  </ul>
                )}

                {sec.segmentsAfterBullets?.map((segLine, idx) => (
                  <p
                    key={`sab-${idx}`}
                    className="text-base text-slate-700 dark:text-slate-300 leading-relaxed"
                  >
                    {renderTextSegments(segLine)}
                  </p>
                ))}

                {sec.subsections && sec.subsections.length > 0 && (
                  <div className="space-y-4 pt-1">
                    {sec.subsections.map((sub, sIdx) => (
                      <div key={sIdx} className="space-y-2">
                        <h3 className="text-lg font-bold text-slate-900 dark:text-slate-100">
                          {sub.heading}
                        </h3>
                        {sub.segments?.map((segLine, pIdx) => (
                          <p
                            key={pIdx}
                            className="text-base text-slate-700 dark:text-slate-300 leading-relaxed"
                          >
                            {renderTextSegments(segLine)}
                          </p>
                        ))}
                        {sub.bullets && sub.bullets.length > 0 && (
                          <ul className="list-disc pl-5 space-y-2 text-sm sm:text-base text-slate-700 dark:text-slate-300">
                            {sub.bullets.map((b, bIdx) => (
                              <li key={bIdx} className="leading-relaxed">
                                {Array.isArray(b) ? renderTextSegments(b) : b}
                              </li>
                            ))}
                          </ul>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </section>
            ))}

            {activePost.conclusion && (
              <section id="conclusion" className="space-y-3 scroll-mt-24">
                <h2 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-slate-100">
                  {activePost.conclusion.heading}
                </h2>
                {activePost.conclusion.segments.map((segLine, idx) => (
                  <p
                    key={idx}
                    className="text-base text-slate-700 dark:text-slate-300 leading-relaxed"
                  >
                    {renderTextSegments(segLine)}
                  </p>
                ))}
              </section>
            )}
          </div>

          <div className="p-6 sm:p-8 rounded-2xl bg-blue-50/70 dark:bg-blue-950/40 border border-blue-100 dark:border-blue-900 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div>
              <h2 className="text-lg font-bold text-slate-900 dark:text-slate-100">
                {activePost.cta ? activePost.cta.heading : 'Try this directly in QRBloom'}
              </h2>
              <p className="text-sm text-slate-600 dark:text-slate-300">
                {activePost.cta
                  ? activePost.cta.description
                  : 'Generate your custom QR code free in seconds—no login needed.'}
              </p>
            </div>
            {activePost.cta ? (
              <Link
                to={activePost.cta.to}
                onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
                className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-xl transition-colors shrink-0"
              >
                <span>{activePost.cta.buttonLabel}</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            ) : (
              <button
                type="button"
                onClick={() => onStartGeneratorWithType(activePost.recommendedQrType)}
                className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-xl transition-colors shrink-0 cursor-pointer"
              >
                <span>Open Generator</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            )}
          </div>

          {activePost.faqs && activePost.faqs.length > 0 && (
            <section id="faq" className="space-y-4 pt-2 scroll-mt-24">
              <h2 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-slate-100">
                {faqHeading}
              </h2>
              <div className="space-y-3">
                {activePost.faqs.map((faq, idx) => (
                  <div
                    key={idx}
                    className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 sm:p-5 space-y-1.5"
                  >
                    <h3 className="text-base font-bold text-slate-900 dark:text-slate-100">
                      {faq.q}
                    </h3>
                    <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed">
                      {faq.a}
                    </p>
                  </div>
                ))}
              </div>
            </section>
          )}

          <AdBanner slotId="blog-article-mid" placement="between" enabled={adsenseEnabled} />

          {/* Social Share Bar at End of Article */}
          <div className="p-5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/60 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-400">
              Share this guide
            </span>
            <div className="flex flex-wrap items-center gap-2">
              <a
                href={`https://wa.me/?text=${encodeURIComponent(`${activePost.title} – ${articleUrl}`)}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-emerald-700 dark:text-emerald-300 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 hover:border-emerald-400 rounded-lg transition-colors"
              >
                <MessageCircle className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Share via WhatsApp</span>
              </a>
              <a
                href={`https://t.me/share/url?url=${encodeURIComponent(articleUrl)}&text=${encodeURIComponent(activePost.title)}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-blue-700 dark:text-blue-300 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 hover:border-blue-400 rounded-lg transition-colors"
              >
                <Send className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Share via Telegram</span>
              </a>
              <a
                href={`https://twitter.com/intent/tweet?url=${encodeURIComponent(articleUrl)}&text=${encodeURIComponent(activePost.title)}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-slate-700 dark:text-slate-200 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 hover:border-slate-400 rounded-lg transition-colors"
              >
                <Share2 className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Post on X</span>
              </a>
              <a
                href={`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(articleUrl)}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-blue-700 dark:text-blue-300 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 hover:border-blue-400 rounded-lg transition-colors"
              >
                <Share2 className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Post on Facebook</span>
              </a>
              <button
                type="button"
                onClick={handleCopyArticleUrl}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-slate-700 dark:text-slate-200 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 hover:border-blue-400 rounded-lg transition-colors cursor-pointer"
              >
                {copiedArticle ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-emerald-600" aria-hidden="true" />
                    <span className="text-emerald-700 dark:text-emerald-400">Link Copied</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Copy Article Link</span>
                  </>
                )}
              </button>
            </div>
          </div>

          {relatedPosts.length > 0 && (
            <section aria-label={relatedHeading} className="pt-2 space-y-4">
              <h2 className="text-xl font-bold text-slate-900 dark:text-slate-100 flex items-center gap-2">
                <BookOpen className="w-5 h-5 text-blue-600 dark:text-blue-400" />
                <span>{relatedHeading}</span>
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {relatedPosts.map((rel) => (
                  <div
                    key={rel.slug}
                    className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 flex flex-col justify-between gap-2 hover:border-blue-300 dark:hover:border-blue-700 transition-colors"
                  >
                    <div className="space-y-1.5">
                      <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                        <span className="font-semibold text-blue-700 dark:text-blue-400">
                          {rel.category}
                        </span>
                        {rel.languageBadge && (
                          <>
                            <span aria-hidden="true">·</span>
                            <span className="text-emerald-700 dark:text-emerald-400 font-semibold">
                              {rel.languageBadge}
                            </span>
                          </>
                        )}
                        <span aria-hidden="true">·</span>
                        <span>{rel.readTime}</span>
                      </div>
                      <h3 className="text-sm sm:text-base font-bold text-slate-900 dark:text-slate-100 leading-snug">
                        <Link
                          to={`/blog/${rel.slug}`}
                          onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
                          className="hover:text-blue-700 dark:hover:text-blue-400 transition-colors"
                        >
                          {rel.title}
                        </Link>
                      </h3>
                    </div>
                    <p className="text-xs text-slate-600 dark:text-slate-400 line-clamp-2">
                      {rel.excerpt}
                    </p>
                  </div>
                ))}
              </div>
            </section>
          )}
        </div>
      </article>
    );
  }

  const filteredPosts = BLOG_POSTS.filter((p) => {
    const matchesCategory = category === 'All' || p.category === category;
    const matchesLang =
      languageFilter === 'all' || (p.language || 'en') === languageFilter;
    return matchesCategory && matchesLang;
  });

  return (
    <div className="py-10 sm:py-14">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-5">
          <div className="max-w-3xl space-y-3">
            <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-slate-900 dark:text-slate-50 text-balance">
              {initialLang === 'ur-Latn' ? 'Roman Urdu QR Code Guides' : t.title}
            </h1>
            <p className="text-base text-slate-600 dark:text-slate-300 leading-relaxed">
              {initialLang === 'ur-Latn'
                ? 'Read easy, step-by-step tutorials in Roman Urdu covering free static QR code creation, guest WiFi sharing, WhatsApp chat links, UPI payments, and safe logo placement.'
                : t.subtitle}
            </p>
            <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
              QRBloom Editorial &amp; Print Standards Desk · Tested on iOS &amp; Android Cameras
            </p>
          </div>
          <Link
            to="/guides"
            onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
            className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-semibold text-blue-700 dark:text-blue-300 bg-blue-50 dark:bg-blue-950/60 hover:bg-blue-100 dark:hover:bg-blue-900/60 border border-blue-200 dark:border-blue-800 rounded-xl transition-colors shrink-0 w-fit"
          >
            <BookOpen className="w-4 h-4 shrink-0" />
            <span>Field Guides &amp; Print Lab</span>
            <ArrowRight className="w-4 h-4 shrink-0" />
          </Link>
        </div>

        {/* Language + Category Filters */}
        <div className="flex flex-col sm:flex-row sm:items-center gap-3 justify-between">
          <div
            role="tablist"
            aria-label="Filter articles by language"
            className="flex flex-wrap items-center gap-1.5 p-1.5 bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl w-fit"
          >
            {(
              [
                { id: 'all', label: 'All' },
                { id: 'en', label: 'English' },
                { id: 'ur-Latn', label: 'Roman Urdu' },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={languageFilter === tab.id}
                onClick={() => handleLanguageFilterChange(tab.id)}
                className={`px-3.5 py-1.5 text-xs sm:text-sm font-medium rounded-lg transition-colors cursor-pointer inline-flex items-center gap-1.5 ${
                  languageFilter === tab.id
                    ? 'bg-white dark:bg-slate-800 text-emerald-700 dark:text-emerald-300 shadow-xs font-semibold'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                {tab.id === 'ur-Latn' && <Globe className="w-3.5 h-3.5" aria-hidden="true" />}
                <span>{tab.label}</span>
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-1.5 p-1.5 bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl w-fit">
            {BLOG_CATEGORIES.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setCategory(cat)}
                className={`px-3.5 py-1.5 text-xs sm:text-sm font-medium rounded-lg transition-colors cursor-pointer ${
                  category === cat
                    ? 'bg-white dark:bg-slate-800 text-blue-700 dark:text-blue-300 shadow-xs font-semibold'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        {/* Articles Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredPosts.map((post) => (
            <article
              key={post.slug}
              className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm p-6 flex flex-col justify-between gap-5 hover:border-blue-300 dark:hover:border-blue-700 transition-colors"
            >
              <div className="space-y-2.5">
                <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                  <span className="font-semibold text-blue-700 dark:text-blue-400">
                    {post.category}
                  </span>
                  {post.languageBadge && (
                    <>
                      <span aria-hidden="true">·</span>
                      <span className="text-emerald-700 dark:text-emerald-400 font-semibold">
                        {post.languageBadge}
                      </span>
                    </>
                  )}
                  <span aria-hidden="true">·</span>
                  <span>{post.readTime}</span>
                  <span aria-hidden="true">·</span>
                  <span>{post.publishedDate}</span>
                </div>
                <h2 className="text-lg font-bold text-slate-900 dark:text-slate-100 leading-snug">
                  <Link
                    to={`/blog/${post.slug}`}
                    onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
                    className="hover:text-blue-700 dark:hover:text-blue-400 transition-colors"
                  >
                    {post.title}
                  </Link>
                </h2>
                <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                  {post.excerpt}
                </p>
              </div>

              <div>
                <Link
                  to={`/blog/${post.slug}`}
                  onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
                  className="inline-flex items-center gap-1.5 text-sm font-semibold text-blue-600 dark:text-blue-400 hover:text-blue-800 dark:hover:text-blue-300 transition-colors"
                >
                  <span>{post.readLabel}</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
            </article>
          ))}
        </div>

        <AdBanner slotId="blog-index-bottom" placement="between" enabled={adsenseEnabled} />
      </div>
    </div>
  );
}
