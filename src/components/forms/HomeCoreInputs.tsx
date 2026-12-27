import { memo, startTransition, useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlignLeft,
  ArrowRight,
  Eye,
  EyeOff,
  Grid2x2,
  Link as LinkIcon,
  RotateCcw,
  Sparkles,
  Wifi,
} from 'lucide-react';
import { QRInputState, QRType } from '../../types/qr';
import { useTapTransition } from '../../hooks/useTapTransition';

export type HomeCoreQRType = 'url' | 'text' | 'wifi';

interface HomeCoreInputsProps {
  activeType: QRType;
  onTypeChange: (type: HomeCoreQRType) => void;
  inputs: QRInputState;
  onChange: (next: QRInputState) => void;
}

const HOME_TABS: {
  id: HomeCoreQRType;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  guideTo: string;
  guideLabel: string;
}[] = [
  {
    id: 'url',
    label: 'URL',
    icon: LinkIcon,
    guideTo: '/url-qr-code-generator',
    guideLabel: 'Read the guide: URL QR',
  },
  {
    id: 'text',
    label: 'Text',
    icon: AlignLeft,
    guideTo: '/text-qr-code-generator',
    guideLabel: 'Read the guide: Text QR',
  },
  {
    id: 'wifi',
    label: 'WiFi',
    icon: Wifi,
    guideTo: '/wifi-qr-code-generator',
    guideLabel: 'Read the guide: WiFi QR',
  },
];

export const HomeCoreInputs = memo(function HomeCoreInputs({
  activeType,
  onTypeChange,
  inputs,
  onChange,
}: HomeCoreInputsProps) {
  const [showWifiPass, setShowWifiPass] = useState(false);

  const normalizedActiveTab: HomeCoreQRType =
    activeType === 'text' || activeType === 'wifi' ? activeType : 'url';
  const [instantTab, setInstantTab] = useState<HomeCoreQRType>(normalizedActiveTab);

  useEffect(() => {
    setInstantTab(normalizedActiveTab);
  }, [normalizedActiveTab]);

  const currentTab = instantTab;
  const currentMeta = HOME_TABS.find((t) => t.id === currentTab) ?? HOME_TABS[0];
  const { triggerTapPulse, triggerPageTapTransition } = useTapTransition();

  const handleSelectTab = useCallback(
    (tabId: HomeCoreQRType, el?: HTMLElement | null) => {
      triggerTapPulse(el);
      setInstantTab(tabId);
      startTransition(() => {
        onTypeChange(tabId);
      });
    },
    [onTypeChange, triggerTapPulse]
  );

  const loadSample = useCallback(() => {
    if (currentTab === 'url') {
      onChange({ ...inputs, url: 'https://qrbloom.online' });
    } else if (currentTab === 'text') {
      onChange({
        ...inputs,
        text: 'Welcome to our Spring Design Showcase! Scan for event schedule and booth map.',
      });
    } else {
      onChange({
        ...inputs,
        wifi: {
          ssid: 'StudioGuest_5G',
          password: 'BloomConnect2026',
          encryption: 'WPA',
          hidden: false,
        },
      });
    }
  }, [currentTab, inputs, onChange]);

  const clearCurrent = useCallback(() => {
    if (currentTab === 'url') {
      onChange({ ...inputs, url: '' });
    } else if (currentTab === 'text') {
      onChange({ ...inputs, text: '' });
    } else {
      onChange({
        ...inputs,
        wifi: { ssid: '', password: '', encryption: 'WPA', hidden: false },
      });
    }
  }, [currentTab, inputs, onChange]);

  return (
    <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm p-4 sm:p-6 min-h-[260px] sm:min-h-[340px]">
      {/* Single-line White Pill Bar with Elevated Circular Active Badge + More QR Types */}
      <div className="flex flex-nowrap items-center justify-between gap-2.5 pt-0.5 pb-3.5 sm:pb-4 border-b border-slate-100 dark:border-slate-800 overflow-x-auto no-scrollbar overscroll-x-contain">
        <div
          role="tablist"
          aria-label="Core QR Code Types"
          className="qrb-pill-bar no-scrollbar shrink-0"
        >
          {HOME_TABS.map((tab) => {
            const Icon = tab.icon;
            const active = currentTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                data-active={active ? 'true' : 'false'}
                aria-selected={active}
                onClick={(e) => handleSelectTab(tab.id, e.currentTarget)}
                className="qrb-pill-tab cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1D4ED8]"
              >
                <span className="qrb-pill-circle" aria-hidden="true">
                  <Icon className="w-3.5 h-3.5" />
                </span>
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        <Link
          to="/qr-code-types"
          onClick={(e) => {
            triggerPageTapTransition(e.currentTarget);
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full text-xs sm:text-sm font-medium text-slate-700 dark:text-slate-200 bg-white dark:bg-slate-900 hover:border-blue-300 dark:hover:border-blue-700 hover:text-[#1D4ED8] dark:hover:text-blue-300 border border-slate-200 dark:border-slate-700 shadow-xs transition-colors duration-75 whitespace-nowrap shrink-0"
        >
          <Grid2x2 className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
          <span>More QR types</span>
          <ArrowRight className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
        </Link>
      </div>

      {/* Header bar with sample / clear actions */}
      <div className="flex flex-wrap items-center justify-between gap-3 pt-3 sm:pt-4 pb-2.5 sm:pb-3">
        <span className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
          {currentTab === 'url' && 'Website URL or Link'}
          {currentTab === 'text' && 'Plain Text or Prompt'}
          {currentTab === 'wifi' && 'WiFi Network Credentials'}
        </span>
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={loadSample}
            className="inline-flex items-center gap-1 text-xs font-medium text-blue-600 dark:text-blue-400 hover:text-blue-800 dark:hover:text-blue-300 transition-colors duration-75 cursor-pointer"
          >
            <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Fill example</span>
          </button>
          <button
            type="button"
            onClick={clearCurrent}
            className="inline-flex items-center gap-1 text-xs font-medium text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200 transition-colors duration-75 cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Clear</span>
          </button>
        </div>
      </div>

      {/* URL INPUT */}
      {currentTab === 'url' && (
        <div>
          <label htmlFor="home-qr-url-input" className="sr-only">
            Paste any link, URL, or prompt
          </label>
          <input
            id="home-qr-url-input"
            type="text"
            value={inputs.url}
            onChange={(e) => onChange({ ...inputs, url: e.target.value })}
            placeholder="Paste any link, URL, or prompt (e.g. https://yourwebsite.com)"
            className="w-full px-4 py-4 text-base sm:text-lg text-slate-900 dark:text-slate-100 placeholder:text-slate-400 bg-slate-50/70 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 rounded-xl focus:bg-white dark:focus:bg-slate-800 focus:outline-none focus:border-blue-600 focus:ring-4 focus:ring-blue-600/10 transition-colors duration-75"
          />
          <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">
            Updates your QR code smoothly as you type. Static links never expire.
          </p>
        </div>
      )}

      {/* TEXT INPUT */}
      {currentTab === 'text' && (
        <div>
          <label htmlFor="home-qr-text-input" className="sr-only">
            Enter text or prompt
          </label>
          <textarea
            id="home-qr-text-input"
            rows={4}
            value={inputs.text}
            onChange={(e) => onChange({ ...inputs, text: e.target.value })}
            placeholder="Type or paste any plain text, prompt, coupon code, or note..."
            className="w-full px-4 py-3.5 text-base text-slate-900 dark:text-slate-100 placeholder:text-slate-400 bg-slate-50/70 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 rounded-xl focus:bg-white dark:focus:bg-slate-800 focus:outline-none focus:border-blue-600 focus:ring-4 focus:ring-blue-600/10 transition-colors duration-75 resize-y"
          />
          <div className="mt-2 flex items-center justify-between text-xs text-slate-500 dark:text-slate-400 tabular-nums">
            <span>Supports UTF-8 text and line breaks</span>
            <span>{inputs.text.length} characters</span>
          </div>
        </div>
      )}

      {/* WIFI INPUT */}
      {currentTab === 'wifi' && (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label
              htmlFor="home-wifi-ssid"
              className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5"
            >
              Network Name (SSID)
            </label>
            <input
              id="home-wifi-ssid"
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
            <label
              htmlFor="home-wifi-enc"
              className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5"
            >
              Security Type
            </label>
            <select
              id="home-wifi-enc"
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
              <label
                htmlFor="home-wifi-pass"
                className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5"
              >
                Password
              </label>
              <div className="relative">
                <input
                  id="home-wifi-pass"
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

      {/* Dedicated Guide Link */}
      <div className="mt-5 pt-3.5 border-t border-slate-100 dark:border-slate-800 flex items-center justify-end">
        <Link
          to={currentMeta.guideTo}
          onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
          className="inline-flex items-center gap-1 text-xs font-medium text-blue-700 dark:text-blue-400 hover:underline"
        >
          <span>{currentMeta.guideLabel}</span>
          <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
        </Link>
      </div>
    </div>
  );
});
