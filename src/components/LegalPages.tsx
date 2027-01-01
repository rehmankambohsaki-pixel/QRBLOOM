import { Link } from 'react-router-dom';
import { SlidersHorizontal } from 'lucide-react';
import { openCookieSettingsModal } from '../utils/cookieConsent';

export function PrivacyPolicyPage({ supportEmail = 'info@qrbloom.online' }: { supportEmail?: string }) {
  return (
    <div className="py-12 sm:py-16">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        <div className="border-b border-slate-200 dark:border-slate-800 pb-6">
          <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-slate-900 dark:text-slate-50">
            Privacy Policy
          </h1>
          <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
            Last updated: December 27, 2026 · Website: https://qrbloom.online
          </p>
        </div>

        <div className="space-y-6 text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed">
          <section className="space-y-2">
            <h2 className="text-lg font-bold text-slate-900 dark:text-slate-100">
              1. Browser-Only QR &amp; Barcode Tools (Zero Server Storage)
            </h2>
            <p>
              Every QR code and barcode creation workflow on QRBloom—including matrix encoding, color gradients, uploaded center logo overlays, high-resolution PNG/SVG downloads, A4 PDF layout generation, CSV bulk ZIP packaging, and uploaded QR image scanning—runs strictly locally inside your web browser. We do not transmit, log, store, or inspect the URLs, WiFi credentials, vCard contacts, WhatsApp numbers, UPI Virtual Payment Addresses, or image files you enter into our generator or scanner tools on our servers.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-lg font-bold text-slate-900 dark:text-slate-100">
              2. QRBloom AI Assistant &amp; Gemini API Processing
            </h2>
            <p>
              QRBloom includes an optional floating <strong>AI Assistant</strong> to answer questions about QR formats, print sizing, exports, and troubleshooting. Opening the assistant or viewing its welcome prompts sends zero data. However, when you type and submit a question, the message you submit (plus up to the last 8 turns in that active chat window for context) is sent securely over HTTPS to our serverless endpoint (<code className="font-mono text-xs px-1 py-0.5 rounded bg-slate-100 dark:bg-slate-800">/api/assistant</code>) and processed using Google&apos;s Gemini API strictly to generate your reply.
            </p>
            <p>
              <strong>Retention &amp; Safety Notice:</strong> QRBloom does not require an account, does not save AI chat transcripts to a database, and passes <code className="font-mono text-xs px-1 py-0.5 rounded bg-slate-100 dark:bg-slate-800">store: false</code> on assistant requests. Chat turns clear from your browser when you click Clear Chat or close/refresh the page. For your safety, <strong>do not paste passwords, WiFi keys, API tokens, private payment handles, or sensitive personal data into the AI Assistant chat</strong>.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-lg font-bold text-slate-900 dark:text-slate-100">
              3. Browser-Local Preferences &amp; Saved Styles
            </h2>
            <p>
              Your light/dark theme preference, selected interface language, cookie consent choices, saved QR style presets, and up to 20 recent QR history entries are stored only in your browser&apos;s <code className="font-mono text-xs px-1 py-0.5 rounded bg-slate-100 dark:bg-slate-800">localStorage</code>. Only you can access or clear that data directly from your device. Visitors never need to register or sign in to create or download QR codes.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-lg font-bold text-slate-900 dark:text-slate-100">
              4. Consent-Gated Analytics (GA4 &amp; Microsoft Clarity)
            </h2>
            <p>
              Optional analytics scripts remain inactive by default until you allow Analytics in Cookie Preferences. If you consent, QRBloom loads Google Analytics 4 (Measurement ID: <code className="font-mono text-xs px-1 py-0.5 rounded bg-slate-100 dark:bg-slate-800">G-21ZD47Z89B</code>) and Microsoft Clarity (Project ID: <code className="font-mono text-xs px-1 py-0.5 rounded bg-slate-100 dark:bg-slate-800">zsc4huldey</code>) to measure aggregate page visits and usability without capturing private QR tool inputs or passwords. Review the{' '}
              <a
                href="https://tools.google.com/dlpage/gaoptout"
                target="_blank"
                rel="noopener noreferrer"
                className="font-semibold text-blue-700 dark:text-blue-400 hover:underline"
              >
                Google Analytics Opt-out Add-on
              </a>{' '}
              and{' '}
              <a
                href="https://privacy.microsoft.com/en-us/privacystatement"
                target="_blank"
                rel="noopener noreferrer"
                className="font-semibold text-blue-700 dark:text-blue-400 hover:underline"
              >
                Microsoft Privacy Statement
              </a>
              .
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-lg font-bold text-slate-900 dark:text-slate-100">
              5. Google AdSense &amp; Cookie Choices
            </h2>
            <p>
              When advertising features are active and you grant Advertising consent, Google AdSense (<code className="font-mono text-xs px-1 py-0.5 rounded bg-slate-100 dark:bg-slate-800">ca-pub-7978457689916761</code>) and third-party partners may set cookies or device identifiers to display ads and measure ad performance. You can manage preferences anytime using{' '}
              <button
                type="button"
                onClick={openCookieSettingsModal}
                className="font-semibold text-blue-700 dark:text-blue-400 hover:underline cursor-pointer"
              >
                Cookie Settings
              </button>
              , visit{' '}
              <a
                href="https://adssettings.google.com/"
                target="_blank"
                rel="noopener noreferrer"
                className="font-semibold text-blue-700 dark:text-blue-400 hover:underline"
              >
                Google Ads Personalization Settings
              </a>
              , or review our{' '}
              <Link
                to="/cookie-policy"
                onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
                className="font-semibold text-blue-700 dark:text-blue-400 hover:underline"
              >
                Cookie Policy
              </Link>
              .
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-lg font-bold text-slate-900 dark:text-slate-100">
              6. Accounts, Dynamic QRs &amp; Manual Subscriptions
            </h2>
            <p>
              Creating an optional account (Email/Password or Google Sign-In via Firebase Authentication) stores your profile identifier, display name, cloud-saved QR codes, Dynamic QR redirect targets, and aggregate scan analytics (device type, browser family, and coarse locale/timezone hint — never GPS). Pro and Premium subscription upgrades are requested through our Pricing page Contact Sales workflow and confirmed via WhatsApp or Telegram. QRBloom never collects or stores credit card numbers, CVV codes, or online banking passwords on the website; we store only subscription request details, plan status, activation dates, and expiry dates needed to manage your plan.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-lg font-bold text-slate-900 dark:text-slate-100">
              7. Support Messages &amp; Contact
            </h2>
            <p>
              If you contact us via the{' '}
              <Link
                to="/contact"
                onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
                className="font-semibold text-blue-700 dark:text-blue-400 hover:underline"
              >
                Contact Form
              </Link>{' '}
              or email{' '}
              <a
                href={`mailto:${supportEmail}`}
                className="font-semibold text-blue-700 dark:text-blue-400 hover:underline"
              >
                {supportEmail}
              </a>
              , we use your email and message strictly to review and answer your support request, bug report, billing inquiry, or feedback.
            </p>
          </section>
        </div>
      </div>
    </div>
  );
}

export function CookiePolicyPage({ supportEmail = 'info@qrbloom.online' }: { supportEmail?: string }) {
  return (
    <div className="py-12 sm:py-16">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        <div className="border-b border-slate-200 dark:border-slate-800 pb-6 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-slate-900 dark:text-slate-50">
              Cookie Policy
            </h1>
            <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
              Last updated: December 27, 2026 · Website: https://qrbloom.online
            </p>
          </div>
          <button
            type="button"
            onClick={openCookieSettingsModal}
            className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-xl shadow-xs transition-colors cursor-pointer shrink-0"
          >
            <SlidersHorizontal className="w-4 h-4" aria-hidden="true" />
            <span>Cookie Settings</span>
          </button>
        </div>

        <div className="space-y-6 text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed">
          <section className="space-y-2">
            <h2 className="text-lg font-bold text-slate-900 dark:text-slate-100">
              1. Consent-First Cookies &amp; Browser Storage
            </h2>
            <p>
              Non-essential analytics and advertising scripts remain blocked until you explicitly allow them in QRBloom&apos;s Cookie Preferences banner or via the <strong>Cookie Settings</strong> button above. Essential browser <code className="font-mono text-xs px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-800">localStorage</code> keeps local preferences on your device without transmitting personal QR data.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-lg font-bold text-slate-900 dark:text-slate-100">
              2. Essential Browser Storage Used by QRBloom
            </h2>
            <p>
              These keys remain strictly in your device&apos;s browser storage so the workspace functions reliably:
            </p>
            <ul className="list-disc pl-5 space-y-1.5">
              <li>Cookie consent choice (<code className="font-mono text-xs">qrbloom_cookie_consent_v1</code>).</li>
              <li>Theme selection (<code className="font-mono text-xs">qrbloom_theme</code>) and language (<code className="font-mono text-xs">qrbloom_lang</code>).</li>
              <li>Custom saved QR color and dot style presets created via &ldquo;Save my style&rdquo;.</li>
              <li>Up to 20 recent QR history entries saved strictly in your local browser.</li>
            </ul>
          </section>

          <section className="space-y-2">
            <h2 className="text-lg font-bold text-slate-900 dark:text-slate-100">
              3. Google Analytics 4 Cookies (Requires Analytics Consent)
            </h2>
            <p>
              When Analytics consent is granted, Google Analytics 4 (<code className="font-mono text-xs px-1 py-0.5 rounded bg-slate-100 dark:bg-slate-800">G-21ZD47Z89B</code>) measures overall traffic trends and page performance using cookies such as <code className="font-mono text-xs px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-800">_ga</code> without capturing your QR payloads. You can revoke consent anytime via{' '}
              <button
                type="button"
                onClick={openCookieSettingsModal}
                className="font-semibold text-blue-700 dark:text-blue-400 hover:underline cursor-pointer"
              >
                Cookie Settings
              </button>{' '}
              or the{' '}
              <a
                href="https://tools.google.com/dlpage/gaoptout"
                target="_blank"
                rel="noopener noreferrer"
                className="font-semibold text-blue-700 dark:text-blue-400 hover:underline"
              >
                Google Analytics Opt-out Add-on
              </a>
              .
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-lg font-bold text-slate-900 dark:text-slate-100">
              4. Microsoft Clarity Cookies (Requires Analytics Consent)
            </h2>
            <p>
              When Analytics consent is granted, Microsoft Clarity (<code className="font-mono text-xs px-1 py-0.5 rounded bg-slate-100 dark:bg-slate-800">zsc4huldey</code>) uses cookies such as <code className="font-mono text-xs px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-800">_clck</code> and <code className="font-mono text-xs px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-800">_clsk</code> for aggregated usability insights with sensitive fields masked. Review details in the{' '}
              <a
                href="https://privacy.microsoft.com/en-us/privacystatement"
                target="_blank"
                rel="noopener noreferrer"
                className="font-semibold text-blue-700 dark:text-blue-400 hover:underline"
              >
                Microsoft Privacy Statement
              </a>
              .
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-lg font-bold text-slate-900 dark:text-slate-100">
              5. Google AdSense Cookies (Requires Advertising Consent)
            </h2>
            <p>
              When ads are enabled and Advertising consent is granted, Google AdSense (<code className="font-mono text-xs px-1 py-0.5 rounded bg-slate-100 dark:bg-slate-800">ca-pub-7978457689916761</code>) may use cookies to serve and measure ads. Manage personalized ad controls via{' '}
              <a
                href="https://www.google.com/settings/ads"
                target="_blank"
                rel="noopener noreferrer"
                className="font-semibold text-blue-700 dark:text-blue-400 hover:underline"
              >
                Google Ad Controls
              </a>{' '}
              or{' '}
              <a
                href="https://www.aboutads.info/choices/"
                target="_blank"
                rel="noopener noreferrer"
                className="font-semibold text-blue-700 dark:text-blue-400 hover:underline"
              >
                YourAdChoices Opt-Out Tool
              </a>
              .
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-lg font-bold text-slate-900 dark:text-slate-100">
              6. How to Manage or Clear Cookies
            </h2>
            <p>
              Use{' '}
              <button
                type="button"
                onClick={openCookieSettingsModal}
                className="font-semibold text-blue-700 dark:text-blue-400 hover:underline cursor-pointer"
              >
                Cookie Settings
              </button>{' '}
              anytime to update or withdraw tracking consent, or clear cookies in your browser privacy settings. Questions? Email{' '}
              <a
                href={`mailto:${supportEmail}`}
                className="font-semibold text-blue-700 dark:text-blue-400 hover:underline"
              >
                {supportEmail}
              </a>{' '}
              or read our{' '}
              <Link
                to="/privacy-policy"
                onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
                className="font-semibold text-blue-700 dark:text-blue-400 hover:underline"
              >
                Privacy Policy
              </Link>
              .
            </p>
          </section>
        </div>
      </div>
    </div>
  );
}

export function DisclaimerPage({ supportEmail = 'info@qrbloom.online' }: { supportEmail?: string }) {
  return (
    <div className="py-12 sm:py-16">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        <div className="border-b border-slate-200 dark:border-slate-800 pb-6">
          <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-slate-900 dark:text-slate-50">
            Website Disclaimer
          </h1>
          <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
            Last updated: December 12, 2026 · Website: https://qrbloom.online
          </p>
        </div>

        <div className="space-y-6 text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed">
          <section className="space-y-2">
            <h2 className="text-lg font-bold text-slate-900 dark:text-slate-100">
              1. General Information &amp; Browser Utility Notice
            </h2>
            <p>
              All QR code generation, customization, bulk CSV packaging, barcode utilities, and editorial guides published on QRBloom (https://qrbloom.online) are provided in good faith for general informational, creative, and utility purposes. While we strive to maintain high accuracy across our educational tutorials in English and Roman Urdu, QRBloom makes no representation or warranty of any kind regarding completeness, reliability, or continuous suitability for specialized industrial workflows.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-lg font-bold text-slate-900 dark:text-slate-100">
              2. Static QR Immutability &amp; User Content Responsibility
            </h2>
            <p>
              Because QRBloom encodes data locally as permanent static QR matrices, the content inside an exported PNG, SVG, or PDF cannot be remotely edited after download or printing. You bear sole responsibility for verifying the spelling and validity of every website link, WiFi SSID/password, contact vCard, PayPal handle, cryptocurrency wallet address, or UPI Virtual Payment Address (VPA) before sharing or printing. QRBloom has zero control over destination websites or external payment apps.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-lg font-bold text-slate-900 dark:text-slate-100">
              3. Mandatory Testing Before Mass Printing
            </h2>
            <p>
              Custom dot shapes, custom gradients, transparent PNG layers, low contrast combinations, small print dimensions, glossy paper glare, and oversized center logos can affect camera decoding performance. Always test-scan downloaded files across at least two smartphone devices and real payment or camera apps before ordering bulk flyers, packaging boxes, counter standees, or business cards. Consult our{' '}
              <Link
                to="/qr-code-size-calculator"
                onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
                className="font-semibold text-blue-700 dark:text-blue-400 hover:underline"
              >
                Print Size Verification Calculator
              </Link>{' '}
              for distance sizing recommendations.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-lg font-bold text-slate-900 dark:text-slate-100">
              4. Payment Safety, External Links &amp; Advertising
            </h2>
            <p>
              QRBloom does not process financial transactions, verify merchant identity, or act as a payment gateway for UPI, PayPal, or cryptocurrency transfers. Pages on QRBloom contain links to external resources and third-party advertisements (including Google AdSense). We do not monitor or endorse the accuracy, security, or policies of external websites or advertised offers.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-lg font-bold text-slate-900 dark:text-slate-100">
              5. Limitation of Liability &amp; Contact
            </h2>
            <p>
              Under no circumstance shall QRBloom or its contributors be held liable for any printing costs, lost business, misdirected payments, or indirect damages arising from your use of generated QR codes or site guides. Review our{' '}
              <Link
                to="/terms"
                onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
                className="font-semibold text-blue-700 dark:text-blue-400 hover:underline"
              >
                Full Terms of Service
              </Link>{' '}
              or contact{' '}
              <a
                href={`mailto:${supportEmail}`}
                className="font-semibold text-blue-700 dark:text-blue-400 hover:underline"
              >
                Legal Inquiries ({supportEmail})
              </a>
              .
            </p>
          </section>
        </div>
      </div>
    </div>
  );
}

export function TermsPage({ supportEmail = 'info@qrbloom.online' }: { supportEmail?: string }) {
  return (
    <div className="py-12 sm:py-16">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        <div className="border-b border-slate-200 dark:border-slate-800 pb-6">
          <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-slate-900 dark:text-slate-50">
            Terms and Conditions
          </h1>
          <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
            Effective Date: December 9, 2026 · Domain: qrbloom.online
          </p>
        </div>

        <div className="space-y-6 text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed">
          <section className="space-y-2">
            <h2 className="text-lg font-bold text-slate-900 dark:text-slate-100">
              1. Acceptance of Terms
            </h2>
            <p>
              By accessing or using QRBloom (qrbloom.online), including our QR code generator, templates, QR scanner, bulk ZIP exporter, and barcode studio, you agree to be bound by these Terms and Conditions. If you do not agree with any part of these terms, please discontinue use of the service.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-lg font-bold text-slate-900 dark:text-slate-100">
              2. Free Personal &amp; Commercial License
            </h2>
            <p>
              QRBloom grants you a worldwide, royalty-free, non-exclusive license to generate, customize, download, print, and distribute QR codes and 1D barcodes created on our platform for lawful personal, educational, non-profit, or commercial purposes—with zero watermarks or attribution requirements.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-lg font-bold text-slate-900 dark:text-slate-100">
              3. Static QR Encoding, Dynamic QRs &amp; Paid Subscriptions
            </h2>
            <p>
              Static QR codes encode your data directly as ISO/IEC 18004 patterns inside your browser with no expiration. Optional accounts provide cloud-saved QRs, editable Dynamic QR redirect links, and scan analytics. Paid subscriptions (<strong>Pro</strong>: $1/month or $10/year; <strong>Premium</strong>: $3/month or $30/year) are arranged manually via our Pricing page <strong>Contact Sales</strong> flow (WhatsApp or Telegram) and activated by an administrator after payment confirmation. Plans do not auto-charge; when a term expires, your account automatically returns to Free without deleting your QR codes. See our{' '}
              <Link
                to="/refund-policy"
                onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
                className="font-semibold text-blue-600 dark:text-blue-400 hover:underline"
              >
                Refund &amp; Cancellation Policy
              </Link>{' '}
              for full details.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-lg font-bold text-slate-900 dark:text-slate-100">
              4. Acceptable Use Policy
            </h2>
            <p>
              You agree not to use QRBloom to generate QR codes or barcodes intended for phishing, malware distribution, deceptive payment fraud, unauthorized surveillance, harassment, copyright or trademark infringement, or any unlawful activity. You are solely responsible for ensuring you have rights to any brand logos you upload.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-lg font-bold text-slate-900 dark:text-slate-100">
              5. Print Testing &amp; Scannability Verification
            </h2>
            <p>
              Custom styling—including gradients, transparent backgrounds, dot shapes, and center logos—can affect camera readability under varying lighting or print finishes. Before commissioning mass printing, packaging runs, signage, or event materials, you must test-scan your exported PNG, SVG, or PDF across multiple mobile devices and scanners.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-lg font-bold text-slate-900 dark:text-slate-100">
              6. Intellectual Property
            </h2>
            <p>
              The QRBloom name, logo mark, website interface, source code, templates, and editorial guides remain the intellectual property of QRBloom and may not be scraped, resold as a white-label clone, or redistributed without written permission.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-lg font-bold text-slate-900 dark:text-slate-100">
              7. Third-Party Links &amp; Advertising
            </h2>
            <p>
              QRBloom may display third-party advertisements (such as Google AdSense) and link to external services (such as WhatsApp, Telegram, or app stores). QRBloom does not endorse and is not responsible for the content, privacy practices, or availability of third-party websites or advertisers.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-lg font-bold text-slate-900 dark:text-slate-100">
              8. Disclaimer of Warranties
            </h2>
            <p>
              QRBloom is provided on an &ldquo;as-is&rdquo; and &ldquo;as-available&rdquo; basis without warranties of any kind, whether express or implied, including implied warranties of merchantability, fitness for a particular purpose, or uninterrupted availability.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-lg font-bold text-slate-900 dark:text-slate-100">
              9. Limitation of Liability
            </h2>
            <p>
              To the maximum extent permitted by applicable law, QRBloom and its operators shall not be liable for any indirect, incidental, special, consequential, or commercial damages—including lost profits, reprinting costs, or data loss—arising from the use of or inability to use generated QR codes, barcodes, or site tools.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-lg font-bold text-slate-900 dark:text-slate-100">
              10. Updates &amp; Contact
            </h2>
            <p>
              We may revise these Terms and Conditions from time to time by updating this page. Continued use of QRBloom after updates constitutes acceptance of the revised terms. Questions may be sent to{' '}
              <a
                href={`mailto:${supportEmail}`}
                className="font-semibold text-blue-600 dark:text-blue-400 hover:underline"
              >
                QRBloom Support ({supportEmail})
              </a>
              .
            </p>
          </section>
        </div>
      </div>
    </div>
  );
}

export function RefundPolicyPage({ supportEmail = 'info@qrbloom.online' }: { supportEmail?: string }) {
  return (
    <div className="py-12 sm:py-16">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        <div className="border-b border-slate-200 dark:border-slate-800 pb-6">
          <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-slate-900 dark:text-slate-50">
            Refund &amp; Cancellation Policy
          </h1>
          <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
            Effective Date: January 1, 2027 · Domain: https://qrbloom.online
          </p>
        </div>

        <div className="space-y-6 text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed">
          <section className="space-y-2">
            <h2 className="text-lg font-bold text-slate-900 dark:text-slate-100">
              1. Manual Subscription Activation
            </h2>
            <p>
              Paid subscriptions for QRBloom (<strong>Pro</strong> at $1/month or $10/year, and <strong>Premium</strong> at $3/month or $30/year) are arranged directly through our Pricing page <strong>Contact Sales</strong> request form and confirmed via WhatsApp or Telegram. There is no automatic card billing or recurring auto-charge on the website.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-lg font-bold text-slate-900 dark:text-slate-100">
              2. Cancellation &amp; Expiry Fallback
            </h2>
            <p>
              You may choose not to renew or request early deactivation at any time with zero cancellation fees:
            </p>
            <ul className="list-disc pl-5 space-y-1.5">
              <li>Plans run strictly for the confirmed Monthly (1 month) or Yearly (12 months) activation period.</li>
              <li>When your period expires, your account automatically returns to the Free plan ($0/month).</li>
              <li>Your account and all saved or static QR codes remain preserved after expiry or deactivation.</li>
            </ul>
          </section>

          <section className="space-y-2">
            <h2 className="text-lg font-bold text-slate-900 dark:text-slate-100">
              3. Refund Eligibility (14-Day Window)
            </h2>
            <p>
              If you are dissatisfied with a QRBloom paid subscription or paid in error, you may request a refund within <strong>14 days</strong> of manual activation. Statutory consumer refund rights required by your local law always apply.
            </p>
            <p>
              Approved refunds are returned via the same payment method agreed with our sales team, and the paid plan reverts to the Free plan.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-lg font-bold text-slate-900 dark:text-slate-100">
              4. How to Request a Refund or Subscription Help
            </h2>
            <p>
              Reach out via WhatsApp or Telegram through the{' '}
              <Link
                to="/pricing"
                onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
                className="font-semibold text-blue-600 dark:text-blue-400 hover:underline"
              >
                Pricing page Contact Sales flow
              </Link>{' '}
              with your registered account email and Request ID, or use our{' '}
              <Link
                to="/contact"
                onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
                className="font-semibold text-blue-600 dark:text-blue-400 hover:underline"
              >
                Contact Support page
              </Link>
              . General inquiries may also be sent to{' '}
              <a
                href={`mailto:${supportEmail}`}
                className="font-semibold text-blue-600 dark:text-blue-400 hover:underline"
              >
                {supportEmail}
              </a>
              .
            </p>
          </section>
        </div>
      </div>
    </div>
  );
}
