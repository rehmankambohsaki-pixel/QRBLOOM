import { useState } from 'react';
import { Eye, EyeOff } from 'lucide-react';
import { DedicatedFormProps, SingleTypeFormShell } from './SingleTypeFormShell';

export function WifiForm({ inputs, onChange }: DedicatedFormProps) {
  const [showWifiPass, setShowWifiPass] = useState(false);

  return (
    <SingleTypeFormShell
      title="WiFi Network Credentials"
      onLoadSample={() =>
        onChange({
          ...inputs,
          wifi: {
            ssid: 'StudioGuest_5G',
            password: 'BloomConnect2026',
            encryption: 'WPA',
            hidden: false,
          },
        })
      }
      onClear={() =>
        onChange({
          ...inputs,
          wifi: { ssid: '', password: '', encryption: 'WPA', hidden: false },
        })
      }
    >
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label
            htmlFor="wifi-ssid"
            className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5"
          >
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
          <label
            htmlFor="wifi-enc"
            className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5"
          >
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
            <label
              htmlFor="wifi-pass"
              className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5"
            >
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
    </SingleTypeFormShell>
  );
}
