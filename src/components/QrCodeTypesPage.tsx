import { Link } from 'react-router-dom';
import {
  AlignLeft,
  ArrowRight,
  Calendar,
  Coins,
  Contact,
  CreditCard,
  Facebook,
  FileUp,
  Ghost,
  IndianRupee,
  Instagram,
  Link as LinkIcon,
  Linkedin,
  Mail,
  MapPin,
  MessageCircle,
  MessageSquare,
  Music2,
  Phone,
  QrCode,
  Send,
  Share2,
  Smartphone,
  Star,
  Twitter,
  Video,
  Wifi,
  Youtube,
} from 'lucide-react';
import { QRType } from '../types/qr';
import { QR_FORMAT_COUNT } from '../data/formatCatalog';

interface TypeCardItem {
  id: string;
  name: string;
  description: string;
  to: string;
  actionLabel: string;
  icon: React.ComponentType<{ className?: string }>;
  accentClass: string;
}

const DEDICATED_TYPE_CARDS: TypeCardItem[] = [
  {
    id: 'url',
    name: 'Website Link & URL QR',
    description: 'Link printed flyers, packaging, or posters straight to any live webpage without expiring redirects.',
    to: '/url-qr-code-generator',
    actionLabel: 'Open URL QR Guide & Tool',
    icon: LinkIcon,
    accentClass: 'bg-blue-50 text-blue-600 dark:bg-blue-950/60 dark:text-blue-400',
  },
  {
    id: 'text',
    name: 'Plain Text QR',
    description: 'Store notes, serial numbers, coupon codes, or offline instructions directly inside the pattern.',
    to: '/text-qr-code-generator',
    actionLabel: 'Open Text QR Guide & Tool',
    icon: AlignLeft,
    accentClass: 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300',
  },
  {
    id: 'wifi',
    name: 'Guest WiFi QR',
    description: 'Let guests join WPA, WPA2, or WPA3 wireless networks in one scan without typing long passwords.',
    to: '/wifi-qr-code-generator',
    actionLabel: 'Open WiFi QR Guide & Tool',
    icon: Wifi,
    accentClass: 'bg-emerald-50 text-emerald-600 dark:bg-emerald-950/60 dark:text-emerald-400',
  },
  {
    id: 'whatsapp',
    name: 'WhatsApp Chat QR',
    description: 'Start direct customer WhatsApp conversations with a custom pre-filled welcome message.',
    to: '/whatsapp-qr-code-generator',
    actionLabel: 'Open WhatsApp QR Guide & Tool',
    icon: MessageCircle,
    accentClass: 'bg-emerald-50 text-emerald-600 dark:bg-emerald-950/60 dark:text-emerald-400',
  },
  {
    id: 'upi',
    name: 'UPI Payment QR',
    description: 'Collect cashless payments across GPay, PhonePe, Paytm, and BHIM with optional fixed amounts.',
    to: '/upi-qr-code-generator',
    actionLabel: 'Open UPI QR Guide & Tool',
    icon: IndianRupee,
    accentClass: 'bg-blue-50 text-blue-600 dark:bg-blue-950/60 dark:text-blue-400',
  },
  {
    id: 'vcard',
    name: 'vCard Business Card QR',
    description: 'Share your name, mobile, email, role, company, and address for one-tap contact saving.',
    to: '/vcard-qr-code-generator',
    actionLabel: 'Open vCard QR Guide & Tool',
    icon: Contact,
    accentClass: 'bg-blue-50 text-blue-600 dark:bg-blue-950/60 dark:text-blue-400',
  },
  {
    id: 'email',
    name: 'Pre-Filled Email QR',
    description: 'Open the scanner’s mail app with recipient email, subject tag, and starter message ready.',
    to: '/email-qr-code-generator',
    actionLabel: 'Open Email QR Guide & Tool',
    icon: Mail,
    accentClass: 'bg-blue-50 text-blue-600 dark:bg-blue-950/60 dark:text-blue-400',
  },
  {
    id: 'phone',
    name: 'Phone Call Dialer QR',
    description: 'Trigger a one-tap dial prompt on mobile phones for storefronts, clinics, and service vehicles.',
    to: '/phone-qr-code-generator',
    actionLabel: 'Open Phone QR Guide & Tool',
    icon: Phone,
    accentClass: 'bg-emerald-50 text-emerald-600 dark:bg-emerald-950/60 dark:text-emerald-400',
  },
  {
    id: 'sms',
    name: 'SMS Text Message QR',
    description: 'Open native SMS messaging with your target number and a starter opt-in or RSVP text.',
    to: '/sms-qr-code-generator',
    actionLabel: 'Open SMS QR Guide & Tool',
    icon: MessageSquare,
    accentClass: 'bg-blue-50 text-blue-600 dark:bg-blue-950/60 dark:text-blue-400',
  },
  {
    id: 'geo',
    name: 'GPS Location Map Pin QR',
    description: 'Pinpoint exact latitude and longitude entrances for weddings, warehouses, and outdoor events.',
    to: '/location-qr-code-generator',
    actionLabel: 'Open Location QR Guide & Tool',
    icon: MapPin,
    accentClass: 'bg-emerald-50 text-emerald-600 dark:bg-emerald-950/60 dark:text-emerald-400',
  },
  {
    id: 'googlemaps',
    name: 'Google Review QR',
    description: 'Route customers straight to your Google Business star-rating prompt via link or Place ID.',
    to: '/google-review-qr-code-generator',
    actionLabel: 'Open Google Review QR Guide & Tool',
    icon: Star,
    accentClass: 'bg-amber-50 text-amber-600 dark:bg-amber-950/60 dark:text-amber-400',
  },
  {
    id: 'instagram',
    name: 'Instagram Profile QR',
    description: 'Turn physical signage and hangtags into profile visits with an optional center Instagram icon.',
    to: '/instagram-qr-code-generator',
    actionLabel: 'Open Instagram QR Guide & Tool',
    icon: Instagram,
    accentClass: 'bg-pink-50 text-pink-600 dark:bg-pink-950/60 dark:text-pink-400',
  },
  {
    id: 'youtube',
    name: 'YouTube Video & Channel QR',
    description: 'Send readers straight to product assembly clips, classroom explainers, or channel playlists.',
    to: '/youtube-qr-code-generator',
    actionLabel: 'Open YouTube QR Guide & Tool',
    icon: Youtube,
    accentClass: 'bg-red-50 text-red-600 dark:bg-red-950/60 dark:text-red-400',
  },
  {
    id: 'appstore',
    name: 'App Store & Play Store QR',
    description: 'Link buyers directly to Apple App Store or Google Play listings from boxes and kiosks.',
    to: '/app-store-qr-code-generator',
    actionLabel: 'Open App Store QR Guide & Tool',
    icon: Smartphone,
    accentClass: 'bg-blue-50 text-blue-600 dark:bg-blue-950/60 dark:text-blue-400',
  },
  {
    id: 'pdfmenu',
    name: 'PDF & Restaurant Menu QR',
    description: 'Share hosted PDF menus, digital catalogs, or local browser documents for table tents.',
    to: '/pdf-menu-qr-code-generator',
    actionLabel: 'Open PDF & Menu QR Guide & Tool',
    icon: FileUp,
    accentClass: 'bg-emerald-50 text-emerald-600 dark:bg-emerald-950/60 dark:text-emerald-400',
  },
  {
    id: 'telegram',
    name: 'Telegram Channel & Chat QR',
    description: 'Link flyers and community cards to your public Telegram handle, group, or invite link.',
    to: '/telegram-qr-code-generator',
    actionLabel: 'Open Telegram QR Guide & Tool',
    icon: Send,
    accentClass: 'bg-blue-50 text-blue-600 dark:bg-blue-950/60 dark:text-blue-400',
  },
  {
    id: 'meeting',
    name: 'Zoom, Meet & Teams Video QR',
    description: 'Let attendees scan room posters or calendar handouts to launch virtual meetings quickly.',
    to: '/zoom-meeting-qr-code-generator',
    actionLabel: 'Open Zoom & Meet QR Guide & Tool',
    icon: Video,
    accentClass: 'bg-blue-50 text-blue-600 dark:bg-blue-950/60 dark:text-blue-400',
  },
  {
    id: 'paypal',
    name: 'PayPal Checkout QR',
    description: 'Create PayPal.Me payment links with preset currency and fixed checkout amount.',
    to: '/paypal-qr-code-generator',
    actionLabel: 'Open PayPal QR Guide & Tool',
    icon: CreditCard,
    accentClass: 'bg-blue-50 text-blue-600 dark:bg-blue-950/60 dark:text-blue-400',
  },
  {
    id: 'crypto',
    name: 'Bitcoin & Crypto Wallet QR',
    description: 'Encode Bitcoin, Ethereum, Solana, or USDT wallet addresses with optional transfer amount.',
    to: '/crypto-wallet-qr-code-generator',
    actionLabel: 'Open Crypto QR Guide & Tool',
    icon: Coins,
    accentClass: 'bg-amber-50 text-amber-600 dark:bg-amber-950/60 dark:text-amber-400',
  },
  {
    id: 'event',
    name: 'Calendar Event (iCalendar) QR',
    description: 'Encode event title, date, start/end times, and venue so guests save schedules in one scan.',
    to: '/event-qr-code-generator',
    actionLabel: 'Open Event QR Guide & Tool',
    icon: Calendar,
    accentClass: 'bg-emerald-50 text-emerald-600 dark:bg-emerald-950/60 dark:text-emerald-400',
  },
  {
    id: 'socialmedia',
    name: 'Social Media Channels Studio',
    description: 'Switch between Instagram, YouTube, Facebook, TikTok, X, LinkedIn, and Snapchat in one workspace.',
    to: '/social-media-qr-code-generator',
    actionLabel: 'Open Social Media QR Guide & Tool',
    icon: Share2,
    accentClass: 'bg-pink-50 text-pink-600 dark:bg-pink-950/60 dark:text-pink-400',
  },
];

const SOCIAL_CHANNEL_SHORTCUTS: TypeCardItem[] = [
  {
    id: 'facebook' as QRType,
    name: 'Facebook Page QR',
    description: 'Connect offline menus and signage straight to your Facebook page with a center emblem.',
    to: '/social-media-qr-code-generator?platform=facebook',
    actionLabel: 'Open Facebook in Social Studio',
    icon: Facebook,
    accentClass: 'bg-blue-50 text-blue-600 dark:bg-blue-950/60 dark:text-blue-400',
  },
  {
    id: 'tiktok' as QRType,
    name: 'TikTok Profile QR',
    description: 'Send shoppers and event visitors straight to your short-form video handle in one scan.',
    to: '/social-media-qr-code-generator?platform=tiktok',
    actionLabel: 'Open TikTok in Social Studio',
    icon: Music2,
    accentClass: 'bg-slate-100 text-slate-800 dark:bg-slate-800 dark:text-slate-200',
  },
  {
    id: 'twitter' as QRType,
    name: 'X (Twitter) Profile QR',
    description: 'Turn speaker slides and badges into one-scan X account follows.',
    to: '/social-media-qr-code-generator?platform=twitter',
    actionLabel: 'Open X Profile in Social Studio',
    icon: Twitter,
    accentClass: 'bg-slate-100 text-slate-800 dark:bg-slate-800 dark:text-slate-200',
  },
  {
    id: 'linkedin' as QRType,
    name: 'LinkedIn Profile QR',
    description: 'Upgrade resumes, name badges, and conference booths with a scannable LinkedIn link.',
    to: '/social-media-qr-code-generator?platform=linkedin',
    actionLabel: 'Open LinkedIn in Social Studio',
    icon: Linkedin,
    accentClass: 'bg-blue-50 text-blue-600 dark:bg-blue-950/60 dark:text-blue-400',
  },
  {
    id: 'snapchat' as QRType,
    name: 'Snapchat Username QR',
    description: 'Share your Snapchat add-friend profile URL inside a custom printable QR frame.',
    to: '/social-media-qr-code-generator?platform=snapchat',
    actionLabel: 'Open Snapchat in Social Studio',
    icon: Ghost,
    accentClass: 'bg-amber-50 text-amber-600 dark:bg-amber-950/60 dark:text-amber-400',
  },
];

const scrollToTop = () => window.scrollTo({ top: 0, behavior: 'smooth' });

export function QrCodeTypesPage() {
  return (
    <div className="py-10 sm:py-14">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
        <div className="max-w-3xl space-y-3 border-b border-slate-200 dark:border-slate-800 pb-7">
          <div className="inline-flex items-center gap-2 text-xs font-semibold text-blue-700 dark:text-blue-400">
            <QrCode className="w-4 h-4" />
            <span>{QR_FORMAT_COUNT} Static QR Formats · Browser-Private</span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-slate-900 dark:text-slate-50 text-balance">
            All QR Code Types &amp; Generators
          </h1>
          <p className="text-base sm:text-lg text-slate-600 dark:text-slate-300 leading-relaxed">
            Explore every QR format supported in QRBloom—each with its own focused workspace, step-by-step setup guide, print tips, and FAQs. Every code is built statically inside your browser with zero expiration or login.
          </p>
        </div>

        {/* Dedicated Generator Pages (21) */}
        <section className="space-y-5">
          <div className="space-y-1">
            <h2 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
              Dedicated QR Generators &amp; Full Guides
            </h2>
            <p className="text-sm text-slate-600 dark:text-slate-400">
              Each workspace below opens ready for that exact data format along with best-practice tips, common mistakes, and FAQs.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {DEDICATED_TYPE_CARDS.map((card) => {
              const Icon = card.icon;
              return (
                <div
                  key={card.id}
                  className="p-5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 flex flex-col justify-between gap-4 hover:border-blue-400/80 dark:hover:border-blue-700 transition-colors shadow-xs"
                >
                  <div className="space-y-2.5">
                    <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${card.accentClass}`}>
                      <Icon className="w-5 h-5" />
                    </div>
                    <h3 className="text-base font-bold text-slate-900 dark:text-slate-100">
                      {card.name}
                    </h3>
                    <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                      {card.description}
                    </p>
                  </div>
                  <div>
                    <Link
                      to={card.to}
                      onClick={scrollToTop}
                      className="inline-flex items-center gap-1.5 text-sm font-semibold text-blue-700 dark:text-blue-400 hover:underline"
                    >
                      <span>{card.actionLabel}</span>
                      <ArrowRight className="w-4 h-4 shrink-0" />
                    </Link>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* Additional Social Platform Shortcuts (5) */}
        <section className="space-y-5">
          <div className="space-y-1">
            <h2 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
              Additional Channels in Social Media Studio
            </h2>
            <p className="text-sm text-slate-600 dark:text-slate-400">
              Open our dedicated Social Media QR studio pre-selected for Facebook, TikTok, X, LinkedIn, or Snapchat.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {SOCIAL_CHANNEL_SHORTCUTS.map((card) => {
              const Icon = card.icon;
              return (
                <div
                  key={card.id}
                  className="p-5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/70 flex flex-col justify-between gap-4 hover:border-emerald-400/80 dark:hover:border-emerald-700 transition-colors"
                >
                  <div className="space-y-2.5">
                    <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${card.accentClass}`}>
                      <Icon className="w-5 h-5" />
                    </div>
                    <h3 className="text-base font-bold text-slate-900 dark:text-slate-100">
                      {card.name}
                    </h3>
                    <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                      {card.description}
                    </p>
                  </div>
                  <div>
                    <Link
                      to={card.to}
                      onClick={scrollToTop}
                      className="inline-flex items-center gap-1.5 text-sm font-semibold text-emerald-700 dark:text-emerald-400 hover:underline"
                    >
                      <span>{card.actionLabel}</span>
                      <ArrowRight className="w-4 h-4 shrink-0" />
                    </Link>
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      </div>
    </div>
  );
}
