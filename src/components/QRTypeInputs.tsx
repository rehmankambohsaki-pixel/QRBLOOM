import { useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Link as LinkIcon,
  AlignLeft,
  Wifi,
  MessageCircle,
  Send,
  Mail,
  Phone,
  Contact,
  IndianRupee,
  Eye,
  EyeOff,
  RotateCcw,
  Sparkles,
  Instagram,
  Youtube,
  Facebook,
  Music2,
  Twitter,
  Linkedin,
  Ghost,
  Smartphone,
  FileUp,
  Calendar,
  Copy,
  Check,
  AlertCircle,
  MessageSquare,
  MapPin,
  Star,
  Video,
  CreditCard,
  Coins,
} from 'lucide-react';
import { QRInputState, QRType, SocialPlatformType } from '../types/qr';
import { getPlatformIconDataUrl } from '../utils/platformIcons';
import { QR_MAX_DIRECT_DATA_CHARS } from '../utils/qrPayload';
import { saveLocalMenuDoc } from '../utils/historyStorage';

interface QRTypeInputsProps {
  activeType: QRType;
  onTypeChange: (type: QRType) => void;
  inputs: QRInputState;
  onChange: (next: QRInputState) => void;
  onApplyPlatformIcon: (iconDataUrl: string | null) => void;
}

const CORE_TABS: {
  id: QRType;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}[] = [
  { id: 'url', label: 'URL', icon: LinkIcon },
  { id: 'text', label: 'Text', icon: AlignLeft },
  { id: 'wifi', label: 'WiFi', icon: Wifi },
  { id: 'whatsapp', label: 'WhatsApp', icon: MessageCircle },
  { id: 'telegram', label: 'Telegram', icon: Send },
  { id: 'sms', label: 'SMS', icon: MessageSquare },
  { id: 'email', label: 'Email', icon: Mail },
  { id: 'phone', label: 'Phone', icon: Phone },
  { id: 'vcard', label: 'vCard', icon: Contact },
  { id: 'upi', label: 'UPI', icon: IndianRupee },
  { id: 'geo', label: 'Geo Location', icon: MapPin },
  { id: 'googlemaps', label: 'Maps Review', icon: Star },
  { id: 'meeting', label: 'Zoom / Meet', icon: Video },
  { id: 'paypal', label: 'PayPal', icon: CreditCard },
  { id: 'crypto', label: 'Crypto', icon: Coins },
  { id: 'appstore', label: 'App Store', icon: Smartphone },
  { id: 'pdfmenu', label: 'PDF / Menu', icon: FileUp },
  { id: 'event', label: 'Event', icon: Calendar },
];

const SOCIAL_TABS: {
  id: SocialPlatformType;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  placeholder: string;
  sample: string;
}[] = [
  {
    id: 'instagram',
    label: 'Instagram',
    icon: Instagram,
    placeholder: '@username or https://instagram.com/username',
    sample: '@qrbloom',
  },
  {
    id: 'youtube',
    label: 'YouTube',
    icon: Youtube,
    placeholder: '@channel or https://youtube.com/@channel',
    sample: '@qrbloom',
  },
  {
    id: 'facebook',
    label: 'Facebook',
    icon: Facebook,
    placeholder: 'page-name or https://facebook.com/page',
    sample: 'qrbloom',
  },
  {
    id: 'tiktok',
    label: 'TikTok',
    icon: Music2,
    placeholder: '@username or https://tiktok.com/@user',
    sample: '@qrbloom',
  },
  {
    id: 'twitter',
    label: 'X (Twitter)',
    icon: Twitter,
    placeholder: '@handle or https://x.com/handle',
    sample: '@qrbloom',
  },
  {
    id: 'linkedin',
    label: 'LinkedIn',
    icon: Linkedin,
    placeholder: 'username or https://linkedin.com/in/username',
    sample: 'qrbloom-studio',
  },
  {
    id: 'snapchat',
    label: 'Snapchat',
    icon: Ghost,
    placeholder: 'username or https://snapchat.com/add/user',
    sample: 'qrbloom',
  },
];

const SOCIAL_IDS = new Set<string>(SOCIAL_TABS.map((s) => s.id));

const CORE_GUIDE_ROUTES: Partial<Record<QRType, { to: string; label: string }>> = {
  url: { to: '/url-qr-code-generator', label: 'Read the guide: URL QR' },
  text: { to: '/text-qr-code-generator', label: 'Read the guide: Text QR' },
  wifi: { to: '/wifi-qr-code-generator', label: 'Read the guide: WiFi QR' },
  whatsapp: { to: '/whatsapp-qr-code-generator', label: 'Read the guide: WhatsApp QR' },
  sms: { to: '/sms-qr-code-generator', label: 'Read the guide: SMS QR' },
  email: { to: '/email-qr-code-generator', label: 'Read the guide: Email QR' },
  phone: { to: '/phone-qr-code-generator', label: 'Read the guide: Phone QR' },
  vcard: { to: '/vcard-qr-code-generator', label: 'Read the guide: vCard QR' },
  upi: { to: '/upi-qr-code-generator', label: 'Read the guide: UPI QR' },
  geo: { to: '/location-qr-code-generator', label: 'Read the guide: Location QR' },
  googlemaps: {
    to: '/google-review-qr-code-generator',
    label: 'Read the guide: Google Review QR',
  },
  appstore: { to: '/app-store-qr-code-generator', label: 'Read the guide: App Store QR' },
  pdfmenu: { to: '/pdf-menu-qr-code-generator', label: 'Read the guide: PDF & Menu QR' },
};

function getCoreGuideLink(activeType: QRType): { to: string; label: string } {
  return (
    CORE_GUIDE_ROUTES[activeType] ?? {
      to: '/qr-code-types',
      label: 'Read the guide: All QR Formats',
    }
  );
}

function getSocialGuideLink(activeType: QRType): { to: string; label: string } {
  if (activeType === 'instagram') {
    return { to: '/instagram-qr-code-generator', label: 'Read the guide: Instagram QR' };
  }
  if (activeType === 'youtube') {
    return { to: '/youtube-qr-code-generator', label: 'Read the guide: YouTube QR' };
  }
  return {
    to: '/blog/qr-code-for-social-media-profiles',
    label: 'Read the guide: Social Media QR',
  };
}

async function compressImageToDataUrl(file: File): Promise<string> {
  const rawUrl = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || ''));
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });

  if (rawUrl.length <= QR_MAX_DIRECT_DATA_CHARS) return rawUrl;

  // Attempt compact WebP/JPEG resize so small menu/flyer thumbnails fit directly inside a QR code
  const img = await new Promise<HTMLImageElement>((resolve, reject) => {
    const i = new Image();
    i.onload = () => resolve(i);
    i.onerror = reject;
    i.src = rawUrl;
  });

  const canvas = document.createElement('canvas');
  const maxDim = 96;
  const scale = Math.min(1, maxDim / Math.max(img.width, img.height));
  canvas.width = Math.max(32, Math.round(img.width * scale));
  canvas.height = Math.max(32, Math.round(img.height * scale));
  const ctx = canvas.getContext('2d');
  if (!ctx) return rawUrl;
  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
  const compact = canvas.toDataURL('image/webp', 0.45);
  return compact.length <= QR_MAX_DIRECT_DATA_CHARS ? compact : rawUrl;
}

export function QRTypeInputs({
  activeType,
  onTypeChange,
  inputs,
  onChange,
  onApplyPlatformIcon,
}: QRTypeInputsProps) {
  const [showWifiPass, setShowWifiPass] = useState(false);
  const [copiedDataLink, setCopiedDataLink] = useState(false);
  const [pdfError, setPdfError] = useState<string | null>(null);
  const pdfFileInputRef = useRef<HTMLInputElement | null>(null);

  const isSocial = SOCIAL_IDS.has(activeType);
  const socialMeta = SOCIAL_TABS.find((s) => s.id === activeType);

  const handleSelectTab = (tabId: QRType) => {
    onTypeChange(tabId);
    if (SOCIAL_IDS.has(tabId)) {
      const sId = tabId as SocialPlatformType;
      if (inputs[sId].includeIcon) {
        onApplyPlatformIcon(getPlatformIconDataUrl(sId));
      }
    } else if (tabId === 'appstore') {
      if (inputs.appstore.includeIcon) {
        onApplyPlatformIcon(getPlatformIconDataUrl(inputs.appstore.platform));
      }
    }
  };

  const handlePdfMenuUpload = async (file: File | undefined) => {
    if (!file) return;
    setPdfError(null);
    const isPdf = file.type === 'application/pdf' || file.name.toLowerCase().endsWith('.pdf');
    const isImg = file.type.startsWith('image/');
    if (!isPdf && !isImg) {
      setPdfError('Please upload a PDF document or an image (PNG, JPG, WebP, SVG).');
      return;
    }
    if (file.size > 10 * 1024 * 1024) {
      setPdfError('File size must be under 10 MB.');
      return;
    }

    const dataUrl = await new Promise<string>((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(String(reader.result || ''));
      reader.onerror = reject;
      reader.readAsDataURL(file);
    });

    const localId = `doc-${Date.now().toString(36)}`;
    saveLocalMenuDoc(localId, {
      fileName: file.name,
      mimeType: file.type || (isPdf ? 'application/pdf' : 'image/png'),
      dataUrl,
    });

    onChange({
      ...inputs,
      pdfmenu: {
        ...inputs.pdfmenu,
        fileName: file.name,
        fileSize: file.size,
        mimeType: file.type || (isPdf ? 'application/pdf' : 'image/png'),
        dataUrl,
        localShareId: localId,
      },
    });
  };

  const handleCompressImageForDirectQR = async () => {
    const file = pdfFileInputRef.current?.files?.[0];
    if (!file || !file.type.startsWith('image/')) return;
    const compact = await compressImageToDataUrl(file);
    onChange({
      ...inputs,
      pdfmenu: {
        ...inputs.pdfmenu,
        dataUrl: compact,
      },
    });
  };

  const loadSample = () => {
    if (isSocial && socialMeta) {
      const sId = activeType as SocialPlatformType;
      onChange({
        ...inputs,
        [sId]: { ...inputs[sId], handleOrUrl: socialMeta.sample },
      });
      if (inputs[sId].includeIcon) {
        onApplyPlatformIcon(getPlatformIconDataUrl(sId));
      }
      return;
    }

    switch (activeType) {
      case 'url':
        onChange({ ...inputs, url: 'https://qrbloom.app' });
        break;
      case 'text':
        onChange({
          ...inputs,
          text: 'Welcome to our Spring Design Showcase! Scan for event schedule and booth map.',
        });
        break;
      case 'wifi':
        onChange({
          ...inputs,
          wifi: {
            ssid: 'StudioGuest_5G',
            password: 'BloomConnect2026',
            encryption: 'WPA',
            hidden: false,
          },
        });
        break;
      case 'whatsapp':
        onChange({
          ...inputs,
          whatsapp: {
            phone: '+1 555 234 5678',
            message: 'Hi! I scanned your QR code and would like to learn more.',
          },
        });
        break;
      case 'telegram':
        onChange({ ...inputs, telegram: { username: '@qrbloom_support' } });
        break;
      case 'sms':
        onChange({
          ...inputs,
          sms: {
            phone: '+1 555 234 5678',
            message: 'INFO: Send me the event details please!',
          },
        });
        break;
      case 'email':
        onChange({
          ...inputs,
          email: {
            to: 'hello@qrbloom.online',
            subject: 'Quick Inquiry',
            body: 'Hello, I found your contact via QR code.',
          },
        });
        break;
      case 'phone':
        onChange({ ...inputs, phone: { phone: '+1 555 987 6543' } });
        break;
      case 'vcard':
        onChange({
          ...inputs,
          vcard: {
            firstName: 'Maya',
            lastName: 'Lin',
            phone: '+1 415 555 0192',
            email: 'maya@northstarstudio.co',
            company: 'Northstar Studio',
            title: 'Product Designer',
            website: 'https://northstarstudio.co',
            address: '420 Market St, San Francisco, CA',
          },
        });
        break;
      case 'upi':
        onChange({
          ...inputs,
          upi: {
            vpa: 'bloomcafe@okicici',
            name: 'Bloom Roasters',
            amount: '250.00',
            note: 'Table 4 Order',
          },
        });
        break;
      case 'geo':
        onChange({
          ...inputs,
          geo: {
            latitude: '37.7749',
            longitude: '-122.4194',
            label: 'Bloom Flagship Studio',
          },
        });
        break;
      case 'googlemaps':
        onChange({
          ...inputs,
          googlemaps: {
            placeOrUrl: 'ChIJN1t_tDeuEmsRUsoyG83frY4',
          },
        });
        break;
      case 'meeting':
        onChange({
          ...inputs,
          meeting: {
            platform: 'zoom',
            urlOrCode: 'https://zoom.us/j/84512904411',
          },
        });
        break;
      case 'paypal':
        onChange({
          ...inputs,
          paypal: {
            usernameOrUrl: 'qrbloomstudio',
            amount: '25',
            currency: 'USD',
          },
        });
        break;
      case 'crypto':
        onChange({
          ...inputs,
          crypto: {
            coin: 'bitcoin',
            address: 'bc1qxy2kgdygjrsqtzq2n0yrf2493p83kkfjhx0wlh',
            amount: '0.0025',
          },
        });
        break;
      case 'appstore':
        onChange({
          ...inputs,
          appstore: {
            platform: 'apple',
            appUrlOrId: 'https://apps.apple.com/app/id361285480',
            includeIcon: true,
          },
        });
        onApplyPlatformIcon(getPlatformIconDataUrl('apple'));
        break;
      case 'pdfmenu':
        onChange({
          ...inputs,
          pdfmenu: {
            ...inputs.pdfmenu,
            hostedUrl: 'https://qrbloom.app/menu-sample.pdf',
          },
        });
        break;
      case 'event':
        onChange({
          ...inputs,
          event: {
            title: 'Spring Design & Tech Meetup',
            date: '2026-12-20',
            time: '18:30',
            endTime: '21:00',
            location: 'Pier 27, San Francisco, CA',
            description: 'Evening talks, demos, and community networking.',
          },
        });
        break;
    }
  };

  const clearCurrent = () => {
    if (isSocial) {
      const sId = activeType as SocialPlatformType;
      onChange({
        ...inputs,
        [sId]: { ...inputs[sId], handleOrUrl: '' },
      });
      return;
    }
    switch (activeType) {
      case 'url':
        onChange({ ...inputs, url: '' });
        break;
      case 'text':
        onChange({ ...inputs, text: '' });
        break;
      case 'wifi':
        onChange({
          ...inputs,
          wifi: { ssid: '', password: '', encryption: 'WPA', hidden: false },
        });
        break;
      case 'whatsapp':
        onChange({ ...inputs, whatsapp: { phone: '', message: '' } });
        break;
      case 'telegram':
        onChange({ ...inputs, telegram: { username: '' } });
        break;
      case 'sms':
        onChange({ ...inputs, sms: { phone: '', message: '' } });
        break;
      case 'email':
        onChange({ ...inputs, email: { to: '', subject: '', body: '' } });
        break;
      case 'phone':
        onChange({ ...inputs, phone: { phone: '' } });
        break;
      case 'vcard':
        onChange({
          ...inputs,
          vcard: {
            firstName: '',
            lastName: '',
            phone: '',
            email: '',
            company: '',
            title: '',
            website: '',
            address: '',
          },
        });
        break;
      case 'upi':
        onChange({ ...inputs, upi: { vpa: '', name: '', amount: '', note: '' } });
        break;
      case 'geo':
        onChange({ ...inputs, geo: { latitude: '', longitude: '', label: '' } });
        break;
      case 'googlemaps':
        onChange({ ...inputs, googlemaps: { placeOrUrl: '' } });
        break;
      case 'meeting':
        onChange({
          ...inputs,
          meeting: { ...inputs.meeting, urlOrCode: '' },
        });
        break;
      case 'paypal':
        onChange({
          ...inputs,
          paypal: { usernameOrUrl: '', amount: '', currency: 'USD' },
        });
        break;
      case 'crypto':
        onChange({
          ...inputs,
          crypto: { ...inputs.crypto, address: '', amount: '' },
        });
        break;
      case 'appstore':
        onChange({
          ...inputs,
          appstore: { ...inputs.appstore, appUrlOrId: '' },
        });
        break;
      case 'pdfmenu':
        onChange({
          ...inputs,
          pdfmenu: {
            fileName: '',
            fileSize: 0,
            mimeType: '',
            dataUrl: '',
            hostedUrl: '',
            localShareId: '',
          },
        });
        break;
      case 'event':
        onChange({
          ...inputs,
          event: {
            title: '',
            date: '2026-12-20',
            time: '18:00',
            endTime: '20:00',
            location: '',
            description: '',
          },
        });
        break;
    }
  };

  return (
    <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm p-5 sm:p-6 min-h-[480px] sm:min-h-[430px]">
      {/* Core & Utility Tabs */}
      <div className="space-y-3 pb-5 border-b border-slate-100 dark:border-slate-800">
        <div
          role="tablist"
          aria-label="Core QR Code Types"
          className="flex flex-wrap items-center gap-1.5"
        >
          {CORE_TABS.map((tab) => {
            const Icon = tab.icon;
            const active = activeType === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => handleSelectTab(tab.id)}
                className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs sm:text-sm font-medium transition-all duration-150 whitespace-nowrap shrink-0 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 ${
                  active
                    ? 'bg-blue-600 text-white shadow-xs'
                    : 'bg-slate-50 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-blue-50 dark:hover:bg-blue-950 hover:text-blue-700 dark:hover:text-blue-300'
                }`}
              >
                <Icon className="w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        <div className="flex items-center justify-end">
          <Link
            to={getCoreGuideLink(activeType).to}
            onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
            className="text-xs font-medium text-blue-700 dark:text-blue-400 hover:underline"
          >
            {getCoreGuideLink(activeType).label} &rarr;
          </Link>
        </div>

        {/* Dedicated Social Media Tabs */}
        <div className="pt-2 border-t border-slate-100 dark:border-slate-800/80">
          <span className="block text-[11px] font-semibold uppercase tracking-wider text-slate-400 dark:text-slate-500 mb-2">
            Social Media Channels
          </span>
          <div
            role="tablist"
            aria-label="Social Media QR Code Types"
            className="flex flex-wrap items-center gap-1.5"
          >
            {SOCIAL_TABS.map((tab) => {
              const Icon = tab.icon;
              const active = activeType === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => handleSelectTab(tab.id)}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-all duration-150 whitespace-nowrap shrink-0 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 ${
                    active
                      ? 'bg-emerald-600 text-white shadow-xs'
                      : 'bg-slate-50 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-emerald-50 dark:hover:bg-emerald-950/60 hover:text-emerald-700 dark:hover:text-emerald-300'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5 shrink-0" />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </div>
          <div className="mt-2 flex items-center justify-end">
            <Link
              to={getSocialGuideLink(activeType).to}
              onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
              className="text-xs font-medium text-emerald-700 dark:text-emerald-400 hover:underline"
            >
              {getSocialGuideLink(activeType).label} &rarr;
            </Link>
          </div>
        </div>
      </div>

      {/* Header bar with sample / clear actions */}
      <div className="flex items-center justify-between gap-4 pt-4 pb-3">
        <span className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
          {activeType === 'url' && 'Website URL or Link'}
          {activeType === 'text' && 'Plain Text or Prompt'}
          {activeType === 'wifi' && 'WiFi Network Credentials'}
          {activeType === 'whatsapp' && 'WhatsApp Chat Link'}
          {activeType === 'telegram' && 'Telegram Profile or Channel'}
          {activeType === 'sms' && 'SMS Text Message'}
          {activeType === 'email' && 'Pre-filled Email Message'}
          {activeType === 'phone' && 'Direct Phone Call'}
          {activeType === 'vcard' && 'Digital Contact Card (vCard)'}
          {activeType === 'upi' && 'UPI Payment Link'}
          {activeType === 'geo' && 'GPS Geo Location'}
          {activeType === 'googlemaps' && 'Google Maps Review Link'}
          {activeType === 'meeting' && 'Zoom / Google Meet / Teams Link'}
          {activeType === 'paypal' && 'PayPal Checkout / PayPal.Me Link'}
          {activeType === 'crypto' && 'Cryptocurrency Wallet Payment'}
          {activeType === 'appstore' && 'App Store Download Link'}
          {activeType === 'pdfmenu' && 'PDF Document or Restaurant Menu'}
          {activeType === 'event' && 'Calendar Event (iCalendar VEVENT)'}
          {isSocial && socialMeta && `${socialMeta.label} Profile QR`}
        </span>
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={loadSample}
            className="inline-flex items-center gap-1 text-xs font-medium text-blue-600 dark:text-blue-400 hover:text-blue-800 dark:hover:text-blue-300 transition-colors cursor-pointer"
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>Fill example</span>
          </button>
          <button
            type="button"
            onClick={clearCurrent}
            className="inline-flex items-center gap-1 text-xs font-medium text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200 transition-colors cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Clear</span>
          </button>
        </div>
      </div>

      {/* SOCIAL MEDIA INPUTS */}
      {isSocial && socialMeta && (
        <div className="space-y-3.5">
          <div>
            <label
              htmlFor={`social-${socialMeta.id}`}
              className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5"
            >
              {socialMeta.label} Username or Profile URL
            </label>
            <input
              id={`social-${socialMeta.id}`}
              type="text"
              value={inputs[socialMeta.id].handleOrUrl}
              onChange={(e) =>
                onChange({
                  ...inputs,
                  [socialMeta.id]: {
                    ...inputs[socialMeta.id],
                    handleOrUrl: e.target.value,
                  },
                })
              }
              placeholder={socialMeta.placeholder}
              className="w-full px-4 py-3.5 text-base text-slate-900 dark:text-slate-100 placeholder:text-slate-400 bg-slate-50/70 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 rounded-xl focus:bg-white dark:focus:bg-slate-800 focus:outline-none focus:border-blue-600 focus:ring-4 focus:ring-blue-600/10"
            />
          </div>

          <label className="inline-flex items-center gap-2.5 text-sm font-medium text-slate-700 dark:text-slate-300 cursor-pointer">
            <input
              type="checkbox"
              checked={inputs[socialMeta.id].includeIcon}
              onChange={(e) => {
                const checked = e.target.checked;
                onChange({
                  ...inputs,
                  [socialMeta.id]: {
                    ...inputs[socialMeta.id],
                    includeIcon: checked,
                  },
                });
                onApplyPlatformIcon(
                  checked ? getPlatformIconDataUrl(socialMeta.id) : null
                );
              }}
              className="w-4 h-4 rounded border-slate-300 text-blue-600 focus:ring-blue-600"
            />
            <span>Place {socialMeta.label} icon in the center of the QR code</span>
          </label>
        </div>
      )}

      {/* APP STORE INPUT */}
      {activeType === 'appstore' && (
        <div className="space-y-4">
          <div>
            <span className="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-2">
              Store Platform
            </span>
            <div className="inline-flex p-1 bg-slate-100 dark:bg-slate-800 rounded-lg">
              {(
                [
                  { id: 'apple', label: 'Apple App Store' },
                  { id: 'google', label: 'Google Play Store' },
                ] as const
              ).map((plat) => (
                <button
                  key={plat.id}
                  type="button"
                  onClick={() => {
                    onChange({
                      ...inputs,
                      appstore: { ...inputs.appstore, platform: plat.id },
                    });
                    if (inputs.appstore.includeIcon) {
                      onApplyPlatformIcon(getPlatformIconDataUrl(plat.id));
                    }
                  }}
                  className={`px-3.5 py-1.5 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
                    inputs.appstore.platform === plat.id
                      ? 'bg-white dark:bg-slate-700 text-blue-700 dark:text-blue-300 shadow-xs'
                      : 'text-slate-600 dark:text-slate-300'
                  }`}
                >
                  {plat.label}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label
              htmlFor="appstore-input"
              className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5"
            >
              {inputs.appstore.platform === 'apple'
                ? 'App Store Link or Numeric App ID'
                : 'Google Play Link or Package Name'}
            </label>
            <input
              id="appstore-input"
              type="text"
              value={inputs.appstore.appUrlOrId}
              onChange={(e) =>
                onChange({
                  ...inputs,
                  appstore: { ...inputs.appstore, appUrlOrId: e.target.value },
                })
              }
              placeholder={
                inputs.appstore.platform === 'apple'
                  ? 'e.g. https://apps.apple.com/app/id361285480 or 361285480'
                  : 'e.g. https://play.google.com/store/apps/details?id=com.example.app'
              }
              className="w-full px-4 py-3 text-sm sm:text-base text-slate-900 dark:text-slate-100 bg-slate-50/70 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 rounded-xl focus:bg-white dark:focus:bg-slate-800 focus:outline-none focus:border-blue-600"
            />
          </div>

          <label className="inline-flex items-center gap-2.5 text-sm font-medium text-slate-700 dark:text-slate-300 cursor-pointer">
            <input
              type="checkbox"
              checked={inputs.appstore.includeIcon}
              onChange={(e) => {
                const checked = e.target.checked;
                onChange({
                  ...inputs,
                  appstore: { ...inputs.appstore, includeIcon: checked },
                });
                onApplyPlatformIcon(
                  checked ? getPlatformIconDataUrl(inputs.appstore.platform) : null
                );
              }}
              className="w-4 h-4 rounded border-slate-300 text-blue-600 focus:ring-blue-600"
            />
            <span>Show store icon in QR center</span>
          </label>
        </div>
      )}

      {/* PDF / MENU QR INPUT */}
      {activeType === 'pdfmenu' && (
        <div className="space-y-4">
          <input
            ref={pdfFileInputRef}
            type="file"
            accept=".pdf,application/pdf,image/png,image/jpeg,image/webp,image/svg+xml"
            className="hidden"
            onChange={(e) => handlePdfMenuUpload(e.target.files?.[0])}
          />

          <button
            type="button"
            onClick={() => pdfFileInputRef.current?.click()}
            className="w-full py-5 px-4 border-2 border-dashed border-slate-300 dark:border-slate-700 hover:border-blue-500 hover:bg-blue-50/40 dark:hover:bg-blue-950/30 rounded-xl flex flex-col items-center justify-center gap-1.5 text-center transition-colors cursor-pointer"
          >
            <FileUp className="w-6 h-6 text-blue-600 dark:text-blue-400" />
            <span className="text-sm font-semibold text-slate-800 dark:text-slate-200">
              {inputs.pdfmenu.fileName
                ? `Uploaded: ${inputs.pdfmenu.fileName} (${Math.round(
                    inputs.pdfmenu.fileSize / 1024
                  )} KB)`
                : 'Upload PDF or Menu Image'}
            </span>
            <span className="text-xs text-slate-500 dark:text-slate-400">
              Converts your PDF or image into a browser data link immediately
            </span>
          </button>

          {pdfError && (
            <div className="p-3 rounded-lg bg-red-50 dark:bg-red-950/50 border border-red-200 dark:border-red-900 flex items-center gap-2 text-xs text-red-700 dark:text-red-300">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{pdfError}</span>
            </div>
          )}

          {inputs.pdfmenu.dataUrl && (
            <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                  Generated Data Link ({inputs.pdfmenu.dataUrl.length.toLocaleString()} chars)
                </span>
                <button
                  type="button"
                  onClick={async () => {
                    await navigator.clipboard.writeText(inputs.pdfmenu.dataUrl);
                    setCopiedDataLink(true);
                    setTimeout(() => setCopiedDataLink(false), 2000);
                  }}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-blue-600 dark:text-blue-400 hover:underline cursor-pointer"
                >
                  {copiedDataLink ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-emerald-600" />
                      <span>Copied Data Link</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" />
                      <span>Copy Data Link</span>
                    </>
                  )}
                </button>
              </div>
              <p className="text-[11px] font-mono text-slate-500 dark:text-slate-400 truncate">
                {inputs.pdfmenu.dataUrl.slice(0, 120)}...
              </p>

              {inputs.pdfmenu.dataUrl.length > QR_MAX_DIRECT_DATA_CHARS && (
                <div className="pt-1 space-y-2">
                  <p className="text-xs text-amber-700 dark:text-amber-300 leading-relaxed">
                    Standard QR codes hold up to ~2.2 KB directly. Your QR currently links to this browser&apos;s local menu viewer; for public multi-device scanning, paste a hosted PDF/Menu URL below (or compress an uploaded image).
                  </p>
                  {inputs.pdfmenu.mimeType.startsWith('image/') && (
                    <button
                      type="button"
                      onClick={handleCompressImageForDirectQR}
                      className="px-3 py-1.5 text-xs font-semibold text-emerald-700 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-800 rounded-lg cursor-pointer"
                    >
                      Compress Image to Fit Directly Inside QR
                    </button>
                  )}
                </div>
              )}
            </div>
          )}

          <div>
            <label
              htmlFor="pdf-hosted-url"
              className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5"
            >
              Or Paste Public PDF / Menu URL (recommended for large restaurant menus)
            </label>
            <input
              id="pdf-hosted-url"
              type="url"
              value={inputs.pdfmenu.hostedUrl}
              onChange={(e) =>
                onChange({
                  ...inputs,
                  pdfmenu: { ...inputs.pdfmenu, hostedUrl: e.target.value },
                })
              }
              placeholder="https://yourdomain.com/menu.pdf"
              className="w-full px-3.5 py-2.5 text-sm text-slate-900 dark:text-slate-100 bg-slate-50/70 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 rounded-lg focus:bg-white dark:focus:bg-slate-800 focus:outline-none focus:border-blue-600"
            />
          </div>
        </div>
      )}

      {/* EVENT QR INPUT */}
      {activeType === 'event' && (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          <div className="sm:col-span-2">
            <label htmlFor="ev-title" className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
              Event Title
            </label>
            <input
              id="ev-title"
              type="text"
              value={inputs.event.title}
              onChange={(e) =>
                onChange({
                  ...inputs,
                  event: { ...inputs.event, title: e.target.value },
                })
              }
              placeholder="e.g. Product Launch Meetup"
              className="w-full px-3.5 py-2.5 text-sm text-slate-900 dark:text-slate-100 bg-slate-50/70 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 rounded-lg focus:bg-white dark:focus:bg-slate-800 focus:outline-none focus:border-blue-600"
            />
          </div>
          <div>
            <label htmlFor="ev-date" className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
              Date
            </label>
            <input
              id="ev-date"
              type="date"
              value={inputs.event.date}
              onChange={(e) =>
                onChange({
                  ...inputs,
                  event: { ...inputs.event, date: e.target.value },
                })
              }
              className="w-full px-3.5 py-2.5 text-sm text-slate-900 dark:text-slate-100 bg-slate-50/70 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 rounded-lg focus:outline-none focus:border-blue-600"
            />
          </div>
          <div className="grid grid-cols-2 gap-2">
            <div>
              <label htmlFor="ev-time" className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                Start Time
              </label>
              <input
                id="ev-time"
                type="time"
                value={inputs.event.time}
                onChange={(e) =>
                  onChange({
                    ...inputs,
                    event: { ...inputs.event, time: e.target.value },
                  })
                }
                className="w-full px-2.5 py-2.5 text-sm text-slate-900 dark:text-slate-100 bg-slate-50/70 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 rounded-lg focus:outline-none focus:border-blue-600"
              />
            </div>
            <div>
              <label htmlFor="ev-end" className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                End Time
              </label>
              <input
                id="ev-end"
                type="time"
                value={inputs.event.endTime}
                onChange={(e) =>
                  onChange({
                    ...inputs,
                    event: { ...inputs.event, endTime: e.target.value },
                  })
                }
                className="w-full px-2.5 py-2.5 text-sm text-slate-900 dark:text-slate-100 bg-slate-50/70 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 rounded-lg focus:outline-none focus:border-blue-600"
              />
            </div>
          </div>
          <div className="sm:col-span-2">
            <label htmlFor="ev-loc" className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
              Location / Venue
            </label>
            <input
              id="ev-loc"
              type="text"
              value={inputs.event.location}
              onChange={(e) =>
                onChange({
                  ...inputs,
                  event: { ...inputs.event, location: e.target.value },
                })
              }
              placeholder="e.g. 420 Market St, San Francisco or Zoom link"
              className="w-full px-3.5 py-2.5 text-sm text-slate-900 dark:text-slate-100 bg-slate-50/70 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 rounded-lg focus:outline-none focus:border-blue-600"
            />
          </div>
          <div className="sm:col-span-2">
            <label htmlFor="ev-desc" className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
              Description (optional)
            </label>
            <input
              id="ev-desc"
              type="text"
              value={inputs.event.description}
              onChange={(e) =>
                onChange({
                  ...inputs,
                  event: { ...inputs.event, description: e.target.value },
                })
              }
              placeholder="Short agenda or RSVP instructions"
              className="w-full px-3.5 py-2.5 text-sm text-slate-900 dark:text-slate-100 bg-slate-50/70 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 rounded-lg focus:outline-none focus:border-blue-600"
            />
          </div>
        </div>
      )}

      {/* EXISTING CORE INPUTS (URL, Text, WiFi, WhatsApp, Telegram, Email, Phone, vCard, UPI) */}
      {activeType === 'url' && (
        <div>
          <label htmlFor="qr-url-input" className="sr-only">
            Paste any link, URL, or prompt
          </label>
          <input
            id="qr-url-input"
            type="text"
            value={inputs.url}
            onChange={(e) => onChange({ ...inputs, url: e.target.value })}
            placeholder="Paste any link, URL, or prompt (e.g. https://yourwebsite.com)"
            className="w-full px-4 py-4 text-base sm:text-lg text-slate-900 dark:text-slate-100 placeholder:text-slate-400 bg-slate-50/70 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 rounded-xl focus:bg-white dark:focus:bg-slate-800 focus:outline-none focus:border-blue-600 focus:ring-4 focus:ring-blue-600/10 transition-all"
          />
          <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">
            Updates your QR code instantaneously as you type. Static links never expire.
          </p>
        </div>
      )}

      {activeType === 'text' && (
        <div>
          <label htmlFor="qr-text-input" className="sr-only">
            Enter text or prompt
          </label>
          <textarea
            id="qr-text-input"
            rows={4}
            value={inputs.text}
            onChange={(e) => onChange({ ...inputs, text: e.target.value })}
            placeholder="Type or paste any plain text, prompt, coupon code, or note..."
            className="w-full px-4 py-3.5 text-base text-slate-900 dark:text-slate-100 placeholder:text-slate-400 bg-slate-50/70 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 rounded-xl focus:bg-white dark:focus:bg-slate-800 focus:outline-none focus:border-blue-600 focus:ring-4 focus:ring-blue-600/10 transition-all resize-y"
          />
          <div className="mt-2 flex items-center justify-between text-xs text-slate-500 dark:text-slate-400 tabular-nums">
            <span>Supports UTF-8 text and line breaks</span>
            <span>{inputs.text.length} characters</span>
          </div>
        </div>
      )}

      {activeType === 'wifi' && (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label htmlFor="wifi-ssid" className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">
              Network Name (SSID)
            </label>
            <input
              id="wifi-ssid"
              type="text"
              value={inputs.wifi.ssid}
              onChange={(e) =>
                onChange({ ...inputs, wifi: { ...inputs.wifi, ssid: e.target.value } })
              }
              placeholder="e.g. Office_Guest_WiFi"
              className="w-full px-3.5 py-2.5 text-sm text-slate-900 dark:text-slate-100 bg-slate-50/70 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 rounded-lg focus:bg-white dark:focus:bg-slate-800 focus:outline-none focus:border-blue-600"
            />
          </div>

          <div>
            <label htmlFor="wifi-enc" className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">
              Security Type
            </label>
            <select
              id="wifi-enc"
              value={inputs.wifi.encryption}
              onChange={(e) =>
                onChange({
                  ...inputs,
                  wifi: {
                    ...inputs.wifi,
                    encryption: e.target.value as 'WPA' | 'WEP' | 'nopass',
                  },
                })
              }
              className="w-full px-3.5 py-2.5 text-sm text-slate-900 dark:text-slate-100 bg-slate-50/70 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 rounded-lg focus:bg-white dark:focus:bg-slate-800 focus:outline-none focus:border-blue-600"
            >
              <option value="WPA">WPA / WPA2 / WPA3</option>
              <option value="WEP">WEP</option>
              <option value="nopass">None (Open Network)</option>
            </select>
          </div>

          {inputs.wifi.encryption !== 'nopass' && (
            <div className="sm:col-span-2">
              <label htmlFor="wifi-pass" className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                Password
              </label>
              <div className="relative">
                <input
                  id="wifi-pass"
                  type={showWifiPass ? 'text' : 'password'}
                  value={inputs.wifi.password}
                  onChange={(e) =>
                    onChange({ ...inputs, wifi: { ...inputs.wifi, password: e.target.value } })
                  }
                  placeholder="Enter WiFi password"
                  className="w-full px-3.5 py-2.5 pr-11 text-sm text-slate-900 dark:text-slate-100 bg-slate-50/70 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 rounded-lg focus:bg-white dark:focus:bg-slate-800 focus:outline-none focus:border-blue-600"
                />
                <button
                  type="button"
                  onClick={() => setShowWifiPass((p) => !p)}
                  aria-label={showWifiPass ? 'Hide password' : 'Show password'}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1.5 text-slate-500 hover:text-slate-800 dark:hover:text-slate-200 cursor-pointer"
                >
                  {showWifiPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>
          )}

          <div className="sm:col-span-2">
            <label className="inline-flex items-center gap-2 text-sm text-slate-700 dark:text-slate-300 cursor-pointer">
              <input
                type="checkbox"
                checked={inputs.wifi.hidden}
                onChange={(e) =>
                  onChange({ ...inputs, wifi: { ...inputs.wifi, hidden: e.target.checked } })
                }
                className="w-4 h-4 rounded border-slate-300 text-blue-600 focus:ring-blue-600"
              />
              <span>Hidden network (SSID is not broadcast)</span>
            </label>
          </div>
        </div>
      )}

      {activeType === 'whatsapp' && (
        <div className="space-y-4">
          <div>
            <label htmlFor="wa-phone" className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">
              WhatsApp Number (with country code)
            </label>
            <input
              id="wa-phone"
              type="tel"
              value={inputs.whatsapp.phone}
              onChange={(e) =>
                onChange({ ...inputs, whatsapp: { ...inputs.whatsapp, phone: e.target.value } })
              }
              placeholder="e.g. +1 555 123 4567"
              className="w-full px-3.5 py-2.5 text-sm text-slate-900 dark:text-slate-100 bg-slate-50/70 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 rounded-lg focus:outline-none focus:border-blue-600"
            />
          </div>
          <div>
            <label htmlFor="wa-msg" className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">
              Pre-filled Message (optional)
            </label>
            <textarea
              id="wa-msg"
              rows={3}
              value={inputs.whatsapp.message}
              onChange={(e) =>
                onChange({ ...inputs, whatsapp: { ...inputs.whatsapp, message: e.target.value } })
              }
              placeholder="Hi! I have a question about..."
              className="w-full px-3.5 py-2.5 text-sm text-slate-900 dark:text-slate-100 bg-slate-50/70 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 rounded-lg focus:outline-none focus:border-blue-600"
            />
          </div>
        </div>
      )}

      {activeType === 'telegram' && (
        <div>
          <label htmlFor="tg-user" className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">
            Telegram Username or Invite Link
          </label>
          <input
            id="tg-user"
            type="text"
            value={inputs.telegram.username}
            onChange={(e) => onChange({ ...inputs, telegram: { username: e.target.value } })}
            placeholder="e.g. @username or https://t.me/channel"
            className="w-full px-4 py-3 text-base text-slate-900 dark:text-slate-100 bg-slate-50/70 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 rounded-xl focus:outline-none focus:border-blue-600"
          />
        </div>
      )}

      {activeType === 'email' && (
        <div className="space-y-4">
          <div>
            <label htmlFor="email-to" className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">
              Recipient Email
            </label>
            <input
              id="email-to"
              type="email"
              value={inputs.email.to}
              onChange={(e) =>
                onChange({ ...inputs, email: { ...inputs.email, to: e.target.value } })
              }
              placeholder="contact@company.com"
              className="w-full px-3.5 py-2.5 text-sm text-slate-900 dark:text-slate-100 bg-slate-50/70 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 rounded-lg focus:outline-none focus:border-blue-600"
            />
          </div>
          <div>
            <label htmlFor="email-sub" className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">
              Subject (optional)
            </label>
            <input
              id="email-sub"
              type="text"
              value={inputs.email.subject}
              onChange={(e) =>
                onChange({ ...inputs, email: { ...inputs.email, subject: e.target.value } })
              }
              placeholder="Inquiry from QR Code"
              className="w-full px-3.5 py-2.5 text-sm text-slate-900 dark:text-slate-100 bg-slate-50/70 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 rounded-lg focus:outline-none focus:border-blue-600"
            />
          </div>
          <div>
            <label htmlFor="email-body" className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">
              Message Body (optional)
            </label>
            <textarea
              id="email-body"
              rows={2}
              value={inputs.email.body}
              onChange={(e) =>
                onChange({ ...inputs, email: { ...inputs.email, body: e.target.value } })
              }
              placeholder="Write a default email message..."
              className="w-full px-3.5 py-2.5 text-sm text-slate-900 dark:text-slate-100 bg-slate-50/70 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 rounded-lg focus:outline-none focus:border-blue-600"
            />
          </div>
        </div>
      )}

      {activeType === 'phone' && (
        <div>
          <label htmlFor="phone-num" className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">
            Phone Number
          </label>
          <input
            id="phone-num"
            type="tel"
            value={inputs.phone.phone}
            onChange={(e) => onChange({ ...inputs, phone: { phone: e.target.value } })}
            placeholder="e.g. +1 555 234 5678"
            className="w-full px-4 py-3 text-base text-slate-900 dark:text-slate-100 bg-slate-50/70 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 rounded-xl focus:outline-none focus:border-blue-600"
          />
          <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">
            Scanning opens the device phone dialer ready to call this number.
          </p>
        </div>
      )}

      {activeType === 'vcard' && (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          {(
            [
              { id: 'vc-first', field: 'firstName', label: 'First Name', placeholder: 'Alex', type: 'text' },
              { id: 'vc-last', field: 'lastName', label: 'Last Name', placeholder: 'Morgan', type: 'text' },
              { id: 'vc-phone', field: 'phone', label: 'Mobile / Phone', placeholder: '+1 555 019 2834', type: 'tel' },
              { id: 'vc-email', field: 'email', label: 'Email', placeholder: 'alex@company.com', type: 'email' },
              { id: 'vc-company', field: 'company', label: 'Company', placeholder: 'Company Inc.', type: 'text' },
              { id: 'vc-title', field: 'title', label: 'Job Title', placeholder: 'Founder & Designer', type: 'text' },
              { id: 'vc-web', field: 'website', label: 'Website', placeholder: 'https://example.com', type: 'url' },
              { id: 'vc-addr', field: 'address', label: 'Address', placeholder: '123 Main St, City', type: 'text' },
            ] as const
          ).map((cfg) => (
            <div key={cfg.id}>
              <label htmlFor={cfg.id} className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                {cfg.label}
              </label>
              <input
                id={cfg.id}
                type={cfg.type}
                value={inputs.vcard[cfg.field]}
                onChange={(e) =>
                  onChange({
                    ...inputs,
                    vcard: { ...inputs.vcard, [cfg.field]: e.target.value },
                  })
                }
                placeholder={cfg.placeholder}
                className="w-full px-3 py-2 text-sm text-slate-900 dark:text-slate-100 bg-slate-50/70 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 rounded-lg focus:outline-none focus:border-blue-600"
              />
            </div>
          ))}
        </div>
      )}

      {activeType === 'upi' && (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label htmlFor="upi-vpa" className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">
              UPI ID / VPA
            </label>
            <input
              id="upi-vpa"
              type="text"
              value={inputs.upi.vpa}
              onChange={(e) =>
                onChange({ ...inputs, upi: { ...inputs.upi, vpa: e.target.value } })
              }
              placeholder="e.g. merchant@okaxis"
              className="w-full px-3.5 py-2.5 text-sm text-slate-900 dark:text-slate-100 bg-slate-50/70 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 rounded-lg focus:outline-none focus:border-blue-600"
            />
          </div>
          <div>
            <label htmlFor="upi-name" className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">
              Payee / Merchant Name
            </label>
            <input
              id="upi-name"
              type="text"
              value={inputs.upi.name}
              onChange={(e) =>
                onChange({ ...inputs, upi: { ...inputs.upi, name: e.target.value } })
              }
              placeholder="e.g. Bloom Cafe"
              className="w-full px-3.5 py-2.5 text-sm text-slate-900 dark:text-slate-100 bg-slate-50/70 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 rounded-lg focus:outline-none focus:border-blue-600"
            />
          </div>
          <div>
            <label htmlFor="upi-amount" className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">
              Amount in INR (optional)
            </label>
            <input
              id="upi-amount"
              type="number"
              min="0"
              step="0.01"
              value={inputs.upi.amount}
              onChange={(e) =>
                onChange({ ...inputs, upi: { ...inputs.upi, amount: e.target.value } })
              }
              placeholder="Leave blank for any amount"
              className="w-full px-3.5 py-2.5 text-sm text-slate-900 dark:text-slate-100 bg-slate-50/70 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 rounded-lg focus:outline-none focus:border-blue-600"
            />
          </div>
          <div>
            <label htmlFor="upi-note" className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">
              Payment Note (optional)
            </label>
            <input
              id="upi-note"
              type="text"
              value={inputs.upi.note}
              onChange={(e) =>
                onChange({ ...inputs, upi: { ...inputs.upi, note: e.target.value } })
              }
              placeholder="e.g. Invoice #1042"
              className="w-full px-3.5 py-2.5 text-sm text-slate-900 dark:text-slate-100 bg-slate-50/70 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 rounded-lg focus:outline-none focus:border-blue-600"
            />
          </div>
        </div>
      )}

      {activeType === 'sms' && (
        <div className="space-y-4">
          <div>
            <label htmlFor="sms-phone" className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">
              Recipient Phone Number
            </label>
            <input
              id="sms-phone"
              type="tel"
              value={inputs.sms.phone}
              onChange={(e) =>
                onChange({ ...inputs, sms: { ...inputs.sms, phone: e.target.value } })
              }
              placeholder="e.g. +1 555 234 5678"
              className="w-full px-3.5 py-2.5 text-sm text-slate-900 dark:text-slate-100 bg-slate-50/70 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 rounded-lg focus:outline-none focus:border-blue-600"
            />
          </div>
          <div>
            <label htmlFor="sms-msg" className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">
              Pre-filled SMS Message (optional)
            </label>
            <textarea
              id="sms-msg"
              rows={2}
              value={inputs.sms.message}
              onChange={(e) =>
                onChange({ ...inputs, sms: { ...inputs.sms, message: e.target.value } })
              }
              placeholder="Write a default text message..."
              className="w-full px-3.5 py-2.5 text-sm text-slate-900 dark:text-slate-100 bg-slate-50/70 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 rounded-lg focus:outline-none focus:border-blue-600"
            />
          </div>
        </div>
      )}

      {activeType === 'geo' && (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label htmlFor="geo-lat" className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">
              Latitude
            </label>
            <input
              id="geo-lat"
              type="text"
              value={inputs.geo.latitude}
              onChange={(e) =>
                onChange({ ...inputs, geo: { ...inputs.geo, latitude: e.target.value } })
              }
              placeholder="e.g. 37.7749"
              className="w-full px-3.5 py-2.5 text-sm font-mono text-slate-900 dark:text-slate-100 bg-slate-50/70 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 rounded-lg focus:outline-none focus:border-blue-600"
            />
          </div>
          <div>
            <label htmlFor="geo-lng" className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">
              Longitude
            </label>
            <input
              id="geo-lng"
              type="text"
              value={inputs.geo.longitude}
              onChange={(e) =>
                onChange({ ...inputs, geo: { ...inputs.geo, longitude: e.target.value } })
              }
              placeholder="e.g. -122.4194"
              className="w-full px-3.5 py-2.5 text-sm font-mono text-slate-900 dark:text-slate-100 bg-slate-50/70 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 rounded-lg focus:outline-none focus:border-blue-600"
            />
          </div>
          <div className="sm:col-span-2">
            <label htmlFor="geo-label" className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">
              Location Label (optional)
            </label>
            <input
              id="geo-label"
              type="text"
              value={inputs.geo.label}
              onChange={(e) =>
                onChange({ ...inputs, geo: { ...inputs.geo, label: e.target.value } })
              }
              placeholder="e.g. Main Storefront Entrance"
              className="w-full px-3.5 py-2.5 text-sm text-slate-900 dark:text-slate-100 bg-slate-50/70 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 rounded-lg focus:outline-none focus:border-blue-600"
            />
          </div>
        </div>
      )}

      {activeType === 'googlemaps' && (
        <div>
          <label htmlFor="gmaps-review" className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">
            Google Maps Review URL or Place ID
          </label>
          <input
            id="gmaps-review"
            type="text"
            value={inputs.googlemaps.placeOrUrl}
            onChange={(e) =>
              onChange({
                ...inputs,
                googlemaps: { placeOrUrl: e.target.value },
              })
            }
            placeholder="e.g. https://g.page/r/your-business/review or ChIJN1t_tDeuEmsRUsoyG83frY4"
            className="w-full px-4 py-3 text-sm sm:text-base text-slate-900 dark:text-slate-100 bg-slate-50/70 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 rounded-xl focus:outline-none focus:border-blue-600"
          />
          <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">
            Paste your Google Business review link or Place ID to open the 5-star review form directly on scan.
          </p>
        </div>
      )}

      {activeType === 'meeting' && (
        <div className="space-y-4">
          <div>
            <span className="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-2">
              Video Platform
            </span>
            <div className="flex flex-wrap gap-1.5 p-1 bg-slate-100 dark:bg-slate-800 rounded-lg w-fit">
              {(
                [
                  { id: 'zoom', label: 'Zoom' },
                  { id: 'meet', label: 'Google Meet' },
                  { id: 'teams', label: 'Microsoft Teams' },
                  { id: 'other', label: 'Other Link' },
                ] as const
              ).map((plat) => (
                <button
                  key={plat.id}
                  type="button"
                  onClick={() =>
                    onChange({
                      ...inputs,
                      meeting: { ...inputs.meeting, platform: plat.id },
                    })
                  }
                  className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
                    inputs.meeting.platform === plat.id
                      ? 'bg-white dark:bg-slate-700 text-blue-700 dark:text-blue-300 shadow-xs'
                      : 'text-slate-600 dark:text-slate-300'
                  }`}
                >
                  {plat.label}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label htmlFor="meeting-url" className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">
              Meeting Invite Link or Room ID
            </label>
            <input
              id="meeting-url"
              type="text"
              value={inputs.meeting.urlOrCode}
              onChange={(e) =>
                onChange({
                  ...inputs,
                  meeting: { ...inputs.meeting, urlOrCode: e.target.value },
                })
              }
              placeholder={
                inputs.meeting.platform === 'meet'
                  ? 'https://meet.google.com/abc-defg-hij or abc-defg-hij'
                  : inputs.meeting.platform === 'zoom'
                    ? 'https://zoom.us/j/1234567890 or 1234567890'
                    : 'Paste full meeting URL'
              }
              className="w-full px-4 py-3 text-sm sm:text-base text-slate-900 dark:text-slate-100 bg-slate-50/70 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 rounded-xl focus:outline-none focus:border-blue-600"
            />
          </div>
        </div>
      )}

      {activeType === 'paypal' && (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="sm:col-span-2">
            <label htmlFor="pp-user" className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">
              PayPal.Me Username or Full Checkout Link
            </label>
            <input
              id="pp-user"
              type="text"
              value={inputs.paypal.usernameOrUrl}
              onChange={(e) =>
                onChange({
                  ...inputs,
                  paypal: { ...inputs.paypal, usernameOrUrl: e.target.value },
                })
              }
              placeholder="e.g. qrbloom or https://paypal.me/qrbloom"
              className="w-full px-3.5 py-2.5 text-sm text-slate-900 dark:text-slate-100 bg-slate-50/70 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 rounded-lg focus:outline-none focus:border-blue-600"
            />
          </div>
          <div>
            <label htmlFor="pp-amount" className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">
              Amount (optional)
            </label>
            <input
              id="pp-amount"
              type="number"
              min="0"
              step="0.01"
              value={inputs.paypal.amount}
              onChange={(e) =>
                onChange({
                  ...inputs,
                  paypal: { ...inputs.paypal, amount: e.target.value },
                })
              }
              placeholder="e.g. 25.00"
              className="w-full px-3.5 py-2.5 text-sm text-slate-900 dark:text-slate-100 bg-slate-50/70 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 rounded-lg focus:outline-none focus:border-blue-600"
            />
          </div>
          <div>
            <label htmlFor="pp-currency" className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">
              Currency
            </label>
            <select
              id="pp-currency"
              value={inputs.paypal.currency}
              onChange={(e) =>
                onChange({
                  ...inputs,
                  paypal: { ...inputs.paypal, currency: e.target.value },
                })
              }
              className="w-full px-3.5 py-2.5 text-sm text-slate-900 dark:text-slate-100 bg-slate-50/70 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 rounded-lg focus:outline-none focus:border-blue-600"
            >
              <option value="USD">USD ($)</option>
              <option value="EUR">EUR (&euro;)</option>
              <option value="GBP">GBP (&pound;)</option>
              <option value="CAD">CAD ($)</option>
              <option value="AUD">AUD ($)</option>
            </select>
          </div>
        </div>
      )}

      {activeType === 'crypto' && (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label htmlFor="crypto-coin" className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">
              Cryptocurrency Network
            </label>
            <select
              id="crypto-coin"
              value={inputs.crypto.coin}
              onChange={(e) =>
                onChange({
                  ...inputs,
                  crypto: {
                    ...inputs.crypto,
                    coin: e.target.value as 'bitcoin' | 'ethereum' | 'solana' | 'litecoin' | 'usdt',
                  },
                })
              }
              className="w-full px-3.5 py-2.5 text-sm text-slate-900 dark:text-slate-100 bg-slate-50/70 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 rounded-lg focus:outline-none focus:border-blue-600"
            >
              <option value="bitcoin">Bitcoin (BTC)</option>
              <option value="ethereum">Ethereum (ETH)</option>
              <option value="solana">Solana (SOL)</option>
              <option value="litecoin">Litecoin (LTC)</option>
              <option value="usdt">USDT (ERC-20)</option>
            </select>
          </div>
          <div>
            <label htmlFor="crypto-amount" className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">
              Amount (optional)
            </label>
            <input
              id="crypto-amount"
              type="number"
              min="0"
              step="any"
              value={inputs.crypto.amount}
              onChange={(e) =>
                onChange({
                  ...inputs,
                  crypto: { ...inputs.crypto, amount: e.target.value },
                })
              }
              placeholder="e.g. 0.005"
              className="w-full px-3.5 py-2.5 text-sm text-slate-900 dark:text-slate-100 bg-slate-50/70 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 rounded-lg focus:outline-none focus:border-blue-600"
            />
          </div>
          <div className="sm:col-span-2">
            <label htmlFor="crypto-addr" className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">
              Wallet Address
            </label>
            <input
              id="crypto-addr"
              type="text"
              value={inputs.crypto.address}
              onChange={(e) =>
                onChange({
                  ...inputs,
                  crypto: { ...inputs.crypto, address: e.target.value },
                })
              }
              placeholder="Paste BTC, ETH, SOL, or LTC public receiving address"
              className="w-full px-3.5 py-2.5 text-sm font-mono text-slate-900 dark:text-slate-100 bg-slate-50/70 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 rounded-lg focus:outline-none focus:border-blue-600"
            />
          </div>
        </div>
      )}
    </div>
  );
}
