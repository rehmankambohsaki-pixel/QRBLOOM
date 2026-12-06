export function PrivacyPolicyPage() {
  return (
    <div className="py-12 sm:py-16">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
        <div className="border-b border-slate-200 dark:border-slate-800 pb-6">
          <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-slate-900 dark:text-slate-50">
            Privacy Policy
          </h1>
          <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
            Last updated: December 2026
          </p>
        </div>

        <div className="space-y-5 text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed">
          <section className="space-y-2">
            <h2 className="text-lg font-bold text-slate-900 dark:text-slate-100">
              1. Zero Server Storage
            </h2>
            <p>
              QRBloom is engineered so that all QR code generation, barcode encoding, customization, center logo processing, PDF creation, ZIP bundling, and QR image decoding happen entirely inside your web browser. We do not transmit, log, or store the URLs, WiFi passwords, contact details, payment links, or files you enter.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-lg font-bold text-slate-900 dark:text-slate-100">
              2. Browser-Local Preferences &amp; History
            </h2>
            <p>
              Your theme preference, selected language, and up to 20 recent QR history entries are saved strictly in your browser&apos;s localStorage so only you can view or delete them. QRBloom does not require registration or login.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-lg font-bold text-slate-900 dark:text-slate-100">
              3. Support Correspondence
            </h2>
            <p>
              If you choose to email us at support@qrbloom.app, we use your email address solely to reply to your inquiry and do not share or sell contact information to third parties.
            </p>
          </section>
        </div>
      </div>
    </div>
  );
}

export function TermsPage() {
  return (
    <div className="py-12 sm:py-16">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
        <div className="border-b border-slate-200 dark:border-slate-800 pb-6">
          <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-slate-900 dark:text-slate-50">
            Terms of Service
          </h1>
          <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
            Last updated: December 2026
          </p>
        </div>

        <div className="space-y-5 text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed">
          <section className="space-y-2">
            <h2 className="text-lg font-bold text-slate-900 dark:text-slate-100">
              1. Free Personal &amp; Commercial Use
            </h2>
            <p>
              You are free to use QRBloom to generate, customize, and download QR codes and barcodes for any lawful personal, educational, or commercial purpose without attribution fees or usage limits.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-lg font-bold text-slate-900 dark:text-slate-100">
              2. User Responsibility &amp; Print Verification
            </h2>
            <p>
              You are solely responsible for the content encoded in your QR codes. Before printing large batches of signage, menus, or packaging, always test-scan your exported QR code across multiple devices—especially when using custom colors, low-contrast palettes, or center logos.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-lg font-bold text-slate-900 dark:text-slate-100">
              3. Service Provided As-Is
            </h2>
            <p>
              QRBloom is provided on an &ldquo;as-is&rdquo; and &ldquo;as-available&rdquo; basis without warranties of any kind. We strive to maintain high reliability and standards compliance across all modern web browsers.
            </p>
          </section>
        </div>
      </div>
    </div>
  );
}
