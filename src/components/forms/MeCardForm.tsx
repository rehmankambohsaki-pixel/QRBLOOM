import { useMemo } from 'react';
import { DedicatedFormProps, SingleTypeFormShell } from './SingleTypeFormShell';

export function MeCardForm({ inputs, onChange }: DedicatedFormProps) {
  const m = inputs.mecard;

  const emailWarning = useMemo(() => {
    const trimmed = m.email.trim();
    if (!trimmed) return null;
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed)
      ? null
      : 'Please enter a valid email address (e.g. name@example.com).';
  }, [m.email]);

  const urlWarning = useMemo(() => {
    const trimmed = m.url.trim();
    if (!trimmed) return null;
    if (/^(javascript|data|vbscript|file):/i.test(trimmed)) {
      return 'Only standard http:// or https:// website URLs are allowed.';
    }
    return null;
  }, [m.url]);

  return (
    <SingleTypeFormShell
      title="MeCard Contact Details"
      onLoadSample={() =>
        onChange({
          ...inputs,
          mecard: {
            name: 'Alex Morgan',
            phone: '+1 415 555 0199',
            email: 'alex@example.com',
            url: 'https://qrbloom.online',
            address: '548 Market St, San Francisco, CA',
            note: 'Product Designer',
          },
        })
      }
      onClear={() =>
        onChange({
          ...inputs,
          mecard: {
            name: '',
            phone: '',
            email: '',
            url: '',
            address: '',
            note: '',
          },
        })
      }
    >
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
        <div className="sm:col-span-2">
          <label
            htmlFor="mecard-name"
            className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5"
          >
            Full Name
          </label>
          <input
            id="mecard-name"
            type="text"
            value={m.name}
            onChange={(e) =>
              onChange({ ...inputs, mecard: { ...m, name: e.target.value } })
            }
            placeholder="e.g. Alex Morgan"
            className="w-full px-3.5 py-2.5 text-sm text-slate-900 dark:text-slate-100 bg-slate-50/70 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 rounded-lg focus:outline-none focus:border-blue-600"
          />
        </div>

        <div>
          <label
            htmlFor="mecard-phone"
            className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5"
          >
            Phone Number
          </label>
          <input
            id="mecard-phone"
            type="tel"
            value={m.phone}
            onChange={(e) =>
              onChange({ ...inputs, mecard: { ...m, phone: e.target.value } })
            }
            placeholder="+1 415 555 0199"
            className="w-full px-3.5 py-2.5 text-sm text-slate-900 dark:text-slate-100 bg-slate-50/70 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 rounded-lg focus:outline-none focus:border-blue-600"
          />
        </div>

        <div>
          <label
            htmlFor="mecard-email"
            className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5"
          >
            Email Address
          </label>
          <input
            id="mecard-email"
            type="email"
            value={m.email}
            onChange={(e) =>
              onChange({ ...inputs, mecard: { ...m, email: e.target.value } })
            }
            placeholder="alex@example.com"
            className="w-full px-3.5 py-2.5 text-sm text-slate-900 dark:text-slate-100 bg-slate-50/70 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 rounded-lg focus:outline-none focus:border-blue-600"
          />
          {emailWarning && (
            <p className="mt-1 text-xs text-amber-700 dark:text-amber-400">{emailWarning}</p>
          )}
        </div>

        <div className="sm:col-span-2">
          <label
            htmlFor="mecard-url"
            className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5"
          >
            Website URL
          </label>
          <input
            id="mecard-url"
            type="url"
            value={m.url}
            onChange={(e) =>
              onChange({ ...inputs, mecard: { ...m, url: e.target.value } })
            }
            placeholder="https://yourwebsite.com"
            className="w-full px-3.5 py-2.5 text-sm text-slate-900 dark:text-slate-100 bg-slate-50/70 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 rounded-lg focus:outline-none focus:border-blue-600"
          />
          {urlWarning && (
            <p className="mt-1 text-xs text-amber-700 dark:text-amber-400">{urlWarning}</p>
          )}
        </div>

        <div>
          <label
            htmlFor="mecard-address"
            className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5"
          >
            Address
          </label>
          <input
            id="mecard-address"
            type="text"
            value={m.address}
            onChange={(e) =>
              onChange({ ...inputs, mecard: { ...m, address: e.target.value } })
            }
            placeholder="Street, City"
            className="w-full px-3.5 py-2.5 text-sm text-slate-900 dark:text-slate-100 bg-slate-50/70 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 rounded-lg focus:outline-none focus:border-blue-600"
          />
        </div>

        <div>
          <label
            htmlFor="mecard-note"
            className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5"
          >
            Note / Job Title
          </label>
          <input
            id="mecard-note"
            type="text"
            value={m.note}
            onChange={(e) =>
              onChange({ ...inputs, mecard: { ...m, note: e.target.value } })
            }
            placeholder="e.g. Sales Manager"
            className="w-full px-3.5 py-2.5 text-sm text-slate-900 dark:text-slate-100 bg-slate-50/70 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 rounded-lg focus:outline-none focus:border-blue-600"
          />
        </div>
      </div>
      <p className="mt-2.5 text-xs text-slate-500 dark:text-slate-400">
        MeCard uses a compact format that produces simpler, larger dots—ideal for tiny business cards, name badges, and printed stickers.
      </p>
    </SingleTypeFormShell>
  );
}
