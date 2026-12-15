import { DedicatedFormProps, SingleTypeFormShell } from './SingleTypeFormShell';

export function UrlForm({ inputs, onChange }: DedicatedFormProps) {
  return (
    <SingleTypeFormShell
      title="Website URL or Link"
      onLoadSample={() => onChange({ ...inputs, url: 'https://qrbloom.online' })}
      onClear={() => onChange({ ...inputs, url: '' })}
    >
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
    </SingleTypeFormShell>
  );
}
