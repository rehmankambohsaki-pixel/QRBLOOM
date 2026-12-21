import { Link } from 'react-router-dom';

export function PrivacyPolicyPage({ supportEmail = 'qrbloom.contact@gmail.com' }: { supportEmail?: string }) {
  return (
    <div className="py-12 sm:py-16">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        <div className="border-b border-slate-200 dark:border-slate-800 pb-6">
          <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-slate-900 dark:text-slate-50">
            Privacy Policy
          </h1>
          <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
            Last updated: December 21, 2026 · Website: https://qrbloom.online
          </p>
        </div>

        <div className="space-y-6 text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed">
          <section className="space-y-2">
            <h2 className="text-lg font-bold text-slate-900 dark:text-slate-100">
              1. Browser-Only QR Generation &amp; Zero Server Storage
            </h2>
            <p>
              QRBloom is engineered so that every QR code and barcode creation workflow—including matrix encoding, color gradients, uploaded center logo overlays, high-resolution PNG/SVG downloads, A4 PDF layout generation, CSV bulk ZIP packaging, and uploaded QR image decoding—runs strictly locally inside your web browser. We do not transmit, log, store, or inspect the URLs, WiFi credentials, vCard contacts, WhatsApp numbers, UPI Virtual Payment Addresses, or image files you enter into our tools on our servers.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-lg font-bold text-slate-900 dark:text-slate-100">
              2. Browser-Local Preferences &amp; Saved Styles
            </h2>
            <p>
              Your light/dark theme preference, selected interface language, saved QR style presets, and up to 20 recent QR history entries are stored only in your browser&apos;s localStorage. Only you can access, export, or clear that data directly from your device. Regular visitors never need to register or sign in to create or download QR codes.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-lg font-bold text-slate-900 dark:text-slate-100">
              3. Google Analytics 4 (GA4)
            </h2>
            <p>
              QRBloom uses Google Analytics 4 (Measurement ID: G-21ZD47Z89B) to understand aggregate page visits, device categories, and general feature popularity so we can improve site speed and tutorials. Google Analytics uses cookies or similar browser identifiers to collect pseudonymous technical interaction data in accordance with Google&apos;s Privacy Policy, and does not receive the private contents you encode into QR codes. You can opt out using browser cookie settings or the{' '}
              <a
                href="https://tools.google.com/dlpage/gaoptout"
                target="_blank"
                rel="noopener noreferrer"
                className="font-semibold text-blue-700 dark:text-blue-400 hover:underline"
              >
                Google Analytics Opt-out Browser Add-on
              </a>
              .
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-lg font-bold text-slate-900 dark:text-slate-100">
              4. Microsoft Clarity
            </h2>
            <p>
              QRBloom uses Microsoft Clarity (project ID: zsc4huldey) to review aggregated usability metrics such as click patterns, scroll depth, and layout responsiveness so we can keep the tool easy to use on mobile and desktop. Clarity sets cookies and records anonymized interaction signals with sensitive form inputs masked; it does not collect your private QR payloads or passwords. To learn how Microsoft handles this data or manage your preferences, visit the{' '}
              <a
                href="https://privacy.microsoft.com/en-us/privacystatement"
                target="_blank"
                rel="noopener noreferrer"
                className="font-semibold text-blue-700 dark:text-blue-400 hover:underline"
              >
                Microsoft Privacy Statement
              </a>
              . You can also opt out by enabling Do Not Track or blocking analytics cookies in your browser settings.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-lg font-bold text-slate-900 dark:text-slate-100">
              5. Google AdSense, Cookies &amp; Ad Personalization
            </h2>
            <p>
              To keep all QR tools free without login walls, QRBloom uses Google AdSense. Google and its third-party advertising partners may set or read cookies and use device identifiers to serve ads based on your prior visits to QRBloom or other websites and to measure ad performance. You can opt out of personalized advertising anytime through{' '}
              <a
                href="https://adssettings.google.com/"
                target="_blank"
                rel="noopener noreferrer"
                className="font-semibold text-blue-700 dark:text-blue-400 hover:underline"
              >
                Google Ads Personalization Settings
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
              , and review detailed cookie disclosures on our{' '}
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
              6. Support Messages &amp; How to Contact Us
            </h2>
            <p>
              If you choose to reach out via the{' '}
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
              , we use your submitted name, email, and message strictly to review and answer your request. We never sell or rent user email addresses to third parties.
            </p>
          </section>
        </div>
      </div>
    </div>
  );
}

export function CookiePolicyPage({ supportEmail = 'qrbloom.contact@gmail.com' }: { supportEmail?: string }) {
  return (
    <div className="py-12 sm:py-16">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        <div className="border-b border-slate-200 dark:border-slate-800 pb-6">
          <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-slate-900 dark:text-slate-50">
            Cookie Policy
          </h1>
          <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
            Last updated: December 21, 2026 · Website: https://qrbloom.online
          </p>
        </div>

        <div className="space-y-6 text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed">
          <section className="space-y-2">
            <h2 className="text-lg font-bold text-slate-900 dark:text-slate-100">
              1. What Are Cookies and Browser Storage?
            </h2>
            <p>
              Cookies are small text files stored in your web browser when you visit websites, helping remember preferences and understand aggregate traffic. Modern web apps like QRBloom also use browser-native <code className="font-mono text-xs px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-800">localStorage</code> so interface settings work cleanly inside your own device without sending extra data over the network.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-lg font-bold text-slate-900 dark:text-slate-100">
              2. Browser-Local Storage Used by QRBloom
            </h2>
            <p>
              QRBloom stores functional preferences locally inside your browser so the generator studio remembers how you like to work. None of these local keys are transmitted to ad networks or stored on remote QR servers:
            </p>
            <ul className="list-disc pl-5 space-y-1.5">
              <li>Theme selection (light or dark appearance).</li>
              <li>Selected display language across English, Hindi, Urdu, and Arabic interfaces.</li>
              <li>Custom saved QR color and dot style presets created via &ldquo;Save my style&rdquo;.</li>
              <li>Up to 20 recent QR history entries saved strictly on your local browser.</li>
            </ul>
          </section>

          <section className="space-y-2">
            <h2 className="text-lg font-bold text-slate-900 dark:text-slate-100">
              3. Google Analytics 4 Cookies
            </h2>
            <p>
              We use Google Analytics 4 (Measurement ID: G-21ZD47Z89B) to measure overall traffic trends, popular tools, and page performance. Analytics cookies (such as <code className="font-mono text-xs px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-800">_ga</code>) assign a random anonymous identifier to distinguish aggregate sessions without capturing your personal QR payloads, passwords, or payment IDs. You can opt out using browser cookie controls or the{' '}
              <a
                href="https://tools.google.com/dlpage/gaoptout"
                target="_blank"
                rel="noopener noreferrer"
                className="font-semibold text-blue-700 dark:text-blue-400 hover:underline"
              >
                Google Analytics Opt-out Browser Add-on
              </a>
              .
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-lg font-bold text-slate-900 dark:text-slate-100">
              4. Microsoft Clarity Cookies
            </h2>
            <p>
              We use Microsoft Clarity (project ID: zsc4huldey) to understand how visitors interact with pages—such as clicks, scrolls, and interface usability—using cookies such as <code className="font-mono text-xs px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-800">_clck</code> and <code className="font-mono text-xs px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-800">_clsk</code>. Sensitive form fields remain masked and private QR contents are not collected. You can opt out by enabling Do Not Track or blocking cookies in your browser, and review details in the{' '}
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
              5. Google AdSense &amp; Advertising Personalization
            </h2>
            <p>
              QRBloom integrates Google AdSense to help keep our generator, bulk ZIP tool, templates, and guides 100% free. Google and third-party vendors use cookies—including advertising cookies—to display ads based on your prior visits to this site or other sites across the web. Users may opt out of personalized advertising by visiting{' '}
              <a
                href="https://www.google.com/settings/ads"
                target="_blank"
                rel="noopener noreferrer"
                className="font-semibold text-blue-700 dark:text-blue-400 hover:underline"
              >
                Google Ad Controls
              </a>{' '}
              or consulting regional industry opt-out portals such as{' '}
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
              You can block, restrict, or delete cookies anytime through your browser privacy settings (Chrome, Safari, Firefox, Edge, or mobile browsers). Note that clearing browser site data will also remove locally saved QR history and custom style presets. If you have questions about cookies on QRBloom, contact{' '}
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

export function DisclaimerPage({ supportEmail = 'qrbloom.contact@gmail.com' }: { supportEmail?: string }) {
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

export function TermsPage({ supportEmail = 'qrbloom.contact@gmail.com' }: { supportEmail?: string }) {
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
              3. Static QR Encoding &amp; Ownership
            </h2>
            <p>
              All QR codes generated by QRBloom encode your data directly as static ISO/IEC 18004 patterns inside your browser. QRBloom does not host redirect servers or lock static QR codes behind subscriptions. You retain full ownership and responsibility for the URLs, contact cards, WiFi credentials, and files you encode.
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
