import { Suspense } from 'react';
import { QRInputState, QRType, RoutePath } from '../../types/qr';
import { FormSkeletonFallback } from '../SkeletonLoaders';
import { lazyWithRetry } from '../../utils/lazyWithRetry';

const UrlForm = lazyWithRetry(() =>
  import('./UrlForm').then((m) => ({ default: m.UrlForm }))
);
const TextForm = lazyWithRetry(() =>
  import('./TextForm').then((m) => ({ default: m.TextForm }))
);
const WifiForm = lazyWithRetry(() =>
  import('./WifiForm').then((m) => ({ default: m.WifiForm }))
);
const WhatsappForm = lazyWithRetry(() =>
  import('./WhatsappForm').then((m) => ({ default: m.WhatsappForm }))
);
const UpiForm = lazyWithRetry(() =>
  import('./UpiForm').then((m) => ({ default: m.UpiForm }))
);
const VcardForm = lazyWithRetry(() =>
  import('./VcardForm').then((m) => ({ default: m.VcardForm }))
);
const EmailForm = lazyWithRetry(() =>
  import('./EmailForm').then((m) => ({ default: m.EmailForm }))
);
const PhoneForm = lazyWithRetry(() =>
  import('./PhoneForm').then((m) => ({ default: m.PhoneForm }))
);
const SmsForm = lazyWithRetry(() =>
  import('./SmsForm').then((m) => ({ default: m.SmsForm }))
);
const LocationForm = lazyWithRetry(() =>
  import('./LocationForm').then((m) => ({ default: m.LocationForm }))
);
const GoogleReviewForm = lazyWithRetry(() =>
  import('./GoogleReviewForm').then((m) => ({ default: m.GoogleReviewForm }))
);
const InstagramForm = lazyWithRetry(() =>
  import('./InstagramForm').then((m) => ({ default: m.InstagramForm }))
);
const YoutubeForm = lazyWithRetry(() =>
  import('./YoutubeForm').then((m) => ({ default: m.YoutubeForm }))
);
const AppStoreForm = lazyWithRetry(() =>
  import('./AppStoreForm').then((m) => ({ default: m.AppStoreForm }))
);
const PdfMenuForm = lazyWithRetry(() =>
  import('./PdfMenuForm').then((m) => ({ default: m.PdfMenuForm }))
);
const TelegramForm = lazyWithRetry(() =>
  import('./TelegramForm').then((m) => ({ default: m.TelegramForm }))
);
const ZoomMeetingForm = lazyWithRetry(() =>
  import('./ZoomMeetingForm').then((m) => ({ default: m.ZoomMeetingForm }))
);
const PaypalForm = lazyWithRetry(() =>
  import('./PaypalForm').then((m) => ({ default: m.PaypalForm }))
);
const CryptoWalletForm = lazyWithRetry(() =>
  import('./CryptoWalletForm').then((m) => ({ default: m.CryptoWalletForm }))
);
const EventForm = lazyWithRetry(() =>
  import('./EventForm').then((m) => ({ default: m.EventForm }))
);
const SocialMediaForm = lazyWithRetry(() =>
  import('./SocialMediaForm').then((m) => ({ default: m.SocialMediaForm }))
);
const GoogleFormForm = lazyWithRetry(() =>
  import('./GoogleFormForm').then((m) => ({ default: m.GoogleFormForm }))
);
const MeCardForm = lazyWithRetry(() =>
  import('./MeCardForm').then((m) => ({ default: m.MeCardForm }))
);

interface DedicatedFormLoaderProps {
  routePath: RoutePath;
  activeType: QRType;
  onTypeChange: (type: QRType) => void;
  inputs: QRInputState;
  onChange: (next: QRInputState) => void;
  onApplyPlatformIcon: (iconDataUrl: string | null) => void;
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
    case '/google-form-qr-code-generator':
      formNode = <GoogleFormForm {...sharedProps} />;
      break;
    case '/mecard-free-contact-qr-code-generator':
      formNode = <MeCardForm {...sharedProps} />;
      break;
    default:
      formNode = <UrlForm {...sharedProps} />;
  }

  return <Suspense fallback={<FormSkeletonFallback />}>{formNode}</Suspense>;
}
