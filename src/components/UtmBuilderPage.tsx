import { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Check,
  Copy,
  Download,
  Link2,
  Sparkles,
  Tag,
} from 'lucide-react';
import { QRStyleConfig } from '../types/qr';
import {
  DEFAULT_QR_STYLE,
  downloadQRAsPdf,
  downloadQRAsPng,
  downloadQRAsSvg,
  renderQRToCanvas,
} from '../utils/qrRenderer';
import { AdBanner } from './AdBanner';

interface UtmBuilderPageProps {
  onUseInGenerator?: (utmUrl: string) => void;
  adsenseEnabled?: boolean;
}

const UTM_PRESETS = [
  {
    label: 'Poster / Flyer',
    source: 'print_flyer',
    medium: 'qr_code',
    campaign: 'spring_promo',
    content: 'a4_poster',
  },
  {
    label: 'Product Packaging',
    source: 'product_box',
    medium: 'qr_code',
    campaign: 'onboarding_guide',
    content: 'side_panel',
  },
  {
    label: 'Storefront Window',
    source: 'storefront_window',
    medium: 'qr_code',
    campaign: 'after_hours_menu',
    content: 'front_glass',
  },
  {
    label: 'Event Badge',
    source: 'conference_badge',
    medium: 'qr_code',
    campaign: 'expo_2026',
    content: 'booth_lead',
  },
];

function sanitizeUtmValue(raw: string): string {
  return raw.trim().replace(/\s+/g, '_');
}

export function UtmBuilderPage({
  onUseInGenerator,
  adsenseEnabled = true,
}: UtmBuilderPageProps) {
  const [baseUrl, setBaseUrl] = useState('https://qrbloom.online');
  const [source, setSource] = useState('print_flyer');
  const [medium, setMedium] = useState('qr_code');
  const [campaign, setCampaign] = useState('launch_2026');
  const [term, setTerm] = useState('');
  const [content, setContent] = useState('');
  const [fgColor, setFgColor] = useState('#0F172A');
  const [exportSize, setExportSize] = useState(1024);
  const [copiedUrl, setCopiedUrl] = useState(false);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const builtUrl = useMemo(() => {
    const trimmed = baseUrl.trim();
    if (!trimmed) return 'https://qrbloom.online';
    const withProtocol = /^https?:\/\//i.test(trimmed)
      ? trimmed
      : `https://${trimmed}`;

    try {
      const url = new URL(withProtocol);
      const s = sanitizeUtmValue(source);
      const m = sanitizeUtmValue(medium);
      const c = sanitizeUtmValue(campaign);
      const t = sanitizeUtmValue(term);
      const ct = sanitizeUtmValue(content);

      if (s) url.searchParams.set('utm_source', s);
      if (m) url.searchParams.set('utm_medium', m);
      if (c) url.searchParams.set('utm_campaign', c);
      if (t) url.searchParams.set('utm_term', t);
      if (ct) url.searchParams.set('utm_content', ct);
      return url.toString();
    } catch {
      return withProtocol;
    }
  }, [baseUrl, source, medium, campaign, term, content]);

  const qrStyle: QRStyleConfig = useMemo(
    () => ({
      ...DEFAULT_QR_STYLE,
      fgColor,
      customEyeColors: true,
      eyeFrameColor: '#1D4ED8',
      eyeCenterColor: '#16A34A',
      exportSize,
      errorCorrection: 'M',
    }),
    [fgColor, exportSize]
  );

  useEffect(() => {
    let cancelled = false;
    void renderQRToCanvas(builtUrl, qrStyle, 300).then((rendered) => {
      if (cancelled || !canvasRef.current) return;
      const target = canvasRef.current;
      target.width = rendered.width;
      target.height = rendered.height;
      const ctx = target.getContext('2d');
      if (ctx) {
        ctx.clearRect(0, 0, target.width, target.height);
        ctx.drawImage(rendered, 0, 0);
      }
    });
    return () => {
      cancelled = true;
    };
  }, [builtUrl, qrStyle]);

  const handleCopyUrl = async () => {
    try {
      await navigator.clipboard.writeText(builtUrl);
      setCopiedUrl(true);
      setTimeout(() => setCopiedUrl(false), 1800);
    } catch {
      // Ignore clipboard failures
    }
  };

  const applyPreset = (preset: (typeof UTM_PRESETS)[number]) => {
    setSource(preset.source);
    setMedium(preset.medium);
    setCampaign(preset.campaign);
    setContent(preset.content);
  };

  return (
    <div className="py-10 sm:py-14 px-4 sm:px-6 lg:px-8">
      <div className="max-w-6xl mx-auto space-y-12">
        <header className="max-w-3xl space-y-3">
          <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-blue-700 dark:text-blue-400">
            <Tag className="w-4 h-4" />
            <span>Campaign Attribution Tool</span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900 dark:text-slate-50 tracking-tight">
            Free UTM Link Builder &amp; QR Generator
          </h1>
          <p className="text-base text-slate-600 dark:text-slate-400 leading-relaxed">
            Build clean Google Analytics UTM campaign tracking links and turn them into instant downloadable QR codes—100% locally in your browser without shortlink redirects or expiration timers.
          </p>
        </header>

        <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left Form */}
          <div className="lg:col-span-7 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-6 sm:p-8 shadow-xs space-y-6">
            <div className="space-y-2">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 block">
                Quick Offline Print Presets
              </span>
              <div className="flex flex-wrap gap-2">
                {UTM_PRESETS.map((preset) => (
                  <button
                    key={preset.label}
                    type="button"
                    onClick={() => applyPreset(preset)}
                    className="px-3 py-1.5 rounded-lg text-xs font-semibold border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/70 text-slate-700 dark:text-slate-200 hover:border-blue-400 hover:text-blue-700 dark:hover:text-blue-400 transition-colors cursor-pointer"
                  >
                    {preset.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-4">
              <div>
                <label
                  htmlFor="utm-base-url"
                  className="block text-sm font-semibold text-slate-800 dark:text-slate-200 mb-1.5"
                >
                  Destination Website URL
                </label>
                <input
                  id="utm-base-url"
                  type="url"
                  value={baseUrl}
                  onChange={(e) => setBaseUrl(e.target.value)}
                  placeholder="https://example.com/offer"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label
                    htmlFor="utm-source"
                    className="block text-sm font-semibold text-slate-800 dark:text-slate-200 mb-1.5"
                  >
                    Campaign Source (utm_source)
                  </label>
                  <input
                    id="utm-source"
                    type="text"
                    value={source}
                    onChange={(e) => setSource(e.target.value)}
                    placeholder="print_flyer"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>

                <div>
                  <label
                    htmlFor="utm-medium"
                    className="block text-sm font-semibold text-slate-800 dark:text-slate-200 mb-1.5"
                  >
                    Campaign Medium (utm_medium)
                  </label>
                  <input
                    id="utm-medium"
                    type="text"
                    value={medium}
                    onChange={(e) => setMedium(e.target.value)}
                    placeholder="qr_code"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>

                <div>
                  <label
                    htmlFor="utm-campaign"
                    className="block text-sm font-semibold text-slate-800 dark:text-slate-200 mb-1.5"
                  >
                    Campaign Name (utm_campaign)
                  </label>
                  <input
                    id="utm-campaign"
                    type="text"
                    value={campaign}
                    onChange={(e) => setCampaign(e.target.value)}
                    placeholder="summer_launch"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>

                <div>
                  <label
                    htmlFor="utm-content"
                    className="block text-sm font-semibold text-slate-800 dark:text-slate-200 mb-1.5"
                  >
                    Campaign Content (utm_content)
                  </label>
                  <input
                    id="utm-content"
                    type="text"
                    value={content}
                    onChange={(e) => setContent(e.target.value)}
                    placeholder="table_tent_01 (optional)"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="utm-term"
                  className="block text-sm font-semibold text-slate-800 dark:text-slate-200 mb-1.5"
                >
                  Campaign Term (utm_term, optional)
                </label>
                <input
                  id="utm-term"
                  type="text"
                  value={term}
                  onChange={(e) => setTerm(e.target.value)}
                  placeholder="Optional keyword or branch code"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 border-t border-slate-100 dark:border-slate-800">
                <div>
                  <label
                    htmlFor="utm-fg-color"
                    className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5"
                  >
                    QR Foreground Color
                  </label>
                  <div className="flex items-center gap-2">
                    <input
                      id="utm-fg-color"
                      type="color"
                      value={fgColor}
                      onChange={(e) => setFgColor(e.target.value)}
                      className="w-10 h-10 rounded-lg border border-slate-300 dark:border-slate-700 cursor-pointer bg-transparent"
                    />
                    <span className="text-xs font-mono text-slate-600 dark:text-slate-400">
                      {fgColor}
                    </span>
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="utm-export-size"
                    className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5"
                  >
                    PNG Export Resolution
                  </label>
                  <select
                    id="utm-export-size"
                    value={exportSize}
                    onChange={(e) => setExportSize(Number(e.target.value))}
                    className="w-full px-3 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm text-slate-900 dark:text-slate-100"
                  >
                    <option value={512}>512 x 512 px (Web)</option>
                    <option value={1024}>1024 x 1024 px (Standard)</option>
                    <option value={2048}>2048 x 2048 px (High Print)</option>
                    <option value={4000}>4000 x 4000 px (Ultra HD)</option>
                  </select>
                </div>
              </div>
            </div>

            <div className="rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 p-4 space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-400">
                  <Link2 className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400" />
                  Generated Campaign URL
                </span>
                <button
                  type="button"
                  onClick={handleCopyUrl}
                  className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold cursor-pointer transition-colors"
                >
                  {copiedUrl ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                  <span>{copiedUrl ? 'Copied URL' : 'Copy URL'}</span>
                </button>
              </div>
              <p className="text-xs font-mono text-slate-800 dark:text-slate-200 break-all leading-relaxed">
                {builtUrl}
              </p>
            </div>
          </div>

          {/* Right Preview */}
          <div className="lg:col-span-5 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-6 sm:p-8 shadow-xs flex flex-col items-center gap-5">
            <div className="w-full flex items-center justify-between">
              <h2 className="text-base font-bold text-slate-900 dark:text-slate-100">
                Tracked Campaign QR Code
              </h2>
              <span className="text-xs font-semibold text-emerald-700 dark:text-emerald-400">
                Static • Never Expires
              </span>
            </div>

            <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800">
              <canvas
                ref={canvasRef}
                aria-label="Generated UTM QR Code preview"
                className="w-60 h-60 sm:w-64 sm:h-64 rounded-lg"
              />
            </div>

            <div className="w-full grid grid-cols-3 gap-2.5">
              <button
                type="button"
                onClick={() => void downloadQRAsPng(builtUrl, qrStyle, 'qrbloom-utm.png')}
                className="inline-flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs sm:text-sm font-bold cursor-pointer transition-colors"
              >
                <Download className="w-4 h-4" />
                <span>PNG</span>
              </button>
              <button
                type="button"
                onClick={() => downloadQRAsSvg(builtUrl, qrStyle, 'qrbloom-utm.svg')}
                className="inline-flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs sm:text-sm font-bold cursor-pointer transition-colors"
              >
                <Download className="w-4 h-4" />
                <span>SVG</span>
              </button>
              <button
                type="button"
                onClick={() => void downloadQRAsPdf(builtUrl, qrStyle, 'qrbloom-utm.pdf')}
                className="inline-flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 hover:border-blue-500 text-slate-800 dark:text-slate-100 text-xs sm:text-sm font-bold cursor-pointer transition-colors"
              >
                <Download className="w-4 h-4" />
                <span>PDF</span>
              </button>
            </div>

            {onUseInGenerator && (
              <button
                type="button"
                onClick={() => onUseInGenerator(builtUrl)}
                className="w-full inline-flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900 hover:bg-slate-800 dark:hover:bg-white text-sm font-bold cursor-pointer transition-colors"
              >
                <Sparkles className="w-4 h-4" />
                <span>Customize Logo, Dots &amp; Frame in Studio</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            )}
          </div>
        </section>

        {adsenseEnabled && (
          <AdBanner slotId="utm-builder-mid" placement="between" enabled={adsenseEnabled} />
        )}

        {/* Educational 200+ Word SEO Guide */}
        <article className="bg-slate-50 dark:bg-slate-900/60 rounded-2xl border border-slate-200 dark:border-slate-800 p-6 sm:p-8 space-y-5 text-slate-700 dark:text-slate-300 text-sm sm:text-base leading-relaxed">
          <h2 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-slate-100">
            How UTM Parameters Track Offline Print QR Scans
          </h2>
          <p>
            Most marketers think analytics only track digital ads and social media links, yet offline flyers, table tents, shipping inserts, and retail banners often drive high-intent mobile traffic. By appending Urchin Tracking Module (UTM) query tags to your destination page before encoding it into a static QR code, Google Analytics 4 automatically separates print visitors from organic search or direct traffic without relying on paid redirect links.
          </p>
          <p>
            Unlike subscription dynamic QR platforms that route every user through a middleman domain—and shut off your printed artwork if you cancel a monthly plan—a static UTM QR code points directly to your own website forever. Your campaign attribution stays completely intact inside your analytics dashboard while keeping full control of your brand domain.
          </p>

          <h3 className="text-lg font-bold text-slate-900 dark:text-slate-100">
            Recommended Naming Rules for Clean Analytics Reports
          </h3>
          <p>
            Keep every parameter lowercase and join multiple words with underscores or hyphens instead of spaces. Use <strong>utm_source</strong> to identify the physical placement (such as <em>storefront_window</em> or <em>packaging_insert</em>), set <strong>utm_medium</strong> consistently to <em>qr_code</em> across all printed collateral, and name <strong>utm_campaign</strong> after the promotion or season. If you are printing multiple sizes of the same poster, pair this tool with our <Link to="/qr-code-size-calculator" className="text-blue-700 dark:text-blue-400 underline font-medium">QR Code Size Calculator</Link> or batch export sheets inside <Link to="/tools" className="text-blue-700 dark:text-blue-400 underline font-medium">QRBloom Bulk Tools</Link>.
          </p>
        </article>
      </div>
    </div>
  );
}
