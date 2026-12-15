import { DedicatedFormProps, SingleTypeFormShell } from './SingleTypeFormShell';

export function PhoneForm({ inputs, onChange }: DedicatedFormProps) {
  return (
    <SingleTypeFormShell
      title="Direct Phone Call"
      onLoadSample={() =>
        onChange({ ...inputs, phone: { phone: '+1 555 987 6543' } })
      }
      onClear={() => onChange({ ...inputs, phone: { phone: '' } })}
    >
      <div>
        <label
          htmlFor="phone-num"
          className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5"
        >
          Phone Number
        </label>
        <input
          id="phone-num"
          type="tel"
          value={inputs.phone.phone}
          onChange={(e) => onChange({ ...inputs, phone: { phone: e.target.value } })}
          placeholder="e.g. +1 555 234 5678"
          className="w-full px-4 py-3 text-base text-slate-900 dark:text-slate-100 bg-slate-50/70 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 rounded-xl focus:outline-none focus:border-blue-600"
        />
        <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">
          Scanning opens the device phone dialer ready to call this number.
        </p>
      </div>
    </SingleTypeFormShell>
  );
}
