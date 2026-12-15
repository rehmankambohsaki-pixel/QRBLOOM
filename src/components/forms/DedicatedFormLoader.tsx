import { Suspense, lazy } from 'react';
import { QRInputState, QRType, RoutePath } from '../../types/qr';

const UrlForm = lazy(() =>
  import('./UrlForm').then((m) => ({ default: m.UrlForm }))
);
const TextForm = lazy(() =>
  import('./TextForm').then((m) => ({ default: m.TextForm }))
);
const WifiForm = lazy(() =>
  import('./WifiForm').then((m) => ({ default: m.WifiForm }))
);
const WhatsappForm = lazy(() =>
  import('./WhatsappForm').then((m) => ({ default: m.WhatsappForm }))
);
const UpiForm = lazy(() =>
  import('./UpiForm').then((m) => ({ default: m.UpiForm }))
);
const VcardForm = lazy(() =>
  import('./VcardForm').then((m) => ({ default: m.VcardForm }))
);
const EmailForm = lazy(() =>
  import('./EmailForm').then((m) => ({ default: m.EmailForm }))
);
const PhoneForm = lazy(() =>
  import('./PhoneForm').then((m) => ({ default: m.PhoneForm }))
);
const SmsForm = lazy(() =>
  import('./SmsForm').then((m) => ({ default: m.SmsForm }))
);
const LocationForm = lazy(() =>
  import('./LocationForm').then((m) => ({ default: m.LocationForm }))
);
const GoogleReviewForm = lazy(() =>
  import('./GoogleReviewForm').then((m) => ({ default: m.GoogleReviewForm }))
);
const InstagramForm = lazy(() =>
  import('./InstagramForm').then((m) => ({ default: m.InstagramForm }))
);
const YoutubeForm = lazy(() =>
  import('./YoutubeForm').then((m) => ({ default: m.YoutubeForm }))
);
const AppStoreForm = lazy(() =>
  import('./AppStoreForm').then((m) => ({ default: m.AppStoreForm }))
);
const PdfMenuForm = lazy(() =>
  import('./PdfMenuForm').then((m) => ({ default: m.PdfMenuForm }))
);
const TelegramForm = lazy(() =>
  import('./TelegramForm').then((m) => ({ default: m.TelegramForm }))
);
const ZoomMeetingForm = lazy(() =>
  import('./ZoomMeetingForm').then((m) => ({ default: m.ZoomMeetingForm }))
);
const PaypalForm = lazy(() =>
  import('./PaypalForm').then((m) => ({ default: m.PaypalForm }))
);
const CryptoWalletForm = lazy(() =>
  import('./CryptoWalletForm').then((m) => ({ default: m.CryptoWalletForm }))
);
const EventForm = lazy(() =>
  import('./EventForm').then((m) => ({ default: m.EventForm }))
);
const SocialMediaForm = lazy(() =>
  import('./SocialMediaForm').then((m) => ({ default: m.SocialMediaForm }))
);

interface DedicatedFormLoaderProps {
  routePath: RoutePath;
  activeType: QRType;
  onTypeChange: (type: QRType) => void;
  inputs: QRInputState;
  onChange: (next: QRInputState) => void;
  onApplyPlatformIcon: (iconDataUrl: string | null) => void;
}

function FormSkeletonFallback() {
  return (
    <div
      aria-hidden="true"
      className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm p-5 sm:p-6 min-h-[260px] space-y-4"
    >
      <div className="h-4 w-40 rounded bg-slate-100 dark:bg-slate-800" />
      <div className="h-12 w-full rounded-xl bg-slate-100 dark:bg-slate-800" />
      <div className="h-4 w-56 rounded bg-slate-100 dark:bg-slate-800" />
    </div>
  );
}

export function DedicatedFormLoader({
  routePath,
  activeType,
  onTypeChange,
  inputs,
  onChange,
  onApplyPlatformIcon,
}: DedicatedFormLoaderProps) {
  const sharedProps = {
    inputs,
    onChange,
    onApplyPlatformIcon,
  };

  let formNode: React.ReactNode = null;
  switch (routePath) {
    case '/url-qr-code-generator':
      formNode = <UrlForm {...sharedProps} />;
      break;
    case '/text-qr-code-generator':
      formNode = <TextForm {...sharedProps} />;
      break;
    case '/wifi-qr-code-generator':
      formNode = <WifiForm {...sharedProps} />;
      break;
    case '/whatsapp-qr-code-generator':
      formNode = <WhatsappForm {...sharedProps} />;
      break;
    case '/upi-qr-code-generator':
      formNode = <UpiForm {...sharedProps} />;
      break;
    case '/vcard-qr-code-generator':
      formNode = <VcardForm {...sharedProps} />;
      break;
    case '/email-qr-code-generator':
      formNode = <EmailForm {...sharedProps} />;
      break;
    case '/phone-qr-code-generator':
      formNode = <PhoneForm {...sharedProps} />;
      break;
    case '/sms-qr-code-generator':
      formNode = <SmsForm {...sharedProps} />;
      break;
    case '/location-qr-code-generator':
      formNode = <LocationForm {...sharedProps} />;
      break;
    case '/google-review-qr-code-generator':
      formNode = <GoogleReviewForm {...sharedProps} />;
      break;
    case '/instagram-qr-code-generator':
      formNode = <InstagramForm {...sharedProps} />;
      break;
    case '/youtube-qr-code-generator':
      formNode = <YoutubeForm {...sharedProps} />;
      break;
    case '/app-store-qr-code-generator':
      formNode = <AppStoreForm {...sharedProps} />;
      break;
    case '/pdf-menu-qr-code-generator':
      formNode = <PdfMenuForm {...sharedProps} />;
      break;
    case '/telegram-qr-code-generator':
      formNode = <TelegramForm {...sharedProps} />;
      break;
    case '/zoom-meeting-qr-code-generator':
      formNode = <ZoomMeetingForm {...sharedProps} />;
      break;
    case '/paypal-qr-code-generator':
      formNode = <PaypalForm {...sharedProps} />;
      break;
    case '/crypto-wallet-qr-code-generator':
      formNode = <CryptoWalletForm {...sharedProps} />;
      break;
    case '/event-qr-code-generator':
      formNode = <EventForm {...sharedProps} />;
      break;
    case '/social-media-qr-code-generator':
      formNode = (
        <SocialMediaForm
          {...sharedProps}
          activeType={activeType}
          onTypeChange={onTypeChange}
        />
      );
      break;
    default:
      formNode = <UrlForm {...sharedProps} />;
  }

  return <Suspense fallback={<FormSkeletonFallback />}>{formNode}</Suspense>;
}
